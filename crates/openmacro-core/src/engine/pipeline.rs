use anyhow::{anyhow, Result};

use crate::dsl::compiler::compile_template;
use crate::dsl::parser::parse_template;
use crate::lua::ctx::RenderContext;
use crate::lua::sandbox::LuaSandbox;

pub fn expand_template(template: &str, ctx: &RenderContext) -> Result<String> {
    let ast = parse_template(template)?;
    let script = compile_template(template, &ast)?;
    let sandbox = LuaSandbox::new().map_err(|e| anyhow!(e.to_string()))?;
    sandbox
        .execute_render(&script, ctx)
        .map_err(|e| anyhow!(e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::expand_template;
    use crate::lua::ctx::RenderContext;

    #[test]
    fn expands_template_end_to_end() {
        let tpl = "Hello {form:name}, today is {date}. {if:form:urgent?}URGENT{/if}";
        let ctx = RenderContext::default().with_form_value("name", "Alice").with_form_value("urgent", "yes").with_value("date", "2026-05-25");
        let out = expand_template(tpl, &ctx).expect("expand");
        assert!(out.contains("Hello Alice"));
        assert!(out.contains("URGENT"));
    }
}
