import { Dispatch, SetStateAction } from "react";

/**
 * 性能优化
 * - 选中的 item 和 action 作为状态单独提取出来，这样状态改变时不会导致整个 Item 列表重新执行 render
 * - Item 组件用 React.memo 封装，避免没有改变的 item 重新执行 render
 * - 依赖 items 的派生变量用 useMemo 封装
 */
export interface ItemData {
  innerType: string;
  name: string;
  desc: string;
  actions: readonly string[];
  actionIndex: number;
}

export interface SearchedCache {
  inputKey: string;
  searchResult: { list: ItemData[] };
}

export interface ItemsState {
  searched: SearchedCache | null;
  selection: number;
}

const exampleActions: ItemData[] = [
  {
    innerType: "Web",
    name: "gg",
    desc: "http://example.com",
    actions: ["Open", "Copy"],
    actionIndex: 0,
  },
  {
    innerType: "Snip",
    name: "sss",
    desc: "qweqweqweqwewwwww =======================================================================",
    actions: ["Open"],
    actionIndex: 0,
  },
  {
    innerType: "Scan",
    name: "请问请问",
    desc: "dddddddddddddd",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 1,
  },
  {
    innerType: "Scan",
    name: "qqqqq",
    desc: "阿松大阿松大阿松大",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 2,
  },
  {
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx",
    actions: ["??"],
    actionIndex: 0,
  },
  {
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx ---------------------------------------------------------------------------------",
    actions: ["======"],
    actionIndex: 0,
  },
];

export const ITEMS_STATE_DEFAULT: ItemsState = {
  // searched: null,
  searched: {
    inputKey: "",
    searchResult: {
      // list: exampleActions,
      list: [...exampleActions, ...exampleActions, ...exampleActions],
    },
  },
  selection: 0,
};

// #region update-selection-item-action

type ItemsStateSetter = Dispatch<SetStateAction<ItemsState>>;

export const selectPrevItem = (setItemsState: ItemsStateSetter) => {
  setItemsState((s) => {
    if (!s.searched) return s;

    const selection = Math.max(0, s.selection - 1);
    if (selection === s.selection) return s;

    const newState: ItemsState = {
      ...s,
      selection,
    };
    return newState;
  });
};

export const selectNextItem = (setItemsState: ItemsStateSetter) => {
  setItemsState((s) => {
    if (!s.searched) return s;

    const len = s.searched.searchResult.list.length;
    const selection = Math.min(len - 1, s.selection + 1);
    if (selection === s.selection) return s;

    const newState: ItemsState = {
      ...s,
      selection,
    };
    return newState;
  });
};

export const selectPrevAction = (setItemsState: ItemsStateSetter) => {
  setItemsState((s) => {
    if (!s.searched) return s;

    const selection = s.selection;
    const list = s.searched.searchResult.list;
    const item: ItemData | undefined = list[selection];
    if (!item) return s;

    const actionIndex = Math.max(0, item.actionIndex - 1);
    if (actionIndex === item.actionIndex) return s;

    const newList = list.slice();
    newList[selection] = { ...item, actionIndex };

    const newState: ItemsState = {
      ...s,
      searched: {
        ...s.searched,
        searchResult: {
          ...s.searched.searchResult,
          list: newList,
        },
      },
    };
    return newState;
  });
};

export const selectNextAction = (setItemsState: ItemsStateSetter) => {
  setItemsState((s) => {
    if (!s.searched) return s;

    const selection = s.selection;
    const list = s.searched.searchResult.list;
    const item: ItemData | undefined = list[selection];
    if (!item) return s;

    const len = item.actions.length;
    const actionIndex = Math.min(len - 1, item.actionIndex + 1);
    if (actionIndex === item.actionIndex) return s;

    const newList = list.slice();
    newList[selection] = { ...item, actionIndex };

    const newState: ItemsState = {
      ...s,
      searched: {
        ...s.searched,
        searchResult: {
          ...s.searched.searchResult,
          list: newList,
        },
      },
    };
    return newState;
  });
};

// #endregion
