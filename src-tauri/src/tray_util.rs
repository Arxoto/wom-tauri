use tauri::{
    AppHandle, Manager, Result,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
};

use crate::window_util::{LABEL_MAIN, WindowEffect, create_main_window};

pub fn create_tray(app: &AppHandle) -> Result<()> {
    #[rustfmt::skip]
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "destory_window", "destory_window", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "create_window_Solid", "create_window_Solid", true, None::<&str>)?,
            #[cfg(target_os = "windows")]
            &MenuItem::with_id(app, "create_window_Acrylic", "create_window_Acrylic", true, None::<&str>)?,
            #[cfg(target_os = "windows")]
            &MenuItem::with_id(app, "create_window_Mica", "create_window_Mica", true, None::<&str>)?,
            #[cfg(target_os = "windows")]
            &MenuItem::with_id(app, "create_window_Tabbed", "create_window_Tabbed", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "quit", "quit", true, None::<&str>)?,
        ],
    )?;
    let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .show_menu_on_left_click(true)
        .menu(&menu)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "create_window_Solid" => {
                if app.get_webview_window(LABEL_MAIN).is_none() {
                    let _ = create_main_window(app, WindowEffect::Solid);
                }
            }
            #[cfg(target_os = "windows")]
            "create_window_Acrylic" => {
                if app.get_webview_window(LABEL_MAIN).is_none() {
                    let _ = create_main_window(app, WindowEffect::Acrylic);
                }
            }
            #[cfg(target_os = "windows")]
            "create_window_Mica" => {
                if app.get_webview_window(LABEL_MAIN).is_none() {
                    let _ = create_main_window(app, WindowEffect::Mica);
                }
            }
            #[cfg(target_os = "windows")]
            "create_window_Tabbed" => {
                if app.get_webview_window(LABEL_MAIN).is_none() {
                    let _ = create_main_window(app, WindowEffect::Tabbed);
                }
            }
            "destory_window" => {
                if let Some(w) = app.get_webview_window(LABEL_MAIN) {
                    let _ = w.destroy();
                }
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .build(app)?;
    Ok(())
}
