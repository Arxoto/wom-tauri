import {
  getActionIconFn,
  IconMoveEmpty,
  IconMoveLeft,
  IconMoveRight,
} from "./IconAction";
import { getTypeIconFn, IconError } from "./IconType";

export interface ItemData {
  innerType: string;
  name: string;
  desc: string;
  actions: readonly string[];
  actionIndex: number;
}

export const Item = ({ itemData }: { itemData: ItemData }) => {
  const iconSvg = (getTypeIconFn(itemData.innerType) ?? IconError)();

  const actionL = itemData.actionIndex > 0 ? IconMoveLeft() : IconMoveEmpty();
  const actionR =
    itemData.actionIndex < itemData.actions.length - 1
      ? IconMoveRight()
      : IconMoveEmpty();
  const actionName = itemData.actions[itemData.actionIndex];
  const actionEle = getActionIconFn(actionName)?.() ?? actionName;

  return (
    <div className="relative flex w-full flex-row items-center justify-center px-2 pb-0.5">
      <div className="mr-2 shrink-0">{iconSvg}</div>
      {/* min-w-0 允许压缩的比内容小 */}
      <div className="min-w-0 grow mask-r-from-[calc(100%-1.5em)]">
        <div className="overflow-hidden text-xl leading-snug whitespace-nowrap">
          {itemData.name}
        </div>
        <div className="overflow-hidden text-base leading-tight whitespace-nowrap text-gray-500">
          {itemData.desc}
        </div>
      </div>
      <div className="shrink-0 text-2xl">
        {actionL}
        {actionEle}
        {actionR}
      </div>
      <div className="absolute bottom-0 left-0 h-px w-full bg-linear-to-r from-gray-200/50 via-transparent to-gray-200/50"></div>
    </div>
  );
};
