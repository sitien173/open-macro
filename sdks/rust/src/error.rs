//! SDK error types.

use thiserror::Error;

/// Errors that can be returned by the OpenMacro SDK.
#[derive(Debug, Error)]
pub enum SdkError {
    /// The provided endpoint URI was invalid.
    #[error("invalid endpoint: {0}")]
    InvalidEndpoint(String),

    /// A gRPC transport error occurred.
    #[error("transport error: {0}")]
    Transport(#[from] tonic::transport::Error),

    /// A gRPC status error was returned by the server.
    #[error("gRPC error {}: {}", .0.code(), .0.message())]
    Status(#[from] tonic::Status),
}
