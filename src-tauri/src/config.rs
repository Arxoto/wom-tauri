use std::sync::Mutex;

use anyhow::Result;
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use wom_core::runner_helper::{
    load_config_with_default, overwrite_config_file, wom_config_json_path,
};

const PREFIX_TAG: &str = "tauri";

#[inline]
pub const fn get_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}

/// 需要传给前端，因此序列化用小驼峰
#[derive(Debug, Clone, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Config {
    /// 不允许缺省
    version: String,

    #[serde(default)]
    pub launcher_manifest: String,

    #[serde(default)]
    pub field_split_tag: Option<String>,
    #[serde(default)]
    pub param_placeholder_tag: Option<String>,

    #[serde(default)]
    pub window_follow_cursor: bool,

    #[serde(default)]
    pub window_effect: String,
    #[serde(default)]
    pub font_size: Option<String>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            version: get_version().to_owned(),
            launcher_manifest: Default::default(),
            field_split_tag: Default::default(),
            param_placeholder_tag: Default::default(),
            window_follow_cursor: true,
            window_effect: Default::default(),
            font_size: None,
        }
    }
}

pub fn load_config() -> Result<Config> {
    let config_file = wom_config_json_path(PREFIX_TAG)?;
    let mut config: Config = load_config_with_default(&config_file)?;

    if config.version != get_version() {
        // 版本升级时自动填充新配置的默认值
        config.version = get_version().to_owned();
        overwrite_config_file(&config_file, &config)?;
    }
    Ok(config)
}

pub struct ConfigStat(pub Mutex<Config>);

impl ConfigStat {
    pub fn new(config: Config) -> Self {
        Self(Mutex::new(config))
    }

    pub fn with<R>(&self, f: impl FnOnce(&Config) -> R) -> R {
        f(&self.0.lock().unwrap())
    }

    // pub fn reset(&self, config: Config) {
    //     let mut guard = self.0.lock().unwrap_or_else(|e| e.into_inner());
    //     *guard = config;
    // }
}

#[tauri::command]
pub fn get_config(app: AppHandle) -> Config {
    let conf_stat = app.state::<ConfigStat>();
    conf_stat.with(|conf| conf.clone())
}
