use chrono::Utc;
use tokio_stream::wrappers::BroadcastStream;
use tokio_stream::StreamExt;
use tonic::{Request, Response, Status};

use crate::proto::expansion_service_server::ExpansionService;
use crate::proto::{
    ContentType, ExpansionEvent, PreviewRequest, PreviewResponse, TriggerRequest, TriggerResponse,
    WatchRequest,
};
use crate::services::AppState;

#[derive(Clone)]
pub struct ExpansionServiceImpl {
    state: AppState,
}

impl ExpansionServiceImpl {
    pub fn new(state: AppState) -> Self {
        Self { state }
    }
}

#[tonic::async_trait]
impl ExpansionService for ExpansionServiceImpl {
    async fn trigger_expansion(
        &self,
        request: Request<TriggerRequest>,
    ) -> Result<Response<TriggerResponse>, Status> {
        let request = request.into_inner();
        let snippets = self.state.snippets.read().await;
        let snippet = snippets
            .get(&request.snippet_id)
            .ok_or_else(|| Status::not_found("snippet not found"))?;
        let expanded_text = snippet
            .body
            .as_ref()
            .map(|b| b.template.clone())
            .unwrap_or_default();
        let event = ExpansionEvent {
            snippet_id: snippet.id.clone(),
            trigger: snippet.trigger.clone(),
            expanded_text: expanded_text.clone(),
            target_app: String::new(),
            timestamp: Utc::now().timestamp(),
            form_values: request.form_values,
        };
        let _ = self.state.expansion_tx.send(event);
        Ok(Response::new(TriggerResponse {
            expanded_text,
            success: true,
            error_message: String::new(),
        }))
    }

    async fn preview_expansion(
        &self,
        request: Request<PreviewRequest>,
    ) -> Result<Response<PreviewResponse>, Status> {
        let request = request.into_inner();
        let snippets = self.state.snippets.read().await;
        let snippet = snippets
            .get(&request.snippet_id)
            .ok_or_else(|| Status::not_found("snippet not found"))?;
        let body = snippet.body.clone();
        Ok(Response::new(PreviewResponse {
            expanded_text: body.as_ref().map(|b| b.template.clone()).unwrap_or_default(),
            content_type: body
                .as_ref()
                .map(|b| b.content_type)
                .unwrap_or(ContentType::Plain as i32),
        }))
    }

    type WatchExpansionsStream =
        tokio_stream::wrappers::ReceiverStream<Result<ExpansionEvent, Status>>;

    async fn watch_expansions(
        &self,
        _request: Request<WatchRequest>,
    ) -> Result<Response<Self::WatchExpansionsStream>, Status> {
        let mut rx = self.state.expansion_tx.subscribe();
        let (tx, out_rx) = tokio::sync::mpsc::channel(32);
        tokio::spawn(async move {
            let mut stream = BroadcastStream::new(rx);
            while let Some(item) = stream.next().await {
                match item {
                    Ok(event) => {
                        if tx.send(Ok(event)).await.is_err() {
                            break;
                        }
                    }
                    Err(_) => continue,
                }
            }
        });
        Ok(Response::new(tokio_stream::wrappers::ReceiverStream::new(out_rx)))
    }
}
