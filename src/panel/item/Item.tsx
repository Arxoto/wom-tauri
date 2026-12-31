import React, { useEffect, useRef } from "react";
import { ItemData } from "../../ctx/ctx";
import {
  getActionIconFn,
  IconMoveEmpty,
  IconMoveLeft,
  IconMoveRight,
} from "./IconAction";
import { getTypeIconFn, IconError } from "./IconType";

const SCROLL_PARAM: ScrollIntoViewOptions = {
  behavior: "smooth",
  block: "nearest",
  inline: "center",
};

interface Props {
  selected: boolean;
  itemData: ItemData;
}

/**
 * 使用 react-devtools 验证过，不加 `React.memo` 在切换选中时会导致整个 ItemList 重新执行 render
 *
 * 内部的 useEffect 依赖的是 props 里的变量，所以和 `React.memo` 兼容
 */
export const Item = React.memo(({ selected, itemData }: Props) => {
  const iconSvg = (getTypeIconFn(itemData.innerType) ?? IconError)();

  const actionL = itemData.actionIndex > 0 ? IconMoveLeft() : IconMoveEmpty();
  const actionR =
    itemData.actionIndex < itemData.actions.length - 1
      ? IconMoveRight()
      : IconMoveEmpty();
  const actionName = itemData.actions[itemData.actionIndex];
  const actionEle = getActionIconFn(actionName)?.() ?? actionName;

  const itemRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (selected) {
      itemRef.current?.scrollIntoView(SCROLL_PARAM);
    }
  }, [selected]);

  return (
    <div
      ref={itemRef}
      data-highlight={selected || undefined}
      className="group relative flex w-full flex-row items-center justify-center px-2 pb-0.5 data-highlight:bg-highlight-bg"
    >
      <div className="mr-2 shrink-0 group-data-highlight:text-highlight-fg">{iconSvg}</div>
      {/* min-w-0 允许压缩的比内容小 */}
      <div className="min-w-0 grow mask-r-from-[calc(100%-1.5em)]">
        <div className="overflow-hidden text-xl leading-snug whitespace-nowrap text-shadow-none group-data-highlight:text-highlight-ft group-data-highlight:text-shadow-xs group-data-highlight:text-shadow-highlight-fs">
          {itemData.name}
        </div>
        <div className="overflow-hidden text-base leading-tight whitespace-nowrap text-minor-d group-data-highlight:text-highlight-fg">
          {itemData.desc}
        </div>
      </div>
      <div className="shrink-0 text-2xl group-data-highlight:text-highlight-fg">
        {actionL}
        {actionEle}
        {actionR}
      </div>
      <div className="absolute bottom-0 left-0 h-px w-full bg-linear-to-r from-line-d/50 via-transparent to-line-d/50"></div>
    </div>
  );
});
