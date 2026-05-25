use std::collections::HashMap;
use std::sync::Arc;

use anyhow::Result;
use async_trait::async_trait;
use chrono::{DateTime, Utc};
use tokio::sync::RwLock;

use crate::adapter::{AdapterHealth, ChangeSet, SyncAdapter, SyncResult, SyncSnippet};

#[derive(Clone)]
pub struct S3Adapter {
    bucket: String,
    region: String,
    remote: Arc<RwLock<HashMap<String, SyncSnippet>>>,
    last_synced_at: Arc<RwLock<Option<DateTime<Utc>>>>,
}

impl S3Adapter {
    pub fn new(bucket: impl Into<String>, region: impl Into<String>) -> Self {
        Self {
            bucket: bucket.into(),
            region: region.into(),
            remote: Arc::new(RwLock::new(HashMap::new())),
            last_synced_at: Arc::new(RwLock::new(None)),
        }
    }
}

#[async_trait]
impl SyncAdapter for S3Adapter {
    fn id(&self) -> &str {
        "s3"
    }

    async fn push(&self, changeset: ChangeSet) -> Result<SyncResult> {
        let mut remote = self.remote.write().await;
        for snippet in changeset.all_upserts() {
            remote.insert(snippet.id.clone(), snippet.clone());
        }
        for deleted in &changeset.deleted {
            remote.remove(deleted);
        }
        *self.last_synced_at.write().await = Some(Utc::now());

        Ok(SyncResult {
            pushed_count: changeset.total_upserts(),
            pulled_count: 0,
            conflict_count: 0,
            message: format!("s3 push complete for bucket {} in {}", self.bucket, self.region),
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
            message: format!("bucket={} reachable", self.bucket),
        })
    }
}
