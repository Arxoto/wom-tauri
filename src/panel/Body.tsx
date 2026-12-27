import { useContext } from "react";
import { Item } from "./item/Item";
import { ItemsStateCtx } from "../ctx/Interaction";
import { ItemData } from "../ctx/ctx";

const EMPTY_LIST: ItemData[] = [];

const getItemKey = (it: ItemData): string => `${it.pluginId}:${it.innerId}`;

/**
 * item list 只会有两种操作
 * - append - key 使用 index 安全
 * - 重新赋值 - 当 key 和 type 不变时，仍然重新执行 render ，但所有挂在组件实例上、跨 render 保留的东西可能会错位
 *   - 非受控状态会错位: `input/textarea/video/audio/iframe/canvas`, `focus/selection`
 *   - 若纯展示，无 state/effect/ref ，无 CSS 动画，则基本安全的
 *
 * 综合考虑选择 id 作为 key 而不是 index
 */
export const Body = () => {
  const itemsState = useContext(ItemsStateCtx);
  const selection = itemsState.selection;
  const ll = itemsState.searched?.searchResult.list ?? EMPTY_LIST;

  return (
    <div className="h-full w-full overflow-x-hidden overflow-y-auto">
      {ll.map((item, index) => (
        <Item
          key={getItemKey(item)}
          selected={index === selection}
          itemData={item}
        ></Item>
      ))}
    </div>
  );
};
