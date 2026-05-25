use std::net::SocketAddr;
use std::time::Duration;

use chrono::Utc;
use openmacro_grpc::proto::snippet_service_client::SnippetServiceClient;
use openmacro_grpc::proto::sync_service_client::SyncServiceClient;
use openmacro_grpc::proto::{
    AdapterType, CreateSnippetRequest, Empty, SetAdapterRequest, SnippetBody, TriggerSyncRequest,
};
use openmacro_grpc::server::OpenMacroGrpcServer;
use openmacro_sync::{resolve_last_write_wins, ChangeSet, SyncSnippet};

#[test]
fn conflict_resolution_adds_conflict_suffix() {
    let now = Utc::now();
    let local = SyncSnippet {
        id: "abc".to_string(),
        trigger: ";a".to_string(),
        label: "A".to_string(),
        group: "default".to_string(),
        enabled: true,
        content_type: "plain".to_string(),
        template: "local".to_string(),
        form_fields: vec![],
        metadata: Default::default(),
        updated_at: now,
    };

    let mut remote = local.clone();
    remote.template = "remote".to_string();
    remote.updated_at = now + chrono::Duration::seconds(2);

    let resolved = resolve_last_write_wins(
        ChangeSet {
            modified: vec![local],
            ..Default::default()
        },
        ChangeSet {
            modified: vec![remote],
            ..Default::default()
        },
    );

    assert_eq!(resolved.conflicts.len(), 1);
    assert!(resolved
        .merged
        .modified
        .iter()
        .any(|s| s.id == "abc_conflict"));
}

#[tokio::test]
async fn sync_service_triggers_and_reports_status() {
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
    let mut sync_client = SyncServiceClient::connect(endpoint.clone())
        .await
        .expect("connect sync client");
    let mut snippet_client = SnippetServiceClient::connect(endpoint)
        .await
        .expect("connect snippet client");

    snippet_client
        .create_snippet(CreateSnippetRequest {
            trigger: ";sig".to_string(),
            label: "Signature".to_string(),
            group_id: "work".to_string(),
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

    let set = sync_client
        .set_sync_adapter(SetAdapterRequest {
            adapter: AdapterType::RestApi as i32,
            config: Default::default(),
        })
        .await
        .expect("set sync adapter")
        .into_inner();
    assert_eq!(set.adapter, AdapterType::RestApi as i32);

    let result = sync_client
        .trigger_sync(TriggerSyncRequest { force: true })
        .await
        .expect("trigger sync")
        .into_inner();
    assert!(result.success);
    assert!(result.pushed_count >= 1);

    let status = sync_client
        .get_sync_status(Empty {})
        .await
        .expect("get sync status")
        .into_inner();
    assert_eq!(status.adapter, AdapterType::RestApi as i32);
    assert!(status.connected);
    assert!(status.last_synced_at > 0);
}
