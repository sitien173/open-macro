// Prevents additional console window on Windows in release builds
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            tracing_subscriber::fmt::init();
            tracing::info!("OpenMacro GUI starting up");

            // Make the main window visible
            let window = app.get_window("main").expect("main window must exist");
            window.show().expect("failed to show main window");

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running OpenMacro application");
}
