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
      className="group relative mx-2 flex h-14 w-[clac(100%-1rem)] cursor-pointer flex-row items-center justify-center ds-round px-2 hover:ds-card hover:bg-ds-tertiaryctn-hover active:ds-card active:bg-ds-tertiaryctn-press data-highlight:ds-card data-highlight:bg-ds-primaryctn data-highlight:hover:ds-card data-highlight:hover:bg-ds-tertiaryctn-hover data-highlight:active:ds-card data-highlight:active:bg-ds-tertiaryctn-press"
    >
      <div className="mr-2 h-8 w-8 shrink-0 group-hover:text-ds-ontertiaryctn! group-data-highlight:text-ds-onprimaryctn">
        {iconSvg}
      </div>
      {/* min-w-0 允许压缩的比内容小; mask 内容渐隐遮罩; */}
      <div className="min-w-0 grow mask-r-from-[calc(100%-1.5em)]">
        <div className="overflow-hidden text-xl leading-tight whitespace-nowrap group-hover:text-ds-ontertiaryctn! group-data-highlight:text-2xl group-data-highlight:text-ds-onprimaryctn">
          {itemData.name}
        </div>
        {selected ? (
          <div className="overflow-hidden font-mono text-base leading-tight whitespace-nowrap text-ds-onsurfacev">
            {itemData.desc}
          </div>
        ) : (
          <></>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-center text-2xl group-hover:text-ds-ontertiaryctn! group-data-highlight:text-ds-onprimaryctn">
        {actionL}
        {actionEle}
        {actionR}
      </div>
      <div className="absolute bottom-0 left-2 h-px w-[calc(100%-1rem)] bg-linear-to-r from-ds-outlinev/30 via-transparent to-ds-outlinev/30"></div>
    </div>
  );
});
