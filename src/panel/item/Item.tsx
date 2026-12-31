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
      className="group relative mx-2 flex h-12 w-[clac(100%-1rem)] cursor-pointer flex-row items-center justify-center rounded-md px-2 pb-0.5 hover:bg-ds-tertiaryctn active:bg-ds-tertiaryctn-press data-highlight:bg-ds-primaryctn"
    >
      <div className="mr-2 h-8 w-8 shrink-0 group-hover:text-ds-ontertiaryctn group-data-highlight:text-ds-onprimaryctn">
        {iconSvg}
      </div>
      {/* min-w-0 允许压缩的比内容小; mask 内容渐隐遮罩; */}
      <div className="min-w-0 grow mask-r-from-[calc(100%-1.5em)]">
        <div className="overflow-hidden text-xl leading-tight whitespace-nowrap group-hover:text-ds-ontertiaryctn group-data-highlight:text-ds-onprimaryctn">
          {itemData.name}
        </div>
        {selected ? (
          <div className="overflow-hidden text-base leading-tight whitespace-nowrap group-hover:text-ds-ontertiaryctn group-data-highlight:text-ds-onprimaryctn">
            {itemData.desc}
          </div>
        ) : (
          <></>
        )}
      </div>
      <div className="shrink-0 text-2xl group-hover:text-ds-ontertiaryctn group-data-highlight:text-ds-onprimaryctn">
        {actionL}
        {actionEle}
        {actionR}
      </div>
      <div className="from-ds-outlinev/30 to-ds-outlinev/30 absolute bottom-0 left-0 h-px w-full bg-linear-to-r via-transparent"></div>
    </div>
  );
});
