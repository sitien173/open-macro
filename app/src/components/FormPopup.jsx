import React, { useState, useEffect } from 'react';
import { Icon } from './Icons';

export function TargetApp({ typed, typing }) {
  return (
    <div className="target-app">
      <div className="ta-titlebar">
        <span style={{ flex: 1, textAlign: "center", color: "var(--color-text-subdued)" }}>
          Compose — jordan@acme.com — Outlook
        </span>
      </div>
      <div className="ta-ribbon">
        <div className="group"><span className="icn"><Icon.Send /></span><span>Send</span></div>
        <div className="group"><span className="icn"><Icon.Copy /></span><span>Attach</span></div>
        <div className="group"><span className="icn"><Icon.Tag /></span><span>Mark</span></div>
        <div className="group"><span className="icn"><Icon.Globe /></span><span>Schedule</span></div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 11, color: "var(--color-text-placeholder)", fontFamily: "var(--om-mono)" }}>
          Cursor here ▍
        </div>
      </div>
      <div className="ta-body">
        <div className="doc">
          <div style={{ borderBottom: "1px solid var(--color-border-subdued)", paddingBottom: 12, marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "70px 1fr", rowGap: 4, fontSize: 13 }}>
              <span style={{ color: "var(--color-text-subdued)" }}>To</span>
              <span>priya.shankar@acme.com, marco.tate@acme.com</span>
              <span style={{ color: "var(--color-text-subdued)" }}>Subject</span>
              <span>Q3 launch readiness · notes </span>
            </div>
          </div>
          <p>Hi team,</p>
          <p>Putting together notes for our 1pm sync. Snippet on the way:</p>
          <p style={{ fontFamily: "var(--om-mono)", color: "var(--color-text-subdued)", fontSize: 13, margin: 0 }}>
            <span className="typed">{typed}</span>
            {typing && <span style={{
              display: "inline-block", width: 2, height: 16,
              background: "var(--om-accent)", verticalAlign: "text-bottom",
              animation: "caret 1.1s steps(2) infinite", marginLeft: 1,
            }} />}
          </p>
          <p style={{ marginTop: 32, color: "var(--color-text-placeholder)", fontSize: 13 }}>
            <em>(OpenMacro listens globally — type the trigger into any input on Windows.)</em>
          </p>
        </div>
      </div>
    </div>
  );
}

export function FormPopup({ onClose, position = "pinned", onSubmit }) {
  // Simulated "typing" animation in the target app.
  const [typed, setTyped] = useState("");
  const [typing, setTyping] = useState(true);
  
  useEffect(() => {
    let i = 0;
    const target = ";meet";
    const t = setInterval(() => {
      i += 1;
      setTyped(target.slice(0, i));
      if (i >= target.length) { 
        clearInterval(t); 
        setTyping(false); 
      }
    }, 110);
    return () => clearInterval(t);
  }, []);

  const [vals, setVals] = useState({
    topic: "Q3 launch readiness",
    attendees: "Jordan, Priya, Marco",
    project: "Borealis",
    "urgent?": true,
  });

  const update = (k, v) => setVals({ ...vals, [k]: v });

  // Pinned to right or centered
  const popupStyle = position === "pinned"
    ? { right: 32, top: 96 }
    : { left: "50%", top: "50%", transform: "translate(-50%, -50%)" };

  const formFields = [
    { key: "topic",     label: "Meeting topic",       type: "text", req: true,  default: "" },
    { key: "attendees", label: "Attendees",            type: "text", req: false, default: "" },
    { key: "project",   label: "Project",              type: "dropdown", options: ["Apollo", "Borealis", "Cygnus"], default: "Apollo" },
    { key: "urgent?",   label: "Mark as urgent",       type: "toggle", default: false }
  ];

  const handleInsert = () => {
    if (onSubmit) {
      onSubmit(vals);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 100 }}>
      <TargetApp typed={typed} typing={typing} />

      <div className="scrim" style={{ background: "rgba(15,15,15,0.25)" }}>
        <div className="tauri-popup" style={popupStyle}>
          <div className="ttlbar">
            <span className="ttl">
              <span className="om-mark">{";>"}</span>
              <span style={{ marginLeft: 6 }}>OpenMacro · fill snippet</span>
            </span>
            <button className="x" onClick={onClose}><Icon.X style={{ width: 10, height: 10 }} /></button>
          </div>
          <div className="pop-head">
            <span className="trig"><span className="pre">;</span>meet</span>
            <h4 style={{ margin: 0 }}>Meeting notes template</h4>
            <span style={{ flex: 1 }} />
            <span className="badge blue">4 fields</span>
          </div>
          <div className="pop-body">
            {formFields.map((f) => {
              if (f.type === "toggle") {
                return (
                  <div key={f.key} className="popf" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <div
                      className={"switch" + (vals[f.key] ? " on" : "")}
                      style={{
                        width: 32, height: 18, background: vals[f.key] ? "var(--om-accent)" : "var(--color-surface-strong)",
                        borderRadius: 9, position: "relative", cursor: "pointer", flexShrink: 0,
                      }}
                      onClick={() => update(f.key, !vals[f.key])}
                    >
                      <span style={{
                        position: "absolute", top: 2, left: 2, width: 14, height: 14, borderRadius: 7,
                        background: "#fff", transform: vals[f.key] ? "translateX(14px)" : "translateX(0)",
                        transition: "transform 120ms",
                      }} />
                    </div>
                    <label style={{ fontSize: 13, color: "var(--color-text-default)", fontWeight: 400, cursor: "pointer" }} onClick={() => update(f.key, !vals[f.key])}>
                      {f.label}
                    </label>
                  </div>
                );
              }
              if (f.type === "dropdown") {
                return (
                  <div key={f.key} className="popf">
                    <label>{f.label}{f.req && <span className="req">*</span>}</label>
                    <select value={vals[f.key]} onChange={e => update(f.key, e.target.value)}>
                      {f.options.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                );
              }
              const Large = f.key === "attendees";
              return (
                <div key={f.key} className="popf">
                  <label>{f.label}{f.req && <span className="req">*</span>}</label>
                  {Large
                    ? <textarea value={vals[f.key]} onChange={e => update(f.key, e.target.value)} />
                    : <input value={vals[f.key]} onChange={e => update(f.key, e.target.value)}
                             autoFocus={f.key === "topic"} />}
                </div>
              );
            })}
          </div>
          <div className="pop-foot">
            <span className="hint"><kbd>Esc</kbd> cancel</span>
            <span className="hint"><kbd>Tab</kbd> next</span>
            <span style={{ flex: 1 }} />
            <button className="btn outline sm" onClick={onClose}>Cancel</button>
            <button className="btn primary sm" onClick={handleInsert}>
              <Icon.Check style={{ width: 14, height: 14 }} /><span>Insert</span>
              <span className="kbd-hint">⏎</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormPopup;
