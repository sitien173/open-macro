import React, { useState } from 'react';
import { Icon } from '../components/Icons';

const CODE_SAMPLES = {
  rust: [
    { t: "c-cmt", v: "// Cargo.toml: openmacro-sdk = \"0.4\"" },
    "\n",
    { t: "c-kw", v: "use" }, " openmacro_sdk::{Client, ExpansionEvent};\n",
    { t: "c-kw", v: "use" }, " tokio_stream::StreamExt;\n",
    "\n",
    "#[tokio::main]\n",
    { t: "c-kw", v: "async fn" }, " ", { t: "c-fn", v: "main" }, "() -> ", { t: "c-ty", v: "anyhow::Result<()>" }, " {\n",
    "    ", { t: "c-kw", v: "let" }, " client = Client::", { t: "c-fn", v: "connect" }, "(", { t: "c-str", v: "\"localhost:50051\"" }, ").await?;\n",
    "\n",
    "    ", { t: "c-kw", v: "let mut" }, " stream = client\n",
    "        .", { t: "c-fn", v: "expansions" }, "()\n",
    "        .", { t: "c-fn", v: "watch" }, "()\n",
    "        .", { t: "c-fn", v: "filter_trigger" }, "(", { t: "c-str", v: "\";meet\"" }, ")\n",
    "        .await?;\n",
    "\n",
    "    ", { t: "c-kw", v: "while let" }, " ", { t: "c-kw", v: "Some" }, "(event) = stream.", { t: "c-fn", v: "next" }, "().await {\n",
    "        ", { t: "c-kw", v: "let" }, " ev: ExpansionEvent = event?;\n",
    "        ", { t: "c-fn", v: "println!" }, "(", { t: "c-str", v: "\"{} expanded in {}\"" }, ", ev.trigger, ev.target_app);\n",
    "    }\n",
    "    ", { t: "c-kw", v: "Ok" }, "(())\n",
    "}\n",
  ],
  ts: [
    { t: "c-cmt", v: "// pnpm add @openmacro/sdk" },
    "\n",
    { t: "c-kw", v: "import" }, " { OpenMacro } ", { t: "c-kw", v: "from" }, " ", { t: "c-str", v: "\"@openmacro/sdk\"" }, ";\n",
    "\n",
    { t: "c-kw", v: "const" }, " client = ", { t: "c-kw", v: "await" }, " OpenMacro.", { t: "c-fn", v: "connect" }, "(", { t: "c-str", v: "\"localhost:50051\"" }, ");\n",
    "\n",
    { t: "c-kw", v: "const" }, " unsubscribe = client.expansions.", { t: "c-fn", v: "watch" }, "(\n",
    "  { trigger: ", { t: "c-str", v: "\";meet\"" }, " },\n",
    "  (event) => {\n",
    "    ", { t: "c-fn", v: "console.log" }, "(", { t: "c-str", v: "`${event.trigger} expanded in ${event.targetApp}`" }, ");\n",
    "    ", { t: "c-fn", v: "console.log" }, "(", { t: "c-str", v: "\"form values:\"" }, ", event.formValues);\n",
    "  }\n",
    ");\n",
    "\n",
    { t: "c-cmt", v: "// Later: unsubscribe();" },
    "\n",
  ],
  csharp: [
    { t: "c-cmt", v: "// dotnet add package OpenMacro.Sdk" },
    "\n",
    { t: "c-kw", v: "using" }, " OpenMacro.Sdk;\n",
    "\n",
    { t: "c-kw", v: "var" }, " client = ", { t: "c-kw", v: "await" }, " OpenMacroClient.", { t: "c-fn", v: "ConnectAsync" }, "(", { t: "c-str", v: "\"localhost:50051\"" }, ");\n",
    "\n",
    { t: "c-kw", v: "var" }, " stream = client.Expansions.", { t: "c-fn", v: "Watch" }, "(", { t: "c-kw", v: "new" }, " WatchRequest {\n",
    "    Trigger = ", { t: "c-str", v: "\";meet\"" }, "\n",
    "});\n",
    "\n",
    { t: "c-kw", v: "await foreach" }, " (", { t: "c-kw", v: "var" }, " ev ", { t: "c-kw", v: "in" }, " stream.ResponseStream.ReadAllAsync())\n",
    "{\n",
    "    Console.", { t: "c-fn", v: "WriteLine" }, "(", { t: "c-str", v: "$\"{ev.Trigger} expanded in {ev.TargetApp}\"" }, ");\n",
    "}\n",
  ],
};

export function CodeBlock({ tokens = [] }) {
  return (
    <pre className="code-listing">
      {tokens.map((tk, i) => {
        if (typeof tk === "string") return <span key={i}>{tk}</span>;
        return <span key={i} className={tk.t}>{tk.v}</span>;
      })}
    </pre>
  );
}

export function Sdk() {
  const [active, setActive] = useState("ExpansionService.WatchExpansions");
  const [lang, setLang] = useState("ts");
  const [streaming, setStreaming] = useState(true);

  const GRPC_SERVICES = [
    {
      name: "SnippetService",
      methods: [
        { name: "CreateSnippet", verb: "w", desc: "Create a new snippet with trigger, label, body, and optional form fields." },
        { name: "GetSnippet",    verb: "r", desc: "Fetch a snippet by id." },
        { name: "ListSnippets",  verb: "r", desc: "List snippets with optional group + enabled filters. Paginated." },
        { name: "UpdateSnippet", verb: "w", desc: "Patch fields on an existing snippet." },
        { name: "DeleteSnippet", verb: "d", desc: "Permanently delete a snippet." },
        { name: "ImportSnippets",verb: "w", desc: "Bulk-import from YAML payloads." },
        { name: "ExportSnippets",verb: "r", desc: "Stream snippets out as portable YAML." },
      ],
    },
    {
      name: "ExpansionService",
      methods: [
        { name: "TriggerExpansion", verb: "w", desc: "Programmatically trigger a snippet — bypasses keyboard input. Form values can be passed directly." },
        { name: "PreviewExpansion", verb: "r", desc: "Render a snippet to its expanded text without injecting into the active app." },
        { name: "WatchExpansions",  verb: "s", desc: "Server-streaming RPC: subscribe to a real-time feed of every keyboard-driven expansion across all apps." },
      ],
    },
    {
      name: "GroupService",
      methods: [
        { name: "CreateGroup",     verb: "w", desc: "Create a new group." },
        { name: "ListGroups",      verb: "r", desc: "Enumerate all groups + their snippet counts." },
        { name: "UpdateGroup",     verb: "w", desc: "Patch a group's name, color, or description." },
        { name: "DeleteGroup",     verb: "d", desc: "Delete a group. Snippets are reassigned to the default group." },
        { name: "SetGroupEnabled", verb: "w", desc: "Globally enable / disable every snippet in a group." },
      ],
    },
    {
      name: "SyncService",
      methods: [
        { name: "GetSyncStatus",  verb: "r", desc: "Return the active adapter, last-synced timestamp, and adapter health." },
        { name: "TriggerSync",    verb: "w", desc: "Force an immediate push + pull through the active adapter." },
        { name: "SetSyncAdapter", verb: "w", desc: "Switch the active sync adapter. Credentials are validated before the swap is committed." },
      ],
    },
    {
      name: "EngineService",
      methods: [
        { name: "GetStatus", verb: "r", desc: "Report engine uptime, snippet count, and recent expansion stats." },
        { name: "Pause",     verb: "w", desc: "Stop matching triggers in the keyboard monitor. Existing expansions finish." },
        { name: "Resume",    verb: "w", desc: "Resume the keyboard monitor." },
        { name: "Reload",    verb: "w", desc: "Reload snippet store from disk." },
      ],
    },
  ];

  const [activeSvc, activeMethod] = active.split(".");
  const svc = GRPC_SERVICES.find(s => s.name === activeSvc) || GRPC_SERVICES[1];
  const meth = svc.methods.find(m => m.name === activeMethod) || svc.methods[2];

  return (
    <div className="sdk-shell" style={{ height: "100%" }}>
      <aside className="sdk-tree">
        {GRPC_SERVICES.map((s) => (
          <div key={s.name}>
            <div className="svc-head">{s.name}</div>
            {s.methods.map((m) => {
              const id = `${s.name}.${m.name}`;
              return (
                <button
                  key={id}
                  className={"sdk-method" + (active === id ? " active" : "")}
                  onClick={() => setActive(id)}
                  type="button"
                >
                  <span className={"verb " + m.verb}>
                    {m.verb === "r" ? "GET" : m.verb === "w" ? "POST" : m.verb === "s" ? "STREAM" : "DEL"}
                  </span>
                  <span style={{ marginLeft: 8 }}>{m.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </aside>

      <main className="sdk-main" style={{ overflowY: "auto" }}>
        <div className="sdk-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className={"badge " + (meth.verb === "s" ? "blue" : meth.verb === "r" ? "green" : "yellow")}>
              <span className="dot" />
              {meth.verb === "r" ? "Unary · read"
                : meth.verb === "s" ? "Server stream"
                : meth.verb === "d" ? "Unary · delete"
                : "Unary · write"}
            </span>
            <span style={{ fontFamily: "var(--om-mono)", fontSize: 11, color: "var(--color-text-subdued)" }}>
              localhost:50051
            </span>
          </div>
          <div className="sig" style={{ marginTop: 8 }}>
            <span className="pkg">openmacro.v1.</span>
            <span className="svc">{svc.name}</span>
            <span style={{ color: "var(--color-text-placeholder)" }}>.</span>
            <span className="method">{meth.name}</span>
            <span style={{ color: "var(--color-text-placeholder)" }}>(</span>
            <span style={{ color: "var(--color-text-subdued)" }}>
              {meth.name.replace(/^(List|Get|Watch|Set|Delete|Create|Update|Preview|Trigger|Import|Export)/, "") || "Request"}
            </span>
            <span style={{ color: "var(--color-text-placeholder)" }}>)</span>
          </div>
          <div className="desc" style={{ marginTop: 4 }}>{meth.desc}</div>
        </div>

        <div className="sdk-body">
          {/* SDK example */}
          <div className="sdk-section">
            <div className="head">
              <span>Client example</span>
              <button className="btn ghost sm" type="button">
                <Icon.Copy /><span>Copy</span>
              </button>
            </div>
            <div className="lang-tabs">
              <button className={"r" + (lang === "rust" ? " active" : "")} onClick={() => setLang("rust")} type="button">
                <span className="lang-dot" />Rust · openmacro-sdk
              </button>
              <button className={"t" + (lang === "ts" ? " active" : "")} onClick={() => setLang("ts")} type="button">
                <span className="lang-dot" />TypeScript · @openmacro/sdk
              </button>
              <button className={"c" + (lang === "csharp" ? " active" : "")} onClick={() => setLang("csharp")} type="button">
                <span className="lang-dot" />C# · OpenMacro.Sdk
              </button>
            </div>
            <CodeBlock tokens={CODE_SAMPLES[lang]} />
          </div>

          {/* Request schema */}
          <div className="sdk-section">
            <div className="head">
              <span>Request — WatchRequest</span>
              <span style={{ fontSize: 11, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)" }}>
                proto3 · 3 fields
              </span>
            </div>
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 200 }}>Field</th>
                  <th style={{ width: 140 }}>Type</th>
                  <th style={{ width: 80 }}>Rule</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mono"><span style={{ color: "var(--color-text-code-key)" }}>trigger</span></td>
                  <td className="mono"><span style={{ color: "var(--dsl-name)" }}>string</span></td>
                  <td><span className="badge gray">optional</span></td>
                  <td>Filter the stream to a single trigger (e.g. <span className="mono">";meet"</span>). Omit for all triggers.</td>
                </tr>
                <tr>
                  <td className="mono"><span style={{ color: "var(--color-text-code-key)" }}>group_id</span></td>
                  <td className="mono"><span style={{ color: "var(--dsl-name)" }}>string</span></td>
                  <td><span className="badge gray">optional</span></td>
                  <td>Only emit expansions from snippets in this group.</td>
                </tr>
                <tr>
                  <td className="mono"><span style={{ color: "var(--color-text-code-key)" }}>include_preview</span></td>
                  <td className="mono"><span style={{ color: "var(--dsl-name)" }}>bool</span></td>
                  <td><span className="badge gray">optional</span></td>
                  <td>Include the full <span className="mono">expanded_text</span> in each event. Costs bandwidth on hot streams.</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Live stream */}
          <div className="sdk-section">
            <div className="head">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                Live stream — ExpansionEvent
                {streaming && <span className="badge green"><span className="dot" />Streaming</span>}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn ghost sm" onClick={() => setStreaming(!streaming)} type="button">
                  {streaming ? <Icon.Stop /> : <Icon.Play />}
                  <span>{streaming ? "Stop" : "Start"}</span>
                </button>
                <button className="btn ghost sm" type="button">
                  <Icon.Download /><span>Save</span>
                </button>
              </div>
            </div>
            <div style={{ background: "var(--dsl-bg)", padding: 12 }}>
              {[
                { ts: "14:32:18.412", body: ['snippet_id:', '"b2c3d4"', ' trigger:', '";meet"', ' target_app:', '"Notion"'] },
                { ts: "14:31:54.901", body: ['snippet_id:', '"a1b2c3"', ' trigger:', '";sig"',  ' target_app:', '"Outlook"'] },
                { ts: "14:30:11.220", body: ['snippet_id:', '"g7h8i9"', ' trigger:', '";jira"', ' target_app:', '"Slack"'] },
                { ts: "14:28:02.554", body: ['snippet_id:', '"f6g7h8"', ' trigger:', '";pr"',   ' target_app:', '"GitHub"'] },
                { ts: "14:24:46.118", body: ['snippet_id:', '"a1b2c3"', ' trigger:', '";sig"',  ' target_app:', '"Gmail"'] },
              ].map((r, i) => (
                <div key={i} className="sdk-stream-row">
                  <span className="ts">{r.ts}</span>
                  <span className="body">
                    {r.body.map((part, j) => (
                      <span key={j} className={part.startsWith('"') ? "v" : (part.endsWith(":") ? "k" : "")}>{part}</span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Sdk;
