use anyhow::Result;

pub mod clipboard;
pub mod keypress;

pub trait Injector: Send + Sync {
    fn inject_text(&self, text: &str) -> Result<()>;
}

pub use clipboard::ClipboardInjector;
pub use keypress::KeypressInjector;