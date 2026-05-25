// Prevents additional console window on Windows in release builds
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;
use serde::{Serialize, Deserialize};
use serde_json::json;
use tauri::Manager;

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
struct Snippet {
    id: String,
    trigger: String,
    label: String,
    group: String,
    enabled: bool,
    uses: i32,
    last_used: String,
    content_type: String,
    #[serde(default)]
    lua: Option<bool>,
    preview: serde_json::Value,
    dsl: serde_json::Value,
    form_fields: serde_json::Value,
    form_values: serde_json::Value,
}

struct AppState {
    paused: Mutex<bool>,
    snippets: Mutex<Vec<Snippet>>,
    sync_adapters: Mutex<Vec<serde_json::Value>>,
    sync_history: Mutex<Vec<serde_json::Value>>,
}

#[tauri::command]
fn get_snippets(state: tauri::State<'_, AppState>) -> Result<Vec<Snippet>, String> {
    let snippets = state.snippets.lock().map_err(|e| e.to_string())?;
    Ok(snippets.clone())
}

#[tauri::command]
fn save_snippet(snippet: Snippet, state: tauri::State<'_, AppState>) -> Result<Vec<Snippet>, String> {
    let mut snippets = state.snippets.lock().map_err(|e| e.to_string())?;
    
    // Find if exists
    if let Some(pos) = snippets.iter().position(|s| s.id == snippet.id) {
        snippets[pos] = snippet;
    } else {
        snippets.push(snippet);
    }
    
    Ok(snippets.clone())
}

#[tauri::command]
fn delete_snippet(id: String, state: tauri::State<'_, AppState>) -> Result<Vec<Snippet>, String> {
    let mut snippets = state.snippets.lock().map_err(|e| e.to_string())?;
    snippets.retain(|s| s.id != id);
    Ok(snippets.clone())
}

#[tauri::command]
fn get_groups() -> serde_json::Value {
    json!([
        { "id": "all", "name": "All snippets", "icon": "Snippets", "count": 24, "system": true },
        { "id": "personal", "name": "Personal", "color": "#316E68", "count": 8 },
        { "id": "work", "name": "Work", "color": "#0E687D", "count": 9 },
        { "id": "dev", "name": "Engineering", "color": "#6B7EA6", "count": 5 },
        { "id": "email", "name": "Email replies", "color": "#A4680E", "count": 2 }
    ])
}

#[tauri::command]
fn get_engine_status(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    let paused = state.paused.lock().map_err(|e| e.to_string())?;
    Ok(*paused)
}

#[tauri::command]
fn toggle_engine(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    let mut paused = state.paused.lock().map_err(|e| e.to_string())?;
    *paused = !*paused;
    Ok(*paused)
}

#[tauri::command]
fn get_sync_status(state: tauri::State<'_, AppState>) -> Result<serde_json::Value, String> {
    let adapters = state.sync_adapters.lock().map_err(|e| e.to_string())?;
    let history = state.sync_history.lock().map_err(|e| e.to_string())?;
    Ok(json!({
        "adapters": *adapters,
        "history": *history
    }))
}

#[tauri::command]
fn trigger_sync(state: tauri::State<'_, AppState>) -> Result<serde_json::Value, String> {
    let mut history = state.sync_history.lock().map_err(|e| e.to_string())?;
    let now = chrono::Local::now();
    let ts = now.format("%H:%M:%S").to_string();
    
    let new_entry = json!({
        "ts": ts,
        "op": "push",
        "count": 0,
        "status": "ok",
        "msg": "Manual sync completed. All local snippets pushed and pulled successfully."
    });
    history.insert(0, new_entry);
    
    Ok(json!({
        "status": "success",
        "history": *history
    }))
}

fn main() {
    let initial_snippets = vec![
        Snippet {
            id: "a1b2c3".to_string(),
            trigger: ";sig".to_string(),
            label: "Email signature".to_string(),
            group: "personal".to_string(),
            enabled: true,
            uses: 412,
            last_used: "2m ago".to_string(),
            content_type: "PLAIN".to_string(),
            lua: None,
            preview: json!([
                { "t": "lit", "v": "—\nJordan Reyes\nStaff Engineer · " },
                { "t": "var", "v": "{date:Y}" }
            ]),
            dsl: json!([
                { "tokens": [{ "t": "lit", "v": "—\nJordan Reyes\nStaff Engineer · " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "date" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "Y" }, { "t": "punc", "v": "}" }] }
            ]),
            form_fields: json!([]),
            form_values: json!({}),
        },
        Snippet {
            id: "b2c3d4".to_string(),
            trigger: ";meet".to_string(),
            label: "Meeting notes template".to_string(),
            group: "work".to_string(),
            enabled: true,
            uses: 187,
            last_used: "1h ago".to_string(),
            content_type: "MARKDOWN".to_string(),
            lua: None,
            preview: json!([
                { "t": "lit", "v": "## " }, { "t": "form", "v": "{form:topic}" },
                { "t": "lit", "v": " — " }, { "t": "var", "v": "{date}" }
            ]),
            dsl: json!([
                { "tokens": [{ "t": "cmt", "v": "-- Meeting notes scaffold. Triggers on ;meet" }] },
                { "tokens": [{ "t": "lit", "v": "## " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "topic" }, { "t": "punc", "v": "}" }, { "t": "lit", "v": " — " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "date" }, { "t": "punc", "v": "}" }] },
                { "tokens": [] },
                { "tokens": [{ "t": "lit", "v": "**Attendees:** " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "attendees" }, { "t": "punc", "v": "}" }] },
                { "tokens": [{ "t": "lit", "v": "**Project:** " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "project" }, { "t": "punc", "v": "|" }, { "t": "str", "v": "Apollo|Borealis|Cygnus" }, { "t": "punc", "v": "}" }] },
                { "tokens": [] },
                { "tokens": [{ "t": "punc", "v": "{" }, { "t": "flow", "v": "if" }, { "t": "punc", "v": ":" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "urgent?" }, { "t": "punc", "v": "}" }] },
                { "tokens": [{ "t": "lit", "v": "  > " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "upper" }, { "t": "punc", "v": ":" }, { "t": "str", "v": "needs decision today" }, { "t": "punc", "v": "}" }] },
                { "tokens": [{ "t": "punc", "v": "{" }, { "t": "flow", "v": "/if" }, { "t": "punc", "v": "}" }] },
                { "tokens": [] },
                { "tokens": [{ "t": "lit", "v": "### Agenda" }] },
                { "tokens": [{ "t": "punc", "v": "{" }, { "t": "flow", "v": "repeat" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "3" }, { "t": "punc", "v": "}" }] },
                { "tokens": [{ "t": "lit", "v": "  - Item " }, { "t": "punc", "v": "{" }, { "t": "kw", "v": "index" }, { "t": "punc", "v": "}" }] },
                { "tokens": [{ "t": "punc", "v": "{" }, { "t": "flow", "v": "/repeat" }, { "t": "punc", "v": "}" }] },
                { "tokens": [] },
                { "tokens": [{ "t": "lit", "v": "### Notes" }] },
                { "tokens": [{ "t": "punc", "v": "{" }, { "t": "kw", "v": "cursor" }, { "t": "punc", "v": "}" }, { "t": "cursor", "v": "" }] }
            ]),
            form_fields: json!([
                { "key": "topic",     "label": "Meeting topic",       "type": "text", "req": true,  "default": "" },
                { "key": "attendees", "label": "Attendees",            "type": "text", "req": false, "default": "" },
                { "key": "project",   "label": "Project",              "type": "dropdown", "options": ["Apollo", "Borealis", "Cygnus"], "default": "Apollo" },
                { "key": "urgent?",   "label": "Mark as urgent",       "type": "toggle", "default": false }
            ]),
            form_values: json!({
                "topic": "Q3 launch readiness",
                "attendees": "Jordan, Priya, Marco",
                "project": "Borealis",
                "urgent?": true
            }),
        },
        Snippet {
            id: "c3d4e5".to_string(),
            trigger: ";cl".to_string(),
            label: "Changelog entry".to_string(),
            group: "dev".to_string(),
            enabled: true,
            uses: 96,
            last_used: "3h ago".to_string(),
            content_type: "MARKDOWN".to_string(),
            lua: Some(true),
            preview: json!([
                { "t": "lit", "v": "## [" }, { "t": "form", "v": "{form:version}" },
                { "t": "lit", "v": "] — " }, { "t": "var", "v": "{date}" }
            ]),
            dsl: json!([
                { "tokens": [{ "t": "cmt", "v": "-- Changelog script in Lua" }] }
            ]),
            form_fields: json!([
                { "key": "version", "label": "Version", "type": "text", "req": true, "default": "" }
            ]),
            form_values: json!({
                "version": "v0.4.0"
            }),
        }
    ];

    let initial_adapters = vec![
        json!({ "id": "gist", "name": "GitHub Gist", "icon": "GitHub", "active": true, "desc": "Each group becomes one Gist; snippets stored as YAML files.", "last": "32 seconds ago", "health": "ok", "pushed": 24, "pulled": 0 }),
        json!({ "id": "s3", "name": "S3 / S3-compatible", "icon": "Aws", "active": false, "desc": "Single bucket with group-prefixed paths. Works with MinIO, R2, Backblaze B2.", "last": "—", "health": "idle", "pushed": 0, "pulled": 0 }),
        json!({ "id": "rest", "name": "REST API", "icon": "Webhook", "active": false, "desc": "Generic adapter for self-hosted backends. Bearer token or API key auth.", "last": "—", "health": "idle", "pushed": 0, "pulled": 0 })
    ];

    let initial_history = vec![
        json!({ "ts": "14:32:18", "op": "push", "count": 2, "status": "ok", "msg": "Pushed 2 changed snippets to gist:om-personal" }),
        json!({ "ts": "14:18:02", "op": "pull", "count": 0, "status": "ok", "msg": "Pull complete. No remote changes." }),
        json!({ "ts": "14:02:55", "op": "push", "count": 1, "status": "ok", "msg": "Pushed 1 changed snippet to gist:om-work" }),
        json!({ "ts": "13:47:11", "op": "pull", "count": 3, "status": "ok", "msg": "Pulled 3 updates from gist:om-work" }),
        json!({ "ts": "13:31:42", "op": "auth", "count": 0, "status": "warn", "msg": "GitHub PAT will expire in 14 days." }),
        json!({ "ts": "13:30:00", "op": "push", "count": 5, "status": "ok", "msg": "Pushed 5 changed snippets." })
    ];

    tauri::Builder::default()
        .manage(AppState {
            paused: Mutex::new(false),
            snippets: Mutex::new(initial_snippets),
            sync_adapters: Mutex::new(initial_adapters),
            sync_history: Mutex::new(initial_history),
        })
        .setup(|app| {
            tracing_subscriber::fmt::init();
            tracing::info!("OpenMacro GUI starting up");

            // Make the main window visible
            let window = app.get_window("main").expect("main window must exist");
            window.show().expect("failed to show main window");

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_snippets,
            save_snippet,
            delete_snippet,
            get_groups,
            get_engine_status,
            toggle_engine,
            get_sync_status,
            trigger_sync
        ])
        .run(tauri::generate_context!())
        .expect("error while running OpenMacro application");
}
