/* OpenMacro — Windows 11 chrome + App shell (top bar + sidebar). */

const { useEffect, useState } = React;

// ---- Logo glyph (no PNG; pure SVG/text) -------------------------
function OmMark({ size = 26, className = "om-mark" }) {
  return (
    <span className={className} style={{ width: size, height: size }}>
      <span style={{ display: "inline-block", transform: "translateY(-0.5px)" }}>
        {";>"}
      </span>
    </span>
  );
}
window.OmMark = OmMark;

// ---- Brand lockup ------------------------------------------------
function Brand({ version = "0.4.0" }) {
  return (
    <div className="brand">
      <OmMark />
      <span className="name">
        <span className="light">Open</span>Macro
      </span>
      <span className="ver">v{version}</span>
    </div>
  );
}
window.Brand = Brand;

// ---- Windows 11 chrome wrapper -----------------------------------
function WinWindow({ title, dark, children }) {
  return (
    <div className={"win-stage" + (dark ? " dark-stage" : "")}>
      <div className="win-window">
        <div className="win-titlebar">
          <div className="title">
            <OmMark size={14} />
            <span>{title || "OpenMacro"}</span>
          </div>
          <div className="win-controls">
            <button className="win-ctrl" title="Minimize">
              <svg viewBox="0 0 10 10"><path d="M0 5h10" /></svg>
            </button>
            <button className="win-ctrl" title="Maximize">
              <svg viewBox="0 0 10 10"><rect x="0.5" y="0.5" width="9" height="9" /></svg>
            </button>
            <button className="win-ctrl close" title="Close">
              <svg viewBox="0 0 10 10"><path d="M0 0l10 10M10 0L0 10" /></svg>
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
window.WinWindow = WinWindow;

// ---- Sidebar -----------------------------------------------------
const NAV_ITEMS = [
  { id: "library",   icon: "Snippets", label: "Snippets",       count: 24,   kbd: "⌘1" },
  { id: "editor",    icon: "Code",     label: "Editor",         kbd: "⌘E" },
  { id: "log",       icon: "Pulse",    label: "Expansion log",  count: "live", kbd: "⌘L" },
  { id: "sdk",       icon: "Terminal", label: "SDK explorer",   kbd: "⌘K" },
  { id: "sync",      icon: "Cloud",    label: "Sync",           kbd: "⌘S" },
  { id: "settings",  icon: "Settings", label: "Settings",       kbd: "⌘," },
];

function Sidebar({ route, setRoute, syncAdapter, syncLast }) {
  const Icon = window.Icon;
  return (
    <aside className="app-sidebar">
      <div className="nav-section">Workspace</div>
      {NAV_ITEMS.slice(0, 4).map((n) => {
        const I = Icon[n.icon];
        const active = route === n.id;
        return (
          <button key={n.id} className={"nav" + (active ? " active" : "")} onClick={() => setRoute(n.id)}>
            <I />
            <span>{n.label}</span>
            {n.count != null && (
              n.count === "live"
                ? <span className="badge green" style={{ marginLeft: "auto" }}><span className="dot" />Live</span>
                : <span className="count">{n.count}</span>
            )}
          </button>
        );
      })}

      <div className="nav-section">Workspace setup</div>
      {NAV_ITEMS.slice(4).map((n) => {
        const I = Icon[n.icon];
        const active = route === n.id;
        return (
          <button key={n.id} className={"nav" + (active ? " active" : "")} onClick={() => setRoute(n.id)}>
            <I />
            <span>{n.label}</span>
          </button>
        );
      })}

      <div className="sidebar-foot">
        <div className="nav-section">Quick status</div>
        <div className="sync-card">
          <div className="row">
            <Icon.Cloud />
            <span className="label">{syncAdapter}</span>
            <span className="val">synced</span>
          </div>
          <div className="row">
            <Icon.Cpu />
            <span className="label">Engine</span>
            <span className="val" style={{ color: "var(--color-text-display)" }}>running</span>
          </div>
          <div className="row">
            <Icon.Bolt />
            <span className="label">Latency</span>
            <span className="val mono">{"<10ms"}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
window.Sidebar = Sidebar;

// ---- Topbar ------------------------------------------------------
function Topbar({ paused, setPaused, onOpenForm, onTweaks }) {
  const Icon = window.Icon;
  return (
    <header className="app-topbar">
      <Brand />
      <div className={"top-status" + (paused ? " paused" : "")}>
        <span className="dot" />
        {paused ? "Paused" : "Listening for triggers"}
      </div>
      <div className="spacer" />
      <div className="topbar-search">
        <Icon.Search />
        <input placeholder="Search snippets by trigger, label, or content…" />
        <span className="kbd">⌘K</span>
      </div>
      <button className="btn ghost sm" onClick={onOpenForm} title="Simulate keyboard trigger">
        <Icon.Keyboard />
        <span>Trigger demo</span>
      </button>
      <button className="btn ghost sm" onClick={() => setPaused((p) => !p)}>
        {paused ? <Icon.Play /> : <Icon.Pause />}
        <span>{paused ? "Resume" : "Pause engine"}</span>
      </button>
      <button className="topbar-iconbtn" title="Notifications"><Icon.Bell /></button>
      <button className="topbar-iconbtn" onClick={onTweaks} title="Tweaks"><Icon.Wrench /></button>
    </header>
  );
}
window.Topbar = Topbar;

// ---- Reusable bits ----------------------------------------------
function Badge({ tone = "gray", children, dot = true }) {
  return (
    <span className={"badge " + tone}>
      {dot && <span className="dot" />}
      {children}
    </span>
  );
}
window.Badge = Badge;

function Kbd({ children }) {
  return <kbd style={{
    fontFamily: "var(--om-mono)", fontSize: 11,
    background: "var(--color-surface)",
    border: "1px solid var(--color-border-default)",
    borderRadius: 4, padding: "2px 6px",
    boxShadow: "0 1px 0 rgba(0,0,0,0.05)"
  }}>{children}</kbd>;
}
window.Kbd = Kbd;
