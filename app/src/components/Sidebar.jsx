import React from 'react';
import { Icon } from './Icons';

const NAV_ITEMS = [
  { id: "library",   icon: "Snippets", label: "Snippets",       count: 24,   kbd: "⌘1" },
  { id: "editor",    icon: "Code",     label: "Editor",         kbd: "⌘E" },
  { id: "log",       icon: "Pulse",    label: "Expansion log",  count: "live", kbd: "⌘L" },
  { id: "sdk",       icon: "Terminal", label: "SDK explorer",   kbd: "⌘K" },
  { id: "sync",      icon: "Cloud",    label: "Sync",           kbd: "⌘S" },
  { id: "settings",  icon: "Settings", label: "Settings",       kbd: "⌘," },
];

export function Sidebar({ route, setRoute, syncAdapter = "GitHub Gist", engineRunning = true, snippetCount = 24 }) {
  return (
    <aside className="app-sidebar">
      <div className="nav-section">Workspace</div>
      {NAV_ITEMS.slice(0, 4).map((n) => {
        const I = Icon[n.icon] || Icon.Snippets;
        const active = route === n.id;
        
        // Use snippetCount dynamically if n.id is library
        const displayCount = n.id === "library" ? snippetCount : n.count;

        return (
          <button key={n.id} className={"nav" + (active ? " active" : "")} onClick={() => setRoute(n.id)}>
            <I style={{ width: 16, height: 16 }} />
            <span>{n.label}</span>
            {displayCount != null && (
              displayCount === "live"
                ? <span className="badge green" style={{ marginLeft: "auto" }}><span className="dot" />Live</span>
                : <span className="count">{displayCount}</span>
            )}
          </button>
        );
      })}

      <div className="nav-section">Workspace setup</div>
      {NAV_ITEMS.slice(4).map((n) => {
        const I = Icon[n.icon] || Icon.Snippets;
        const active = route === n.id;
        return (
          <button key={n.id} className={"nav" + (active ? " active" : "")} onClick={() => setRoute(n.id)}>
            <I style={{ width: 16, height: 16 }} />
            <span>{n.label}</span>
          </button>
        );
      })}

      <div className="sidebar-foot">
        <div className="nav-section">Quick status</div>
        <div className="sync-card">
          <div className="row">
            <Icon.Cloud style={{ width: 14, height: 14 }} />
            <span className="label" style={{ marginLeft: 6 }}>{syncAdapter}</span>
            <span className="val">synced</span>
          </div>
          <div className="row">
            <Icon.Cpu style={{ width: 14, height: 14 }} />
            <span className="label" style={{ marginLeft: 6 }}>Engine</span>
            <span className="val" style={{ color: "var(--color-text-display)" }}>
              {engineRunning ? "running" : "paused"}
            </span>
          </div>
          <div className="row">
            <Icon.Bolt style={{ width: 14, height: 14 }} />
            <span className="label" style={{ marginLeft: 6 }}>Latency</span>
            <span className="val mono">{"<10ms"}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
export default Sidebar;
