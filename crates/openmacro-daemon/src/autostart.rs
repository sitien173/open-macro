use std::path::Path;

use anyhow::Result;

const OPENMACRO_RUN_VALUE: &str = "OpenMacroDaemon";

#[cfg(target_os = "windows")]
pub fn sync_autostart(executable_path: &Path, enabled: bool) -> Result<()> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_SET_VALUE};
    use winreg::RegKey;

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let run = hkcu.open_subkey_with_flags(
        "Software\\Microsoft\\Windows\\CurrentVersion\\Run",
        KEY_SET_VALUE,
    )?;

    if enabled {
        run.set_value(OPENMACRO_RUN_VALUE, &executable_path.display().to_string())?;
    } else {
        let _ = run.delete_value(OPENMACRO_RUN_VALUE);
    }

    Ok(())
}

#[cfg(not(target_os = "windows"))]
pub fn sync_autostart(_executable_path: &Path, _enabled: bool) -> Result<()> {
    Ok(())
}
