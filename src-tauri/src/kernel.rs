use std::{any::Any, path::PathBuf, str::FromStr};

use tauri::{AppHandle, Runtime};
use tauri_plugin_clipboard_manager::ClipboardExt;
use tauri_plugin_opener::OpenerExt;

use wom_core::{
    launcher::{LauncherItem, LauncherRuntime},
    plugin_framework::{
        Plugin, PluginItemDisplayFinal, PluginItemId, PluginItemMetadata, search_sorted,
    },
    plugin_impls::{ItemAction, LauncherPlugin},
    runner_helper::parse_launcher_manifest,
    search::SearchResultMerged,
    sys_action::{StatChanged, SysAction},
    sys_thread::{SysHandle, SysThread},
};

/// 显示维护类型，才能通过 [`std::any::Any`] 进行转换
pub enum PluginType {
    Launcher,
}

pub struct WomKernel {
    plugin_list: Vec<(PluginType, Box<dyn Plugin>)>,
    sys_thread: Option<SysThread>,
}

impl WomKernel {
    pub fn new() -> Self {
        Self {
            plugin_list: vec![],
            sys_thread: None,
        }
    }

    pub fn cleanup(mut self) {
        drop(self.plugin_list);
        if let Some(sys_thread) = self.sys_thread.take() {
            let _ = sys_thread.join();
        }
    }

    /// **Warn**: take much time, should not run in main thread
    pub fn fill_launcher_plugin(
        &mut self,
        launcher_runtime: LauncherRuntime,
        manifest_path: PathBuf,
    ) -> anyhow::Result<()> {
        let (sys_thread, sys_handle) = SysThread::spawn()?;
        if let Some(_old) = self.sys_thread.replace(sys_thread) {
            return Err(anyhow::Error::msg(
                "the launcher_plugin only can be filled once",
            ));
        }

        let items = parse_launcher_manifest(&launcher_runtime, manifest_path)?;
        let launcher_plugin = LauncherPlugin::new(sys_handle, launcher_runtime, items);

        let plugin = Box::new(launcher_plugin) as Box<dyn Plugin>;
        self.plugin_list.push((PluginType::Launcher, plugin));
        Ok(())
    }

    pub fn gen_metadata(&self) -> Vec<Vec<PluginItemMetadata>> {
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
    pub fn execute<R: Runtime>(
        &mut self,
        id: PluginItemId,
        action: &str,
        params: &[impl AsRef<str>],
        app: &AppHandle<R>,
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
                    launcher_execute(launcher_plugin, inner_id, action, params, app)
                } else {
                    Err(anyhow::Error::msg("cast to Launcher failed"))
                }
            }
        }
    }
}

// region: sys_yhread

type WomLauncher = LauncherPlugin<SysHandle>;

fn launcher_execute<R: Runtime>(
    launcher: &WomLauncher,
    inner_id: usize,
    action: &str,
    params: &[impl AsRef<str>],
    app: &AppHandle<R>,
) -> anyhow::Result<StatChanged> {
    let item = launcher
        .items
        .get(inner_id)
        .ok_or_else(|| anyhow::Error::msg("inner_id out of range"))?;

    match item {
        LauncherItem::Sys { .. } => {
            let action = SysAction::from_str(action)?;
            if let Some(reply) = launcher.sys_handler.send_action_reply(action) {
                return Ok(reply.recv()??);
            } else {
                return Err(anyhow::Error::msg("WomLauncher send action failed"));
            }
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

// endregion
