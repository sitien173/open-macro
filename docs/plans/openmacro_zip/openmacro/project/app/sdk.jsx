/* OpenMacro — gRPC SDK Explorer.
   Left rail: services + methods.
   Main: signature, description, language tabs (Rust/TS/C#) with example
   code, request/response sections, and a live stream area for streaming RPCs. */

const { useState: useStateSdk } = React;

// Code samples for the featured method (ExpansionService.WatchExpansions)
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

function CodeBlock({ tokens }) {
  return (
    <pre className="code-listing">
      {tokens.map((tk, i) => {
        if (typeof tk === "string") return <span key={i}>{tk}</span>;
        return <span key={i} className={tk.t}>{tk.v}</span>;
      })}
    </pre>
  );
}

function SdkScreen() {
  const Icon = window.Icon;
  const { GRPC_SERVICES, FEATURED_METHOD } = window.OM_DATA;
  const [active, setActive] = useStateSdk(FEATURED_METHOD);
  const [lang, setLang] = useStateSdk("ts");
  const [streaming, setStreaming] = useStateSdk(true);

  const [activeSvc, activeMethod] = active.split(".");
  const svc = GRPC_SERVICES.find(s => s.name === activeSvc);
  const meth = svc.methods.find(m => m.name === activeMethod);

  return (
    <div className="sdk-shell">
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
                >
                  <span className={"verb " + m.verb}>
                    {m.verb === "r" ? "GET" : m.verb === "w" ? "POST" : m.verb === "s" ? "STREAM" : "DEL"}
                  </span>
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </aside>

      <main className="sdk-main">
        <div className="sdk-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Badge tone={meth.verb === "s" ? "blue" : meth.verb === "r" ? "green" : "yellow"}>
              {meth.verb === "r" ? "Unary · read"
                : meth.verb === "s" ? "Server stream"
                : meth.verb === "d" ? "Unary · delete"
                : "Unary · write"}
            </Badge>
            <span style={{ fontFamily: "var(--om-mono)", fontSize: 11, color: "var(--color-text-subdued)" }}>
              localhost:50051
            </span>
          </div>
          <div className="sig">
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
          <div className="desc">{meth.desc}</div>
        </div>

        <div className="sdk-body">
          {/* SDK example */}
          <div className="sdk-section">
            <div className="head">
              <span>Client example</span>
              <button className="btn ghost sm">
                <Icon.Copy /><span>Copy</span>
              </button>
            </div>
            <div className="lang-tabs">
              <button className={"r" + (lang === "rust" ? " active" : "")} onClick={() => setLang("rust")}>
                <span className="lang-dot" />Rust · openmacro-sdk
              </button>
              <button className={"t" + (lang === "ts" ? " active" : "")} onClick={() => setLang("ts")}>
                <span className="lang-dot" />TypeScript · @openmacro/sdk
              </button>
              <button className={"c" + (lang === "csharp" ? " active" : "")} onClick={() => setLang("csharp")}>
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
                  <td><Badge tone="gray">optional</Badge></td>
                  <td>Filter the stream to a single trigger (e.g. <span className="mono">";meet"</span>). Omit for all triggers.</td>
                </tr>
                <tr>
                  <td className="mono"><span style={{ color: "var(--color-text-code-key)" }}>group_id</span></td>
                  <td className="mono"><span style={{ color: "var(--dsl-name)" }}>string</span></td>
                  <td><Badge tone="gray">optional</Badge></td>
                  <td>Only emit expansions from snippets in this group.</td>
                </tr>
                <tr>
                  <td className="mono"><span style={{ color: "var(--color-text-code-key)" }}>include_preview</span></td>
                  <td className="mono"><span style={{ color: "var(--dsl-name)" }}>bool</span></td>
                  <td><Badge tone="gray">optional</Badge></td>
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
                {streaming && <Badge tone="green">Streaming</Badge>}
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn ghost sm" onClick={() => setStreaming(s => !s)}>
                  {streaming ? <Icon.Stop /> : <Icon.Play />}
                  <span>{streaming ? "Stop" : "Start"}</span>
                </button>
                <button className="btn ghost sm">
                  <Icon.Download /><span>Save</span>
                </button>
              </div>
            </div>
            <div>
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

window.SdkScreen = SdkScreen;
