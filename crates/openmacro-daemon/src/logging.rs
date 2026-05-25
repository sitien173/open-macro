use anyhow::{Context, Result};
use tracing_appender::rolling::{RollingFileAppender, Rotation};
use tracing_subscriber::fmt::writer::BoxMakeWriter;
use tracing_subscriber::{fmt, EnvFilter};

use crate::config::openmacro_home_dir;

pub fn init_logging(verbose: bool) -> Result<()> {
    let log_dir = openmacro_home_dir().join("logs");
    std::fs::create_dir_all(&log_dir)
        .with_context(|| format!("create log directory {}", log_dir.display()))?;

    let appender: RollingFileAppender = tracing_appender::rolling::Builder::new()
        .rotation(Rotation::DAILY)
        .filename_prefix("daemon")
        .filename_suffix(".log")
        .build(log_dir)
        .context("create daily rolling file appender")?;

    let level = if verbose { "debug" } else { "info" };
    let env_filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new(level));

    fmt()
        .with_env_filter(env_filter)
        .with_ansi(false)
        .with_writer(BoxMakeWriter::new(appender))
        .try_init()
        .map_err(|e| anyhow::anyhow!(e))
        .context("initialize tracing subscriber")?;

    Ok(())
}
