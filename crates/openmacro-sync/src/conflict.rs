use std::collections::HashMap;

use chrono::Utc;
use serde::{Deserialize, Serialize};

use crate::adapter::{ChangeSet, SyncSnippet};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConflictEntry {
    pub snippet_id: String,
    pub conflict_id: String,
    pub winner: String,
    pub logged_at: chrono::DateTime<Utc>,
}

#[derive(Debug, Clone, Default)]
pub struct ConflictResolution {
    pub merged: ChangeSet,
    pub conflicts: Vec<ConflictEntry>,
}

pub fn resolve_last_write_wins(local: ChangeSet, remote: ChangeSet) -> ConflictResolution {
    let mut merged_by_id: HashMap<String, SyncSnippet> = HashMap::new();
    for snippet in local.all_upserts() {
        merged_by_id.insert(snippet.id.clone(), snippet.clone());
    }

    let mut conflicts = Vec::new();
    for snippet in remote.all_upserts() {
        match merged_by_id.get(&snippet.id) {
            None => {
                merged_by_id.insert(snippet.id.clone(), snippet.clone());
            }
            Some(existing) => {
                if existing == snippet {
                    continue;
                }

                if snippet.updated_at > existing.updated_at {
                    let conflict = to_conflict(existing, "remote");
                    merged_by_id.insert(snippet.id.clone(), snippet.clone());
                    merged_by_id.insert(conflict.id.clone(), conflict.clone());
                    conflicts.push(conflict_entry(snippet.id.clone(), conflict.id, "remote"));
                } else {
                    let conflict = to_conflict(snippet, "local");
                    merged_by_id.insert(conflict.id.clone(), conflict.clone());
                    conflicts.push(conflict_entry(snippet.id.clone(), conflict.id, "local"));
                }
            }
        }
    }

    let mut merged = ChangeSet::default();
    merged.modified = merged_by_id.into_values().collect();
    merged.deleted = local
        .deleted
        .into_iter()
        .chain(remote.deleted)
        .collect();

    ConflictResolution { merged, conflicts }
}

fn to_conflict(snippet: &SyncSnippet, winner: &str) -> SyncSnippet {
    let mut conflict = snippet.clone();
    conflict.id = format!("{}_conflict", snippet.id);
    conflict
        .metadata
        .insert("conflict_winner".to_string(), winner.to_string());
    conflict.metadata.insert(
        "conflict_logged_at".to_string(),
        Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
    );
    conflict
}

fn conflict_entry(snippet_id: String, conflict_id: String, winner: &str) -> ConflictEntry {
    ConflictEntry {
        snippet_id,
        conflict_id,
        winner: winner.to_string(),
        logged_at: Utc::now(),
    }
}

#[cfg(test)]
mod tests {
    use chrono::{Duration, Utc};

    use crate::adapter::{ChangeSet, SyncSnippet};

    use super::resolve_last_write_wins;

    #[test]
    fn duplicates_conflict_with_suffix() {
        let base = SyncSnippet {
            id: "snip-1".to_string(),
            trigger: ";a".to_string(),
            label: "A".to_string(),
            group: "default".to_string(),
            enabled: true,
            content_type: "plain".to_string(),
            template: "old".to_string(),
            form_fields: vec![],
            metadata: Default::default(),
            updated_at: Utc::now(),
        };
        let mut newer = base.clone();
        newer.template = "new".to_string();
        newer.updated_at = base.updated_at + Duration::seconds(5);

        let local = ChangeSet {
            modified: vec![base],
            ..Default::default()
        };
        let remote = ChangeSet {
            modified: vec![newer],
            ..Default::default()
        };

        let resolved = resolve_last_write_wins(local, remote);
        assert_eq!(resolved.conflicts.len(), 1);
        assert!(resolved
            .merged
            .modified
            .iter()
            .any(|s| s.id.ends_with("_conflict")));
    }
}
