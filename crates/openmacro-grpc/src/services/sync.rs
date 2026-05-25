use std::collections::HashMap;
use std::sync::Arc;

use chrono::Utc;
use openmacro_sync::{
    resolve_last_write_wins, ChangeSet, GistAdapter, RestAdapter, S3Adapter, SyncAdapter,
    SyncSnippet,
};
use tonic::{Request, Response, Status};

use crate::proto::sync_service_server::SyncService;
use crate::proto::{
    AdapterType, Empty, SetAdapterRequest, SyncResult, SyncStatusResponse, TriggerSyncRequest,
};
use crate::services::AppState;

#[derive(Clone)]
pub struct SyncServiceImpl {
    state: AppState,
}

impl SyncServiceImpl {
    pub fn new(state: AppState) -> Self {
        Self { state }
    }
}

#[tonic::async_trait]
impl SyncService for SyncServiceImpl {
    async fn get_sync_status(
        &self,
        _request: Request<Empty>,
    ) -> Result<Response<SyncStatusResponse>, Status> {
        let sync_state = self.state.sync_state.read().await;
        let (connected, error_message) = if let Some(adapter) = &sync_state.adapter {
            match adapter.health_check().await {
                Ok(health) => (!matches!(sync_state.adapter_type, x if x == AdapterType::None as i32) && health.healthy, sync_state.error_message.clone()),
                Err(err) => (false, err.to_string()),
            }
        } else {
            (false, sync_state.error_message.clone())
        };

        Ok(Response::new(SyncStatusResponse {
            adapter: sync_state.adapter_type,
            connected,
            last_synced_at: sync_state.last_synced_at,
            error_message,
        }))
    }

    async fn trigger_sync(
        &self,
        _request: Request<TriggerSyncRequest>,
    ) -> Result<Response<SyncResult>, Status> {
        let adapter = {
            let state = self.state.sync_state.read().await;
            state
                .adapter
                .clone()
                .ok_or_else(|| Status::failed_precondition("no sync adapter configured"))?
        };

        let local_changes = {
            let snippets = self.state.snippets.read().await;
            let modified = snippets.values().map(to_sync_snippet).collect();
            ChangeSet {
                modified,
                ..Default::default()
            }
        };

        let push_result = adapter
            .push(local_changes.clone())
            .await
            .map_err(|e| Status::internal(e.to_string()))?;
        let pulled = adapter
            .pull()
            .await
            .map_err(|e| Status::internal(e.to_string()))?;

        let resolved = resolve_last_write_wins(local_changes, pulled.clone());

        {
            let mut snippets = self.state.snippets.write().await;
            for snippet in &resolved.merged.modified {
                snippets.insert(snippet.id.clone(), to_proto_snippet(snippet));
            }
            for deleted_id in &resolved.merged.deleted {
                snippets.remove(deleted_id);
            }
        }

        let now = Utc::now().timestamp();
        {
            let mut sync_state = self.state.sync_state.write().await;
            sync_state.last_synced_at = now;
            sync_state.error_message.clear();
        }

        Ok(Response::new(SyncResult {
            success: true,
            pushed_count: push_result.pushed_count as i32,
            pulled_count: pulled.total_upserts() as i32,
            conflict_count: resolved.conflicts.len() as i32,
            error_message: String::new(),
        }))
    }

    async fn set_sync_adapter(
        &self,
        request: Request<SetAdapterRequest>,
    ) -> Result<Response<SyncStatusResponse>, Status> {
        let request = request.into_inner();
        let adapter = build_adapter(request.adapter, &request.config);

        let mut sync_state = self.state.sync_state.write().await;
        sync_state.adapter_type = request.adapter;
        sync_state.adapter = adapter;
        sync_state.error_message.clear();

        Ok(Response::new(SyncStatusResponse {
            adapter: sync_state.adapter_type,
            connected: sync_state.adapter.is_some(),
            last_synced_at: sync_state.last_synced_at,
            error_message: sync_state.error_message.clone(),
        }))
    }
}

fn build_adapter(adapter_type: i32, config: &HashMap<String, String>) -> Option<Arc<dyn SyncAdapter>> {
    match AdapterType::try_from(adapter_type).ok()? {
        AdapterType::GithubGist => Some(Arc::new(GistAdapter::new(
            config.get("token").cloned().unwrap_or_default(),
            config.get("gist_id").cloned().unwrap_or_default(),
        ))),
        AdapterType::S3 => Some(Arc::new(S3Adapter::new(
            config.get("bucket").cloned().unwrap_or_else(|| "openmacro".to_string()),
            config.get("region").cloned().unwrap_or_else(|| "us-east-1".to_string()),
        ))),
        AdapterType::RestApi => Some(Arc::new(RestAdapter::new(
            config.get("endpoint").cloned().unwrap_or_default(),
            config.get("token").cloned().unwrap_or_default(),
        ))),
        AdapterType::None => None,
    }
}

fn to_sync_snippet(snippet: &crate::proto::Snippet) -> SyncSnippet {
    let content_type = match crate::proto::ContentType::try_from(snippet.body.as_ref().map(|b| b.content_type).unwrap_or(0)) {
        Ok(crate::proto::ContentType::Html) => "html",
        Ok(crate::proto::ContentType::Markdown) => "markdown",
        _ => "plain",
    }
    .to_string();

    SyncSnippet {
        id: snippet.id.clone(),
        trigger: snippet.trigger.clone(),
        label: snippet.label.clone(),
        group: snippet.group_id.clone(),
        enabled: snippet.enabled,
        content_type,
        template: snippet.body.as_ref().map(|b| b.template.clone()).unwrap_or_default(),
        form_fields: vec![],
        metadata: snippet.metadata.clone(),
        updated_at: chrono::DateTime::from_timestamp(snippet.updated_at, 0).unwrap_or_else(Utc::now),
    }
}

fn to_proto_snippet(snippet: &SyncSnippet) -> crate::proto::Snippet {
    crate::proto::Snippet {
        id: snippet.id.clone(),
        trigger: snippet.trigger.clone(),
        label: snippet.label.clone(),
        group_id: snippet.group.clone(),
        body: Some(crate::proto::SnippetBody {
            content_type: match snippet.content_type.as_str() {
                "html" => crate::proto::ContentType::Html as i32,
                "markdown" => crate::proto::ContentType::Markdown as i32,
                _ => crate::proto::ContentType::Plain as i32,
            },
            template: snippet.template.clone(),
            lua_script: String::new(),
            form_fields: vec![],
        }),
        enabled: snippet.enabled,
        created_at: snippet.updated_at.timestamp(),
        updated_at: snippet.updated_at.timestamp(),
        metadata: snippet.metadata.clone(),
    }
}
