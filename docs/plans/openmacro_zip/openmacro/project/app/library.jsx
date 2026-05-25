/* OpenMacro — Snippets library screen */

const { useState: useStateLib } = React;

function GroupSidebar({ groups, activeGroup, setActiveGroup }) {
  const Icon = window.Icon;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {groups.map((g) => {
        const active = activeGroup === g.id;
        return (
          <button
            key={g.id}
            onClick={() => setActiveGroup(g.id)}
            className={"nav" + (active ? " active" : "")}
            style={{ height: 30 }}
          >
            {g.icon ? <Icon.Snippets /> : (
              <span style={{
                width: 10, height: 10, borderRadius: 3,
                background: g.color, flexShrink: 0
              }} />
            )}
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {g.name}
            </span>
            <span className="count">{g.count}</span>
          </button>
        );
      })}
      <button className="nav" style={{ height: 30, color: "var(--color-text-subdued)" }}>
        <Icon.Plus />
        <span>New group</span>
      </button>
    </div>
  );
}

function SnippetPreview({ tokens }) {
  return (
    <span className="body-preview">
      {tokens.map((tok, i) => {
        if (tok.t === "var")  return <span key={i} className="var">{tok.v}</span>;
        if (tok.t === "form") return <span key={i} className="form">{tok.v}</span>;
        if (tok.t === "flow") return <span key={i} className="flow">{tok.v}</span>;
        return <span key={i}>{tok.v}</span>;
      })}
    </span>
  );
}

function LibraryScreen({ onOpenSnippet, onOpenForm }) {
  const Icon = window.Icon;
  const { GROUPS, SNIPPETS } = window.OM_DATA;
  const [view, setView] = useStateLib("table"); // table | grid
  const [activeGroup, setActiveGroup] = useStateLib("all");
  const [selectedId, setSelectedId] = useStateLib(SNIPPETS[0].id);

  const filtered = SNIPPETS.filter(s => activeGroup === "all" || s.group === activeGroup);

  return (
    <div className="page" style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 20, padding: 0 }}>
      {/* Group rail */}
      <div style={{
        padding: "20px 12px 20px 20px",
        borderRight: "1px solid var(--color-border-subdued)",
        background: "var(--color-surface)",
        minHeight: "100%",
      }}>
        <div className="section-title" style={{ paddingLeft: 8, marginBottom: 8 }}>Groups</div>
        <GroupSidebar groups={GROUPS} activeGroup={activeGroup} setActiveGroup={setActiveGroup} />
      </div>

      {/* Main */}
      <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="page-head">
          <div>
            <div className="h1">Snippets</div>
            <div className="sub">
              {filtered.length} snippet{filtered.length === 1 ? "" : "s"} in{" "}
              <b>{GROUPS.find(g => g.id === activeGroup).name}</b>.
              Triggers run anywhere in Windows — type a trigger and the matching text expands in place.
            </div>
          </div>
          <div className="actions">
            <button className="btn outline sm">
              <Icon.Upload />
              <span>Import</span>
            </button>
            <button className="btn primary sm" onClick={() => onOpenSnippet("new")}>
              <Icon.Plus />
              <span>New snippet</span>
            </button>
          </div>
        </div>

        {/* Filters row */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div className="chip-row">
            <button className="chip-btn active">All <span className="count">12</span></button>
            <button className="chip-btn">Enabled <span className="count">11</span></button>
            <button className="chip-btn">With forms <span className="count">7</span></button>
            <button className="chip-btn">Lua mode <span className="count">1</span></button>
            <button className="chip-btn">Unused 30d <span className="count">2</span></button>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <div className="view-toggle">
            <button className={view === "table" ? "active" : ""} onClick={() => setView("table")} title="Table">
              <Icon.List />
            </button>
            <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} title="Grid">
              <Icon.Grid />
            </button>
          </div>
        </div>

        {/* Snippet list */}
        {view === "table" ? (
          <div className="panel">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 120 }}>Trigger</th>
                  <th>Label</th>
                  <th style={{ width: "32%" }}>Preview</th>
                  <th style={{ width: 110 }}>Group</th>
                  <th style={{ width: 90, textAlign: "right" }}>Uses</th>
                  <th style={{ width: 110 }}>Last used</th>
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const grp = GROUPS.find(g => g.id === s.group);
                  return (
                    <tr key={s.id}
                        className={selectedId === s.id ? "selected" : ""}
                        onClick={() => setSelectedId(s.id)}
                        onDoubleClick={() => onOpenSnippet(s.id)}>
                      <td>
                        <span className="trig"><span className="pre">{s.trigger.slice(0,1)}</span>{s.trigger.slice(1)}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--color-text-default)" }}>{s.label}</div>
                        <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                          <span style={{
                            fontSize: 10, fontFamily: "var(--om-mono)",
                            color: "var(--color-text-placeholder)", textTransform: "uppercase",
                            letterSpacing: "0.04em"
                          }}>{s.contentType}</span>
                          {s.lua && (
                            <span style={{
                              fontSize: 10, fontFamily: "var(--om-mono)",
                              color: "var(--color-icon-purple)",
                              background: "var(--color-decorative-purple)",
                              padding: "0 5px", borderRadius: 3,
                            }}>LUA</span>
                          )}
                          {!s.enabled && (
                            <span style={{
                              fontSize: 10, fontFamily: "var(--om-mono)",
                              color: "var(--color-text-subdued)",
                              background: "var(--color-decorative-gray)",
                              padding: "0 5px", borderRadius: 3,
                            }}>DISABLED</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <SnippetPreview tokens={s.preview} />
                      </td>
                      <td>
                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: 6,
                          fontSize: 12, color: "var(--color-text-subdued)",
                        }}>
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: grp.color || "var(--color-border-default)" }} />
                          {grp.name}
                        </span>
                      </td>
                      <td className="right mono" style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>{s.uses}</td>
                      <td style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>{s.lastUsed}</td>
                      <td>
                        <button className="topbar-iconbtn"><Icon.More /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="snippet-grid">
            {filtered.map((s) => {
              const grp = GROUPS.find(g => g.id === s.group);
              return (
                <div key={s.id} className="snippet-card" onClick={() => onOpenSnippet(s.id)}>
                  <div className="head">
                    <span className="trig"><span className="pre">{s.trigger.slice(0,1)}</span>{s.trigger.slice(1)}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--color-text-subdued)" }}>
                      <span style={{ width: 6, height: 6, borderRadius: 2, background: grp.color || "var(--color-border-default)" }} />
                      {grp.name}
                    </span>
                  </div>
                  <div className="label">{s.label}</div>
                  <div className="preview"><SnippetPreview tokens={s.preview} /></div>
                  <div className="foot">
                    <span className="stat"><Icon.Bolt /><span>{s.uses} uses</span></span>
                    <span className="stat"><Icon.Refresh /><span>{s.lastUsed}</span></span>
                    {!s.enabled && <Badge tone="gray">Off</Badge>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

window.LibraryScreen = LibraryScreen;
