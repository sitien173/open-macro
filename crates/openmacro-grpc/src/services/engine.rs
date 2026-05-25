use tonic::{Request, Response, Status};

use crate::proto::engine_service_server::EngineService;
use crate::proto::{Empty, EngineState, EngineStatus};
use crate::services::AppState;

#[derive(Clone)]
pub struct EngineServiceImpl {
    state: AppState,
}

impl EngineServiceImpl {
    pub fn new(state: AppState) -> Self {
        Self { state }
    }

    async fn status(&self) -> EngineStatus {
        let state = *self.state.engine_state.read().await as i32;
        let active_snippets = self.state.snippets.read().await.len() as i32;
        let active_groups = self.state.groups.read().await.len() as i32;
        EngineStatus {
            state,
            uptime_seconds: 0,
            active_snippets,
            active_groups,
        }
    }
}

#[tonic::async_trait]
impl EngineService for EngineServiceImpl {
    async fn get_status(&self, _request: Request<Empty>) -> Result<Response<EngineStatus>, Status> {
        Ok(Response::new(self.status().await))
    }

    async fn pause(&self, _request: Request<Empty>) -> Result<Response<EngineStatus>, Status> {
        *self.state.engine_state.write().await = EngineState::Paused;
        Ok(Response::new(self.status().await))
    }

    async fn resume(&self, _request: Request<Empty>) -> Result<Response<EngineStatus>, Status> {
        *self.state.engine_state.write().await = EngineState::Running;
        Ok(Response::new(self.status().await))
    }

    async fn reload(&self, _request: Request<Empty>) -> Result<Response<EngineStatus>, Status> {
        Ok(Response::new(self.status().await))
    }
}
