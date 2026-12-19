use tauri::{
    AppHandle, Manager, Result, WebviewUrl, WebviewWindow,
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
    window::Color,
};

const LABEL_MAIN: &str = "main";

fn create_main_window(app: &AppHandle) -> Result<()> {
    let bg = Color(0, 0, 0, 0);
    let the_builder = WebviewWindow::builder(app, LABEL_MAIN, WebviewUrl::App("index.html".into()))
        .title("wom")
        .center() // 居中
        .always_on_top(true) // 置顶
        .decorations(false) // 窗口无边框
        .transparent(true) // 开启透明通道
        .background_color(bg) // 填充透明背景
        .resizable(false)
        .fullscreen(false)
        .maximizable(false)
        .minimizable(false)
        .inner_size(800., 600.);

    // // 窗口创建时始终隐藏，前端准备好后进入统一的显示流程
    // let the_builder = the_builder.visible(false).focused(false);

    // Platform 平台不兼容的特性
    let the_builder = the_builder
        .shadow(true) // 系统原生阴影
        .skip_taskbar(true); // 任务栏隐藏图标

    // 类原生应用
    // 禁用右键菜单 ContextMenu 在前端实现
    // 禁用快捷键：前端实现（后端 rust 是 unsafe 代码）
    // 禁用文本选择 css 实现
    let the_builder = the_builder
        .devtools(cfg!(debug_assertions)) // 禁用开发工具
        .zoom_hotkeys_enabled(false); // 禁用页面缩放

    let _ = the_builder.build()?;

    Ok(())
}

fn create_tray(app: &AppHandle) -> Result<()> {
    #[rustfmt::skip]
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "create_window", "create_window", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "destory_window", "destory_window", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "quit", "quit", true, None::<&str>)?,
        ],
    )?;
    let _tray = TrayIconBuilder::new()
        .icon(app.default_window_icon().unwrap().clone())
        .show_menu_on_left_click(true)
        .menu(&menu)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "create_window" => {
                if app.get_webview_window(LABEL_MAIN).is_none() {
                    let _ = create_main_window(app);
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

pub fn run() {
    let app = tauri::Builder::default()
        .setup(|app| {
            create_tray(app.handle())?;
            create_main_window(app.handle())?;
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
