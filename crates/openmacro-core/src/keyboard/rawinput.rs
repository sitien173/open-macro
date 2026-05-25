#[cfg(target_os = "windows")]
mod imp {
    use std::mem::size_of;
    use std::ptr::null_mut;
    use std::sync::atomic::{AtomicIsize, Ordering};
    use std::sync::Arc;
    use std::thread;

    use anyhow::{anyhow, Context, Result};
    use tokio::sync::mpsc;
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::{HWND, LPARAM, LRESULT, WPARAM};
    use windows::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows::Win32::UI::Input::{
        GetRawInputData, RegisterRawInputDevices, HRAWINPUT, RAWINPUT, RAWINPUTDEVICE, RAWINPUTHEADER,
        RID_INPUT, RIDEV_INPUTSINK, RIM_TYPEKEYBOARD,
    };
    use windows::Win32::UI::Input::KeyboardAndMouse::VIRTUAL_KEY;
    use windows::Win32::UI::WindowsAndMessaging::{
        CreateWindowExW, DefWindowProcW, DestroyWindow, DispatchMessageW, GetMessageW, GetWindowLongPtrW,
        PostMessageW, RegisterClassW, SetWindowLongPtrW, TranslateMessage, CREATESTRUCTW, CS_HREDRAW,
        CS_VREDRAW, GWLP_USERDATA, HMENU, MSG, WINDOW_EX_STYLE, WINDOW_STYLE, WM_CLOSE, WM_DESTROY,
        WM_INPUT, WM_NCCREATE, WNDCLASSW,
    };

    const RI_KEY_BREAK_FLAG: u16 = 0x0001;

    pub struct RawInputListener {
        hwnd_bits: Arc<AtomicIsize>,
        thread: Option<thread::JoinHandle<()>>,
    }

    impl RawInputListener {
        pub fn start(tx: mpsc::Sender<char>) -> Result<Self> {
            let hwnd_bits = Arc::new(AtomicIsize::new(0));
            let hwnd_bits_thread = Arc::clone(&hwnd_bits);

            let thread = thread::spawn(move || {
                if let Err(err) = run_message_loop(tx, hwnd_bits_thread) {
                    eprintln!("rawinput listener stopped: {err:#}");
                }
            });

            Ok(Self {
                hwnd_bits,
                thread: Some(thread),
            })
        }
    }

    impl Drop for RawInputListener {
        fn drop(&mut self) {
            let bits = self.hwnd_bits.load(Ordering::SeqCst);
            if bits != 0 {
                unsafe {
                    let _ = PostMessageW(HWND(bits as *mut _), WM_CLOSE, WPARAM(0), LPARAM(0));
                }
            }

            if let Some(handle) = self.thread.take() {
                let _ = handle.join();
            }
        }
    }

    fn run_message_loop(tx: mpsc::Sender<char>, hwnd_bits: Arc<AtomicIsize>) -> Result<()> {
        unsafe {
            let hinstance = GetModuleHandleW(None)?;
            let class_name: Vec<u16> = "OpenMacroRawInputWindow\0".encode_utf16().collect();

            let wnd_class = WNDCLASSW {
                hInstance: hinstance.into(),
                lpszClassName: PCWSTR(class_name.as_ptr()),
                lpfnWndProc: Some(wnd_proc),
                style: CS_HREDRAW | CS_VREDRAW,
                ..Default::default()
            };

            if RegisterClassW(&wnd_class) == 0 {
                return Err(anyhow!("RegisterClassW failed"));
            }

            let char_tx = Box::new(tx);
            let tx_ptr = Box::into_raw(char_tx);

            let hwnd = CreateWindowExW(
                WINDOW_EX_STYLE::default(),
                PCWSTR(class_name.as_ptr()),
                PCWSTR(class_name.as_ptr()),
                WINDOW_STYLE::default(),
                0,
                0,
                0,
                0,
                HWND(null_mut()),
                HMENU(null_mut()),
                hinstance,
                Some(tx_ptr.cast()),
            )
            .map_err(|e| anyhow!("CreateWindowExW failed: {e}"))?;

            hwnd_bits.store(hwnd.0 as isize, Ordering::SeqCst);
            register_raw_keyboard(hwnd).context("register raw keyboard failed")?;

            let mut msg = MSG::default();
            while GetMessageW(&mut msg, HWND(null_mut()), 0, 0).0 > 0 {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }

            hwnd_bits.store(0, Ordering::SeqCst);
        }

        Ok(())
    }

    unsafe extern "system" fn wnd_proc(hwnd: HWND, msg: u32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
        match msg {
            WM_NCCREATE => {
                let createstruct = lparam.0 as *const CREATESTRUCTW;
                if !createstruct.is_null() {
                    let ptr = (*createstruct).lpCreateParams as *mut mpsc::Sender<char>;
                    let _ = SetWindowLongPtrW(hwnd, GWLP_USERDATA, ptr as isize);
                }
                DefWindowProcW(hwnd, msg, wparam, lparam)
            }
            WM_INPUT => {
                process_raw_input(hwnd, lparam);
                LRESULT(0)
            }
            WM_DESTROY => {
                let ptr = GetWindowLongPtrW(hwnd, GWLP_USERDATA) as *mut mpsc::Sender<char>;
                if !ptr.is_null() {
                    let _ = Box::from_raw(ptr);
                    let _ = SetWindowLongPtrW(hwnd, GWLP_USERDATA, 0);
                }
                LRESULT(0)
            }
            WM_CLOSE => {
                let _ = DestroyWindow(hwnd);
                LRESULT(0)
            }
            _ => DefWindowProcW(hwnd, msg, wparam, lparam),
        }
    }

    fn process_raw_input(hwnd: HWND, lparam: LPARAM) {
        unsafe {
            let mut size = 0u32;
            let hraw = HRAWINPUT(lparam.0 as *mut _);
            let header_size = size_of::<RAWINPUTHEADER>() as u32;

            let _ = GetRawInputData(hraw, RID_INPUT, None, &mut size, header_size);
            if size == 0 {
                return;
            }

            let mut buffer = vec![0u8; size as usize];
            let result = GetRawInputData(
                hraw,
                RID_INPUT,
                Some(buffer.as_mut_ptr().cast()),
                &mut size,
                header_size,
            );
            if result == u32::MAX {
                return;
            }

            let raw = &*(buffer.as_ptr() as *const RAWINPUT);
            if raw.header.dwType != RIM_TYPEKEYBOARD.0 {
                return;
            }

            let keyboard = raw.data.keyboard;
            if keyboard.Flags & RI_KEY_BREAK_FLAG != 0 {
                return;
            }

            let ptr = GetWindowLongPtrW(hwnd, GWLP_USERDATA) as *mut mpsc::Sender<char>;
            if ptr.is_null() {
                return;
            }

            if let Some(ch) = vk_to_char(VIRTUAL_KEY(keyboard.VKey)) {
                let _ = (*ptr).try_send(ch);
            }
        }
    }

    fn register_raw_keyboard(hwnd: HWND) -> Result<()> {
        unsafe {
            let device = RAWINPUTDEVICE {
                usUsagePage: 0x01,
                usUsage: 0x06,
                dwFlags: RIDEV_INPUTSINK,
                hwndTarget: hwnd,
            };

            let devices = [device];
            RegisterRawInputDevices(&devices, size_of::<RAWINPUTDEVICE>() as u32)
                .map_err(|e| anyhow!("RegisterRawInputDevices failed: {e}"))?;
        }

        Ok(())
    }

    fn vk_to_char(vk: VIRTUAL_KEY) -> Option<char> {
        if (0x41..=0x5A).contains(&vk.0) {
            let c = (vk.0 as u8 as char).to_ascii_lowercase();
            return Some(c);
        }

        if (0x30..=0x39).contains(&vk.0) {
            return Some(vk.0 as u8 as char);
        }

        match vk.0 {
            0x20 => Some(' '),
            0x08 => Some('\u{8}'),
            0xBA => Some(';'),
            0xBD => Some('-'),
            0xBE => Some('.'),
            0xBC => Some(','),
            0xBF => Some('/'),
            0xDE => Some('\''),
            _ => None,
        }
    }
}

#[cfg(target_os = "windows")]
pub use imp::RawInputListener;

#[cfg(not(target_os = "windows"))]
pub struct RawInputListener;

#[cfg(not(target_os = "windows"))]
impl RawInputListener {
    pub fn start(_tx: tokio::sync::mpsc::Sender<char>) -> anyhow::Result<Self> {
        anyhow::bail!("RawInput listener is only supported on Windows")
    }
}
