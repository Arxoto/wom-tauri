export const Drag = () => {
  // `src-tauri\capabilities\default.json` 字段 "permissions" 增加 "core:window:allow-start-dragging"
  return (
    <div
      data-tauri-drag-region="deep"
      className="flex cursor-grab flex-row items-center justify-center gap-0.5 py-px active:cursor-grabbing"
    >
      <span className="h-1 w-1 rounded-full bg-ds-outlinev"></span>
      <span className="h-2 w-2 rounded-full bg-ds-outlinev"></span>
      <span className="h-1.5 w-1.5 rounded-full bg-ds-outlinev"></span>
    </div>
  );
};
