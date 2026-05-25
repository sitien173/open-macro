use tonic::transport::{Channel, Endpoint};

use crate::error::SdkError;
use crate::expansions::ExpansionsApi;
use crate::snippets::SnippetsApi;

#[derive(Clone)]
pub struct Client {
    channel: Channel,
}

pub struct ClientBuilder {
    endpoint: String,
}

impl ClientBuilder {
    pub fn new(endpoint: impl Into<String>) -> Self {
        Self {
            endpoint: endpoint.into(),
        }
    }

    pub async fn connect(self) -> Result<Client, SdkError> {
        let channel = Endpoint::from_shared(self.endpoint)
            .map_err(|e| SdkError::InvalidEndpoint(e.to_string()))?
            .connect()
            .await?;
        Ok(Client { channel })
    }
}

impl Client {
    pub async fn connect(endpoint: impl Into<String>) -> Result<Self, SdkError> {
        ClientBuilder::new(endpoint).connect().await
    }

    pub fn builder(endpoint: impl Into<String>) -> ClientBuilder {
        ClientBuilder::new(endpoint)
    }

    pub fn snippets(&self) -> SnippetsApi {
        SnippetsApi::new(self.channel.clone())
    }

    pub fn expansions(&self) -> ExpansionsApi {
        ExpansionsApi::new(self.channel.clone())
    }
}
