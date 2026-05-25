use tonic::{Request, Response, Status};

use crate::proto::sync_service_server::SyncService;
use crate::proto::{
    AdapterType, Empty, SetAdapterRequest, SyncResult, SyncStatusResponse, TriggerSyncRequest,
};

#[derive(Clone, Default)]
pub struct SyncServiceImpl;

#[tonic::async_trait]
impl SyncService for SyncServiceImpl {
    async fn get_sync_status(
        &self,
        _request: Request<Empty>,
    ) -> Result<Response<SyncStatusResponse>, Status> {
        Ok(Response::new(SyncStatusResponse {
            adapter: AdapterType::None as i32,
            connected: false,
            last_synced_at: 0,
            error_message: String::new(),
        }))
    }

    async fn trigger_sync(
        &self,
        _request: Request<TriggerSyncRequest>,
    ) -> Result<Response<SyncResult>, Status> {
        Ok(Response::new(SyncResult {
            success: true,
            pushed_count: 0,
            pulled_count: 0,
            conflict_count: 0,
            error_message: String::new(),
        }))
    }

    async fn set_sync_adapter(
        &self,
        request: Request<SetAdapterRequest>,
    ) -> Result<Response<SyncStatusResponse>, Status> {
        let adapter = request.into_inner().adapter;
        Ok(Response::new(SyncStatusResponse {
            adapter,
            connected: false,
            last_synced_at: 0,
            error_message: String::new(),
        }))
    }
}
