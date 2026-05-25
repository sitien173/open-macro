/* OpenMacro — App entry. Wires routing, theme, tweaks, popup overlay. */

const { useState: useStateApp, useEffect: useEffectApp } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "accent": "green",
  "density": "comfortable",
  "showWindowChrome": true,
  "screen": "library"
}/*EDITMODE-END*/;

function App() {
  const [tweaks, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  // Route is mirrored to the tweak so the user lands back on the same screen
  // after a reload. Local state is the source of truth for the running session.
  const [route, setRoute] = useStateApp(tweaks.screen || "library");
  const [paused, setPaused] = useStateApp(false);
  const [popup, setPopup] = useStateApp(false);

  useEffectApp(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", tweaks.theme);
    root.setAttribute("data-accent", tweaks.accent);
    root.setAttribute("data-density", tweaks.density);
  }, [tweaks.theme, tweaks.accent, tweaks.density]);

  const go = (id) => { setRoute(id); setTweak("screen", id); };

  let body;
  switch (route) {
    case "library":  body = <window.LibraryScreen
                              onOpenSnippet={() => go("editor")}
                              onOpenForm={() => setPopup(true)} />; break;
    case "editor":   body = <window.EditorScreen
                              onClose={() => go("library")}
                              onOpenForm={() => setPopup(true)} />; break;
    case "log":      body = <window.LogScreen />; break;
    case "sdk":      body = <window.SdkScreen />; break;
    case "sync":     body = <window.SyncScreen />; break;
    case "settings": body = <window.SettingsScreen />; break;
    default:         body = <window.LibraryScreen
                              onOpenSnippet={() => go("editor")}
                              onOpenForm={() => setPopup(true)} />;
  }

  const onTweaks = () => {
    // Trigger our own TweaksPanel listener directly — same protocol as the host.
    window.postMessage({ type: "__activate_edit_mode" }, "*");
  };

  const appShell = (
    <>
      <div className="app-shell">
        <window.Topbar
          paused={paused}
          setPaused={setPaused}
          onOpenForm={() => setPopup(true)}
          onTweaks={onTweaks}
        />
        <window.Sidebar
          route={route}
          setRoute={go}
          syncAdapter="GitHub Gist"
          syncLast="32s ago"
        />
        <main className="app-main">
          {body}
        </main>
      </div>

      {popup && (
        <window.FormPopup
          onClose={() => setPopup(false)}
          position="pinned"
        />
      )}
    </>
  );

  const titleByRoute = {
    library:  "Snippets — OpenMacro",
    editor:   "Editor · Meeting notes template — OpenMacro",
    log:      "Expansion log — OpenMacro",
    sdk:      "SDK Explorer — OpenMacro",
    sync:     "Sync — OpenMacro",
    settings: "Settings — OpenMacro",
  };

  const content = tweaks.showWindowChrome ? (
    <window.WinWindow title={titleByRoute[route] || "OpenMacro"} dark={tweaks.theme === "dark"}>
      {appShell}
    </window.WinWindow>
  ) : (
    <div style={{ width: "100vw", height: "100vh", background: "var(--color-canvas)" }}>
      {appShell}
    </div>
  );

  return (
    <>
      {content}
      <window.TweaksPanel title="Tweaks">
        <window.TweakSection label="Appearance" />
        <window.TweakRadio
          label="Theme"
          value={tweaks.theme}
          onChange={(v) => setTweak("theme", v)}
          options={[
            { value: "light", label: "Light" },
            { value: "dark",  label: "Dark"  },
          ]}
        />
        <window.TweakSelect
          label="Accent"
          value={tweaks.accent}
          onChange={(v) => setTweak("accent", v)}
          options={[
            { value: "green",  label: "Deep green (default)" },
            { value: "indigo", label: "Indigo (developer)" },
            { value: "amber",  label: "Amber (terminal)" },
            { value: "slate",  label: "Slate (mono)" },
          ]}
        />
        <window.TweakRadio
          label="Density"
          value={tweaks.density}
          onChange={(v) => setTweak("density", v)}
          options={[
            { value: "comfortable", label: "Comfy" },
            { value: "compact",     label: "Compact" },
          ]}
        />
        <window.TweakToggle
          label="Windows 11 chrome"
          value={tweaks.showWindowChrome}
          onChange={(v) => setTweak("showWindowChrome", v)}
        />

        <window.TweakSection label="Jump to screen" />
        <window.TweakRadio
          label="Screen"
          value={route}
          onChange={(v) => go(v)}
          options={[
            { value: "library",  label: "Library" },
            { value: "editor",   label: "Editor" },
            { value: "log",      label: "Log" },
            { value: "sdk",      label: "SDK" },
            { value: "sync",     label: "Sync" },
            { value: "settings", label: "Settings" },
          ]}
        />
        <window.TweakButton label="Open form-fill popup"
                            onClick={() => setPopup(true)} />
      </window.TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
