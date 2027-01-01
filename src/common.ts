import { attachConsole, info } from "@tauri-apps/plugin-log";
import { showMainWindowAsync, getConfig } from "./command";

// #region tauri_log

/*
不再放在 useEffect 中使用。
因为 react 严格模式下会连续执行两次，先两次 attach ，再触发一次 detach 。
但是中间若有日志尝试打印，并在 detach 后才到达前端，则会引发报错（几乎必然触发）。
代价是要求 attachConsole 必须是全局行为；对单元测试不友好；热模块替换时卸载方式与 Vite 绑定。
*/
if (import.meta.env.DEV) {
  // 前端控制台看到后端 rust 打印的日志
  const detach = await attachConsole();
  // 热模块替换时，利用 Vite 的 HMR API 进行清理
  import.meta.hot?.dispose(() => detach());
}

// const loggerAattach = async () => {
//   if (import.meta.env.DEV) {
//     const detach = await attachConsole();
//     return detach;
//   }
//   return () => {};
// };

// export const loggerSetup = () => {
//   let unlisten: (() => void) | undefined;
//   let cleared = false;

//   loggerAattach().then((detach) => {
//     if (cleared) {
//       detach();
//     } else {
//       unlisten = detach;
//     }
//   });

//   return () => {
//     cleared = true;
//     unlisten?.();
//   };
// };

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

// #region effect_and_theme

/** config theme */
const THEMES = ["Light", "Dark", "System"] as const;

type Theme = (typeof THEMES)[number];

const isTheme = (v: string): v is Theme =>
  (THEMES as readonly string[]).includes(v);

const toThemeDefault = (v: string): Theme => (isTheme(v) ? v : "System");

/** config windowEffect */
const WINDOW_EFFECTS = [
  "Solid",
  "Acrylic",
  "Mica",
  "Tabbed",
  "Vibrancy",
] as const;

type WindowEffect = (typeof WINDOW_EFFECTS)[number];

const isWindowEffect = (v: unknown): v is WindowEffect =>
  (WINDOW_EFFECTS as readonly unknown[]).includes(v);

const toWindowEffect = (v: unknown): WindowEffect | undefined =>
  isWindowEffect(v) ? v : undefined;

const toWindowEffectDefault = (v: unknown): WindowEffect =>
  toWindowEffect(v) ?? "Solid";

/** config style */
type Style = "m3" | "f2" | "gl";

const EFFECT_STYLE_MAP: Record<WindowEffect, Style> = {
  Solid: "m3",
  Acrylic: "gl",
  Mica: "f2",
  Tabbed: "f2",
  Vibrancy: "gl",
};

export const themeSetup = () => {
  const params = new URLSearchParams(window.location.search);
  const show = params.get("show");

  getConfig()
    .then((conf) => {
      const effect: WindowEffect = toWindowEffectDefault(conf.windowEffect);
      /// 亚克力跟随系统主题
      const theme: Theme =
        effect === "Acrylic" ? "System" : toThemeDefault(conf.theme);
      const style = EFFECT_STYLE_MAP[effect];
      info(`use theme ${theme}, style ${style}, effect ${effect}`);
      // console.log(`use theme ${theme}, style ${style}, effect ${effect}`);

      document.documentElement.dataset.style = style;

      const root = document.documentElement;
      root.classList.remove(...THEMES.map((s) => s.toLowerCase()));
      root.classList.add(theme.toLowerCase());

      const fontSize = conf.fontSize;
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
