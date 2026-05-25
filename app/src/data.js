// OpenMacro data & Tauri IPC layer

let tauriInvoke = null;

if (window.__TAURI__) {
  tauriInvoke = window.__TAURI__.invoke;
}

export const GROUPS = [
  { id: "all", name: "All snippets", icon: "Snippets", count: 24, system: true },
  { id: "personal", name: "Personal", color: "#316E68", count: 8 },
  { id: "work", name: "Work", color: "#0E687D", count: 9 },
  { id: "dev", name: "Engineering", color: "#6B7EA6", count: 5 },
  { id: "email", name: "Email replies", color: "#A4680E", count: 2 },
];

export const INITIAL_SNIPPETS = [
  {
    id: "a1b2c3", trigger: ";sig", label: "Email signature",
    group: "personal", enabled: true, uses: 412, lastUsed: "2m ago",
    contentType: "PLAIN",
    preview: [
      { t: "lit", v: "—\nJordan Reyes\nStaff Engineer · " },
      { t: "var", v: "{date:Y}" },
    ],
    dsl: [
      { tokens: [{ t: "lit", v: "—\nJordan Reyes\nStaff Engineer · " }, { t: "punc", v: "{" }, { t: "kw", v: "date" }, { t: "punc", v: ":" }, { t: "name", v: "Y" }, { t: "punc", v: "}" }] }
    ],
    formFields: [],
    formValues: {}
  },
  {
    id: "b2c3d4", trigger: ";meet", label: "Meeting notes template",
    group: "work", enabled: true, uses: 187, lastUsed: "1h ago",
    contentType: "MARKDOWN",
    preview: [
      { t: "lit", v: "## " }, { t: "form", v: "{form:topic}" },
      { t: "lit", v: " — " }, { t: "var", v: "{date}" },
    ],
    dsl: [
      { tokens: [{ t: "cmt", v: "-- Meeting notes scaffold. Triggers on ;meet" }] },
      { tokens: [{ t: "lit", v: "## " }, { t: "punc", v: "{" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "topic" }, { t: "punc", v: "}" }, { t: "lit", v: " — " }, { t: "punc", v: "{" }, { t: "kw", v: "date" }, { t: "punc", v: "}" }] },
      { tokens: [] },
      { tokens: [{ t: "lit", v: "**Attendees:** " }, { t: "punc", v: "{" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "attendees" }, { "t": "punc", "v": "}" }] },
      { tokens: [{ t: "lit", v: "**Project:** " }, { t: "punc", v: "{" }, { "t": "kw", "v": "form" }, { "t": "punc", "v": ":" }, { "t": "name", "v": "project" }, { "t": "punc", "v": "|" }, { "t": "str", "v": "Apollo|Borealis|Cygnus" }, { "t": "punc", "v": "}" }] },
      { tokens: [] },
      { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "if" }, { t: "punc", v: ":" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "urgent?" }, { t: "punc", v: "}" }] },
      { tokens: [{ t: "lit", v: "  > " }, { t: "punc", v: "{" }, { t: "kw", "v": "upper" }, { t: "punc", v: ":" }, { t: "str", "v": "needs decision today" }, { t: "punc", v: "}" }] },
      { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "/if" }, { t: "punc", v: "}" }] },
      { tokens: [] },
      { tokens: [{ t: "lit", v: "### Agenda" }] },
      { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "repeat" }, { t: "punc", v: ":" }, { t: "name", v: "3" }, { t: "punc", v: "}" }] },
      { tokens: [{ t: "lit", v: "  - Item " }, { t: "punc", v: "{" }, { t: "kw", "v": "index" }, { t: "punc", v: "}" }] },
      { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "/repeat" }, { t: "punc", v: "}" }] },
      { tokens: [] },
      { tokens: [{ t: "lit", v: "### Notes" }] },
      { tokens: [{ t: "punc", v: "{" }, { t: "kw", "v": "cursor" }, { t: "punc", v: "}" }, { t: "cursor", v: "" }] },
    ],
    formFields: [
      { key: "topic",     label: "Meeting topic",       type: "text", req: true,  default: "" },
      { key: "attendees", label: "Attendees",            type: "text", req: false, default: "" },
      { key: "project",   label: "Project",              type: "dropdown", options: ["Apollo", "Borealis", "Cygnus"], default: "Apollo" },
      { key: "urgent?",   label: "Mark as urgent",       type: "toggle", default: false },
    ],
    formValues: {
      topic: "Q3 launch readiness",
      attendees: "Jordan, Priya, Marco",
      project: "Borealis",
      "urgent?": true,
    },
  },
  {
    id: "c3d4e5", trigger: ";cl", label: "Changelog entry",
    group: "dev", enabled: true, uses: 96, lastUsed: "3h ago",
    contentType: "MARKDOWN", lua: true,
    preview: [
      { t: "lit", v: "## [" }, { t: "form", v: "{form:version}" },
      { t: "lit", v: "] — " }, { t: "var", v: "{date}" },
    ],
    dsl: [
      { tokens: [{ t: "cmt", v: "-- Changelog script in Lua" }] }
    ],
    formFields: [
      { key: "version", label: "Version", type: "text", req: true, default: "" }
    ],
    formValues: {
      version: "v0.4.0"
    },
  },
];

// Transparently fetch snippets from Tauri Rust side, falling back to mock details.
export async function getSnippets() {
  if (tauriInvoke) {
    try {
      const res = await tauriInvoke("get_snippets");
      return res;
    } catch (e) {
      console.warn("Failed to invoke tauri get_snippets, using fallback data", e);
    }
  }
  return INITIAL_SNIPPETS;
}

export async function saveSnippet(snippet) {
  if (tauriInvoke) {
    try {
      const res = await tauriInvoke("save_snippet", { snippet });
      return res;
    } catch (e) {
      console.warn("Failed to invoke tauri save_snippet", e);
    }
  }
  return null;
}

export async function deleteSnippet(id) {
  if (tauriInvoke) {
    try {
      const res = await tauriInvoke("delete_snippet", { id });
      return res;
    } catch (e) {
      console.warn("Failed to invoke tauri delete_snippet", e);
    }
  }
  return null;
}

export async function getGroups() {
  if (tauriInvoke) {
    try {
      return await tauriInvoke("get_groups");
    } catch (e) {
      console.warn("Failed to invoke tauri get_groups", e);
    }
  }
  return GROUPS;
}

export async function getEngineStatus() {
  if (tauriInvoke) {
    try {
      return await tauriInvoke("get_engine_status");
    } catch (e) {
      console.warn("Failed to invoke tauri get_engine_status", e);
    }
  }
  return false;
}

export async function toggleEngine() {
  if (tauriInvoke) {
    try {
      return await tauriInvoke("toggle_engine");
    } catch (e) {
      console.warn("Failed to invoke tauri toggle_engine", e);
    }
  }
  return false;
}
