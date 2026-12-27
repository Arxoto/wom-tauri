use std::str::FromStr;

use tauri::{
    AppHandle, Manager, PhysicalPosition, Result, WebviewUrl, WebviewWindow, window::Color,
};
use tauri_plugin_log::log::debug;

use crate::config::ConfigStat;

pub const LABEL_MAIN: &str = "main";

#[derive(
    Debug,
    Clone,
    Copy,
    PartialEq,
    Eq,
    strum::EnumIter,
    strum::EnumString,
    strum::Display,
    strum::AsRefStr,
    strum::IntoStaticStr,
)]
pub enum WindowEffect {
    /// 不使用原生效果：无边框的经典面板
    Solid,
    /// Windows 10 v1809+: 亚克力模糊
    ///
    /// 无法主动控制 light/dark 模式，固定跟随当前系统主题
    ///
    /// 在较新的系统上可能存在性能问题
    #[cfg(target_os = "windows")]
    Acrylic,
    /// Windows 11: 桌面壁纸着色
    #[cfg(target_os = "windows")]
    Mica,
    /// Mica 的变体，色彩更深、模糊更强
    #[cfg(target_os = "windows")]
    Tabbed,
    /// macOS: 毛玻璃
    #[cfg(target_os = "macos")]
    Vibrancy,
    // /// macOS 26+: 液态玻璃
    // LiquidGlass,
}

#[derive(
    Debug,
    Clone,
    Copy,
    PartialEq,
    Eq,
    strum::EnumIter,
    strum::EnumString,
    strum::Display,
    strum::AsRefStr,
    strum::IntoStaticStr,
)]
pub enum Theme {
    Light,
    Dark,
    System,
}

pub fn create_main_window(app: &AppHandle, show: bool) -> Result<()> {
    let conf_stat = app.state::<ConfigStat>();
    let (effect, theme, follow_cursor) = conf_stat.with(|conf| {
        let eff = &conf.frontend.window_effect;
        let eff = WindowEffect::from_str(eff).unwrap_or(WindowEffect::Solid);
        let theme = &conf.frontend.theme;
        let theme = Theme::from_str(theme).unwrap_or(Theme::System);
        let follow_cursor = conf.window_follow_cursor;
        (eff, theme, follow_cursor)
    });

    let url = format!("index.html?show={}", show);
    let bg = Color(0, 0, 0, 0);
    let the_builder = WebviewWindow::builder(app, LABEL_MAIN, WebviewUrl::App(url.into()))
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

    // 窗口创建时始终隐藏，前端准备好后进入统一的显示流程
    let the_builder = the_builder.visible(false).focused(false);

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

    let window = the_builder.build()?;

    if follow_cursor {
        center_window_on_cursor_monitor(&window)?;
    }

    let dark = match theme {
        Theme::Light => Some(false),
        Theme::Dark => Some(true),
        Theme::System => None,
    };

    match effect {
        WindowEffect::Solid => {}
        #[cfg(target_os = "windows")]
        WindowEffect::Acrylic => {
            // 实测在较新版本的 Win11 上颜色参数无效果，跟随系统主题
            let _ = window_vibrancy::apply_acrylic(window, None);
        }
        #[cfg(target_os = "windows")]
        WindowEffect::Mica => {
            let _ = window_vibrancy::apply_mica(window, dark);
        }
        #[cfg(target_os = "windows")]
        WindowEffect::Tabbed => {
            let _ = window_vibrancy::apply_tabbed(window, dark);
        }
    }

    Ok(())
}

fn center_window_on_cursor_monitor(window: &WebviewWindow) -> Result<()> {
    debug!("center_window_on_cursor_monitor");

    // 鼠标全局坐标 (物理像素)
    let cursor_pos = window.cursor_position()?;

    // Linux GTK 上传入物理坐标，但是底层的 GDK 是逻辑坐标，不太稳定
    // let monitor = window.monitor_from_point(cursor_pos.x, cursor_pos.y)?;

    let x = cursor_pos.x;
    let y = cursor_pos.y;
    let monitors = window.available_monitors()?;
    let monitor = monitors.iter().find(|m| {
        let pos = m.position();
        let size = m.size();
        x >= pos.x as f64
            && y >= pos.y as f64
            && x < (pos.x + size.width as i32) as f64
            && y < (pos.y + size.height as i32) as f64
    });

    // do nothing
    let Some(monitor) = monitor else {
        return Ok(());
    };

    let window_scale = window.scale_factor()?;
    let window_size = window.outer_size()?;
    let logical_win_w = window_size.width as f64 / window_scale;
    let logical_win_h = window_size.height as f64 / window_scale;

    let monitor_scale = monitor.scale_factor();
    let monitor_size = monitor.size();
    let logical_mon_w = monitor_size.width as f64 / monitor_scale;
    let logical_mon_h = monitor_size.height as f64 / monitor_scale;

    let phy_offset_x = (logical_mon_w - logical_win_w) / 2. * monitor_scale;
    let phy_offset_y = (logical_mon_h - logical_win_h) / 2. * monitor_scale;

    let monitor_pos = monitor.position();
    let phy_mon_x = monitor_pos.x as f64;
    let phy_mon_y = monitor_pos.y as f64;

    let x = phy_mon_x + phy_offset_x;
    let y = phy_mon_y + phy_offset_y;

    window.set_position(PhysicalPosition::new(x, y))?;

    Ok(())
}

#[inline]
fn get_main_window(app: &AppHandle) -> Option<WebviewWindow> {
    app.get_webview_window(LABEL_MAIN)
}

fn show_that_main_window(app: &AppHandle, w: WebviewWindow) -> Result<()> {
    let conf_stat = app.state::<ConfigStat>();
    let follow_cursor = conf_stat.with(|conf| conf.window_follow_cursor);
    if follow_cursor {
        center_window_on_cursor_monitor(&w)?;
    }

    // app.emit_to(LABEL_MAIN, "main_shown", ())?;

    // w.unminimize()?;
    w.show()?;
    w.set_focus()?;
    Ok(())
}

pub fn show_main_window(app: &AppHandle) -> Result<()> {
    if let Some(w) = get_main_window(app) {
        show_that_main_window(app, w)?;
    } else {
        create_main_window(app, true)?;
    }
    Ok(())
}

pub fn toggle_main_window(app: &AppHandle) -> Result<()> {
    if let Some(w) = get_main_window(app) {
        if w.is_visible()? {
            w.hide()?;
        } else {
            show_that_main_window(app, w)?;
        }
    } else {
        create_main_window(app, true)?;
    }
    Ok(())
}

#[tauri::command]
pub fn show_main_window_cmd(app: tauri::AppHandle) -> Result<()> {
    show_main_window(&app)
}
