use std::collections::HashMap;
use std::sync::Arc;

use anyhow::{Context, Result};
use async_trait::async_trait;
use chrono::{DateTime, Utc};
use reqwest::Client;
use tokio::sync::RwLock;

use crate::adapter::{AdapterHealth, ChangeSet, SyncAdapter, SyncResult, SyncSnippet};

#[derive(Clone)]
pub struct RestAdapter {
    client: Client,
    endpoint: String,
    token: String,
    remote: Arc<RwLock<HashMap<String, SyncSnippet>>>,
    last_synced_at: Arc<RwLock<Option<DateTime<Utc>>>>,
}

impl RestAdapter {
    pub fn new(endpoint: impl Into<String>, token: impl Into<String>) -> Self {
        Self {
            client: Client::new(),
            endpoint: endpoint.into(),
            token: token.into(),
            remote: Arc::new(RwLock::new(HashMap::new())),
            last_synced_at: Arc::new(RwLock::new(None)),
        }
    }
}

#[async_trait]
impl SyncAdapter for RestAdapter {
    fn id(&self) -> &str {
        "rest-api"
    }

    async fn push(&self, changeset: ChangeSet) -> Result<SyncResult> {
        {
            let mut remote = self.remote.write().await;
            for snippet in changeset.all_upserts() {
                remote.insert(snippet.id.clone(), snippet.clone());
            }
            for deleted in &changeset.deleted {
                remote.remove(deleted);
            }
        }

        if !self.endpoint.is_empty() {
            let mut request = self.client.post(&self.endpoint).json(&changeset);
            if !self.token.is_empty() {
                request = request.bearer_auth(&self.token);
            }
            let _ = request.send().await.context("rest push failed")?;
        }

        *self.last_synced_at.write().await = Some(Utc::now());

        Ok(SyncResult {
            pushed_count: changeset.total_upserts(),
            pulled_count: 0,
            conflict_count: 0,
            message: "rest push complete".to_string(),
        })
    }

    async fn pull(&self) -> Result<ChangeSet> {
        if !self.endpoint.is_empty() {
            let mut request = self.client.get(&self.endpoint);
            if !self.token.is_empty() {
                request = request.bearer_auth(&self.token);
            }
            let _ = request.send().await.context("rest pull failed")?;
        }

        let remote = self.remote.read().await;
        Ok(ChangeSet {
            added: remote.values().cloned().collect(),
            ..Default::default()
        })
    }

    async fn last_synced(&self) -> Result<Option<DateTime<Utc>>> {
        Ok(*self.last_synced_at.read().await)
    }

    async fn health_check(&self) -> Result<AdapterHealth> {
        Ok(AdapterHealth {
            healthy: true,
            message: "ok".to_string(),
        })
    }
}
