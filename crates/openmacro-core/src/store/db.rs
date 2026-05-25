use anyhow::{Context, Result};
use rusqlite::{params, Connection};

use crate::store::models::{Group, Snippet};

pub struct SnippetStore {
    conn: Connection,
}

impl SnippetStore {
    pub fn open_in_memory() -> Result<Self> {
        let conn = Connection::open_in_memory().context("open sqlite in-memory db")?;
        let store = Self { conn };
        store.init_schema()?;
        Ok(store)
    }

    pub fn init_schema(&self) -> Result<()> {
        self.conn.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS snippets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                group_id INTEGER NULL,
                trigger TEXT NOT NULL UNIQUE,
                label TEXT NOT NULL,
                body TEXT NOT NULL,
                form_fields_json TEXT NOT NULL,
                FOREIGN KEY(group_id) REFERENCES groups(id) ON DELETE SET NULL
            );
            ",
        )?;
        Ok(())
    }

    pub fn create_group(&self, name: &str) -> Result<Group> {
        self.conn
            .execute("INSERT INTO groups (name) VALUES (?)", params![name])?;
        Ok(Group {
            id: Some(self.conn.last_insert_rowid()),
            name: name.to_string(),
        })
    }

    pub fn list_groups(&self) -> Result<Vec<Group>> {
        let mut stmt = self
            .conn
            .prepare("SELECT id, name FROM groups ORDER BY id ASC")?;
        let rows = stmt.query_map([], |row| {
            Ok(Group {
                id: Some(row.get(0)?),
                name: row.get(1)?,
            })
        })?;
        rows.collect::<rusqlite::Result<Vec<_>>>().map_err(Into::into)
    }

    pub fn create_snippet(&self, snippet: &Snippet) -> Result<Snippet> {
        let form_fields_json = serde_json::to_string(&snippet.form_fields)?;
        self.conn.execute(
            "INSERT INTO snippets (group_id, trigger, label, body, form_fields_json) VALUES (?, ?, ?, ?, ?)",
            params![snippet.group_id, snippet.trigger, snippet.label, snippet.body, form_fields_json],
        )?;

        let mut created = snippet.clone();
        created.id = Some(self.conn.last_insert_rowid());
        Ok(created)
    }

    pub fn get_snippet_by_trigger(&self, trigger: &str) -> Result<Option<Snippet>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, group_id, trigger, label, body, form_fields_json FROM snippets WHERE trigger = ?",
        )?;

        let mut rows = stmt.query(params![trigger])?;
        let Some(row) = rows.next()? else {
            return Ok(None);
        };

        let form_fields_json: String = row.get(5)?;
        Ok(Some(Snippet {
            id: Some(row.get(0)?),
            group_id: row.get(1)?,
            trigger: row.get(2)?,
            label: row.get(3)?,
            body: row.get(4)?,
            form_fields: serde_json::from_str(&form_fields_json)?,
        }))
    }

    pub fn list_snippets(&self) -> Result<Vec<Snippet>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, group_id, trigger, label, body, form_fields_json FROM snippets ORDER BY id ASC",
        )?;
        let rows = stmt.query_map([], |row| {
            let form_fields_json: String = row.get(5)?;
            let form_fields = serde_json::from_str(&form_fields_json).map_err(|_| {
                rusqlite::Error::FromSqlConversionFailure(
                    5,
                    rusqlite::types::Type::Text,
                    Box::new(std::io::Error::new(
                        std::io::ErrorKind::InvalidData,
                        "invalid form_fields_json",
                    )),
                )
            })?;
            Ok(Snippet {
                id: Some(row.get(0)?),
                group_id: row.get(1)?,
                trigger: row.get(2)?,
                label: row.get(3)?,
                body: row.get(4)?,
                form_fields,
            })
        })?;
        rows.collect::<rusqlite::Result<Vec<_>>>().map_err(Into::into)
    }

    pub fn update_snippet(&self, snippet: &Snippet) -> Result<()> {
        let id = snippet.id.context("snippet.id is required for update")?;
        let form_fields_json = serde_json::to_string(&snippet.form_fields)?;
        self.conn.execute(
            "UPDATE snippets SET group_id = ?, trigger = ?, label = ?, body = ?, form_fields_json = ? WHERE id = ?",
            params![snippet.group_id, snippet.trigger, snippet.label, snippet.body, form_fields_json, id],
        )?;
        Ok(())
    }

    pub fn delete_snippet(&self, id: i64) -> Result<()> {
        self.conn
            .execute("DELETE FROM snippets WHERE id = ?", params![id])?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::SnippetStore;
    use crate::store::models::{FormField, Snippet};

    #[test]
    fn sqlite_crud_snippets_and_groups() {
        let store = SnippetStore::open_in_memory().expect("store");
        let group = store.create_group("work").expect("group");
        assert_eq!(store.list_groups().expect("groups").len(), 1);

        let snippet = Snippet {
            id: None,
            group_id: group.id,
            trigger: ";meeting".to_string(),
            label: "Meeting".to_string(),
            body: "Hello {form:name}".to_string(),
            form_fields: vec![FormField {
                name: "name".to_string(),
                label: "Name".to_string(),
                default_value: "Alice".to_string(),
            }],
        };

        let created = store.create_snippet(&snippet).expect("create");
        let mut loaded = store
            .get_snippet_by_trigger(";meeting")
            .expect("get")
            .expect("present");
        assert_eq!(loaded.label, "Meeting");
        loaded.label = "Meeting Updated".to_string();

        store.update_snippet(&loaded).expect("update");
        let updated = store
            .get_snippet_by_trigger(";meeting")
            .expect("get")
            .expect("present");
        assert_eq!(updated.label, "Meeting Updated");

        store.delete_snippet(created.id.expect("id")).expect("delete");
        assert!(store
            .get_snippet_by_trigger(";meeting")
            .expect("get")
            .is_none());
    }
}
