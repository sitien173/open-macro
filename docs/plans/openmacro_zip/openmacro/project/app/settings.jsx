/* OpenMacro — Settings screen */

const { useState: useStateSet } = React;

const SETTINGS_TABS = [
  { id: "general",   label: "General" },
  { id: "engine",    label: "Engine & triggers" },
  { id: "sandbox",   label: "Lua sandbox" },
  { id: "hotkeys",   label: "Hotkeys" },
  { id: "advanced",  label: "Advanced" },
  { id: "about",     label: "About" },
];

function Switch({ on, onChange }) {
  return <button className={"switch-lg" + (on ? " on" : "")} onClick={() => onChange && onChange(!on)} />;
}

function Row({ label, help, children }) {
  return (
    <div className="setting-row">
      <div>
        <div className="label">{label}</div>
        {help && <div className="help">{help}</div>}
      </div>
      <div className="ctl">{children}</div>
    </div>
  );
}

function SettingsScreen() {
  const Icon = window.Icon;
  const [tab, setTab] = useStateSet("engine");
  const [autostart, setAutostart] = useStateSet(true);
  const [tray, setTray] = useStateSet(true);
  const [updates, setUpdates] = useStateSet(true);
  const [bell, setBell] = useStateSet(false);
  const [richInject, setRichInject] = useStateSet(true);
  const [pasteInject, setPasteInject] = useStateSet(true);
  const [lua, setLua] = useStateSet(true);
  const [io, setIo] = useStateSet(false);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="h1">Settings</div>
          <div className="sub">
            Configure the engine, key bindings, Lua sandbox, and how OpenMacro injects expanded text into other applications.
          </div>
        </div>
      </div>

      <div className="settings-grid">
        <nav className="settings-nav">
          {SETTINGS_TABS.map(t => (
            <button key={t.id}
                    className={tab === t.id ? "active" : ""}
                    onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="panel">
          {tab === "general" && (
            <>
              <Row label="Start with Windows"
                   help="Launch OpenMacro automatically when you sign in.">
                <Switch on={autostart} onChange={setAutostart} />
              </Row>
              <Row label="Run in system tray"
                   help="Hide the window when closed; keep the engine listening in the background.">
                <Switch on={tray} onChange={setTray} />
              </Row>
              <Row label="Show notifications on expand"
                   help="Quiet by default — expansions are silent unless you opt in.">
                <Switch on={bell} onChange={setBell} />
              </Row>
              <Row label="Check for updates"
                   help="OpenMacro v0.4.0 is up to date.">
                <Switch on={updates} onChange={setUpdates} />
              </Row>
              <Row label="Theme"
                   help="Light, dark, or follow Windows.">
                <select className="input" style={{ width: 160 }} defaultValue="light">
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">Follow system</option>
                </select>
              </Row>
            </>
          )}

          {tab === "engine" && (
            <>
              <Row label="Default trigger prefix"
                   help="Required first character for any snippet trigger. Reduces false positives.">
                <div className="trigger-input" style={{ height: 36, background: "var(--color-surface)" }}>
                  <span className="pre">prefix</span>
                  <input defaultValue=";" style={{ width: 40, textAlign: "center" }} />
                </div>
              </Row>
              <Row label="Match-anywhere mode"
                   help="When on, triggers match in any focused Windows app. When off, only allowlisted apps fire snippets.">
                <Switch on={richInject} onChange={setRichInject} />
              </Row>
              <Row label="Inject via clipboard paste"
                   help="Faster for long expansions, preserves rich text and HTML. Falls back to key simulation if disabled.">
                <Switch on={pasteInject} onChange={setPasteInject} />
              </Row>
              <Row label="Expansion latency budget"
                   help="Soft target. Engine warns in the log when an expansion exceeds this.">
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <input className="input mono" defaultValue="50" style={{ width: 72, textAlign: "right" }} />
                  <span style={{ fontSize: 12, color: "var(--color-text-subdued)" }}>ms</span>
                </div>
              </Row>
              <Row label="App allowlist"
                   help="Restrict where the keyboard monitor is active. Empty means everywhere.">
                <button className="btn outline sm">
                  <Icon.Plus /><span>Add app</span>
                </button>
              </Row>
            </>
          )}

          {tab === "sandbox" && (
            <>
              <Row label="Enable Lua mode for power users"
                   help="Snippets can be authored as raw Lua functions instead of DSL templates. Disable to reject all Lua scripts.">
                <Switch on={lua} onChange={setLua} />
              </Row>
              <Row label="Execution timeout"
                   help="Maximum time a Lua render function may run before it's killed. Snippet falls back to the template.">
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <input className="input mono" defaultValue="100" style={{ width: 72, textAlign: "right" }} />
                  <span style={{ fontSize: 12, color: "var(--color-text-subdued)" }}>ms</span>
                </div>
              </Row>
              <Row label="Memory cap"
                   help="Hard memory ceiling per render. Exceeding kills the snippet.">
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <input className="input mono" defaultValue="1" style={{ width: 72, textAlign: "right" }} />
                  <span style={{ fontSize: 12, color: "var(--color-text-subdued)" }}>MB</span>
                </div>
              </Row>
              <Row label="Allow file I/O via ctx.read_file"
                   help="Off by default. The sandbox blocks all io.*, os.execute, require, loadfile, dofile, and debug.* regardless of this setting.">
                <Switch on={io} onChange={setIo} />
              </Row>
              <Row label="Environment allowlist"
                   help="Variables Lua snippets can read via ctx.env. Comma-separated.">
                <input className="input mono" defaultValue="USER, COMPUTERNAME, USERDOMAIN" style={{ width: 320 }} />
              </Row>
            </>
          )}

          {tab === "hotkeys" && (
            <>
              <Row label="Open OpenMacro" help="Show the main window from anywhere.">
                <div className="kbd-display"><kbd>Ctrl</kbd><span>+</span><kbd>Alt</kbd><span>+</span><kbd>O</kbd></div>
              </Row>
              <Row label="Pause / resume engine" help="Toggle keystroke monitoring globally.">
                <div className="kbd-display"><kbd>Ctrl</kbd><span>+</span><kbd>Alt</kbd><span>+</span><kbd>P</kbd></div>
              </Row>
              <Row label="Open last expansion in log" help="Jump to the most recent event.">
                <div className="kbd-display"><kbd>Ctrl</kbd><span>+</span><kbd>Alt</kbd><span>+</span><kbd>L</kbd></div>
              </Row>
              <Row label="Quick new snippet" help="Open the editor with an empty snippet.">
                <div className="kbd-display"><kbd>Ctrl</kbd><span>+</span><kbd>Alt</kbd><span>+</span><kbd>N</kbd></div>
              </Row>
              <Row label="Search snippets" help="Focus the global snippet search.">
                <div className="kbd-display"><kbd>Ctrl</kbd><span>+</span><kbd>Alt</kbd><span>+</span><kbd>K</kbd></div>
              </Row>
            </>
          )}

          {tab === "advanced" && (
            <>
              <Row label="gRPC server port"
                   help="Local port the SDK server binds to. Restart required.">
                <input className="input mono" defaultValue="50051" style={{ width: 100, textAlign: "right" }} />
              </Row>
              <Row label="Snippet store path"
                   help="SQLite database + YAML export directory.">
                <input className="input mono" defaultValue="C:\\Users\\jordan\\AppData\\Roaming\\OpenMacro\\store" style={{ width: 360 }} />
              </Row>
              <Row label="Log retention"
                   help="How many expansion events to keep on disk.">
                <input className="input mono" defaultValue="10000" style={{ width: 100, textAlign: "right" }} />
              </Row>
              <Row label="Telemetry"
                   help="OpenMacro never sends telemetry. This switch is here so we can show you it's off.">
                <Switch on={false} />
              </Row>
              <Row label="Reset engine state"
                   help="Clears the rolling keystroke buffer and reloads snippets from disk. Does not delete any snippets.">
                <button className="btn destructive sm">Reset state</button>
              </Row>
            </>
          )}

          {tab === "about" && (
            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div className="om-mark" style={{ width: 48, height: 48, fontSize: 22, borderRadius: 10 }}>
                  {";>"}
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 600 }}>OpenMacro</div>
                  <div style={{ fontSize: 13, color: "var(--color-text-subdued)", fontFamily: "var(--om-mono)" }}>
                    v0.4.0 · windows-x86_64 · rust 1.78 · tauri 2.0
                  </div>
                </div>
                <div style={{ flex: 1 }} />
                <Badge tone="green">Up to date</Badge>
              </div>
              <p style={{ fontSize: 14, color: "var(--color-text-subdued)", maxWidth: 640, marginTop: 8 }}>
                OpenMacro is fully open-source under MIT / Apache 2.0. A developer-first text macro engine for Windows
                with gRPC-powered SDKs for Rust, TypeScript, and C#.
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button className="btn outline sm"><Icon.GitHub /><span>github.com/openmacro/openmacro</span></button>
                <button className="btn outline sm"><Icon.External /><span>Docs</span></button>
                <button className="btn outline sm"><Icon.External /><span>Changelog</span></button>
                <button className="btn ghost sm"><Icon.Download /><span>Check for updates</span></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

window.SettingsScreen = SettingsScreen;
