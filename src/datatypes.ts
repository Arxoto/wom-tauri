import { ItemData } from "./ctx/ctx";

/**
 * 同后端的 FrontendConfig
 */
export interface Config {
  theme: string;
  windowEffect: string;
  fontSize: string | null;
}

export type PluginItemMetadataOri = [string, string[]];
export type PluginItemMetadataFix = {
  innerType: string;
  actionList: string[];
};
export const convertPluginItemMetadata = (
  v: PluginItemMetadataOri,
): PluginItemMetadataFix => ({
  innerType: v[0],
  actionList: v[1],
});

export type PluginItemId = {
  plugin_id: number;
  inner_id: number;
};

export type SearchResultMerged = {
  list: PluginItemId[];
  start_eq: number;
  start_starts_with: number;
  start_contains: number;
  start_match: number;
};

export type PluginItemDisplay = {
  plugin_id: number;
  inner_id: number;
  inner_type: number | string;
  name: string;
  desc: string;
  actions: number | string[];
};
export const convertPluginItem = (
  v: PluginItemDisplay,
  metadata: PluginItemMetadataFix[][],
): ItemData => {
  const pluginId = v.plugin_id;
  const innerId = v.inner_id;
  const innerType =
    typeof v.inner_type === "number"
      ? metadata[pluginId][v.inner_type].innerType
      : v.inner_type;
  const actions =
    typeof v.actions === "number"
      ? metadata[pluginId][v.actions].actionList
      : v.actions;

  return {
    pluginId,
    innerId,
    innerType,
    name: v.name,
    desc: v.desc,
    actions,
    actionIndex: 0,
  };
};

export type StatChanged = [boolean];
