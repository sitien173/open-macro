import React from 'react';

export function OmMark({ size = 26, className = "om-mark" }) {
  return (
    <span className={className} style={{ width: size, height: size, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ display: "inline-block", transform: "translateY(-0.5px)" }}>
        {";>"}
      </span>
    </span>
  );
}

export function WinWindow({ title, dark, children }) {
  const handleClose = () => {
    // In Tauri, this would close the window
    if (window.__TAURI__) {
      const { getCurrent } = window.__TAURI__.window;
      getCurrent().close();
    }
  };

  const handleMinimize = () => {
    if (window.__TAURI__) {
      const { getCurrent } = window.__TAURI__.window;
      getCurrent().minimize();
    }
  };

  const handleMaximize = () => {
    if (window.__TAURI__) {
      const { getCurrent } = window.__TAURI__.window;
      getCurrent().toggleMaximize();
    }
  };

  return (
    <div className={"win-stage" + (dark ? " dark-stage" : "")}>
      <div className="win-window">
        <div className="win-titlebar">
          <div className="title" style={{ cursor: "default" }}>
            <OmMark size={14} />
            <span style={{ marginLeft: 6 }}>{title || "OpenMacro"}</span>
          </div>
          <div className="win-controls">
            <button className="win-ctrl" title="Minimize" onClick={handleMinimize}>
              <svg viewBox="0 0 10 10"><path d="M0 5h10" /></svg>
            </button>
            <button className="win-ctrl" title="Maximize" onClick={handleMaximize}>
              <svg viewBox="0 0 10 10"><rect x="0.5" y="0.5" width="9" height="9" /></svg>
            </button>
            <button className="win-ctrl close" title="Close" onClick={handleClose}>
              <svg viewBox="0 0 10 10"><path d="M0 0l10 10M10 0L0 10" /></svg>
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
