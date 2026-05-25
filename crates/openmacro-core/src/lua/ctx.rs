use std::collections::HashMap;

#[derive(Debug, Clone, Default)]
pub struct RenderContext {
    pub values: HashMap<String, String>,
    pub form_values: HashMap<String, String>,
    pub clipboard: String,
}

impl RenderContext {
    pub fn with_value(mut self, key: &str, value: &str) -> Self {
        self.values.insert(key.to_string(), value.to_string());
        self
    }

    pub fn with_form_value(mut self, key: &str, value: &str) -> Self {
        self.form_values.insert(key.to_string(), value.to_string());
        self
    }
}
