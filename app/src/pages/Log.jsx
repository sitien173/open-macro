import React, { useState, useEffect } from 'react';
import { Icon } from '../components/Icons';

export function appInitial(name) { 
  return name.slice(0,2).toUpperCase(); 
}

export function LogInspector({ event }) {
  if (!event) return (
    <aside className="log-inspector" style={{ minWidth: 320, padding: 20, justifyContent: "center", alignItems: "center", color: "var(--color-text-placeholder)" }}>
      <Icon.Pulse style={{ width: 32, height: 32, marginBottom: 12 }} />
      <span>Select an event to inspect</span>
    </aside>
  );

  return (
    <aside className="log-inspector" style={{ minWidth: 320 }}>
      <div className="insp-head">
        <span className="badge green"><span className="dot" />Success</span>
        <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>{event.label}</div>
        <div style={{ fontFamily: "var(--om-mono)", fontSize: 12, color: "var(--color-text-subdued)", marginTop: 2 }}>
          {event.ts}
        </div>
      </div>
      <div className="insp-body">
        <div>
          <div className="section-title" style={{ marginBottom: 8 }}>Event</div>
          <div className="kv-list">
            <div className="kv"><span className="k">trigger</span><span className="v">{event.trigger}</span></div>
            <div className="kv"><span className="k">snippet_id</span><span className="v">{event.triggerId}</span></div>
            <div className="kv"><span className="k">target_app</span><span className="v">{event.targetApp}</span></div>
            <div className="kv"><span className="k">latency</span><span className="v">8.4ms</span></div>
            <div className="kv"><span className="k">bytes_out</span><span className="v">184</span></div>
            <div className="kv"><span className="k">expansion_mode</span><span className="v">clipboard_paste</span></div>
          </div>
        </div>

        <div>
          <div className="section-title" style={{ marginBottom: 8 }}>Form values</div>
          <pre className="code-block" style={{ margin: 0 }}>
{`{
  `}<span className="k">"topic"</span>{`:     `}<span className="v">"Q3 launch readiness"</span>{`,
  `}<span className="k">"attendees"</span>{`: `}<span className="v">"Jordan, Priya, Marco"</span>{`,
  `}<span className="k">"project"</span>{`:   `}<span className="v">"Borealis"</span>{`,
  `}<span className="k">"urgent?"</span>{`:  `}<span className="v">true</span>{`
}`}
          </pre>
        </div>

        <div>
          <div className="section-title" style={{ marginBottom: 8 }}>Expanded text</div>
          <pre className="code-block" style={{ maxHeight: 180, overflow: "auto", margin: 0 }}>
{`## Q3 launch readiness — 2026-05-25

**Attendees:** Jordan, Priya, Marco
**Project:** Borealis

  > NEEDS DECISION TODAY

### Agenda
  - Item 1
  - Item 2
  - Item 3

### Notes`}
          </pre>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button className="btn outline sm" style={{ flex: 1 }} type="button"><Icon.Copy /><span>Copy JSON</span></button>
          <button className="btn ghost sm" type="button"><Icon.External /><span>Open</span></button>
        </div>
      </div>
    </aside>
  );
}

export function Log() {
  const initialEvents = [
    { id: "e1",  ts: "14:32:18.412", triggerId: "b2c3d4", trigger: ";meet",  label: "Meeting notes template", targetApp: "Notion",    appColor: "#121212" },
    { id: "e2",  ts: "14:31:54.901", triggerId: "a1b2c3", trigger: ";sig",   label: "Email signature",         targetApp: "Outlook",   appColor: "#0078D4" },
    { id: "e3",  ts: "14:30:11.220", triggerId: "g7h8i9", trigger: ";jira",  label: "Jira link",               targetApp: "Slack",     appColor: "#4A154B" },
    { id: "e4",  ts: "14:28:02.554", triggerId: "f6g7h8", trigger: ";pr",    label: "PR description",          targetApp: "GitHub",    appColor: "#181818" },
    { id: "e5",  ts: "14:24:46.118", triggerId: "a1b2c3", trigger: ";sig",   label: "Email signature",         targetApp: "Gmail",     appColor: "#C5221F" },
    { id: "e6",  ts: "14:22:13.882", triggerId: "c3d4e5", trigger: ";cl",    label: "Changelog entry",         targetApp: "VS Code",   appColor: "#0078D4" },
    { id: "e7",  ts: "14:19:55.302", triggerId: "l2m3n4", trigger: ";td",    label: "Today's date",            targetApp: "Excel",     appColor: "#1D6F42" },
    { id: "e8",  ts: "14:16:08.770", triggerId: "g7h8i9", trigger: ";jira",  label: "Jira link",               targetApp: "Linear",    appColor: "#5E6AD2" },
    { id: "e9",  ts: "14:11:32.491", triggerId: "e5f6g7", trigger: ";reply", label: "Email reply — follow up", targetApp: "Outlook",   appColor: "#0078D4" },
    { id: "e10", ts: "14:08:21.106", triggerId: "k1l2m3", trigger: ";rust",  label: "Rust file header",        targetApp: "VS Code",   appColor: "#0078D4" },
    { id: "e11", ts: "14:04:50.815", triggerId: "a1b2c3", trigger: ";sig",   label: "Email signature",         targetApp: "Outlook",   appColor: "#0078D4" },
    { id: "e12", ts: "14:01:09.224", triggerId: "d4e5f6", trigger: ";addr",  label: "Home address",            targetApp: "Chrome",    appColor: "#F4B400" },
  ];

  const [events, setEvents] = useState(initialEvents);
  const [selected, setSelected] = useState(initialEvents[0]);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState("all");

  // Periodically prepend a new event to simulate the live stream.
  useEffect(() => {
    if (paused) return;
    const tick = setInterval(() => {
      setEvents((prev) => {
        const base = prev[0] || { triggerId: "b2c3d4" };
        const triggers = ["sig", "td", "meet", "jira", "pr", "addr", "reply"];
        const apps = [
          ["Outlook", "#0078D4"], ["Slack", "#4A154B"], ["VS Code", "#0078D4"],
          ["Notion", "#121212"], ["GitHub", "#181818"], ["Linear", "#5E6AD2"],
          ["Chrome", "#F4B400"], ["Gmail", "#C5221F"], ["Excel", "#1D6F42"],
        ];
        const trig = triggers[Math.floor(Math.random() * triggers.length)];
        const app  = apps[Math.floor(Math.random() * apps.length)];
        const now = new Date();
        const ts = now.toLocaleTimeString("en-US", { hour12: false }) +
          "." + String(now.getMilliseconds()).padStart(3, "0");
        const labelMap = {
          sig: "Email signature", td: "Today's date", meet: "Meeting notes template",
          jira: "Jira link", pr: "PR description", addr: "Home address",
          reply: "Email reply — follow up",
        };
        const ne = {
          id: "e_" + Math.random().toString(36).slice(2,8),
          ts, trigger: ";" + trig, triggerId: base.triggerId,
          label: labelMap[trig] || "Triggered snippet", targetApp: app[0], appColor: app[1], _new: true,
        };
        return [ne, ...prev].slice(0, 24);
      });
    }, 3200);
    return () => clearInterval(tick);
  }, [paused]);

  const filtered = events.filter(e => filter === "all" || e.trigger === filter);

  return (
    <div className="log-shell">
      <div className="log-stream">
        <div className="filter-bar">
          <div className="live-dot">
            {paused
              ? <span style={{ width: 8, height: 8, background: "var(--color-icon-yellow)", borderRadius: 4, display: "inline-block" }} />
              : <span className="d" />}
            <span style={{ marginLeft: 6 }}>{paused ? "Paused" : `Streaming · ${events.length} events`}</span>
          </div>
          <div className="chip-row" style={{ marginLeft: 12 }}>
            <button className={"chip-btn" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")} type="button">
              All triggers <span className="count">{events.length}</span>
            </button>
            <button className="chip-btn" type="button">Last hour</button>
            <button className="chip-btn" type="button">Errors <span className="count">0</span></button>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <button className="btn ghost sm" onClick={() => setPaused(!paused)} type="button">
            {paused ? <Icon.Play /> : <Icon.Pause />}
            <span>{paused ? "Resume" : "Pause"}</span>
          </button>
          <button className="btn outline sm" type="button">
            <Icon.Download /><span>Export NDJSON</span>
          </button>
        </div>

        {filtered.map((e) => (
          <div
            key={e.id}
            className={"log-event" + (e._new ? " new" : "")}
            onClick={() => setSelected(e)}
            style={selected?.id === e.id ? { borderColor: "var(--om-accent)", background: "var(--om-accent-tint)" } : null}
          >
            <span className="ts">{e.ts}</span>
            <div className="body">
              <div className="head-row">
                <span className="trig"><span className="pre">{e.trigger.slice(0,1)}</span>{e.trigger.slice(1)}</span>
                <span className="label" style={{ marginLeft: 8 }}>{e.label}</span>
              </div>
              <div className="preview">
                ## {e.trigger === ";meet" ? "Q3 launch readiness" : e.label} — 2026-05-25  · 184 bytes  · 8.4ms
              </div>
            </div>
            <span className="target">
              <span className="app-ic" style={{ background: e.appColor, color: "#fff" }}>{appInitial(e.targetApp)}</span>
              <span style={{ marginLeft: 6 }}>{e.targetApp}</span>
            </span>
          </div>
        ))}
      </div>

      <LogInspector event={selected} />
    </div>
  );
}

export default Log;
