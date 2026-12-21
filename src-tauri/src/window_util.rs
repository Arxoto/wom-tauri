use tauri::{AppHandle, Result, WebviewUrl, WebviewWindow, window::Color};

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

pub fn create_main_window(app: &AppHandle, effect: WindowEffect) -> Result<()> {
    let url = format!("index.html?effect={}", effect);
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

    let window = the_builder.build()?;

    match effect {
        WindowEffect::Solid => {}
        #[cfg(target_os = "windows")]
        WindowEffect::Acrylic => {
            // 实测在较新版本的 Win11 上颜色参数无效果
            let _ = window_vibrancy::apply_acrylic(window, None);
        }
        #[cfg(target_os = "windows")]
        WindowEffect::Mica => {
            let _ = window_vibrancy::apply_mica(window, Some(false));
        }
        #[cfg(target_os = "windows")]
        WindowEffect::Tabbed => {
            let _ = window_vibrancy::apply_tabbed(window, Some(false));
        }
    }

    Ok(())
}

pub fn create_main_window_common(app: &AppHandle) -> Result<()> {
    create_main_window(app, WindowEffect::Solid)
}
