import React from 'react';
import { Icon } from './Icons';
import { OmMark } from './WinWindow';

export function Brand({ version = "0.4.0" }) {
  return (
    <div className="brand">
      <OmMark />
      <span className="name" style={{ marginLeft: 8 }}>
        <span className="light">Open</span>Macro
      </span>
      <span className="ver">v{version}</span>
    </div>
  );
}

export function Topbar({ paused, setPaused, onOpenForm, onTweaks, search, setSearch }) {
  return (
    <header className="app-topbar">
      <Brand />
      <div className={"top-status" + (paused ? " paused" : "")}>
        <span className="dot" />
        <span style={{ marginLeft: 6 }}>{paused ? "Paused" : "Listening for triggers"}</span>
      </div>
      <div className="spacer" />
      <div className="topbar-search">
        <Icon.Search style={{ width: 14, height: 14 }} />
        <input 
          placeholder="Search snippets by trigger, label, or content…" 
          value={search || ""}
          onChange={(e) => setSearch && setSearch(e.target.value)}
        />
        <span className="kbd">⌘K</span>
      </div>
      <button className="btn ghost sm" onClick={onOpenForm} title="Simulate keyboard trigger">
        <Icon.Keyboard />
        <span>Trigger demo</span>
      </button>
      <button className="btn ghost sm" onClick={() => setPaused && setPaused(!paused)}>
        {paused ? <Icon.Play /> : <Icon.Pause />}
        <span>{paused ? "Resume" : "Pause engine"}</span>
      </button>
      <button className="topbar-iconbtn" title="Notifications"><Icon.Bell /></button>
      <button className="topbar-iconbtn" onClick={onTweaks} title="Tweaks"><Icon.Wrench /></button>
    </header>
  );
}
export default Topbar;
