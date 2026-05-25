use std::collections::VecDeque;

#[derive(Debug, Clone)]
pub struct TriggerMatcher {
    buffer: VecDeque<char>,
    max_len: usize,
    rules: Vec<(String, String)>,
}

impl Default for TriggerMatcher {
    fn default() -> Self {
        Self::new(64)
    }
}

impl TriggerMatcher {
    pub fn new(max_len: usize) -> Self {
        Self {
            buffer: VecDeque::with_capacity(max_len),
            max_len,
            rules: Vec::new(),
        }
    }

    pub fn register(&mut self, trigger: impl Into<String>, expansion: impl Into<String>) {
        self.rules.push((trigger.into(), expansion.into()));
    }

    pub fn feed_char(&mut self, ch: char) -> Option<String> {
        if ch == '\u{8}' {
            self.buffer.pop_back();
            return None;
        }

        self.buffer.push_back(ch);
        while self.buffer.len() > self.max_len {
            self.buffer.pop_front();
        }

        let current: String = self.buffer.iter().collect();
        for (trigger, expansion) in &self.rules {
            if current.ends_with(trigger) {
                return Some(expansion.clone());
            }
        }

        None
    }

    pub fn pop_chars(&mut self, count: usize) {
        for _ in 0..count {
            self.buffer.pop_back();
        }
    }

    pub fn buffer_string(&self) -> String {
        self.buffer.iter().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::TriggerMatcher;

    #[test]
    fn matches_registered_trigger() {
        let mut matcher = TriggerMatcher::default();
        matcher.register(";test", "Hello, OpenMacro!");

        let mut out = None;
        for ch in ";test".chars() {
            out = matcher.feed_char(ch);
        }

        assert_eq!(out.as_deref(), Some("Hello, OpenMacro!"));
    }

    #[test]
    fn backspace_updates_buffer() {
        let mut matcher = TriggerMatcher::default();

        let _ = matcher.feed_char('a');
        let _ = matcher.feed_char('b');
        let _ = matcher.feed_char('\u{8}');
        let _ = matcher.feed_char('c');

        assert_eq!(matcher.buffer_string(), "ac");
    }
}