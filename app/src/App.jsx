import React, { useState, useEffect } from 'react';
import { getSnippets, saveSnippet as apiSaveSnippet, deleteSnippet as apiDeleteSnippet, getGroups, getEngineStatus, toggleEngine as apiToggleEngine } from './data';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import { WinWindow } from './components/WinWindow';
import FormPopup from './components/FormPopup';
import TweaksPanel, { TweakSection, TweakRadio, TweakSelect, TweakToggle, TweakButton } from './components/TweaksPanel';

// Import Pages
import Library from './pages/Library';
import Editor from './pages/Editor';
import Log from './pages/Log';
import Sdk from './pages/Sdk';
import Sync from './pages/Sync';
import Settings from './pages/Settings';

const TWEAK_DEFAULTS = {
  theme: "dark",
  accent: "green",
  density: "comfortable",
  showWindowChrome: true,
  screen: "library"
};

export function App() {
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [route, setRoute] = useState(tweaks.screen || "library");
  const [paused, setPaused] = useState(false);
  const [popup, setPopup] = useState(false);
  const [tweaksPanelOpen, setTweaksPanelOpen] = useState(false);
  
  // Data State
  const [snippets, setSnippets] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeSnippetId, setActiveSnippetId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Load Initial Data
  useEffect(() => {
    async function loadData() {
      const snips = await getSnippets();
      setSnippets(snips);
      if (snips.length > 0) {
        setActiveSnippetId(snips[0].id);
      }
      
      const grps = await getGroups();
      setGroups(grps);

      const enginePaused = await getEngineStatus();
      setPaused(enginePaused);
    }
    loadData();
  }, []);

  // Update Tweak helper
  const setTweak = (key, value) => {
    setTweaks(prev => ({ ...prev, [key]: value }));
  };

  const go = (screenId) => {
    setRoute(screenId);
    setTweak("screen", screenId);
  };

  // Toggle engine listener
  const handleToggleEngine = async (val) => {
    const newState = await apiToggleEngine();
    setPaused(newState);
  };

  // CRUD handlers
  const handleSaveSnippet = async (updatedSnippet) => {
    // If it's a new snippet
    if (updatedSnippet.id === "new") {
      updatedSnippet.id = "sn_" + Math.random().toString(36).slice(2, 9);
      updatedSnippet.uses = 0;
      updatedSnippet.lastUsed = "Just now";
      updatedSnippet.preview = [
        { t: "lit", v: updatedSnippet.body.slice(0, 40) }
      ];
      updatedSnippet.dsl = [
        { tokens: [{ t: "lit", v: updatedSnippet.body }] }
      ];
    }
    
    await apiSaveSnippet(updatedSnippet);
    setSnippets(prev => {
      const pos = prev.findIndex(s => s.id === updatedSnippet.id);
      if (pos >= 0) {
        const copy = [...prev];
        copy[pos] = updatedSnippet;
        return copy;
      } else {
        return [...prev, updatedSnippet];
      }
    });

    go("library");
  };

  const handleDeleteSnippet = async (id) => {
    await apiDeleteSnippet(id);
    setSnippets(prev => prev.filter(s => s.id !== id));
  };

  // Theme effect
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", tweaks.theme);
    root.setAttribute("data-accent", tweaks.accent);
    root.setAttribute("data-density", tweaks.density);
  }, [tweaks.theme, tweaks.accent, tweaks.density]);

  let body;
  switch (route) {
    case "library":
      body = (
        <Library
          snippets={snippets}
          groups={groups}
          searchQuery={searchQuery}
          onOpenSnippet={(id) => {
            setActiveSnippetId(id);
            go("editor");
          }}
          onOpenForm={() => setPopup(true)}
          onDeleteSnippet={handleDeleteSnippet}
        />
      );
      break;
    case "editor":
      body = (
        <Editor
          snippetId={activeSnippetId}
          snippets={snippets}
          onSaveSnippet={handleSaveSnippet}
          onClose={() => go("library")}
          onOpenForm={() => setPopup(true)}
        />
      );
      break;
    case "log":
      body = <Log />;
      break;
    case "sdk":
      body = <Sdk />;
      break;
    case "sync":
      body = <Sync />;
      break;
    case "settings":
      body = <Settings />;
      break;
    default:
      body = (
        <Library
          snippets={snippets}
          groups={groups}
          searchQuery={searchQuery}
          onOpenSnippet={(id) => {
            setActiveSnippetId(id);
            go("editor");
          }}
          onOpenForm={() => setPopup(true)}
          onDeleteSnippet={handleDeleteSnippet}
        />
      );
  }

  const appShell = (
    <div className="app-shell" style={{ height: "100%", width: "100%" }}>
      <Topbar
        paused={paused}
        setPaused={handleToggleEngine}
        onOpenForm={() => setPopup(true)}
        onTweaks={() => setTweaksPanelOpen(!tweaksPanelOpen)}
        search={searchQuery}
        setSearch={setSearchQuery}
      />
      <Sidebar
        route={route}
        setRoute={go}
        syncAdapter="GitHub Gist"
        engineRunning={!paused}
        snippetCount={snippets.length}
      />
      <main className="app-main">
        {body}
      </main>
    </div>
  );

  const titleByRoute = {
    library:  "Snippets — OpenMacro",
    editor:   "Editor · Snippet — OpenMacro",
    log:      "Expansion log — OpenMacro",
    sdk:      "SDK Explorer — OpenMacro",
    sync:     "Sync — OpenMacro",
    settings: "Settings — OpenMacro",
  };

  const content = tweaks.showWindowChrome ? (
    <WinWindow title={titleByRoute[route] || "OpenMacro"} dark={tweaks.theme === "dark"}>
      {appShell}
    </WinWindow>
  ) : (
    <div style={{ width: "100vw", height: "100vh", background: "var(--color-canvas)", overflow: "hidden" }}>
      {appShell}
    </div>
  );

  return (
    <>
      {content}

      {popup && (
        <FormPopup
          onClose={() => setPopup(false)}
          position="pinned"
          onSubmit={(vals) => {
            console.log("Mock text injected with values", vals);
          }}
        />
      )}

      <TweaksPanel 
        title="Tweaks" 
        open={tweaksPanelOpen} 
        setOpen={setTweaksPanelOpen}
      >
        <TweakSection label="Appearance" />
        <TweakRadio
          label="Theme"
          value={tweaks.theme}
          onChange={(v) => setTweak("theme", v)}
          options={[
            { value: "light", label: "Light" },
            { value: "dark",  label: "Dark"  },
          ]}
        />
        <TweakSelect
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
        <TweakRadio
          label="Density"
          value={tweaks.density}
          onChange={(v) => setTweak("density", v)}
          options={[
            { value: "comfortable", label: "Comfy" },
            { value: "compact",     label: "Compact" },
          ]}
        />
        <TweakToggle
          label="Windows 11 chrome"
          value={tweaks.showWindowChrome}
          onChange={(v) => setTweak("showWindowChrome", v)}
        />

        <TweakSection label="Jump to screen" />
        <TweakRadio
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
        <TweakButton 
          label="Open form-fill popup"
          onClick={() => setPopup(true)} 
        />
      </TweaksPanel>
    </>
  );
}

export default App;
