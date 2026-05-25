/* OpenMacro — Live expansion log */

const { useState: useStateLog, useEffect: useEffectLog } = React;

function appInitial(name) { return name.slice(0,2).toUpperCase(); }

function LogInspector({ event }) {
  const Icon = window.Icon;
  if (!event) return null;
  return (
    <aside className="log-inspector">
      <div className="insp-head">
        <Badge tone="green">Success</Badge>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{event.label}</div>
        <div style={{ fontFamily: "var(--om-mono)", fontSize: 12, color: "var(--color-text-subdued)" }}>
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
          <div className="code-block">
{`{
  `}<span className="k">"topic"</span>{`:     `}<span className="v">"Q3 launch readiness"</span>{`,
  `}<span className="k">"attendees"</span>{`: `}<span className="v">"Jordan, Priya, Marco"</span>{`,
  `}<span className="k">"project"</span>{`:   `}<span className="v">"Borealis"</span>{`,
  `}<span className="k">"urgent?"</span>{`:  `}<span className="v">true</span>{`
}`}
          </div>
        </div>

        <div>
          <div className="section-title" style={{ marginBottom: 8 }}>Expanded text</div>
          <div className="code-block" style={{ maxHeight: 180, overflow: "auto" }}>
{`## Q3 launch readiness — 2026-05-25

**Attendees:** Jordan, Priya, Marco
**Project:** Borealis

  > NEEDS DECISION TODAY

### Agenda
  - Item 1
  - Item 2
  - Item 3

### Notes
`}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn outline sm"><Icon.Copy /><span>Copy event JSON</span></button>
          <button className="btn ghost sm"><Icon.External /><span>Open snippet</span></button>
        </div>
      </div>
    </aside>
  );
}

function LogScreen() {
  const Icon = window.Icon;
  const { EXPANSION_EVENTS } = window.OM_DATA;
  const [events, setEvents] = useStateLog(EXPANSION_EVENTS);
  const [selected, setSelected] = useStateLog(EXPANSION_EVENTS[0]);
  const [paused, setPaused] = useStateLog(false);
  const [filter, setFilter] = useStateLog("all");

  // Periodically prepend a new event to simulate the live stream.
  useEffectLog(() => {
    if (paused) return;
    const tick = setInterval(() => {
      setEvents((prev) => {
        const base = prev[0];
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
          label: labelMap[trig], targetApp: app[0], appColor: app[1], _new: true,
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
              ? <span style={{ width: 8, height: 8, background: "var(--color-icon-yellow)", borderRadius: 4 }} />
              : <span className="d" />}
            <span>{paused ? "Paused" : `Streaming · ${events.length} events`}</span>
          </div>
          <div className="chip-row" style={{ marginLeft: 12 }}>
            <button className={"chip-btn" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")}>
              All triggers <span className="count">{events.length}</span>
            </button>
            <button className="chip-btn">Last hour</button>
            <button className="chip-btn">Errors <span className="count">0</span></button>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <button className="btn ghost sm" onClick={() => setPaused(p => !p)}>
            {paused ? <Icon.Play /> : <Icon.Pause />}
            <span>{paused ? "Resume" : "Pause stream"}</span>
          </button>
          <button className="btn outline sm">
            <Icon.Download /><span>Export NDJSON</span>
          </button>
        </div>

        {filtered.map((e) => (
          <div
            key={e.id}
            className={"log-event" + (e._new ? " new" : "") + (selected?.id === e.id ? " selected" : "")}
            onClick={() => setSelected(e)}
            style={selected?.id === e.id ? { borderColor: "var(--om-accent)", background: "var(--om-accent-tint)" } : null}
          >
            <span className="ts">{e.ts}</span>
            <div className="body">
              <div className="head-row">
                <span className="trig"><span className="pre">{e.trigger.slice(0,1)}</span>{e.trigger.slice(1)}</span>
                <span className="label">{e.label}</span>
              </div>
              <div className="preview">
                ## {e.trigger === ";meet" ? "Q3 launch readiness" : e.label} — 2026-05-25  · 184 bytes  · 8.4ms
              </div>
            </div>
            <span className="target">
              <span className="app-ic" style={{ background: e.appColor, color: "#fff" }}>{appInitial(e.targetApp)}</span>
              <span>{e.targetApp}</span>
            </span>
          </div>
        ))}
      </div>

      <LogInspector event={selected} />
    </div>
  );
}

window.LogScreen = LogScreen;
