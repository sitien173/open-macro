/* OpenMacro — Snippet editor (the hero screen).
   Layout: header + tabs + split (DSL editor | live preview) + right inspector. */

const { useState: useStateEd } = React;

// Render one token from a DSL line
function DslToken({ tok }) {
  switch (tok.t) {
    case "kw":     return <span className="tk-kw">{tok.v}</span>;
    case "name":   return <span className="tk-name">{tok.v}</span>;
    case "str":    return <span className="tk-str">{tok.v}</span>;
    case "flow":   return <span className="tk-flow">{tok.v}</span>;
    case "punc":   return <span className="tk-brace">{tok.v}</span>;
    case "cmt":    return <span className="tk-cmt">{tok.v}</span>;
    case "cursor": return <span className="tk-cursor" />;
    default:       return <span>{tok.v}</span>;
  }
}

function DslEditor({ lines, mode, setMode }) {
  const Icon = window.Icon;
  return (
    <div className="dsl-editor">
      <div className="dsl-toolbar">
        <div className="mode-toggle" role="tablist">
          <button className={mode === "dsl" ? "active" : ""} onClick={() => setMode("dsl")}>DSL</button>
          <button className={mode === "lua" ? "active" : ""} onClick={() => setMode("lua")}>Lua</button>
        </div>
        <span className="lbl">openmacro-dsl · markdown body</span>
        <div className="spacer" style={{ flex: 1 }} />
        <span className="sandbox">
          <Icon.Shield />
          <span>Sandbox: 100ms · 1MB</span>
        </span>
      </div>
      <div className="dsl-body">
        <div className="dsl-gutter">
          {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <div className="dsl-code">
          {lines.map((line, i) => (
            <div key={i}>
              {line.tokens.length === 0
                ? "\u00A0"
                : line.tokens.map((t, j) => <DslToken key={j} tok={t} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="dsl-foot">
        <span className="ok">✓ Valid DSL</span>
        <span>17 tokens · 4 form fields · 1 flow block</span>
        <div className="spacer" style={{ flex: 1 }} />
        <span>Ln 13, Col 28</span>
        <span>UTF-8</span>
        <span>Markdown</span>
      </div>
    </div>
  );
}

function PreviewPane({ snippet, values, setValues }) {
  const Icon = window.Icon;
  // Stitched output — sample rendered text for the preview window.
  const today = "2026-05-25";
  const urgent = values["urgent?"];
  const lines = [
    `## ${values.topic || "Untitled meeting"} — ${today}`,
    "",
    `**Attendees:** ${values.attendees || "—"}`,
    `**Project:** ${values.project}`,
    "",
    urgent ? "  > NEEDS DECISION TODAY" : null,
    urgent ? "" : null,
    "### Agenda",
    "  - Item 1",
    "  - Item 2",
    "  - Item 3",
    "",
    "### Notes",
    "▍",
  ].filter(l => l !== null);

  const setVal = (k, v) => setValues({ ...values, [k]: v });

  return (
    <div className="preview-pane">
      <div className="preview-toolbar">
        <span className="lbl">Live preview</span>
        <Badge tone="green">Up to date</Badge>
        <div className="spacer" style={{ flex: 1 }} />
        <button className="btn ghost sm"><Icon.Refresh /><span>Recompute</span></button>
        <button className="btn ghost sm"><Icon.Copy /><span>Copy</span></button>
      </div>
      <div className="preview-body">
        <div className="form-values">
          <div className="head">
            <span className="ttl">Sample form values</span>
            <span style={{ fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)" }}>
              4 of 4 fields
            </span>
          </div>
          {snippet.formFields.map((f) => {
            if (f.type === "toggle") {
              return (
                <div key={f.key} className="row toggle">
                  <label>{f.key}</label>
                  <div
                    className={"switch" + (values[f.key] ? " on" : "")}
                    onClick={() => setVal(f.key, !values[f.key])}
                  />
                  <span style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>
                    {f.label}
                  </span>
                </div>
              );
            }
            if (f.type === "dropdown") {
              return (
                <div key={f.key} className="row">
                  <label>{f.key}</label>
                  <select value={values[f.key]} onChange={e => setVal(f.key, e.target.value)}>
                    {f.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              );
            }
            return (
              <div key={f.key} className="row">
                <label>{f.key}</label>
                <input
                  value={values[f.key]}
                  onChange={e => setVal(f.key, e.target.value)}
                  placeholder={f.label}
                />
              </div>
            );
          })}
        </div>

        <div>
          <div style={{
            fontSize: 11, color: "var(--color-text-placeholder)",
            textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600,
            marginBottom: 8,
          }}>Expanded output</div>
          <div className="preview-window">
            {lines.join("\n")}
          </div>
        </div>

        <div style={{
          display: "flex", gap: 8,
          fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)",
          padding: "8px 0",
        }}>
          <Icon.Bolt />
          <span>Rendered in 1.4ms · 184 bytes · Lua bytecode cached</span>
        </div>
      </div>
    </div>
  );
}

function EditorInspector({ snippet }) {
  const Icon = window.Icon;
  return (
    <aside className="editor-inspector">
      <div className="insp-section">
        <h4>Snippet</h4>
        <div className="field">
          <label>Trigger</label>
          <input className="input mono" defaultValue={snippet.trigger} />
          <span className="help">No collision detected.</span>
        </div>
        <div className="field">
          <label>Label</label>
          <input className="input" defaultValue={snippet.label} />
        </div>
        <div className="field">
          <label>Group</label>
          <select className="input">
            <option>Work</option>
            <option>Personal</option>
            <option>Engineering</option>
            <option>Email replies</option>
          </select>
        </div>
        <div className="field">
          <label>Content type</label>
          <select className="input">
            <option>Markdown</option>
            <option>Plain text</option>
            <option>HTML (rich)</option>
          </select>
        </div>
      </div>

      <div className="insp-section">
        <h4>Form fields</h4>
        <div className="field-builder">
          {snippet.formFields.map((f) => {
            const TypeIcon = {
              text: Icon.Text, dropdown: Icon.Dropdown,
              toggle: Icon.Toggle, date: Icon.Calendar, number: Icon.Number,
            }[f.type] || Icon.Text;
            return (
              <div key={f.key} className="field-row">
                <span className="drag"><Icon.Drag /></span>
                <div className="name">
                  <span className="key">{`{form:${f.key}}`}</span>
                  <span className="lbl">{f.label}{f.req ? " · required" : ""}</span>
                </div>
                <span className="type"><TypeIcon /><span>{f.type}</span></span>
                <button className="more"><Icon.More /></button>
              </div>
            );
          })}
        </div>
        <button className="add-field-btn">
          <Icon.Plus />
          <span>Add field</span>
        </button>
      </div>

      <div className="insp-section">
        <h4>Triggers</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input type="checkbox" defaultChecked />
            <span>Match anywhere (any focused app)</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input type="checkbox" />
            <span>Require word boundary</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input type="checkbox" defaultChecked />
            <span>Backspace trigger before expanding</span>
          </label>
        </div>
      </div>

      <div className="insp-section">
        <h4>Allowlist</h4>
        <div style={{ fontSize: 12, color: "var(--color-text-subdued)" }}>
          Active in <b>all apps</b>. Add app restrictions to limit where this snippet expands.
        </div>
        <button className="btn ghost sm" style={{ alignSelf: "flex-start" }}>
          <Icon.Plus /><span>Restrict to apps</span>
        </button>
      </div>

      <div className="insp-section">
        <h4>Metadata</h4>
        <div style={{ fontSize: 12, color: "var(--color-text-subdued)", display: "grid", gridTemplateColumns: "auto 1fr", rowGap: 6, columnGap: 12 }}>
          <span>Id</span><span className="mono" style={{ color: "var(--color-text-default)" }}>{snippet.id}</span>
          <span>Created</span><span style={{ color: "var(--color-text-default)" }}>May 12, 2026</span>
          <span>Updated</span><span style={{ color: "var(--color-text-default)" }}>3 minutes ago</span>
          <span>Uses</span><span style={{ color: "var(--color-text-default)" }}>187</span>
        </div>
      </div>
    </aside>
  );
}

function EditorScreen({ onClose, onOpenForm }) {
  const Icon = window.Icon;
  const { FEATURED_SNIPPET } = window.OM_DATA;
  const [mode, setMode] = useStateEd("dsl");
  const [tab, setTab] = useStateEd("body");
  const [values, setValues] = useStateEd({ ...FEATURED_SNIPPET.formValues });

  return (
    <div className="editor-shell">
      <div className="editor-main">
        {/* Header */}
        <div className="editor-head">
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="crumbs">
              <a href="#" onClick={(e) => { e.preventDefault(); onClose && onClose(); }}>Snippets</a>
              <Icon.ChevronRight style={{ width: 12, height: 12 }} />
              <span>Work</span>
              <Icon.ChevronRight style={{ width: 12, height: 12 }} />
              <span style={{ color: "var(--color-text-default)" }}>{FEATURED_SNIPPET.label}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="trigger-input">
                <span className="pre">;</span>
                <input defaultValue={FEATURED_SNIPPET.trigger.slice(1)} />
              </div>
              <input
                className="name-input"
                defaultValue={FEATURED_SNIPPET.label}
              />
            </div>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <Badge tone="green">Saved · 3 minutes ago</Badge>
          <button className="btn ghost sm"><Icon.Duplicate /><span>Duplicate</span></button>
          <button className="btn outline sm" onClick={onOpenForm}>
            <Icon.Play /><span>Test trigger</span>
          </button>
          <button className="btn primary sm">
            <Icon.Check /><span>Publish</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="editor-tabs">
          <button className={"editor-tab" + (tab === "body" ? " active" : "")} onClick={() => setTab("body")}>
            <Icon.Code /><span>Body</span>
          </button>
          <button className={"editor-tab" + (tab === "fields" ? " active" : "")} onClick={() => setTab("fields")}>
            <Icon.Text /><span>Form fields</span>
            <span className="pill">4</span>
          </button>
          <button className={"editor-tab" + (tab === "settings" ? " active" : "")} onClick={() => setTab("settings")}>
            <Icon.Settings /><span>Behavior</span>
          </button>
          <button className={"editor-tab" + (tab === "versions" ? " active" : "")} onClick={() => setTab("versions")}>
            <Icon.Refresh /><span>Versions</span>
            <span className="pill">7</span>
          </button>
          <div className="spacer" style={{ flex: 1 }} />
          <button className="editor-tab" style={{ borderBottomColor: "transparent" }}>
            <Icon.Help /><span>DSL reference</span>
          </button>
        </div>

        {/* Split editor */}
        <div className="editor-pane">
          <DslEditor lines={FEATURED_SNIPPET.dsl} mode={mode} setMode={setMode} />
          <PreviewPane snippet={FEATURED_SNIPPET} values={values} setValues={setValues} />
        </div>
      </div>

      {/* Right inspector */}
      <EditorInspector snippet={FEATURED_SNIPPET} />
    </div>
  );
}

window.EditorScreen = EditorScreen;
