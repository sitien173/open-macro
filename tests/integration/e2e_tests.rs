use std::fs;
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use openmacro_grpc::proto::{CreateSnippetRequest, ListSnippetsRequest, SnippetBody};
use openmacro_sdk::Client;

fn unique_temp_dir() -> PathBuf {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("clock")
        .as_nanos();
    std::env::temp_dir().join(format!("openmacro-daemon-e2e-{nanos}"))
}

fn start_daemon(config_path: &PathBuf) -> Child {
    Command::new(env!("CARGO_BIN_EXE_openmacro-daemon"))
        .arg("--port")
        .arg("50061")
        .arg("--config")
        .arg(config_path)
        .env("OPENMACRO_DISABLE_KEYBOARD", "1")
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .expect("spawn daemon")
}

#[tokio::test]
async fn daemon_process_accepts_sdk_snippet_create() {
    let temp_dir = unique_temp_dir();
    fs::create_dir_all(&temp_dir).expect("create temp dir");
    let config_path = temp_dir.join("config.toml");

    let mut child = start_daemon(&config_path);

    let endpoint = "http://127.0.0.1:50061".to_string();
    let mut client = None;
    for _ in 0..40 {
        match Client::connect(endpoint.clone()).await {
            Ok(c) => {
                client = Some(c);
                break;
            }
            Err(_) => tokio::time::sleep(Duration::from_millis(150)).await,
        }
    }

    let client = client.expect("connect to daemon");

    let created = client
        .snippets()
        .create(CreateSnippetRequest {
            trigger: ";e2e".to_string(),
            label: "E2E Snippet".to_string(),
            group_id: "default".to_string(),
            body: Some(SnippetBody {
                content_type: 0,
                template: "hello from e2e".to_string(),
                lua_script: String::new(),
                form_fields: vec![],
            }),
            metadata: Default::default(),
        })
        .await
        .expect("create snippet");

    let listed = client
        .snippets()
        .list(ListSnippetsRequest {
            group_id: String::new(),
            include_disabled: true,
        })
        .await
        .expect("list snippets");

    assert!(listed.iter().any(|s| s.id == created.id));

    let _ = child.kill();
    let _ = child.wait();

    let _ = fs::remove_dir_all(&temp_dir);
}
