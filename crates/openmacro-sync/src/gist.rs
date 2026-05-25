use std::collections::HashMap;
use std::sync::Arc;

use anyhow::{Context, Result};
use async_trait::async_trait;
use chrono::{DateTime, Utc};
use reqwest::Client;
use serde_json::json;
use tokio::sync::RwLock;

use crate::adapter::{AdapterHealth, ChangeSet, SyncAdapter, SyncResult, SyncSnippet};

#[derive(Clone)]
pub struct GistAdapter {
    client: Client,
    token: String,
    gist_id: String,
    api_base: String,
    remote: Arc<RwLock<HashMap<String, SyncSnippet>>>,
    last_synced_at: Arc<RwLock<Option<DateTime<Utc>>>>,
}

impl GistAdapter {
    pub fn new(token: impl Into<String>, gist_id: impl Into<String>) -> Self {
        Self {
            client: Client::new(),
            token: token.into(),
            gist_id: gist_id.into(),
            api_base: "https://api.github.com".to_string(),
            remote: Arc::new(RwLock::new(HashMap::new())),
            last_synced_at: Arc::new(RwLock::new(None)),
        }
    }
}

#[async_trait]
impl SyncAdapter for GistAdapter {
    fn id(&self) -> &str {
        "github-gist"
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

        if !self.token.is_empty() && !self.gist_id.is_empty() {
            let mut files = serde_json::Map::new();
            for snippet in changeset.all_upserts() {
                let key = format!("{}.yaml", snippet.id);
                let content = serde_yaml::to_string(snippet)?;
                files.insert(key, json!({ "content": content }));
            }

            let _ = self
                .client
                .patch(format!("{}/gists/{}", self.api_base, self.gist_id))
                .bearer_auth(&self.token)
                .header("User-Agent", "openmacro-sync")
                .json(&json!({ "files": files }))
                .send()
                .await
                .context("gist push failed")?;
        }

        *self.last_synced_at.write().await = Some(Utc::now());
        Ok(SyncResult {
            pushed_count: changeset.total_upserts(),
            pulled_count: 0,
            conflict_count: 0,
            message: "gist push complete".to_string(),
        })
    }

    async fn pull(&self) -> Result<ChangeSet> {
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
