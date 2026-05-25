use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};

const DEFAULT_GRPC_PORT: u16 = 50051;
const DEFAULT_SYNC_INTERVAL_SECS: u64 = 300;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DaemonConfig {
    #[serde(default = "default_grpc_port")]
    pub grpc_port: u16,
    #[serde(default = "default_sync_interval_secs")]
    pub sync_interval_secs: u64,
    #[serde(default)]
    pub auto_start: bool,
}

impl Default for DaemonConfig {
    fn default() -> Self {
        Self {
            grpc_port: DEFAULT_GRPC_PORT,
            sync_interval_secs: DEFAULT_SYNC_INTERVAL_SECS,
            auto_start: false,
        }
    }
}

impl DaemonConfig {
    pub fn load_or_create(config_path: Option<&Path>) -> Result<(Self, PathBuf)> {
        let path = config_path
            .map(PathBuf::from)
            .unwrap_or_else(default_config_path);

        if !path.exists() {
            let cfg = Self::default();
            save_to_path(&cfg, &path)?;
            return Ok((cfg, path));
        }

        let raw = fs::read_to_string(&path)
            .with_context(|| format!("read config file {}", path.display()))?;
        let cfg: Self = toml::from_str(&raw)
            .with_context(|| format!("parse TOML config {}", path.display()))?;
        Ok((cfg, path))
    }
}

fn save_to_path(config: &DaemonConfig, path: &Path) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .with_context(|| format!("create config directory {}", parent.display()))?;
    }

    let contents = toml::to_string_pretty(config).context("serialize default daemon config")?;
    fs::write(path, contents).with_context(|| format!("write config file {}", path.display()))
}

fn default_grpc_port() -> u16 {
    DEFAULT_GRPC_PORT
}

fn default_sync_interval_secs() -> u64 {
    DEFAULT_SYNC_INTERVAL_SECS
}

pub fn openmacro_home_dir() -> PathBuf {
    dirs::home_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join(".openmacro")
}

pub fn default_config_path() -> PathBuf {
    openmacro_home_dir().join("config.toml")
}
