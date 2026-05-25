import React, { useState, useEffect } from 'react';
import { Icon } from '../components/Icons';

export function DslToken({ tok }) {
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

export function DslEditor({ lines = [], mode, setMode, codeText, setCodeText }) {
  return (
    <div className="dsl-editor">
      <div className="dsl-toolbar">
        <div className="mode-toggle" role="tablist">
          <button className={mode === "dsl" ? "active" : ""} onClick={() => setMode("dsl")} type="button">DSL</button>
          <button className={mode === "lua" ? "active" : ""} onClick={() => setMode("lua")} type="button">Lua</button>
        </div>
        <span className="lbl" style={{ marginLeft: 12 }}>openmacro-dsl · markdown body</span>
        <div className="spacer" style={{ flex: 1 }} />
        <span className="sandbox">
          <Icon.Shield style={{ width: 12, height: 12 }} />
          <span style={{ marginLeft: 6 }}>Sandbox: 100ms · 1MB</span>
        </span>
      </div>
      <div className="dsl-body">
        {mode === "dsl" ? (
          <>
            <div className="dsl-gutter">
              {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
            </div>
            <div className="dsl-code" style={{ outline: "none" }} contentEditable suppressContentEditableWarning>
              {lines.map((line, i) => (
                <div key={i}>
                  {line.tokens.length === 0
                    ? "\u00A0"
                    : line.tokens.map((t, j) => <DslToken key={j} tok={t} />)}
                </div>
              ))}
            </div>
          </>
        ) : (
          <textarea
            style={{
              flex: 1,
              background: "var(--dsl-bg)",
              color: "var(--dsl-text)",
              fontFamily: "var(--om-mono)",
              fontSize: 13,
              border: 0,
              padding: "14px 16px",
              resize: "none",
              outline: "none"
            }}
            value={codeText}
            onChange={(e) => setCodeText(e.target.value)}
          />
        )}
      </div>
      <div className="dsl-foot">
        <span className="ok">✓ Valid {mode.toUpperCase()}</span>
        <span>{lines.length * 2} tokens · {lines.filter(l => l.tokens.some(t => t.t === 'form')).length} form fields</span>
        <div className="spacer" style={{ flex: 1 }} />
        <span>Ln 13, Col 28</span>
        <span>UTF-8</span>
        <span>Markdown</span>
      </div>
    </div>
  );
}

export function PreviewPane({ snippet, values = {}, setValues }) {
  const today = "2026-05-25";
  const urgent = values["urgent?"];

  // Dynamically compute the expanded text preview
  const lines = [
    `## ${values.topic || "Untitled meeting"} — ${today}`,
    "",
    `**Attendees:** ${values.attendees || "—"}`,
    `**Project:** ${values.project || "Borealis"}`,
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
        <span className="badge green" style={{ marginLeft: 8 }}><span className="dot" />Up to date</span>
        <div className="spacer" style={{ flex: 1 }} />
        <button className="btn ghost sm" type="button"><Icon.Refresh /><span>Recompute</span></button>
        <button className="btn ghost sm" type="button"><Icon.Copy /><span>Copy</span></button>
      </div>
      <div className="preview-body">
        <div className="form-values">
          <div className="head">
            <span className="ttl">Sample form values</span>
            <span style={{ fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)" }}>
              {snippet.formFields?.length || 0} fields
            </span>
          </div>
          {snippet.formFields?.map((f) => {
            if (f.type === "toggle") {
              return (
                <div key={f.key} className="row toggle">
                  <label>{f.key}</label>
                  <div
                    className={"switch" + (values[f.key] ? " on" : "")}
                    onClick={() => setVal(f.key, !values[f.key])}
                  />
                  <span style={{ color: "var(--color-text-subdued)", fontSize: 12, marginLeft: 8 }}>
                    {f.label}
                  </span>
                </div>
              );
            }
            if (f.type === "dropdown") {
              return (
                <div key={f.key} className="row">
                  <label>{f.key}</label>
                  <select value={values[f.key] || ""} onChange={e => setVal(f.key, e.target.value)}>
                    {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              );
            }
            return (
              <div key={f.key} className="row">
                <label>{f.key}</label>
                <input
                  value={values[f.key] || ""}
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
          alignItems: "center"
        }}>
          <Icon.Bolt style={{ width: 14, height: 14 }} />
          <span>Rendered in 1.4ms · 184 bytes · Lua bytecode cached</span>
        </div>
      </div>
    </div>
  );
}

export function EditorInspector({ snippet, onUpdateSnippet }) {
  const updateField = (key, val) => {
    if (onUpdateSnippet) {
      onUpdateSnippet({ ...snippet, [key]: val });
    }
  };

  return (
    <aside className="editor-inspector" style={{ minWidth: 320 }}>
      <div className="insp-section">
        <h4>Snippet Settings</h4>
        <div className="field">
          <label>Trigger</label>
          <input 
            className="input mono" 
            value={snippet.trigger} 
            onChange={(e) => updateField('trigger', e.target.value)}
          />
          <span className="help" style={{ color: "var(--color-text-display)" }}>✓ No collision detected.</span>
        </div>
        <div className="field">
          <label>Label</label>
          <input 
            className="input" 
            value={snippet.label} 
            onChange={(e) => updateField('label', e.target.value)}
          />
        </div>
        <div className="field">
          <label>Group</label>
          <select 
            className="input" 
            value={snippet.group}
            onChange={(e) => updateField('group', e.target.value)}
          >
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="dev">Engineering</option>
            <option value="email">Email replies</option>
          </select>
        </div>
        <div className="field">
          <label>Content type</label>
          <select 
            className="input" 
            value={snippet.contentType}
            onChange={(e) => updateField('contentType', e.target.value)}
          >
            <option value="MARKDOWN">Markdown</option>
            <option value="PLAIN">Plain text</option>
            <option value="HTML">HTML (rich)</option>
          </select>
        </div>
      </div>

      <div className="insp-section">
        <h4>Form fields</h4>
        <div className="field-builder">
          {snippet.formFields?.map((f) => {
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
                <span className="type"><TypeIcon style={{ width: 12, height: 12 }} /><span>{f.type}</span></span>
                <button className="more" type="button"><Icon.More /></button>
              </div>
            );
          })}
        </div>
        <button className="add-field-btn" type="button">
          <Icon.Plus />
          <span>Add field</span>
        </button>
      </div>

      <div className="insp-section">
        <h4>Triggers & Behaviors</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
            <input type="checkbox" defaultChecked />
            <span>Match anywhere</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
            <input type="checkbox" />
            <span>Require word boundary</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
            <input type="checkbox" defaultChecked />
            <span>Backspace trigger before expand</span>
          </label>
        </div>
      </div>

      <div className="insp-section">
        <h4>Metadata</h4>
        <div style={{ fontSize: 12, color: "var(--color-text-subdued)", display: "grid", gridTemplateColumns: "auto 1fr", rowGap: 6, columnGap: 12 }}>
          <span>Id</span><span className="mono" style={{ color: "var(--color-text-default)" }}>{snippet.id}</span>
          <span>Created</span><span style={{ color: "var(--color-text-default)" }}>May 12, 2026</span>
          <span>Updated</span><span style={{ color: "var(--color-text-default)" }}>3 minutes ago</span>
          <span>Uses</span><span style={{ color: "var(--color-text-default)" }}>{snippet.uses}</span>
        </div>
      </div>
    </aside>
  );
}

export function Editor({ snippetId, snippets = [], onSaveSnippet, onClose, onOpenForm }) {
  const defaultSnippet = snippets.find(s => s.id === snippetId) || snippets[0] || {
    id: "new",
    trigger: ";new",
    label: "New Snippet",
    group: "work",
    contentType: "MARKDOWN",
    dsl: [],
    formFields: [],
    formValues: {}
  };

  const [snippet, setSnippet] = useState(defaultSnippet);
  const [mode, setMode] = useState("dsl");
  const [tab, setTab] = useState("body");
  const [values, setValues] = useState({ ...snippet.formValues });
  const [luaCode, setLuaCode] = useState(`function render(ctx)
  local topic = ctx.form["topic"]
  local date = ctx.date()
  return "## " .. topic .. " — " .. date
end`);

  useEffect(() => {
    const activeSnippet = snippets.find(s => s.id === snippetId);
    if (activeSnippet) {
      setSnippet(activeSnippet);
      setValues({ ...activeSnippet.formValues });
    }
  }, [snippetId, snippets]);

  const handleSave = () => {
    if (onSaveSnippet) {
      onSaveSnippet({
        ...snippet,
        formValues: values
      });
    }
  };

  return (
    <div className="editor-shell">
      <div className="editor-main">
        {/* Header */}
        <div className="editor-head">
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="crumbs">
              <a href="#" onClick={(e) => { e.preventDefault(); onClose && onClose(); }}>Snippets</a>
              <Icon.ChevronRight style={{ width: 12, height: 12, margin: "0 4px" }} />
              <span style={{ textTransform: "capitalize" }}>{snippet.group}</span>
              <Icon.ChevronRight style={{ width: 12, height: 12, margin: "0 4px" }} />
              <span style={{ color: "var(--color-text-default)" }}>{snippet.label}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="trigger-input">
                <span className="pre">;</span>
                <input 
                  value={snippet.trigger.startsWith(";") ? snippet.trigger.slice(1) : snippet.trigger} 
                  onChange={(e) => setSnippet({ ...snippet, trigger: ";" + e.target.value })}
                />
              </div>
              <input
                className="name-input"
                value={snippet.label}
                onChange={(e) => setSnippet({ ...snippet, label: e.target.value })}
              />
            </div>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <span className="badge green"><span className="dot" />Saved · Just now</span>
          <button className="btn ghost sm" type="button"><Icon.Duplicate /><span>Duplicate</span></button>
          <button className="btn outline sm" onClick={onOpenForm} type="button">
            <Icon.Play /><span>Test trigger</span>
          </button>
          <button className="btn primary sm" onClick={handleSave} type="button">
            <Icon.Check /><span>Publish</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="editor-tabs">
          <button className={"editor-tab" + (tab === "body" ? " active" : "")} onClick={() => setTab("body")} type="button">
            <Icon.Code /><span>Body</span>
          </button>
          <button className={"editor-tab" + (tab === "fields" ? " active" : "")} onClick={() => setTab("fields")} type="button">
            <Icon.Text /><span>Form fields</span>
            <span className="pill" style={{ marginLeft: 6 }}>{snippet.formFields?.length || 0}</span>
          </button>
          <button className={"editor-tab" + (tab === "settings" ? " active" : "")} onClick={() => setTab("settings")} type="button">
            <Icon.Settings /><span>Behavior</span>
          </button>
          <button className={"editor-tab" + (tab === "versions" ? " active" : "")} onClick={() => setTab("versions")} type="button">
            <Icon.Refresh /><span>Versions</span>
            <span className="pill" style={{ marginLeft: 6 }}>7</span>
          </button>
          <div className="spacer" style={{ flex: 1 }} />
          <button className="editor-tab" style={{ borderBottomColor: "transparent" }} type="button">
            <Icon.Help /><span>DSL reference</span>
          </button>
        </div>

        {/* Split editor */}
        <div className="editor-pane">
          <DslEditor 
            lines={snippet.dsl} 
            mode={mode} 
            setMode={setMode} 
            codeText={luaCode}
            setCodeText={setLuaCode}
          />
          <PreviewPane 
            snippet={snippet} 
            values={values} 
            setValues={setValues} 
          />
        </div>
      </div>

      {/* Right inspector */}
      <EditorInspector snippet={snippet} onUpdateSnippet={setSnippet} />
    </div>
  );
}

export default Editor;
