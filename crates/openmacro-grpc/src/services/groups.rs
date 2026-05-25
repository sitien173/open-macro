use tonic::{Request, Response, Status};
use uuid::Uuid;

use crate::proto::group_service_server::GroupService;
use crate::proto::{
    CreateGroupRequest, DeleteGroupRequest, Empty, Group, ListGroupsRequest, ListGroupsResponse,
    SetGroupEnabledRequest, UpdateGroupRequest,
};
use crate::services::AppState;

#[derive(Clone)]
pub struct GroupServiceImpl {
    state: AppState,
}

impl GroupServiceImpl {
    pub fn new(state: AppState) -> Self {
        Self { state }
    }
}

#[tonic::async_trait]
impl GroupService for GroupServiceImpl {
    async fn create_group(
        &self,
        request: Request<CreateGroupRequest>,
    ) -> Result<Response<Group>, Status> {
        let request = request.into_inner();
        let group = Group {
            id: Uuid::new_v4().to_string(),
            name: request.name,
            description: request.description,
            enabled: true,
            snippet_count: 0,
        };
        self.state
            .groups
            .write()
            .await
            .insert(group.id.clone(), group.clone());
        Ok(Response::new(group))
    }

    async fn list_groups(
        &self,
        request: Request<ListGroupsRequest>,
    ) -> Result<Response<ListGroupsResponse>, Status> {
        let request = request.into_inner();
        let groups = self.state.groups.read().await;
        let groups = groups
            .values()
            .filter(|g| request.include_disabled || g.enabled)
            .cloned()
            .collect();
        Ok(Response::new(ListGroupsResponse { groups }))
    }

    async fn update_group(
        &self,
        request: Request<UpdateGroupRequest>,
    ) -> Result<Response<Group>, Status> {
        let request = request.into_inner();
        let mut groups = self.state.groups.write().await;
        let group = groups
            .get_mut(&request.id)
            .ok_or_else(|| Status::not_found("group not found"))?;
        group.name = request.name;
        group.description = request.description;
        Ok(Response::new(group.clone()))
    }

    async fn delete_group(
        &self,
        request: Request<DeleteGroupRequest>,
    ) -> Result<Response<Empty>, Status> {
        self.state
            .groups
            .write()
            .await
            .remove(&request.into_inner().id);
        Ok(Response::new(Empty {}))
    }

    async fn set_group_enabled(
        &self,
        request: Request<SetGroupEnabledRequest>,
    ) -> Result<Response<Group>, Status> {
        let request = request.into_inner();
        let mut groups = self.state.groups.write().await;
        let group = groups
            .get_mut(&request.id)
            .ok_or_else(|| Status::not_found("group not found"))?;
        group.enabled = request.enabled;
        Ok(Response::new(group.clone()))
    }
}
