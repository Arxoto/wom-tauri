import { useContext } from "react";
import { Item } from "./item/Item";
import { ItemsStateCtx } from "../ctx/Interaction";
import { ItemData } from "../ctx/ctx";

const EMPTY_LIST: ItemData[] = [];

/**
 * item list 只会有两种操作
 * - append - key 使用 index 安全
 * - 重新赋值 - 因为 Item 仅用来做展示，无 state/effect/ref ，因此同样安全
 */
export const Body = () => {
  const itemsState = useContext(ItemsStateCtx);
  const selection = itemsState.selection;
  const ll = itemsState.searched?.searchResult.list ?? EMPTY_LIST;

  return (
    <div className="h-full w-full overflow-x-hidden overflow-y-auto">
      {ll.map((item, index) => (
        <Item key={index} selected={index === selection} itemData={item}></Item>
      ))}
    </div>
  );
};
