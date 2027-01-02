use tauri::Manager;
use wom_core::{plugin_impls::SysActionEx, runner_helper::create_recommend_launcher_manifest_file};

use crate::{
    config::{ConfigStat, load_config},
    global_hotkey::{handler_global_hotkey, register_global_shortcut},
    kernel_cmd::wom_kernel_tauri_plugin_init,
    tray_util::create_tray,
    window_util::{LABEL_MAIN, create_main_window},
};

mod config;

mod kernel;
mod kernel_cmd;

mod window_util;

mod global_hotkey;

mod tray_util;

pub fn run() {
    let config = load_config().expect("load_config failed");
    let mut launcher_runtime = config.gen_runtime();
    let manifest_path = config
        .get_launcher_manifest_path()
        .expect("get manifest_path failed");
    if !manifest_path.exists() {
        create_recommend_launcher_manifest_file::<SysActionEx>(
            &mut launcher_runtime,
            &manifest_path,
        )
        .expect("create recommend manifest failed");
    }

    let app = tauri::Builder::default()
        .plugin(
            #[cfg(debug_assertions)]
            tauri_plugin_log::Builder::new()
                .targets([
                    tauri_plugin_log::Target::new(tauri_plugin_log::TargetKind::Stdout),
                    tauri_plugin_log::Target::new(tauri_plugin_log::TargetKind::Webview),
                ])
                .level(tauri_plugin_log::log::LevelFilter::Debug)
                .level_for("tao", tauri_plugin_log::log::LevelFilter::Info)
                .build(),
            #[cfg(not(debug_assertions))]
            tauri_plugin_log::Builder::new()
                .targets([tauri_plugin_log::Target::new(
                    tauri_plugin_log::TargetKind::LogDir { file_name: None },
                )])
                .level(tauri_plugin_log::log::LevelFilter::Warn)
                .rotation_strategy(tauri_plugin_log::RotationStrategy::KeepSome(3))
                .build(),
        )
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(handler_global_hotkey)
                .build(),
        )
        .plugin(wom_kernel_tauri_plugin_init(
            launcher_runtime,
            manifest_path,
        ))
        .invoke_handler(tauri::generate_handler![
            config::get_config,
            window_util::show_main_window_cmd,
        ])
        .on_window_event(|window, _event| {
            if window.label() != LABEL_MAIN {
                return;
            }
            match _event {
                #[cfg(not(debug_assertions))]
                tauri::WindowEvent::Focused(focused) if !focused => {
                    let _ = window.hide();
                }
                _ => {}
            }
        })
        .setup(move |app| {
            app.manage(ConfigStat::new(config));

            register_global_shortcut(app.handle())?;
            create_tray(app.handle())?;
            create_main_window(app.handle(), cfg!(debug_assertions))?;

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application");

    app.run(|_app_handle, event| {
        if let tauri::RunEvent::ExitRequested { api, code, .. } = event {
            // 所有窗口已销毁时， code 为 None ，阻止退出
            if code.is_none() {
                api.prevent_exit();
            }
        }
    });
}
