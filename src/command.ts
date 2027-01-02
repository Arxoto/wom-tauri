import { invoke } from "@tauri-apps/api/core";
import { error, warn } from "@tauri-apps/plugin-log";
import {
  Config,
  convertPluginItem,
  convertPluginItemMetadata,
  PluginItemDisplay,
  PluginItemId,
  PluginItemMetadataFix,
  PluginItemMetadataOri,
  SearchResultMerged,
  StatChanged,
} from "./datatypes";

export const getConfig = async () => (await invoke("get_config")) as Config;

export const showMainWindowAsync = () => {
  invoke("show_main_window_cmd").catch((e) => {
    void warn(`show_main_window_cmd failed: ${e}`);
  });
};

export const genMetadata = async () => {
  try {
    const ll = (await invoke("gen_metadata")) as
      PluginItemMetadataOri[][] | null;
    return ll?.map((l) => l.map((i) => convertPluginItemMetadata(i)));
  } catch (err) {
    void error(`invoke genMetadata failed, ${err}`);
    return undefined;
  }
};

export const search = async (kInput: string) => {
  try {
    const data = await invoke("search", { kInput });
    return data as SearchResultMerged;
  } catch (err) {
    void error(`invoke search failed, ${err}`);
    return null;
  }
};

export const getItemData = async (
  id: PluginItemId,
  metadata: PluginItemMetadataFix[][],
) => {
  try {
    const data: PluginItemDisplay | null = await invoke("get_item_display", {
      id,
    });

    return data ? convertPluginItem(data, metadata) : null;
  } catch (err) {
    void error(`invoke getItemData failed, ${err}`);
    return null;
  }
};

export const execute = async (
  id: PluginItemId,
  action: string,
  input: string,
) => {
  void warn(`execute: id ${id}, action ${action}, input ${input}`);
  // try {
  //   const data: StatChanged = await invoke("execute", { id, action, input });
  //   return data[0];
  // } catch (err) {
  //   void error(`invoke execute failed, ${err}`);
  //   return null;
  // }
};
