use anyhow::Result;

use crate::dsl::ast::AstNode;

const RAW_LUA_PREFIX: &str = "--!lua\n";

pub fn compile_template(template: &str, ast: &[AstNode]) -> Result<String> {
    if let Some(raw) = template.strip_prefix(RAW_LUA_PREFIX) {
        return Ok(raw.to_string());
    }

    let mut out = String::from("function render(ctx)\n  local out = {}\n");
    for node in ast {
        compile_node(node, &mut out, 1);
    }
    out.push_str("  return table.concat(out)\nend\n");
    Ok(out)
}

fn compile_node(node: &AstNode, out: &mut String, indent: usize) {
    let pad = "  ".repeat(indent);
    match node {
        AstNode::Text(text) => {
            out.push_str(&format!("{pad}table.insert(out, {})\n", lua_quote(text)));
        }
        AstNode::Variable(name) => {
            out.push_str(&format!("{pad}table.insert(out, tostring(ctx:get({})))\n", lua_quote(name)));
        }
        AstNode::FormField(name) => {
            out.push_str(&format!("{pad}table.insert(out, tostring(ctx:form({})))\n", lua_quote(name)));
        }
        AstNode::Computed { func, arg } => {
            let val = compile_arg(arg);
            out.push_str(&format!("{pad}table.insert(out, tostring(ctx:{func}({val})))\n"));
        }
        AstNode::If {
            condition,
            then_branch,
            else_branch,
        } => {
            out.push_str(&format!("{pad}if ctx:truthy({}) then\n", lua_quote(condition)));
            for child in then_branch {
                compile_node(child, out, indent + 1);
            }
            if !else_branch.is_empty() {
                out.push_str(&format!("{pad}else\n"));
                for child in else_branch {
                    compile_node(child, out, indent + 1);
                }
            }
            out.push_str(&format!("{pad}end\n"));
        }
        AstNode::Repeat { count, body } => {
            out.push_str(&format!("{pad}for _ = 1, {} do\n", count));
            for child in body {
                compile_node(child, out, indent + 1);
            }
            out.push_str(&format!("{pad}end\n"));
        }
    }
}

fn compile_arg(arg: &str) -> String {
    if let Some(name) = arg.strip_prefix("form:") {
        format!("ctx:form({})", lua_quote(name))
    } else {
        format!("ctx:get({})", lua_quote(arg))
    }
}

fn lua_quote(input: &str) -> String {
    let escaped = input.replace('\\', "\\\\").replace('"', "\\\"");
    format!("\"{escaped}\"")
}

#[cfg(test)]
mod tests {
    use super::compile_template;
    use crate::dsl::ast::AstNode;

    #[test]
    fn compiles_ast_to_render_function() {
        let ast = vec![
            AstNode::Text("Hello ".to_string()),
            AstNode::FormField("name".to_string()),
            AstNode::Text("!".to_string()),
            AstNode::If {
                condition: "form:urgent?".to_string(),
                then_branch: vec![AstNode::Text("URGENT".to_string())],
                else_branch: vec![],
            },
        ];

        let lua = compile_template("", &ast).expect("compile");
        assert!(lua.contains("function render(ctx)"));
        assert!(lua.contains("ctx:form(\"name\")"));
        assert!(lua.contains("ctx:truthy(\"form:urgent?\")"));
    }

    #[test]
    fn supports_raw_lua_passthrough() {
        let raw = "--!lua\nfunction render(ctx) return 'ok' end\n";
        let out = compile_template(raw, &[]).expect("compile");
        assert_eq!(out, "function render(ctx) return 'ok' end\n");
    }
}
