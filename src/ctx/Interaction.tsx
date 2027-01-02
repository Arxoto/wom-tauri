import { createContext, useEffect, useEffectEvent, useState } from "react";
import {
  ITEMS_STATE_DEFAULT,
  ItemsState,
  selectNextAction,
  selectNextItem,
  selectPrevAction,
  selectPrevItem,
} from "./ctx";

/** `useContext()` 获得状态而无需显示声明 */
export const ItemsStateCtx = createContext(ITEMS_STATE_DEFAULT);

type SetItemsState = React.Dispatch<React.SetStateAction<ItemsState>>;
export const ItemsDispatchCtx = createContext<SetItemsState | undefined>(
  undefined,
);

interface Props {
  children: React.ReactNode;
}

/**
 * `createContext` 避免显式声明状态依赖。
 * `useEffectEvent` 始终捕获最新的外部变量，但是返回值不变，防止无意义的执行 render 。
 *
 * 关于 `event.keyCode === 229`:
 * - 部分平台的 isComposing 行为 **在较新版本中** 仍未完全符合预期
 * - 因此加上 keyCode 保底判断（即便他已经被废弃）
 */
export const ItemsInteraction = ({ children }: Props) => {
  // set 函数是引用稳定的，直接传给 Ctx 即可
  const [itemsState, setItemsState] = useState(ITEMS_STATE_DEFAULT);

  const on_key_down = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229) return;

    if (event.key === "Tab") {
      if (event.shiftKey) {
        selectPrevItem(setItemsState);
      } else {
        selectNextItem(setItemsState);
      }
      event.preventDefault();
      return;
    }

    switch (event.key) {
      case "ArrowUp":
        selectPrevItem(setItemsState);
        // 防止触发滚动轴上下移动
        event.preventDefault();
        break;
      case "ArrowDown":
        selectNextItem(setItemsState);
        // 防止触发滚动轴上下移动
        event.preventDefault();
        break;
      case "ArrowLeft":
        selectPrevAction(setItemsState);
        // 允许同时切换 input 光标
        break;
      case "ArrowRight":
        selectNextAction(setItemsState);
        // 允许同时切换 input 光标
        break;
      case "Enter":
        // todo
        break;
      default:
        break;
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", on_key_down, true);
    return () => window.removeEventListener("keydown", on_key_down, true);
  }, []);

  return (
    <ItemsStateCtx value={itemsState}>
      <ItemsDispatchCtx value={setItemsState}>{children}</ItemsDispatchCtx>
    </ItemsStateCtx>
  );
};
