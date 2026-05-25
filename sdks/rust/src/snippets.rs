use openmacro_grpc::proto::snippet_service_client::SnippetServiceClient;
use openmacro_grpc::proto::{
    CreateSnippetRequest, DeleteSnippetRequest, GetSnippetRequest, ListSnippetsRequest, Snippet,
};
use tonic::transport::Channel;

use crate::error::SdkError;

#[derive(Clone)]
pub struct SnippetsApi {
    inner: SnippetServiceClient<Channel>,
}

impl SnippetsApi {
    pub fn new(channel: Channel) -> Self {
        Self {
            inner: SnippetServiceClient::new(channel),
        }
    }

    pub async fn create(&self, request: CreateSnippetRequest) -> Result<Snippet, SdkError> {
        let mut client = self.inner.clone();
        Ok(client.create_snippet(request).await?.into_inner())
    }

    pub async fn get(&self, id: impl Into<String>) -> Result<Snippet, SdkError> {
        let mut client = self.inner.clone();
        Ok(client
            .get_snippet(GetSnippetRequest { id: id.into() })
            .await?
            .into_inner())
    }

    pub async fn list(&self, request: ListSnippetsRequest) -> Result<Vec<Snippet>, SdkError> {
        let mut client = self.inner.clone();
        Ok(client.list_snippets(request).await?.into_inner().snippets)
    }

    pub async fn delete(&self, id: impl Into<String>) -> Result<(), SdkError> {
        let mut client = self.inner.clone();
        client
            .delete_snippet(DeleteSnippetRequest { id: id.into() })
            .await?;
        Ok(())
    }
}
