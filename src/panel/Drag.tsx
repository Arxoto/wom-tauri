export const Drag = () => {
  // `src-tauri\capabilities\default.json` 字段 "permissions" 增加 "core:window:allow-start-dragging"
  return (
    <div
      data-tauri-drag-region="deep"
      className="m-px flex cursor-grab flex-row items-center justify-center gap-0.5 active:cursor-grabbing"
    >
      <span className="h-1 w-1 rounded-[50%] bg-ds-outlinev"></span>
      <span className="h-2 w-2 rounded-[50%] bg-ds-outlinev"></span>
      <span className="h-1.5 w-1.5 rounded-[50%] bg-ds-outlinev"></span>
    </div>
  );
};
