import { IconDown, IconLeft, IconRight, IconUp } from "./IconHint";

export const Tail = () => {
  const triggerMsg = "复制路径";
  return (
    <div className="flex w-full flex-row items-center justify-between bg-ds-surfaceh px-3 pb-0.5 text-base">
      <div>ESC 退出界面</div>
      <div>Enter {triggerMsg}</div>
      <div className="flex flex-row items-center">
        <IconLeft></IconLeft>
        <IconUp></IconUp>
        <IconDown></IconDown>
        <IconRight></IconRight>
        <span>选中条目</span>
      </div>
    </div>
  );
};
