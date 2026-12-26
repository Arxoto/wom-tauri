import { attachConsole, info } from "@tauri-apps/plugin-log";
import { showMainWindowAsync, getConfig } from "./command";

// #region tauri_log

const loggerAattach = async () => {
  // 前端控制台看到后端 rust 打印的日志
  if (import.meta.env.DEV) {
    const detach = await attachConsole();
    return detach;
  }
  return () => {};
};

export const loggerSetup = () => {
  let unlisten: (() => void) | undefined;
  loggerAattach().then((detach) => {
    unlisten = detach;
  });

  return () => {
    unlisten?.();
  };
};

// #endregion

// #region near_native

const EDIT_SHORTCUT_KEYS = new Set([
  "KeyA",
  "KeyC",
  "KeyV",
  "KeyX",
  "KeyY",
  "KeyZ",
]);

const isBrowserShortcut = (e: KeyboardEvent) => {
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

export const nearNativeSetup = () => {
  // 禁用 Alt 菜单栏与浏览器快捷键，只放行编辑类组合
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing) return;
    if (isBrowserShortcut(e)) e.preventDefault();
  };
  window.addEventListener("keydown", onKeyDown);

  // 禁用右键菜单
  const onCtxMenu = (e: PointerEvent) => e.preventDefault();
  window.addEventListener("contextmenu", onCtxMenu);

  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 1 || e.button === 3 || e.button === 4) e.preventDefault();
  };
  window.addEventListener("mousedown", onMouseDown);
  window.addEventListener("auxclick", onMouseDown);

  const onDrag = (e: Event) => e.preventDefault();
  window.addEventListener("dragstart", onDrag);
  window.addEventListener("dragover", onDrag);
  window.addEventListener("drop", onDrag);

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("contextmenu", onCtxMenu);
    window.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("auxclick", onMouseDown);
    window.removeEventListener("dragstart", onDrag);
    window.removeEventListener("dragover", onDrag);
    window.removeEventListener("drop", onDrag);
  };
};

// #endregion

// #region theme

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

export const themeSetup = () => {
  const params = new URLSearchParams(window.location.search);
  const show = params.get("show");

  getConfig()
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
        showMainWindowAsync();
      }
    });
};

// #endregion
