use anyhow::{anyhow, Result};

use super::Injector;

#[derive(Default)]
pub struct KeypressInjector;

impl KeypressInjector {
    pub fn new() -> Self {
        Self
    }

    #[cfg(target_os = "windows")]
    pub fn send_ctrl_v(&self) -> Result<()> {
        use std::mem::size_of;
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VIRTUAL_KEY, VK_CONTROL,
        };

        unsafe {
            let ctrl_down = INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VK_CONTROL,
                        ..Default::default()
                    },
                },
            };
            let v_down = INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(0x56),
                        ..Default::default()
                    },
                },
            };
            let v_up = INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(0x56),
                        dwFlags: KEYEVENTF_KEYUP,
                        ..Default::default()
                    },
                },
            };
            let ctrl_up = INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VK_CONTROL,
                        dwFlags: KEYEVENTF_KEYUP,
                        ..Default::default()
                    },
                },
            };

            let inputs = [ctrl_down, v_down, v_up, ctrl_up];
            let sent = SendInput(&inputs, size_of::<INPUT>() as i32);
            if sent != inputs.len() as u32 {
                return Err(anyhow!("SendInput failed for Ctrl+V"));
            }
        }

        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    pub fn send_ctrl_v(&self) -> Result<()> {
        Err(anyhow!("SendInput is only supported on Windows"))
    }

    #[cfg(target_os = "windows")]
    pub fn send_backspace(&self, count: usize) -> Result<()> {
        use std::mem::size_of;
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VK_BACK,
        };

        if count == 0 {
            return Ok(());
        }

        let mut inputs = Vec::with_capacity(count * 2);
        for _ in 0..count {
            inputs.push(INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VK_BACK,
                        ..Default::default()
                    },
                },
            });
            inputs.push(INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VK_BACK,
                        dwFlags: KEYEVENTF_KEYUP,
                        ..Default::default()
                    },
                },
            });
        }

        unsafe {
            let sent = SendInput(&inputs, size_of::<INPUT>() as i32);
            if sent != inputs.len() as u32 {
                return Err(anyhow!("SendInput failed for backspace"));
            }
        }

        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    pub fn send_backspace(&self, _count: usize) -> Result<()> {
        Err(anyhow!("SendInput is only supported on Windows"))
    }
}

impl Injector for KeypressInjector {
    fn inject_text(&self, text: &str) -> Result<()> {
        let _ = text;
        self.send_ctrl_v()
    }
}