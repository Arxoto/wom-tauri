import { Dispatch, SetStateAction } from "react";
import { PluginItemMetadataFix } from "../datatypes";
import { genMetadata } from "../command";

let pluginMetadata: PluginItemMetadataFix[][] | undefined = undefined;

// todo 用【前端查询-注册监听-再次查询】的方式
export const setupPluginMetadata = async () => {
  if (pluginMetadata) {
    return;
  }
  const md = await genMetadata();
  if (!pluginMetadata) {
    pluginMetadata = md;
  }
};

export const getPluginMetadata = ():
  ReadonlyArray<ReadonlyArray<Readonly<PluginItemMetadataFix>>> | undefined =>
  pluginMetadata;

export interface ItemData {
  pluginId: number;
  innerId: number;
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
    pluginId: 0,
    innerId: 0,
    innerType: "Web",
    name: "gg",
    desc: "http://example.com",
    actions: ["Open", "Copy"],
    actionIndex: 0,
  },
  {
    pluginId: 0,
    innerId: 0,
    innerType: "Snip",
    name: "sss",
    desc: "qweqweqweqwewwwww =======================================================================",
    actions: ["Open"],
    actionIndex: 0,
  },
  {
    pluginId: 0,
    innerId: 0,
    innerType: "Scan",
    name: "请问请问",
    desc: "dddddddddddddd",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 1,
  },
  {
    pluginId: 0,
    innerId: 0,
    innerType: "Scan",
    name: "qqqqq",
    desc: "阿松大阿松大阿松大",
    actions: ["Open", "Reveal", "Copy"],
    actionIndex: 2,
  },
  {
    pluginId: 0,
    innerId: 0,
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx",
    actions: ["??"],
    actionIndex: 0,
  },
  {
    pluginId: 0,
    innerId: 0,
    innerType: "??",
    name: "zzzzzzzzzzzzzzzzz",
    desc: "xxxxxxxxxxx ---------------------------------------------------------------------------------",
    actions: ["======"],
    actionIndex: 0,
  },
];

const genItemList = (): ItemData[] => {
  let i = -1;
  // const list = exampleActions;
  const list = [...exampleActions, ...exampleActions, ...exampleActions];
  return list.map((it) => {
    i++;
    return { ...it, innerId: i };
  });
};

export const ITEMS_STATE_DEFAULT: ItemsState = {
  // searched: null,
  searched: {
    inputKey: "",
    searchResult: {
      list: genItemList(),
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
