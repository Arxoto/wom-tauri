import { useEffect } from "react";
import { attachConsole, info } from "@tauri-apps/plugin-log";
import "./App.css";
import { Panel } from "./panel/Panel";
import { async_show_main_window, get_config } from "./command";

// 前端控制台看到后端 rust 打印的日志
if (import.meta.env.DEV) {
  void attachConsole();
}

const EDIT_SHORTCUT_KEYS = new Set([
  "KeyA",
  "KeyC",
  "KeyV",
  "KeyX",
  "KeyY",
  "KeyZ",
]);

const is_browser_shortcut = (e: KeyboardEvent) => {
  if (import.meta.env.DEV && e.key === "F12") {
    return false;
  }
  if (/^F\d+$/.test(e.key)) return true;
  // Alt in Windows, Opt in Mac
  if (e.altKey) return true;
  // Win in Windows, Meta in Mac
  if (e.metaKey) return true;
  if (e.ctrlKey) {
    if (e.shiftKey) return true;
    return !EDIT_SHORTCUT_KEYS.has(e.code);
  }
  return false;
};

const set_near_native = () => {
  // 禁用 Alt 菜单栏与浏览器快捷键，只放行编辑类组合
  const on_key_down = (e: KeyboardEvent) => {
    if (e.isComposing) return;
    if (is_browser_shortcut(e)) e.preventDefault();
  };
  window.addEventListener("keydown", on_key_down);

  // 禁用右键菜单
  const on_ctx_menu = (e: PointerEvent) => e.preventDefault();
  window.addEventListener("contextmenu", on_ctx_menu);

  const on_mouse_down = (e: MouseEvent) => {
    if (e.button === 1 || e.button === 3 || e.button === 4) e.preventDefault();
  };
  window.addEventListener("mousedown", on_mouse_down);
  window.addEventListener("auxclick", on_mouse_down);

  const on_drag = (e: Event) => e.preventDefault();
  window.addEventListener("dragstart", on_drag);
  window.addEventListener("dragover", on_drag);
  window.addEventListener("drop", on_drag);

  return () => {
    window.removeEventListener("keydown", on_key_down);
    window.removeEventListener("contextmenu", on_ctx_menu);
    window.removeEventListener("mousedown", on_mouse_down);
    window.removeEventListener("auxclick", on_mouse_down);
    window.removeEventListener("dragstart", on_drag);
    window.removeEventListener("dragover", on_drag);
    window.removeEventListener("drop", on_drag);
  };
};

export const WINDOW_EFFECTS = [
  "Solid",
  "Acrylic",
  "Mica",
  "Tabbed",
  "Vibrancy",
] as const;

export type WindowEffect = (typeof WINDOW_EFFECTS)[number];

export const isWindowEffect = (v: unknown): v is WindowEffect =>
  (WINDOW_EFFECTS as readonly unknown[]).includes(v);

export const toWindowEffect = (v: unknown): WindowEffect | undefined =>
  isWindowEffect(v) ? v : undefined;

export const toWindowEffectDefault = (v: unknown): WindowEffect =>
  toWindowEffect(v) ?? "Solid";

const EFFECT_BG: Record<WindowEffect, string | undefined> = {
  Solid: undefined,
  Acrylic: "#fff9",
  Mica: "#0000",
  Tabbed: "#0000",
  Vibrancy: "#0000",
};

const App = () => {
  useEffect(set_near_native, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const show = params.get("show");

    get_config()
      .then((conf) => {
        const effectStr = conf.window_effect;
        const effect = toWindowEffectDefault(effectStr);
        info(`use windowEffect ${effect}`);

        const bg = EFFECT_BG[effect];
        // 运行时修改背景色
        if (bg) {
          document.documentElement.style.setProperty("--color-app-bg", bg);
        }

        const fontSize = conf.font_size;
        if (fontSize) {
          document.documentElement.style.fontSize = fontSize;
        }
      })
      .then(() => {
        if (show) {
          async_show_main_window();
        }
      });
  }, []);

  return <Panel></Panel>;
};

export default App;
