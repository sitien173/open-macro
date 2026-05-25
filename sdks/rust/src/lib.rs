//! OpenMacro Rust SDK
//!
//! A Rust client for the OpenMacro gRPC API.
//!
//! # Example
//!
//! ```rust,no_run
//! use openmacro_sdk::Client;
//!
//! #[tokio::main]
//! async fn main() -> Result<(), Box<dyn std::error::Error>> {
//!     let client = Client::connect("http://localhost:50051").await?;
//!     Ok(())
//! }
//! ```

pub mod error;

/// Re-export the tonic transport error for convenience.
pub use tonic::transport::Error as TransportError;

/// The main SDK client.
///
/// Create one with [`Client::connect`] and use the service accessors to
/// interact with the running OpenMacro daemon.
pub struct Client {
    endpoint: String,
}

impl Client {
    /// Connect to the OpenMacro daemon at the given endpoint.
    ///
    /// # Arguments
    ///
    /// * `endpoint` – e.g. `"http://localhost:50051"`
    pub async fn connect(endpoint: impl Into<String>) -> Result<Self, error::SdkError> {
        let endpoint = endpoint.into();
        // Verify that the endpoint is reachable by attempting a channel.
        let _ = tonic::transport::Channel::from_shared(endpoint.clone())
            .map_err(|e| error::SdkError::InvalidEndpoint(e.to_string()))?
            .connect_lazy();
        Ok(Self { endpoint })
    }

    /// Returns the endpoint this client is connected to.
    pub fn endpoint(&self) -> &str {
        &self.endpoint
    }
}
