use crate::{tray_util::create_tray, window_util::create_main_window_common};

mod window_util;

mod tray_util;

pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            create_tray(app.handle())?;
            create_main_window_common(app.handle())?;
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
