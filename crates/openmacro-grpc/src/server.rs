use std::net::SocketAddr;

use tonic::transport::Server;

use crate::proto::engine_service_server::EngineServiceServer;
use crate::proto::expansion_service_server::ExpansionServiceServer;
use crate::proto::group_service_server::GroupServiceServer;
use crate::proto::snippet_service_server::SnippetServiceServer;
use crate::proto::sync_service_server::SyncServiceServer;
use crate::services::engine::EngineServiceImpl;
use crate::services::expansions::ExpansionServiceImpl;
use crate::services::groups::GroupServiceImpl;
use crate::services::snippets::SnippetServiceImpl;
use crate::services::sync::SyncServiceImpl;
use crate::services::AppState;

#[derive(Clone)]
pub struct OpenMacroGrpcServer {
    state: AppState,
}

impl OpenMacroGrpcServer {
    pub fn new() -> Self {
        Self {
            state: AppState::new(),
        }
    }

    pub async fn serve(self, addr: SocketAddr) -> Result<(), tonic::transport::Error> {
        Server::builder()
            .add_service(SnippetServiceServer::new(SnippetServiceImpl::new(
                self.state.clone(),
            )))
            .add_service(GroupServiceServer::new(GroupServiceImpl::new(
                self.state.clone(),
            )))
            .add_service(ExpansionServiceServer::new(ExpansionServiceImpl::new(
                self.state.clone(),
            )))
            .add_service(SyncServiceServer::new(SyncServiceImpl::new(
                self.state.clone(),
            )))
            .add_service(EngineServiceServer::new(EngineServiceImpl::new(self.state)))
            .serve(addr)
            .await
    }
}
