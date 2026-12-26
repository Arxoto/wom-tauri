use tauri_plugin_global_shortcut::{
    Code, Error, GlobalShortcutExt, Modifiers, Shortcut, ShortcutEvent, ShortcutState,
};

use crate::window_util::toggle_main_window;

/// 全局热键触发行为控制
pub fn handler_global_hotkey(
    app_handle: &tauri::AppHandle,
    _shortcut: &Shortcut,
    event: ShortcutEvent,
) {
    // 目前只注册一个快捷键，因此这里无需识别
    match event.state() {
        ShortcutState::Pressed => {
            let _ = toggle_main_window(app_handle);
        }
        ShortcutState::Released => {}
    }
}

/// `ALt + X` when debug
pub fn register_global_shortcut(app: &tauri::AppHandle) -> Result<(), Error> {
    #[cfg(debug_assertions)]
    let hot_key = Shortcut::new(Some(Modifiers::ALT), Code::KeyX);
    #[cfg(not(debug_assertions))]
    let hot_key = Shortcut::new(Some(Modifiers::ALT), Code::Space);

    app.global_shortcut().register(hot_key)
}

pub fn unregister_global_shortcut(app: &tauri::AppHandle) -> Result<(), Error> {
    app.global_shortcut().unregister_all()
}
