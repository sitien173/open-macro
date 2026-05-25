/**
 * OpenMacro App — Entry point
 *
 * Handles routing and bootstraps the application shell.
 * Full page implementations are in pages/*.js (Phase 5).
 */

// ─── Constants ───────────────────────────────────────────────────────────

const APP_VERSION = '0.1.0';

// ─── Boot ────────────────────────────────────────────────────────────────

/**
 * Bootstrap the application.
 * Replaces the splash screen with the main layout once ready.
 */
async function boot() {
  console.info(`OpenMacro v${APP_VERSION} — booting`);

  // Phase 5: initialise router, state, Tauri IPC bridge, and render the
  // main layout (sidebar + page outlet). For now, the splash screen remains
  // as a placeholder showing the app shell is functional.
  console.info('App shell ready — full UI coming in Phase 5');
}

// Run on DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
