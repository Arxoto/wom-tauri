import { invoke } from "@tauri-apps/api/core";
import { warn } from "@tauri-apps/plugin-log";
import { Config } from "./config";

export const get_config = async () => (await invoke("get_config")) as Config;

export const async_show_main_window = () => {
  invoke("show_main_window_cmd").catch((e) => {
    void warn(`show_main_window_cmd failed: ${e}`);
  });
};
