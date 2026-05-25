//! OpenMacro Sync Adapters
//!
//! Pluggable sync backends for synchronizing snippets across machines.
//! Supports GitHub Gist, S3/S3-compatible, and REST API adapters.

pub mod adapter;
pub mod conflict;
pub mod gist;
pub mod rest;
pub mod s3;

pub use adapter::{AdapterHealth, ChangeSet, SyncAdapter, SyncSnippet};
pub use conflict::{resolve_last_write_wins, ConflictEntry, ConflictResolution};
pub use gist::GistAdapter;
pub use rest::RestAdapter;
pub use s3::S3Adapter;
