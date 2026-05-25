use openmacro_grpc::proto::expansion_service_client::ExpansionServiceClient;
use openmacro_grpc::proto::{ExpansionEvent, PreviewRequest, TriggerRequest, WatchRequest};
use tokio_stream::StreamExt;
use tonic::transport::Channel;

use crate::error::SdkError;

#[derive(Clone)]
pub struct ExpansionsApi {
    inner: ExpansionServiceClient<Channel>,
}

impl ExpansionsApi {
    pub fn new(channel: Channel) -> Self {
        Self {
            inner: ExpansionServiceClient::new(channel),
        }
    }

    pub async fn trigger(&self, request: TriggerRequest) -> Result<String, SdkError> {
        let mut client = self.inner.clone();
        Ok(client.trigger_expansion(request).await?.into_inner().expanded_text)
    }

    pub async fn preview(&self, request: PreviewRequest) -> Result<String, SdkError> {
        let mut client = self.inner.clone();
        Ok(client.preview_expansion(request).await?.into_inner().expanded_text)
    }

    pub async fn watch_expansions(&self) -> Result<WatchExpansions, SdkError> {
        let mut client = self.inner.clone();
        let stream = client
            .watch_expansions(WatchRequest {
                group_id: String::new(),
            })
            .await?
            .into_inner();
        Ok(WatchExpansions { stream })
    }
}

pub struct WatchExpansions {
    stream: tonic::Streaming<ExpansionEvent>,
}

impl WatchExpansions {
    pub async fn next(&mut self) -> Result<Option<ExpansionEvent>, SdkError> {
        self.stream.next().await.transpose().map_err(Into::into)
    }
}
