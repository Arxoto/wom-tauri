import { useEffect, useState } from "react";
import "./App.css";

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

export const WINDOW_EFFECTS = ["Solid", "Acrylic", "Mica", "Tabbed", "Vibrancy"] as const;

export type WindowEffect = (typeof WINDOW_EFFECTS)[number];

export const isWindowEffect = (v: unknown): v is WindowEffect =>
  (WINDOW_EFFECTS as readonly unknown[]).includes(v);

export const toWindowEffect = (v: unknown): WindowEffect | undefined =>
  isWindowEffect(v) ? v : undefined;

export const toWindowEffectDefault = (v: unknown): WindowEffect =>
  toWindowEffect(v) ?? "Solid";

const EFFECT_BG: Record<WindowEffect, string | undefined> = {
  Solid: undefined,
  Tabbed: "#0000",
  Mica: "#0000",
  Acrylic: "#fff9",
  Vibrancy: "#0000",
};

const App = () => {
  useEffect(set_near_native);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const effectStr = params.get("effect");
    console.log("WindowEffect", effectStr);
    const effect = toWindowEffectDefault(effectStr);
    const bg = EFFECT_BG[effect];
    // 运行时修改背景色
    if (bg) {
      document.documentElement.style.setProperty("--color-app-bg", bg);
    }
  }, []);

  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  const greet = async () => {
    setGreetMsg(name);
  };

  return (
    <main className="m-0 flex flex-col justify-center p-10">
      {/* `src-tauri\capabilities\default.json` 字段 "permissions" 增加 "core:window:allow-start-dragging" */}
      <h1
        data-tauri-drag-region
        className="cursor-grab text-center active:cursor-grabbing"
      >
        drag this to move Window
      </h1>

      <div className="flex justify-center p-1">
        <img
          src="/w.svg"
          className="h-30 drop-shadow-md drop-shadow-blue-300 transition hover:drop-shadow-lg hover:drop-shadow-blue-400"
          alt="W logo"
        />
      </div>

      <form
        className="flex justify-center"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          id="greet-input"
          className="mx-4 rounded-lg border border-gray-50 bg-white px-3 py-2 shadow-sm"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg border border-gray-50 bg-white px-3 py-2 shadow-sm hover:shadow-md active:bg-gray-50"
        >
          Greet
        </button>
      </form>
      <p className="p-5 text-center">{greetMsg}</p>
    </main>
  );
};

export default App;
