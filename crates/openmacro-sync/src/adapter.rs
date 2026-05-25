use std::collections::HashMap;

use anyhow::Result;
use async_trait::async_trait;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
pub struct SyncSnippet {
    pub id: String,
    pub trigger: String,
    pub label: String,
    pub group: String,
    pub enabled: bool,
    pub content_type: String,
    pub template: String,
    #[serde(default)]
    pub form_fields: Vec<HashMap<String, serde_yaml::Value>>,
    #[serde(default)]
    pub metadata: HashMap<String, String>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct ChangeSet {
    #[serde(default)]
    pub added: Vec<SyncSnippet>,
    #[serde(default)]
    pub modified: Vec<SyncSnippet>,
    #[serde(default)]
    pub deleted: Vec<String>,
}

impl ChangeSet {
    pub fn total_upserts(&self) -> usize {
        self.added.len() + self.modified.len()
    }

    pub fn all_upserts(&self) -> impl Iterator<Item = &SyncSnippet> {
        self.added.iter().chain(self.modified.iter())
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct SyncResult {
    pub pushed_count: usize,
    pub pulled_count: usize,
    pub conflict_count: usize,
    #[serde(default)]
    pub message: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct AdapterHealth {
    pub healthy: bool,
    #[serde(default)]
    pub message: String,
}

#[async_trait]
pub trait SyncAdapter: Send + Sync {
    fn id(&self) -> &str;
    async fn push(&self, changeset: ChangeSet) -> Result<SyncResult>;
    async fn pull(&self) -> Result<ChangeSet>;
    async fn last_synced(&self) -> Result<Option<DateTime<Utc>>>;
    async fn health_check(&self) -> Result<AdapterHealth>;
}
