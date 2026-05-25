import React, { useState } from 'react';
import { Icon } from '../components/Icons';

export function Sync() {
  const [activeAdapter, setActiveAdapter] = useState("gist");
  const [syncHistory, setSyncHistory] = useState([
    { ts: "14:32:18", op: "push", count: 2, status: "ok",     msg: "Pushed 2 changed snippets to gist:om-personal" },
    { ts: "14:18:02", op: "pull", count: 0, status: "ok",     msg: "Pull complete. No remote changes." },
    { ts: "14:02:55", op: "push", count: 1, status: "ok",     msg: "Pushed 1 changed snippet to gist:om-work" },
    { ts: "13:47:11", op: "pull", count: 3, status: "ok",     msg: "Pulled 3 updates from gist:om-work" },
    { ts: "13:31:42", op: "auth", count: 0, status: "warn",   msg: "GitHub PAT will expire in 14 days." },
    { ts: "13:30:00", op: "push", count: 5, status: "ok",     msg: "Pushed 5 changed snippets." },
  ]);

  const [syncAdapters, setSyncAdapters] = useState([
    { id: "gist",   name: "GitHub Gist", icon: "GitHub", active: true,  desc: "Each group becomes one Gist; snippets stored as YAML files.", last: "32 seconds ago", health: "ok",    pushed: 24, pulled: 0 },
    { id: "s3",     name: "S3 / S3-compatible", icon: "Aws", active: false, desc: "Single bucket with group-prefixed paths. Works with MinIO, R2, Backblaze B2.", last: "—", health: "idle", pushed: 0, pulled: 0 },
    { id: "rest",   name: "REST API", icon: "Webhook", active: false, desc: "Generic adapter for self-hosted backends. Bearer token or API key auth.", last: "—", health: "idle", pushed: 0, pulled: 0 },
  ]);

  const handleSyncNow = () => {
    const now = new Date();
    const ts = now.toLocaleTimeString("en-US", { hour12: false });
    const newEntry = {
      ts,
      op: "pull",
      count: 0,
      status: "ok",
      msg: "Synchronization completed successfully. All snippets up-to-date."
    };
    setSyncHistory([newEntry, ...syncHistory]);
  };

  const handleConnectAdapter = (id) => {
    setSyncAdapters(syncAdapters.map(a => ({
      ...a,
      active: a.id === id
    })));
    setActiveAdapter(id);
  };

  const activeAdapterDetails = syncAdapters.find(a => a.id === activeAdapter) || syncAdapters[0];

  return (
    <div className="page" style={{ overflowY: "auto", height: "100%" }}>
      <div className="page-head">
        <div>
          <div className="h1">Sync</div>
          <div className="sub">
            Snippets live as portable YAML files locally. Sync adapters push them to a backing store so you can use the same library across machines. Adapters are pluggable — write your own with the <span className="mono">SyncAdapter</span> trait.
          </div>
        </div>
        <div className="actions">
          <button className="btn outline sm" onClick={handleSyncNow} type="button">
            <Icon.Refresh /><span>Sync now</span>
          </button>
        </div>
      </div>

      {/* Active adapter status banner */}
      <div className="panel" style={{ background: "var(--om-accent-tint)", borderColor: "var(--om-accent)", marginTop: 16 }}>
        <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 16, alignItems: "center" }}>
          <div className="adapter-card" style={{
            width: 56, height: 56, padding: 0, alignItems: "center", justifyContent: "center",
            background: "var(--color-surface)", borderColor: "var(--color-border-subdued)", cursor: "default",
            boxShadow: "none"
          }}>
            <div className="lockup" style={{ width: 40, height: 40, border: 0 }}>
              {activeAdapterDetails.id === "gist" ? <Icon.GitHub /> : activeAdapterDetails.id === "s3" ? <Icon.Aws /> : <Icon.Webhook />}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--om-accent-display)" }}>
              {activeAdapterDetails.name} · connected
            </div>
            <div style={{ fontSize: 13, color: "var(--om-accent-display)", opacity: 0.85, marginTop: 2 }}>
              Last sync {activeAdapterDetails.last} · 24 snippets across 5 groups · Health <b>OK</b>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn outline sm" type="button">Configure</button>
            <button className="btn primary sm" onClick={handleSyncNow} type="button">
              <Icon.Refresh /><span>Pull + push</span>
            </button>
          </div>
        </div>
      </div>

      <div className="section-title" style={{ marginTop: 24 }}>Adapters</div>
      <div className="sync-grid" style={{ marginTop: 8 }}>
        {syncAdapters.map((a) => {
          const I = a.id === "gist" ? Icon.GitHub : a.id === "s3" ? Icon.Aws : Icon.Webhook;
          const isActive = a.id === activeAdapter;
          return (
            <div 
              key={a.id} 
              className={"adapter-card" + (isActive ? " active" : "")} 
              onClick={() => handleConnectAdapter(a.id)}
            >
              <div className="head">
                <div className="lockup"><I style={{ width: 22, height: 22 }} /></div>
                <div style={{ flex: 1, marginLeft: 8 }}>
                  <div className="name">{a.name}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)", textTransform: "uppercase" }}>
                    {isActive ? "ACTIVE" : "AVAILABLE"}
                  </div>
                </div>
                {isActive
                  ? <span className="badge green"><span className="dot" />Connected</span>
                  : <span className="badge gray"><span className="dot" />Not configured</span>}
              </div>
              <div className="desc">{a.desc}</div>
              <div className="stats">
                <span>↑ {a.pushed} pushed</span>
                <span>↓ {a.pulled} pulled</span>
              </div>
              {!isActive && (
                <button className="btn outline sm" style={{ alignSelf: "flex-start", marginTop: 8 }} onClick={(e) => { e.stopPropagation(); handleConnectAdapter(a.id); }} type="button">
                  <Icon.Plus /><span>Connect</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="section-title" style={{ marginTop: 24 }}>Sync history</div>
      <div className="sync-log" style={{ marginTop: 8 }}>
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: 110 }}>Time</th>
              <th style={{ width: 90 }}>Op</th>
              <th style={{ width: 80, textAlign: "right" }}>Items</th>
              <th style={{ width: 90 }}>Status</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {syncHistory.map((row, i) => (
              <tr key={i}>
                <td className="mono" style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>{row.ts}</td>
                <td>
                  <span style={{
                    fontFamily: "var(--om-mono)", fontSize: 11, textTransform: "uppercase",
                    color: row.op === "push" ? "var(--color-text-display)"
                      : row.op === "pull" ? "var(--color-icon-blue)"
                      : "var(--color-icon-yellow)",
                  }}>{row.op}</span>
                </td>
                <td className="right mono" style={{ color: "var(--color-text-default)", fontSize: 12 }}>{row.count}</td>
                <td>
                  {row.status === "ok"
                    ? <span className="badge green"><span className="dot" />OK</span>
                    : row.status === "warn"
                      ? <span className="badge yellow"><span className="dot" />Warn</span>
                      : <span className="badge red"><span className="dot" />Error</span>}
                </td>
                <td style={{ fontSize: 13, color: "var(--color-text-subdued)" }}>{row.msg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Warning card */}
      <div className="panel" style={{
        background: "var(--color-decorative-yellow)",
        borderColor: "var(--color-border-yellow)",
        marginTop: 16
      }}>
        <div style={{ padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ color: "var(--color-icon-yellow)", flexShrink: 0, marginTop: 2 }}>
            <Icon.Lock />
          </div>
          <div style={{ flex: 1, marginLeft: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-icon-yellow)" }}>
              GitHub PAT expires in 14 days
            </div>
            <div style={{ fontSize: 13, color: "var(--color-icon-yellow)", marginTop: 2 }}>
              Your personal access token (<span className="mono">ghp_…aP7q</span>) will stop working on Jun 8. Rotate it before then to keep sync uninterrupted.
            </div>
          </div>
          <button className="btn outline sm" type="button">Rotate token</button>
        </div>
      </div>
    </div>
  );
}

export default Sync;
