import { invoke } from "@tauri-apps/api/core";
import { warn } from "@tauri-apps/plugin-log";
import { Config } from "./config";

export const getConfig = async () => (await invoke("get_config")) as Config;

export const showMainWindowAsync = () => {
  invoke("show_main_window_cmd").catch((e) => {
    void warn(`show_main_window_cmd failed: ${e}`);
  });
};
