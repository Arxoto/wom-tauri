use std::{
    any::Any,
    path::PathBuf,
    str::FromStr,
    sync::{Arc, Mutex},
    thread::{self, JoinHandle},
};

use tauri::AppHandle;
use tauri_plugin_clipboard_manager::ClipboardExt;
use tauri_plugin_opener::OpenerExt;
use tokio::sync::{mpsc, oneshot};

use wom_core::{
    launcher::{LauncherItem, LauncherRuntime},
    plugin_framework::{
        Plugin, PluginItemDisplayFinal, PluginItemId, PluginItemMetadata, search_sorted,
    },
    plugin_impls::{ItemAction, LauncherPlugin},
    runner_helper::parse_launcher_manifest,
    search::SearchResultMerged,
    sys_action::{KeepAwakeType, StatChanged, SysAction, SysActionHandler},
    sys_thread::{ActionResult, SysThreadTrait, THREAD_NAME},
};

pub struct WomKernelStat(pub Mutex<WomKernel>);

impl WomKernelStat {
    pub fn new(wom_kernel: WomKernel) -> Self {
        Self(Mutex::new(wom_kernel))
    }
}

/// 显示维护类型，才能通过 [`std::any::Any`] 进行转换
pub enum PluginType {
    Launcher,
}

pub struct WomKernel {
    plugin_list: Vec<(PluginType, Box<dyn Plugin>)>,
}

impl WomKernel {
    pub fn new() -> Self {
        Self {
            plugin_list: vec![],
        }
    }

    /// **Warn**: take much time, should not run in main thread
    pub fn fill_launcher_plugin(
        &mut self,
        launcher_runtime: LauncherRuntime,
        manifest_path: PathBuf,
    ) -> anyhow::Result<()> {
        let sys_thread = SysThread::spawn()?;

        let items = parse_launcher_manifest(&launcher_runtime, manifest_path)?;
        let launcher_plugin = LauncherPlugin::new(sys_thread, launcher_runtime, items);

        let plugin = Box::new(launcher_plugin) as Box<dyn Plugin>;
        self.plugin_list.push((PluginType::Launcher, plugin));
        Ok(())
    }

    pub fn gen_action_metadata(&self) -> Vec<Vec<PluginItemMetadata>> {
        self.plugin_list
            .iter()
            .map(|(_, plugin_box)| plugin_box.gen_metadata())
            .collect()
    }

    pub fn search(&self, k_input: &str) -> SearchResultMerged<PluginItemId> {
        let iter = self.plugin_list.iter().map(|(_, p)| p.as_ref());

        let res = search_sorted(k_input, iter.enumerate());
        res.merge()
    }

    pub fn get_item_display(&self, id: PluginItemId) -> Option<PluginItemDisplayFinal> {
        let PluginItemId {
            plugin_id,
            inner_id,
        } = id;

        let (_, plugin_box) = self.plugin_list.get(plugin_id)?;

        plugin_box
            .get_display(inner_id)
            .map(|item| PluginItemDisplayFinal::of(plugin_id, item))
    }

    /// 返回是否应该刷新状态
    pub async fn execute(
        &mut self,
        id: PluginItemId,
        action: &str,
        params: &[impl AsRef<str>],
        app: AppHandle,
    ) -> anyhow::Result<StatChanged> {
        let PluginItemId {
            plugin_id,
            inner_id,
        } = id;

        let (plugin_type, plugin_box) = self
            .plugin_list
            .get(plugin_id)
            .ok_or_else(|| anyhow::Error::msg("plugin_id out of range"))?;

        match plugin_type {
            PluginType::Launcher => {
                let any: &dyn Any = plugin_box.as_ref();
                if let Some(launcher_plugin) = any.downcast_ref::<WomLauncher>() {
                    launcher_execute(launcher_plugin, inner_id, action, params, app).await
                } else {
                    Err(anyhow::Error::msg("cast to Launcher failed"))
                }
            }
        }
    }
}

// region: sys_yhread

type WomLauncher = LauncherPlugin<SysThread>;

async fn launcher_execute(
    launcher: &WomLauncher,
    inner_id: usize,
    action: &str,
    params: &[impl AsRef<str>],
    app: AppHandle,
) -> anyhow::Result<StatChanged> {
    let item = launcher
        .items
        .get(inner_id)
        .ok_or_else(|| anyhow::Error::msg("inner_id out of range"))?;

    match item {
        LauncherItem::Sys { .. } => {
            let action = SysAction::from_str(action)?;
            let (send_suc, rx) = launcher.sys_thread.send_with_channel(action);
            if !send_suc {
                return Err(anyhow::Error::msg("SysThread send action failed"));
            }
            let stat_changed = rx.await??;
            return Ok(stat_changed);
        }
        LauncherItem::Web { url, .. } => {
            let action = ItemAction::from_str(action)?;
            match action {
                ItemAction::Open => {
                    let url = launcher
                        .launcher_runtime
                        .replace_params(url.to_owned(), params);
                    app.opener().open_url(url, None::<&str>)?;
                }
                ItemAction::Reveal => {
                    return Err(anyhow::Error::msg("the Web-url cannot be reveal"));
                }
                ItemAction::Copy => {
                    let url = launcher
                        .launcher_runtime
                        .replace_params(url.to_owned(), params);
                    app.clipboard().write_text(url)?;
                }
            }
        }
        LauncherItem::Scan { path, .. } => {
            let action = ItemAction::from_str(action)?;
            match action {
                ItemAction::Open => {
                    let path = path.to_string_lossy();
                    app.opener().open_path(path, None::<&str>)?;
                }
                ItemAction::Reveal => {
                    app.opener().reveal_item_in_dir(path)?;
                }
                ItemAction::Copy => {
                    let path = path.to_string_lossy();
                    app.clipboard().write_text(path)?;
                }
            }
        }
        LauncherItem::Snip { snippets, .. } => {
            let action = ItemAction::from_str(action)?;
            match action {
                ItemAction::Open => {
                    return Err(anyhow::Error::msg("the Snip cannot be open"));
                }
                ItemAction::Reveal => {
                    return Err(anyhow::Error::msg("the Snip cannot be reveal"));
                }
                ItemAction::Copy => {
                    let snippets = launcher
                        .launcher_runtime
                        .replace_params(snippets.to_owned(), params);
                    app.clipboard().write_text(snippets)?;
                }
            }
        }
    }

    Ok(StatChanged(false))
}

pub struct SysCommand {
    pub action: SysAction,
    pub reply: Option<oneshot::Sender<ActionResult>>,
}

/// 异步环境里使用， [`SysActionHandler`] 在专有线程
pub struct SysThread {
    tx: Option<mpsc::UnboundedSender<SysCommand>>,
    handle: Option<JoinHandle<()>>,
    inner: Arc<Mutex<SysActionHandler>>,
}

impl SysThread {
    pub fn spawn() -> std::io::Result<Self> {
        let (tx, mut rx) = mpsc::unbounded_channel::<SysCommand>();
        let sys_action_handler = SysActionHandler::default();
        let inner = Arc::new(Mutex::new(sys_action_handler));
        let inner_cloned = inner.clone();

        let handle = thread::Builder::new()
            .name(THREAD_NAME.to_string())
            .spawn(move || {
                while let Some(cmd) = rx.blocking_recv() {
                    let res = { inner_cloned.lock().unwrap().execute(cmd.action) };
                    if let Some(sender) = cmd.reply {
                        let _ = sender.send(res);
                    }
                }
                // rx 结束，所有 Sender 已 drop
            })?;

        Ok(Self {
            tx: Some(tx),
            handle: Some(handle),
            inner,
        })
    }

    /// 通过 [`oneshot`] 传递结果，使用 `rx.await` 得到结果
    pub fn send_with_channel(&self, action: SysAction) -> (bool, oneshot::Receiver<ActionResult>) {
        let (tx, rx) = oneshot::channel::<ActionResult>();
        let send_suc = self.send(SysCommand {
            action,
            reply: Some(tx),
        });
        (send_suc, rx)
    }

    pub fn send_action(&self, action: SysAction) -> bool {
        self.send(SysCommand {
            action,
            reply: None,
        })
    }

    pub fn send(&self, cmd: SysCommand) -> bool {
        match self.tx.as_ref() {
            Some(tx) => tx.send(cmd).is_ok(),
            None => false,
        }
    }
}

impl Drop for SysThread {
    fn drop(&mut self) {
        // 主动 drop Sender ，触发专属线程中的 `for-in rx` 循环结束
        self.tx.take();
        if let Some(handle) = self.handle.take() {
            let _ = handle.join();
        }
    }
}

impl SysThreadTrait for SysThread {
    fn current_keep_awake_type(&self) -> Option<KeepAwakeType> {
        self.inner.lock().unwrap().current_keep_awake_type()
    }
}

// endregion
