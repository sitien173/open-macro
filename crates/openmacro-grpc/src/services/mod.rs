pub mod engine;
pub mod expansions;
pub mod groups;
pub mod snippets;
pub mod sync;

use std::collections::HashMap;
use std::sync::Arc;

use tokio::sync::{broadcast, RwLock};

use crate::proto::{EngineState, ExpansionEvent, Group, Snippet};

#[derive(Clone)]
pub struct AppState {
    pub snippets: Arc<RwLock<HashMap<String, Snippet>>>,
    pub groups: Arc<RwLock<HashMap<String, Group>>>,
    pub expansion_tx: broadcast::Sender<ExpansionEvent>,
    pub engine_state: Arc<RwLock<EngineState>>,
}

impl AppState {
    pub fn new() -> Self {
        let (expansion_tx, _) = broadcast::channel(512);
        Self {
            snippets: Arc::new(RwLock::new(HashMap::new())),
            groups: Arc::new(RwLock::new(HashMap::new())),
            expansion_tx,
            engine_state: Arc::new(RwLock::new(EngineState::Running)),
        }
    }
}
