/* OpenMacro — demo data.
   A mix of developer-flavored snippets and everyday productivity. */

const GROUPS = [
  { id: "all", name: "All snippets", icon: "Snippets", count: 24, system: true },
  { id: "personal", name: "Personal", color: "#316E68", count: 8 },
  { id: "work", name: "Work", color: "#0E687D", count: 9 },
  { id: "dev", name: "Engineering", color: "#6B7EA6", count: 5 },
  { id: "email", name: "Email replies", color: "#A4680E", count: 2 },
];

// `template` uses pipe-delimited tokens we'll syntax-highlight in the preview cell:
//   VAR%name      -> {date}, {clipboard}-style variable
//   FORM%name     -> {form:name}-style placeholder
//   FLOW%text     -> {if}/{else}/{/if} control flow
//   Anything else -> literal
const SNIPPETS = [
  {
    id: "a1b2c3", trigger: ";sig", label: "Email signature",
    group: "personal", enabled: true, uses: 412, lastUsed: "2m ago",
    contentType: "PLAIN",
    preview: [
      { t: "lit", v: "—\nJordan Reyes\nStaff Engineer · " },
      { t: "var", v: "{date:Y}" },
    ],
  },
  {
    id: "b2c3d4", trigger: ";meet", label: "Meeting notes template",
    group: "work", enabled: true, uses: 187, lastUsed: "1h ago",
    contentType: "MARKDOWN",
    preview: [
      { t: "lit", v: "## " }, { t: "form", v: "{form:topic}" },
      { t: "lit", v: " — " }, { t: "var", v: "{date}" },
    ],
  },
  {
    id: "c3d4e5", trigger: ";cl", label: "Changelog entry",
    group: "dev", enabled: true, uses: 96, lastUsed: "3h ago",
    contentType: "MARKDOWN", lua: true,
    preview: [
      { t: "lit", v: "## [" }, { t: "form", v: "{form:version}" },
      { t: "lit", v: "] — " }, { t: "var", v: "{date}" },
    ],
  },
  {
    id: "d4e5f6", trigger: ";addr", label: "Home address",
    group: "personal", enabled: true, uses: 64, lastUsed: "yesterday",
    contentType: "PLAIN",
    preview: [{ t: "lit", v: "412 Cedar Lane, Apt 3B\nPortland, OR 97214" }],
  },
  {
    id: "e5f6g7", trigger: ";reply", label: "Email reply — follow up",
    group: "email", enabled: true, uses: 58, lastUsed: "yesterday",
    contentType: "HTML",
    preview: [
      { t: "lit", v: "Hi " }, { t: "form", v: "{form:name}" },
      { t: "lit", v: ", thanks for your note on " }, { t: "form", v: "{form:topic}" },
    ],
  },
  {
    id: "f6g7h8", trigger: ";pr", label: "PR description",
    group: "dev", enabled: true, uses: 47, lastUsed: "today",
    contentType: "MARKDOWN",
    preview: [
      { t: "lit", v: "### Summary\n" }, { t: "form", v: "{form:summary}" },
      { t: "lit", v: "\n\n### Testing\n" }, { t: "var", v: "{cursor}" },
    ],
  },
  {
    id: "g7h8i9", trigger: ";jira", label: "Jira link",
    group: "dev", enabled: true, uses: 31, lastUsed: "today",
    contentType: "PLAIN",
    preview: [
      { t: "lit", v: "https://acme.atlassian.net/browse/" },
      { t: "form", v: "{form:ticket}" },
    ],
  },
  {
    id: "h8i9j0", trigger: ";agenda", label: "Weekly 1:1 agenda",
    group: "work", enabled: false, uses: 22, lastUsed: "1 week ago",
    contentType: "MARKDOWN",
    preview: [
      { t: "flow", v: "{repeat:3}" }, { t: "lit", v: " - " },
      { t: "var", v: "{cursor}" }, { t: "flow", v: "{/repeat}" },
    ],
  },
  {
    id: "i9j0k1", trigger: ";lorem", label: "Lorem ipsum",
    group: "personal", enabled: true, uses: 18, lastUsed: "3 days ago",
    contentType: "PLAIN",
    preview: [{ t: "lit", v: "Lorem ipsum dolor sit amet, consectetur…" }],
  },
  {
    id: "j0k1l2", trigger: ";cal", label: "Calendar invite text",
    group: "work", enabled: true, uses: 14, lastUsed: "4 days ago",
    contentType: "PLAIN",
    preview: [
      { t: "lit", v: "When: " }, { t: "form", v: "{form:date:date}" },
      { t: "lit", v: "\nWhere: " }, { t: "form", v: "{form:room}" },
    ],
  },
  {
    id: "k1l2m3", trigger: ";rust", label: "Rust file header",
    group: "dev", enabled: true, uses: 12, lastUsed: "5 days ago",
    contentType: "PLAIN",
    preview: [
      { t: "lit", v: "// SPDX-License-Identifier: MIT\n//! " },
      { t: "form", v: "{form:summary}" },
    ],
  },
  {
    id: "l2m3n4", trigger: ";td", label: "Today's date",
    group: "personal", enabled: true, uses: 9, lastUsed: "today",
    contentType: "PLAIN",
    preview: [{ t: "var", v: "{date:format=YYYY-MM-DD}" }],
  },
];

// The featured snippet — used as the editor's "open document" everywhere.
const FEATURED_SNIPPET = {
  id: "b2c3d4",
  trigger: ";meet",
  label: "Meeting notes template",
  group: "work",
  contentType: "MARKDOWN",
  // DSL text, tokenized for syntax highlighting.
  // Each item is one logical line; tokens render inline.
  dsl: [
    { tokens: [{ t: "cmt", v: "-- Meeting notes scaffold. Triggers on ;meet" }] },
    { tokens: [{ t: "lit", v: "## " }, { t: "punc", v: "{" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "topic" }, { t: "punc", v: "}" }, { t: "lit", v: " — " }, { t: "punc", v: "{" }, { t: "kw", v: "date" }, { t: "punc", v: ":" }, { t: "name", v: "format" }, { t: "punc", v: "=" }, { t: "str", v: "YYYY-MM-DD" }, { t: "punc", v: "}" }] },
    { tokens: [] },
    { tokens: [{ t: "lit", v: "**Attendees:** " }, { t: "punc", v: "{" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "attendees" }, { t: "punc", v: "}" }] },
    { tokens: [{ t: "lit", v: "**Project:** " }, { t: "punc", v: "{" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "project" }, { t: "punc", v: "|" }, { t: "str", v: "Apollo|Borealis|Cygnus" }, { t: "punc", v: "}" }] },
    { tokens: [] },
    { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "if" }, { t: "punc", v: ":" }, { t: "kw", v: "form" }, { t: "punc", v: ":" }, { t: "name", v: "urgent?" }, { t: "punc", v: "}" }] },
    { tokens: [{ t: "lit", v: "  > " }, { t: "punc", v: "{" }, { t: "kw", v: "upper" }, { t: "punc", v: ":" }, { t: "str", v: "needs decision today" }, { t: "punc", v: "}" }] },
    { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "/if" }, { t: "punc", v: "}" }] },
    { tokens: [] },
    { tokens: [{ t: "lit", v: "### Agenda" }] },
    { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "repeat" }, { t: "punc", v: ":" }, { t: "name", v: "3" }, { t: "punc", v: "}" }] },
    { tokens: [{ t: "lit", v: "  - Item " }, { t: "punc", v: "{" }, { t: "kw", v: "index" }, { t: "punc", v: "}" }] },
    { tokens: [{ t: "punc", v: "{" }, { t: "flow", v: "/repeat" }, { t: "punc", v: "}" }] },
    { tokens: [] },
    { tokens: [{ t: "lit", v: "### Notes" }] },
    { tokens: [{ t: "punc", v: "{" }, { t: "kw", v: "cursor" }, { t: "punc", v: "}" }, { t: "cursor", v: "" }] },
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
};

// Recent expansion events (the live stream)
const EXPANSION_EVENTS = [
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

// gRPC service catalog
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
      { name: "Reload",    verb: "w", desc: "Reload snippet store from disk (e.g. after editing YAML files directly)." },
    ],
  },
];

// Sample request payloads / responses for each method
const FEATURED_METHOD = "ExpansionService.WatchExpansions";

const SYNC_ADAPTERS = [
  { id: "gist",   name: "GitHub Gist", icon: "GitHub",  active: true,  desc: "Each group becomes one Gist; snippets stored as YAML files.", last: "32 seconds ago", health: "ok",    pushed: 24, pulled: 0 },
  { id: "s3",     name: "S3 / S3-compatible", icon: "Aws", active: false, desc: "Single bucket with group-prefixed paths. Works with MinIO, R2, Backblaze B2.", last: "—", health: "idle", pushed: 0, pulled: 0 },
  { id: "rest",   name: "REST API", icon: "Webhook",   active: false, desc: "Generic adapter for self-hosted backends. Bearer token or API key auth.", last: "—", health: "idle", pushed: 0, pulled: 0 },
];

const SYNC_HISTORY = [
  { ts: "14:32:18", op: "push", count: 2, status: "ok",     msg: "Pushed 2 changed snippets to gist:om-personal" },
  { ts: "14:18:02", op: "pull", count: 0, status: "ok",     msg: "Pull complete. No remote changes." },
  { ts: "14:02:55", op: "push", count: 1, status: "ok",     msg: "Pushed 1 changed snippet to gist:om-work" },
  { ts: "13:47:11", op: "pull", count: 3, status: "ok",     msg: "Pulled 3 updates from gist:om-work" },
  { ts: "13:31:42", op: "auth", count: 0, status: "warn",   msg: "GitHub PAT will expire in 14 days." },
  { ts: "13:30:00", op: "push", count: 5, status: "ok",     msg: "Pushed 5 changed snippets." },
];

window.OM_DATA = {
  GROUPS, SNIPPETS, FEATURED_SNIPPET, EXPANSION_EVENTS,
  GRPC_SERVICES, FEATURED_METHOD, SYNC_ADAPTERS, SYNC_HISTORY,
};
