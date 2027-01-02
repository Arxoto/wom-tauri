use std::{path::PathBuf, sync::Mutex};

use tauri::{
    AppHandle, Manager, Runtime,
    async_runtime::{self, spawn},
    plugin::{Builder, TauriPlugin},
};
use tauri_plugin_log::log::error;
use wom_core::{
    launcher::LauncherRuntime,
    plugin_framework::{PluginItemDisplayFinal, PluginItemId, PluginItemMetadata},
    runner_helper::parse_search_input,
    search::SearchResultMerged,
    sys_action::StatChanged,
};

use crate::kernel::WomKernel;

pub const PLUGIN_NAME: &str = "wom-kernel";

pub struct WomKernelStat(pub Mutex<Option<WomKernel>>);

impl WomKernelStat {
    pub fn new(wom_kernel: WomKernel) -> Self {
        Self(Mutex::new(Some(wom_kernel)))
    }
}

pub trait WomExt<R: Runtime> {
    fn wom_kernel(&self) -> Option<&WomKernelStat>;
}

impl<R: Runtime, T: Manager<R>> WomExt<R> for T {
    fn wom_kernel(&self) -> Option<&WomKernelStat> {
        Some(self.try_state::<WomKernelStat>()?.inner())
    }
}

pub fn wom_kernel_tauri_plugin_init<R: Runtime>(
    launcher_runtime: LauncherRuntime,
    manifest_path: PathBuf,
) -> TauriPlugin<R> {
    Builder::new(PLUGIN_NAME)
        .invoke_handler(tauri::generate_handler![
            gen_metadata,
            search,
            get_item_display,
            execute,
        ])
        .setup(|app, _| {
            let handle = app.clone();
            spawn(async move {
                let mut wom_kernel = WomKernel::new();

                if let Err(e) = wom_kernel.fill_launcher_plugin(launcher_runtime, manifest_path) {
                    error!("load launcher_plugin failed, {e}");
                }

                handle.manage(WomKernelStat::new(wom_kernel));
            });
            Ok(())
        })
        .on_event(|app, event| {
            if let tauri::RunEvent::Exit = event
                && let Some(wom_kernel) = app.wom_kernel()
                && let Some(wom_kernel) = wom_kernel.0.lock().unwrap().take()
            {
                wom_kernel.cleanup();
            }
        })
        .build()
}

/// 纯同步的计算函数，运行的时候会阻塞 UI ，前端初始化时接收画面冻结
#[tauri::command]
pub fn gen_metadata(k: tauri::State<WomKernelStat>) -> Option<Vec<Vec<PluginItemMetadata>>> {
    let k = k.0.lock().unwrap();
    k.as_ref()
        .map(|k| Some(k.gen_metadata()))
        .unwrap_or_default()
}

/// 计算密集型任务，转移到 Tokio 专为阻塞操作设立的线程池中
#[tauri::command]
pub async fn search<R: Runtime>(
    app: AppHandle<R>,
    k_input: String,
) -> Result<SearchResultMerged<PluginItemId>, String> {
    let res_opt = async_runtime::spawn_blocking(move || {
        let k = app.wom_kernel()?.0.lock().unwrap();
        k.as_ref().map(|k| k.search(&k_input))
    })
    .await
    .map_err(|e| format!("spawn_blocking failed, {e}"))?;

    res_opt.ok_or_else(|| "the wom_kernel has been taken or not managed".to_owned())
}

/// 纯同步的计算函数，在 Tokio 的运行时工作线程上进行，适合较快完成、不阻塞 UI 的场景
#[tauri::command(async)]
pub fn get_item_display(
    k: tauri::State<WomKernelStat>,
    id: PluginItemId,
) -> Option<PluginItemDisplayFinal> {
    let k = k.0.lock().unwrap();
    k.as_ref().map(|k| k.get_item_display(id)).unwrap_or(None)
}

#[tauri::command]
pub async fn execute<R: Runtime>(
    app: AppHandle<R>,
    id: PluginItemId,
    action: String,
    input: String,
) -> Result<StatChanged, String> {
    let res_opt = async_runtime::spawn_blocking(move || {
        let mut k = app.wom_kernel()?.0.lock().unwrap();
        k.as_mut().map(|wom_kernel| {
            let (_, params) = parse_search_input(&input);
            wom_kernel
                .execute(id, &action, &params, &app)
                .map_err(|e| format!("execute failed, {e}"))
        })
    })
    .await
    .map_err(|e| format!("spawn_blocking failed, {e}"))?;

    res_opt.ok_or_else(|| "the wom_kernel has been taken or not managed".to_owned())?
}
