//! OpenMacro Core Engine
//!
//! Provides keyboard monitoring, text expansion, DSL parsing,
//! Lua scripting, snippet storage, and text injection.

pub mod keyboard;
// pub mod engine;
// pub mod dsl;
// pub mod lua;
// pub mod store;
pub mod inject;

use anyhow::Result;
use tokio::sync::mpsc;

use crate::inject::{ClipboardInjector, Injector, KeypressInjector};
use crate::keyboard::matcher::TriggerMatcher;
use crate::keyboard::rawinput::RawInputListener;

pub struct EngineHandle {
    _listener: RawInputListener,
    pub task: tokio::task::JoinHandle<()>,
}

pub fn run_engine() -> Result<EngineHandle> {
    let (tx, mut rx) = mpsc::channel::<char>(1024);
    let listener = RawInputListener::start(tx)?;

    let mut matcher = TriggerMatcher::default();
    let trigger = ";test".to_string();
    let expansion = "Hello, OpenMacro!".to_string();
    matcher.register(trigger.clone(), expansion.clone());

    let clipboard = ClipboardInjector::new();
    let keypress = KeypressInjector::new();

    let task = tokio::spawn(async move {
        while let Some(ch) = rx.recv().await {
            if let Some(text) = matcher.feed_char(ch) {
                let trigger_len = trigger.chars().count();
                matcher.pop_chars(trigger_len);

                let _ = keypress.send_backspace(trigger_len);
                let _ = clipboard.inject_text(&text);
            }
        }
    });

    Ok(EngineHandle {
        _listener: listener,
        task,
    })
}
