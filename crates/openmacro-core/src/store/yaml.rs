use anyhow::Result;
use serde::{Deserialize, Serialize};

use crate::store::models::{Group, Snippet};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SnippetBundle {
    pub groups: Vec<Group>,
    pub snippets: Vec<Snippet>,
}

pub fn to_yaml(bundle: &SnippetBundle) -> Result<String> {
    Ok(serde_yaml::to_string(bundle)?)
}

pub fn from_yaml(input: &str) -> Result<SnippetBundle> {
    Ok(serde_yaml::from_str(input)?)
}

#[cfg(test)]
mod tests {
    use super::{from_yaml, to_yaml, SnippetBundle};
    use crate::store::models::{FormField, Group, Snippet};

    #[test]
    fn yaml_round_trip() {
        let bundle = SnippetBundle {
            groups: vec![Group {
                id: Some(1),
                name: "work".to_string(),
            }],
            snippets: vec![Snippet {
                id: Some(7),
                group_id: Some(1),
                trigger: ";hello".to_string(),
                label: "Hello".to_string(),
                body: "Hello {form:name}".to_string(),
                form_fields: vec![FormField {
                    name: "name".to_string(),
                    label: "Name".to_string(),
                    default_value: "World".to_string(),
                }],
            }],
        };

        let yaml = to_yaml(&bundle).expect("to yaml");
        let restored = from_yaml(&yaml).expect("from yaml");
        assert_eq!(bundle, restored);
    }
}
