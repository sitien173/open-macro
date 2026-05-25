use std::net::SocketAddr;
use std::time::Duration;

use openmacro_grpc::proto::{CreateSnippetRequest, SnippetBody, TriggerRequest};
use openmacro_grpc::server::OpenMacroGrpcServer;
use openmacro_sdk::Client;

#[tokio::test]
async fn sdk_create_trigger_and_watch_expansions() {
    let listener = std::net::TcpListener::bind("127.0.0.1:0").expect("bind ephemeral port");
    let addr: SocketAddr = listener.local_addr().expect("read local addr");
    drop(listener);
    let server = OpenMacroGrpcServer::new();
    tokio::spawn(async move {
        if let Err(error) = server.serve(addr).await {
            panic!("grpc server failed: {error}");
        }
    });
    tokio::time::sleep(Duration::from_millis(250)).await;

    let endpoint = format!("http://{}", addr);
    let mut connected = None;
    let mut last_error = None;
    for _ in 0..30 {
        match Client::connect(endpoint.clone()).await {
            Ok(client) => {
                connected = Some(client);
                break;
            }
            Err(error) => {
                last_error = Some(error.to_string());
                tokio::time::sleep(Duration::from_millis(100)).await;
            }
        }
    }
    let client = connected.unwrap_or_else(|| panic!("connect sdk: {:?}", last_error));

    let mut watch = client
        .expansions()
        .watch_expansions()
        .await
        .expect("watch stream");

    let snippet = client
        .snippets()
        .create(CreateSnippetRequest {
            trigger: ";sig".to_string(),
            label: "Signature".to_string(),
            group_id: String::new(),
            body: Some(SnippetBody {
                content_type: 0,
                template: "Best regards".to_string(),
                lua_script: String::new(),
                form_fields: vec![],
            }),
            metadata: Default::default(),
        })
        .await
        .expect("create snippet");

    let expanded = client
        .expansions()
        .trigger(TriggerRequest {
            snippet_id: snippet.id.clone(),
            form_values: Default::default(),
        })
        .await
        .expect("trigger expansion");
    assert_eq!(expanded, "Best regards");

    let event = tokio::time::timeout(Duration::from_secs(2), watch.next())
        .await
        .expect("event within timeout")
        .expect("stream ok")
        .expect("event present");
    assert_eq!(event.snippet_id, snippet.id);
    assert_eq!(event.expanded_text, "Best regards");
}
