use std::{path::PathBuf, sync::Mutex};

use anyhow::Result;
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use wom_core::{
    launcher::LauncherRuntime,
    runner_helper::{
        load_config_with_default, overwrite_config_file, wom_config_json_path,
        wom_launcher_manifest_path,
    },
};

const PREFIX_TAG: &str = "tauri";

#[inline]
pub const fn get_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}

/// 需要传给前端，因此序列化用小驼峰
#[derive(Debug, Default, Clone, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FrontendConfig {
    /// 枚举值 [`crate::window_util::Theme`]
    #[serde(default)]
    pub theme: String,
    /// 枚举值 [`crate::window_util::WindowEffect`]
    #[serde(default)]
    pub window_effect: String,
    /// 符合 css 格式
    #[serde(default)]
    pub font_size: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize, Serialize)]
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

    /// 前端需要用到的配置
    #[serde(default)]
    pub frontend: FrontendConfig,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            version: get_version().to_owned(),
            launcher_manifest: Default::default(),
            field_split_tag: Default::default(),
            param_placeholder_tag: Default::default(),
            window_follow_cursor: true,
            frontend: Default::default(),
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

impl Config {
    pub fn gen_runtime(&self) -> LauncherRuntime {
        LauncherRuntime {
            field_split_tag: self.field_split_tag.clone(),
            param_placeholder_tag: self.param_placeholder_tag.clone(),
        }
    }

    pub fn get_launcher_manifest_path(&self) -> Result<PathBuf> {
        if self.launcher_manifest.is_empty() {
            Ok(wom_launcher_manifest_path(PREFIX_TAG)?)
        } else {
            Ok(PathBuf::from(self.launcher_manifest.clone()))
        }
    }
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
pub fn get_config(app: AppHandle) -> FrontendConfig {
    let conf_stat = app.state::<ConfigStat>();
    conf_stat.with(|conf| conf.frontend.clone())
}
