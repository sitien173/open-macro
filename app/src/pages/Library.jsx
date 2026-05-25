import React, { useState } from 'react';
import { Icon } from '../components/Icons';

export function GroupSidebar({ groups = [], activeGroup, setActiveGroup }) {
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
            type="button"
          >
            {g.icon ? <Icon.Snippets /> : (
              <span style={{
                width: 10, height: 10, borderRadius: 3,
                background: g.color || "var(--color-border-default)", flexShrink: 0
              }} />
            )}
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginLeft: 8 }}>
              {g.name}
            </span>
            <span className="count">{g.count}</span>
          </button>
        );
      })}
      <button className="nav" style={{ height: 30, color: "var(--color-text-subdued)" }} type="button">
        <Icon.Plus style={{ width: 14, height: 14 }} />
        <span>New group</span>
      </button>
    </div>
  );
}

export function SnippetPreview({ tokens = [] }) {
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

export function Library({ 
  snippets = [], 
  groups = [], 
  onOpenSnippet, 
  onOpenForm,
  searchQuery = "",
  onDeleteSnippet
}) {
  const [view, setView] = useState("table"); // table | grid
  const [activeGroup, setActiveGroup] = useState("all");
  const [selectedId, setSelectedId] = useState(snippets[0]?.id || "");
  const [filterType, setFilterType] = useState("all"); // all | enabled | forms | lua

  // Filter snippets by group and search query
  const filtered = snippets.filter(s => {
    // Group filter
    if (activeGroup !== "all" && s.group !== activeGroup) return false;
    
    // Type filter
    if (filterType === "enabled" && !s.enabled) return false;
    if (filterType === "forms" && (!s.formFields || s.formFields.length === 0)) return false;
    if (filterType === "lua" && !s.lua) return false;

    // Search query filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        s.trigger.toLowerCase().includes(q) ||
        s.label.toLowerCase().includes(q) ||
        s.contentType.toLowerCase().includes(q)
      );
    }

    return true;
  });

  return (
    <div className="page" style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 20, padding: 0, height: "100%" }}>
      {/* Group rail */}
      <div style={{
        padding: "20px 12px 20px 20px",
        borderRight: "1px solid var(--color-border-subdued)",
        background: "var(--color-surface)",
        minHeight: "100%",
      }}>
        <div className="section-title" style={{ paddingLeft: 8, marginBottom: 8 }}>Groups</div>
        <GroupSidebar groups={groups} activeGroup={activeGroup} setActiveGroup={setActiveGroup} />
      </div>

      {/* Main Content */}
      <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16, overflowY: "auto" }}>
        <div className="page-head">
          <div>
            <div className="h1">Snippets</div>
            <div className="sub">
              {filtered.length} snippet{filtered.length === 1 ? "" : "s"} in{" "}
              <b>{groups.find(g => g.id === activeGroup)?.name || "All snippets"}</b>.
              Triggers run anywhere in Windows — type a trigger and the matching text expands in place.
            </div>
          </div>
          <div className="actions">
            <button className="btn outline sm" type="button">
              <Icon.Upload />
              <span>Import</span>
            </button>
            <button className="btn primary sm" onClick={() => onOpenSnippet("new")} type="button">
              <Icon.Plus />
              <span>New snippet</span>
            </button>
          </div>
        </div>

        {/* Filters row */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div className="chip-row">
            <button 
              className={"chip-btn" + (filterType === "all" ? " active" : "")}
              onClick={() => setFilterType("all")}
              type="button"
            >
              All <span className="count">{snippets.length}</span>
            </button>
            <button 
              className={"chip-btn" + (filterType === "enabled" ? " active" : "")}
              onClick={() => setFilterType("enabled")}
              type="button"
            >
              Enabled <span className="count">{snippets.filter(s => s.enabled).length}</span>
            </button>
            <button 
              className={"chip-btn" + (filterType === "forms" ? " active" : "")}
              onClick={() => setFilterType("forms")}
              type="button"
            >
              With forms <span className="count">{snippets.filter(s => s.formFields && s.formFields.length > 0).length}</span>
            </button>
            <button 
              className={"chip-btn" + (filterType === "lua" ? " active" : "")}
              onClick={() => setFilterType("lua")}
              type="button"
            >
              Lua mode <span className="count">{snippets.filter(s => s.lua).length}</span>
            </button>
          </div>
          <div className="spacer" style={{ flex: 1 }} />
          <div className="view-toggle">
            <button className={view === "table" ? "active" : ""} onClick={() => setView("table")} title="Table" type="button">
              <Icon.List />
            </button>
            <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} title="Grid" type="button">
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
                  <th style={{ width: 60 }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const grp = groups.find(g => g.id === s.group);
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
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: grp?.color || "var(--color-border-default)" }} />
                          {grp?.name || "Unassigned"}
                        </span>
                      </td>
                      <td className="right mono" style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>{s.uses}</td>
                      <td style={{ color: "var(--color-text-subdued)", fontSize: 12 }}>{s.lastUsed}</td>
                      <td>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button className="topbar-iconbtn" onClick={() => onOpenSnippet(s.id)} title="Edit snippet"><Icon.Code style={{ width: 14, height: 14 }} /></button>
                          <button className="topbar-iconbtn" onClick={(e) => { e.stopPropagation(); onDeleteSnippet && onDeleteSnippet(s.id); }} title="Delete snippet"><Icon.Trash style={{ width: 14, height: 14 }} /></button>
                        </div>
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
              const grp = groups.find(g => g.id === s.group);
              return (
                <div key={s.id} className="snippet-card" onClick={() => onOpenSnippet(s.id)}>
                  <div className="head">
                    <span className="trig"><span className="pre">{s.trigger.slice(0,1)}</span>{s.trigger.slice(1)}</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--color-text-subdued)" }}>
                      <span style={{ width: 6, height: 6, borderRadius: 2, background: grp?.color || "var(--color-border-default)" }} />
                      {grp?.name || "Unassigned"}
                    </span>
                  </div>
                  <div className="label">{s.label}</div>
                  <div className="preview"><SnippetPreview tokens={s.preview} /></div>
                  <div className="foot">
                    <span className="stat"><Icon.Bolt /><span>{s.uses} uses</span></span>
                    <span className="stat"><Icon.Refresh /><span>{s.lastUsed}</span></span>
                    {!s.enabled && <span className="badge gray">Off</span>}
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

export default Library;
