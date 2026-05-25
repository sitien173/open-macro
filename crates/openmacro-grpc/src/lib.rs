//! OpenMacro gRPC Server
//!
//! Provides the gRPC API for interacting with the OpenMacro engine.
//! All SDK clients communicate through this service layer.

pub mod proto {
    tonic::include_proto!("openmacro.v1");
}

pub mod server;
pub mod services;
