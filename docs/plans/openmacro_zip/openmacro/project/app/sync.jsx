/* OpenMacro — Sync settings + Settings screens (combined for brevity). */

const { useState: useStateSync } = React;

function SyncScreen() {
  const Icon = window.Icon;
  const { SYNC_ADAPTERS, SYNC_HISTORY } = window.OM_DATA;
  const [active, setActive] = useStateSync("gist");

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Sync</div>
          <div className="sub">
            Snippets live as portable YAML files locally. Sync adapters push them to a backing store so you can use the same library across machines. Adapters are pluggable — write your own with the <span className="mono">SyncAdapter</span> trait.
          </div>
        </div>
        <div className="actions">
          <button className="btn outline sm"><Icon.Refresh /><span>Sync now</span></button>
        </div>
      </div>

      {/* Active adapter status banner */}
      <div className="panel" style={{ background: "var(--om-accent-tint)", borderColor: "var(--om-accent)" }}>
        <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 16, alignItems: "center" }}>
          <div className="adapter-card" style={{
            width: 56, height: 56, padding: 0, alignItems: "center", justifyContent: "center",
            background: "var(--color-surface)", borderColor: "var(--color-border-subdued)", cursor: "default"
          }}>
            <div className="lockup" style={{ width: 40, height: 40, border: 0 }}>
              <Icon.GitHub />
            </div>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--om-accent-display)" }}>
              GitHub Gist · jordan-r
            </div>
            <div style={{ fontSize: 13, color: "var(--om-accent-display)", opacity: 0.85, marginTop: 2 }}>
              Last sync 32 seconds ago · 24 snippets across 4 groups · Health <b>OK</b>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn outline sm">Configure</button>
            <button className="btn primary sm"><Icon.Refresh /><span>Pull + push</span></button>
          </div>
        </div>
      </div>

      <div className="section-title">Adapters</div>
      <div className="sync-grid">
        {SYNC_ADAPTERS.map((a) => {
          const I = Icon[a.icon] || Icon.Cloud;
          const isActive = active === a.id;
          return (
            <div key={a.id} className={"adapter-card" + (isActive ? " active" : "")} onClick={() => setActive(a.id)}>
              <div className="head">
                <div className="lockup"><I /></div>
                <div style={{ flex: 1 }}>
                  <div className="name">{a.name}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)" }}>
                    {isActive ? "ACTIVE" : "AVAILABLE"}
                  </div>
                </div>
                {isActive
                  ? <Badge tone="green">Connected</Badge>
                  : <Badge tone="gray">Not configured</Badge>}
              </div>
              <div className="desc">{a.desc}</div>
              <div className="stats">
                <span>↑ {a.pushed} pushed</span>
                <span>↓ {a.pulled} pulled</span>
                <span>{a.last !== "—" ? `synced ${a.last}` : "never synced"}</span>
              </div>
              {!isActive && (
                <button className="btn outline sm" style={{ alignSelf: "flex-start" }}>
                  <Icon.Plus /><span>Connect</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="section-title">Sync history</div>
      <div className="sync-log">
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
            {SYNC_HISTORY.map((row, i) => (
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
                    ? <Badge tone="green">OK</Badge>
                    : row.status === "warn"
                      ? <Badge tone="yellow">Warn</Badge>
                      : <Badge tone="red">Error</Badge>}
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
      }}>
        <div style={{ padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div style={{ color: "var(--color-icon-yellow)", flexShrink: 0, marginTop: 2 }}>
            <Icon.Lock />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-icon-yellow)" }}>
              GitHub PAT expires in 14 days
            </div>
            <div style={{ fontSize: 13, color: "var(--color-icon-yellow)", marginTop: 2 }}>
              Your personal access token (<span className="mono">ghp_…aP7q</span>) will stop working on Jun 8. Rotate it before then to keep sync uninterrupted.
            </div>
          </div>
          <button className="btn outline sm">Rotate token</button>
        </div>
      </div>
    </div>
  );
}

window.SyncScreen = SyncScreen;
