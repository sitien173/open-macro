use chrono::Utc;
use tonic::{Request, Response, Status};
use uuid::Uuid;

use crate::proto::snippet_service_server::SnippetService;
use crate::proto::{
    CreateSnippetRequest, DeleteSnippetRequest, Empty, ExportRequest, ExportResponse,
    GetSnippetRequest, ImportRequest, ImportResponse, ListSnippetsRequest, ListSnippetsResponse, Snippet,
    UpdateSnippetRequest,
};
use crate::services::AppState;

#[derive(Clone)]
pub struct SnippetServiceImpl {
    state: AppState,
}

impl SnippetServiceImpl {
    pub fn new(state: AppState) -> Self {
        Self { state }
    }
}

#[tonic::async_trait]
impl SnippetService for SnippetServiceImpl {
    async fn create_snippet(
        &self,
        request: Request<CreateSnippetRequest>,
    ) -> Result<Response<Snippet>, Status> {
        let request = request.into_inner();
        let now = Utc::now().timestamp();
        let snippet = Snippet {
            id: Uuid::new_v4().to_string(),
            trigger: request.trigger,
            label: request.label,
            group_id: request.group_id,
            body: request.body,
            enabled: true,
            created_at: now,
            updated_at: now,
            metadata: request.metadata,
        };
        self.state
            .snippets
            .write()
            .await
            .insert(snippet.id.clone(), snippet.clone());
        Ok(Response::new(snippet))
    }

    async fn get_snippet(
        &self,
        request: Request<GetSnippetRequest>,
    ) -> Result<Response<Snippet>, Status> {
        let id = request.into_inner().id;
        let snippets = self.state.snippets.read().await;
        let snippet = snippets
            .get(&id)
            .cloned()
            .ok_or_else(|| Status::not_found("snippet not found"))?;
        Ok(Response::new(snippet))
    }

    async fn list_snippets(
        &self,
        request: Request<ListSnippetsRequest>,
    ) -> Result<Response<ListSnippetsResponse>, Status> {
        let request = request.into_inner();
        let snippets = self.state.snippets.read().await;
        let snippets = snippets
            .values()
            .filter(|s| (request.group_id.is_empty() || s.group_id == request.group_id) && (request.include_disabled || s.enabled))
            .cloned()
            .collect();
        Ok(Response::new(ListSnippetsResponse { snippets }))
    }

    async fn update_snippet(
        &self,
        request: Request<UpdateSnippetRequest>,
    ) -> Result<Response<Snippet>, Status> {
        let request = request.into_inner();
        let mut snippets = self.state.snippets.write().await;
        let snippet = snippets
            .get_mut(&request.id)
            .ok_or_else(|| Status::not_found("snippet not found"))?;
        snippet.trigger = request.trigger;
        snippet.label = request.label;
        snippet.group_id = request.group_id;
        snippet.body = request.body;
        snippet.enabled = request.enabled;
        snippet.metadata = request.metadata;
        snippet.updated_at = Utc::now().timestamp();
        Ok(Response::new(snippet.clone()))
    }

    async fn delete_snippet(
        &self,
        request: Request<DeleteSnippetRequest>,
    ) -> Result<Response<Empty>, Status> {
        self.state
            .snippets
            .write()
            .await
            .remove(&request.into_inner().id);
        Ok(Response::new(Empty {}))
    }

    async fn import_snippets(
        &self,
        _request: Request<ImportRequest>,
    ) -> Result<Response<ImportResponse>, Status> {
        Ok(Response::new(ImportResponse {
            imported_count: 0,
            skipped_count: 0,
            errors: vec![],
        }))
    }

    async fn export_snippets(
        &self,
        _request: Request<ExportRequest>,
    ) -> Result<Response<ExportResponse>, Status> {
        Ok(Response::new(ExportResponse {
            yaml_content: String::new(),
        }))
    }
}
