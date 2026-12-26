use tauri::{
    AppHandle, Manager, Result,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
};

use crate::{
    global_hotkey::{register_global_shortcut, unregister_global_shortcut},
    window_util::{LABEL_MAIN, show_main_window},
};

pub fn create_tray(app: &AppHandle) -> Result<()> {
    #[rustfmt::skip]
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "show", "show_Panel", true, None::<&str>)?,
            &MenuItem::with_id(app, "destory", "destory_Panel", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "register", "register Global-HotKey", true, None::<&str>)?,
            &MenuItem::with_id(app, "unregister", "unregister", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "quit", "quit", true, None::<&str>)?,
        ],
    )?;
    let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .show_menu_on_left_click(true)
        .menu(&menu)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "show" => {
                let _ = show_main_window(app);
            }
            "destory" => {
                if let Some(w) = app.get_webview_window(LABEL_MAIN) {
                    let _ = w.destroy();
                }
            }
            "register" => {
                let _ = register_global_shortcut(app);
            }
            "unregister" => {
                let _ = unregister_global_shortcut(app);
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .build(app)?;
    Ok(())
}
