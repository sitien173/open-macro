use anyhow::{Context, Result};
use arboard::Clipboard;

use super::{Injector, KeypressInjector};

#[derive(Default)]
pub struct ClipboardInjector {
    keypress: KeypressInjector,
}

impl ClipboardInjector {
    pub fn new() -> Self {
        Self::default()
    }
}

impl Injector for ClipboardInjector {
    fn inject_text(&self, text: &str) -> Result<()> {
        let mut clipboard = Clipboard::new().context("failed to open clipboard")?;
        let previous = clipboard.get_text().ok();

        clipboard
            .set_text(text.to_string())
            .context("failed to set clipboard text")?;

        let paste_result = self.keypress.send_ctrl_v();

        if let Some(previous_text) = previous {
            let _ = clipboard.set_text(previous_text);
        }

        paste_result
    }
}

#[cfg(test)]
mod tests {
    use super::ClipboardInjector;
    use crate::inject::Injector;

    #[test]
    fn injector_trait_object_is_constructible() {
        let injector: Box<dyn Injector> = Box::new(ClipboardInjector::new());
        let _ = injector;
    }
}