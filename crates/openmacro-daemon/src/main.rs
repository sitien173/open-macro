mod autostart;
mod config;
mod logging;

use std::net::SocketAddr;
use std::path::PathBuf;
use std::time::Duration;

use anyhow::{Context, Result};
use clap::Parser;
use openmacro_core::run_engine;
use openmacro_core::store::db::SnippetStore;
use openmacro_grpc::server::OpenMacroGrpcServer;

use crate::autostart::sync_autostart;
use crate::config::DaemonConfig;
use crate::logging::init_logging;

#[derive(Debug, Parser)]
#[command(name = "openmacro-daemon", about = "OpenMacro background daemon")]
struct Cli {
    #[arg(long)]
    port: Option<u16>,
    #[arg(long)]
    config: Option<PathBuf>,
    #[arg(long)]
    verbose: bool,
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();

    init_logging(cli.verbose)?;

    let (mut config, config_path) = DaemonConfig::load_or_create(cli.config.as_deref())
        .with_context(|| "load daemon config")?;
    if let Some(port) = cli.port {
        config.grpc_port = port;
    }

    tracing::info!(
        config_path = %config_path.display(),
        grpc_port = config.grpc_port,
        sync_interval_secs = config.sync_interval_secs,
        auto_start = config.auto_start,
        "OpenMacro daemon starting"
    );

    let exe_path = std::env::current_exe().context("resolve daemon executable path")?;
    sync_autostart(&exe_path, config.auto_start).context("update Windows auto-start registry key")?;

    let _store = SnippetStore::open_in_memory().context("initialize SQLite snippet store")?;

    let engine = if std::env::var("OPENMACRO_DISABLE_KEYBOARD").ok().as_deref() == Some("1") {
        tracing::warn!("keyboard monitor disabled via OPENMACRO_DISABLE_KEYBOARD=1");
        None
    } else {
        Some(run_engine().context("start keyboard monitor and expansion engine")?)
    };

    let addr: SocketAddr = format!("127.0.0.1:{}", config.grpc_port)
        .parse()
        .context("parse daemon gRPC bind address")?;

    let (shutdown_tx, shutdown_rx) = tokio::sync::oneshot::channel::<()>();
    let grpc_server = OpenMacroGrpcServer::new();
    let grpc_task = tokio::spawn(async move {
        grpc_server
            .serve_with_shutdown(addr, async {
                let _ = shutdown_rx.await;
            })
            .await
    });

    let sync_task = tokio::spawn(async move {
        let mut interval = tokio::time::interval(Duration::from_secs(config.sync_interval_secs.max(1)));
        loop {
            interval.tick().await;
            tracing::debug!("sync scheduler tick");
        }
    });

    tokio::signal::ctrl_c().await.context("wait for Ctrl+C")?;
    tracing::info!("Ctrl+C received, shutting down daemon");

    let _ = shutdown_tx.send(());
    sync_task.abort();

    match grpc_task.await {
        Ok(Ok(())) => {}
        Ok(Err(err)) => return Err(anyhow::anyhow!("gRPC server failed: {err}")),
        Err(err) => return Err(anyhow::anyhow!("gRPC task join failed: {err}")),
    }

    if let Some(engine) = engine {
        engine.task.abort();
        drop(engine);
    }

    tracing::info!("OpenMacro daemon stopped");
    Ok(())
}
