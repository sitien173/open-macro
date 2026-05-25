use anyhow::{anyhow, Result};
use nom::bytes::complete::{tag, take_until};
use nom::sequence::preceded;
use nom::IResult;

use crate::dsl::ast::AstNode;

pub fn parse_template(input: &str) -> Result<Vec<AstNode>> {
    let (nodes, rest, _) = parse_block(input, &[])?;
    if !rest.is_empty() {
        return Err(anyhow!("unexpected trailing content: {rest}"));
    }
    Ok(nodes)
}

fn parse_block<'a>(mut input: &'a str, stop_tokens: &[&'a str]) -> Result<(Vec<AstNode>, &'a str, Option<&'a str>)> {
    let mut nodes = Vec::new();
    while !input.is_empty() {
        if let Some(stop) = stop_tokens.iter().find(|token| input.starts_with(**token)) {
            return Ok((nodes, input, Some(*stop)));
        }

        if let Some(open_idx) = input.find('{') {
            if open_idx > 0 {
                nodes.push(AstNode::Text(input[..open_idx].to_string()));
                input = &input[open_idx..];
                continue;
            }

            let (rest, inner) = parse_braced(input).map_err(|_| anyhow!("invalid tag near: {input}"))?;
            input = rest;

            if let Some(condition) = inner.strip_prefix("if:") {
                let (then_branch, after_then, stop) = parse_block(input, &["{else}", "{/if}"])?;
                input = after_then;
                let else_branch = if stop == Some("{else}") {
                    input = &input["{else}".len()..];
                    let (else_nodes, after_else, stop_else) = parse_block(input, &["{/if}"])?;
                    if stop_else != Some("{/if}") {
                        return Err(anyhow!("if block missing closing tag"));
                    }
                    input = after_else;
                    else_nodes
                } else {
                    Vec::new()
                };

                if !input.starts_with("{/if}") {
                    return Err(anyhow!("if block missing closing tag"));
                }
                input = &input["{/if}".len()..];
                nodes.push(AstNode::If {
                    condition: condition.to_string(),
                    then_branch,
                    else_branch,
                });
                continue;
            }

            if let Some(count_text) = inner.strip_prefix("repeat:") {
                let count = count_text
                    .parse::<usize>()
                    .map_err(|_| anyhow!("repeat count must be an integer"))?;
                let (body, after_body, stop) = parse_block(input, &["{/repeat}"])?;
                if stop != Some("{/repeat}") {
                    return Err(anyhow!("repeat block missing closing tag"));
                }
                input = &after_body["{/repeat}".len()..];
                nodes.push(AstNode::Repeat { count, body });
                continue;
            }

            if let Some(name) = inner.strip_prefix("form:") {
                nodes.push(AstNode::FormField(name.to_string()));
                continue;
            }

            if let Some((func, arg)) = split_func_tag(inner) {
                nodes.push(AstNode::Computed {
                    func: func.to_string(),
                    arg: arg.to_string(),
                });
                continue;
            }

            if inner.starts_with("/") || inner == "else" {
                return Err(anyhow!("unexpected control tag: {{{inner}}}"));
            }

            nodes.push(AstNode::Variable(inner.to_string()));
        } else {
            nodes.push(AstNode::Text(input.to_string()));
            input = "";
        }
    }

    Ok((nodes, input, None))
}

fn split_func_tag(input: &str) -> Option<(&str, &str)> {
    let funcs = ["calc", "upper", "lower", "trim", "json", "random", "uuid"];
    let (func, arg) = input.split_once(':')?;
    funcs.contains(&func).then_some((func, arg))
}

fn parse_braced(input: &str) -> IResult<&str, &str> {
    preceded(tag("{"), take_until("}"))(input).and_then(|(rest, inner)| {
        let (rest, _) = tag("}")(rest)?;
        Ok((rest, inner))
    })
}

#[cfg(test)]
mod tests {
    use super::parse_template;
    use crate::dsl::ast::AstNode;

    #[test]
    fn parses_required_phase_template() {
        let src = "Hello {form:name}, today is {date}. {if:form:urgent?}URGENT{/if}";
        let ast = parse_template(src).expect("parse");
        assert!(!ast.is_empty());
        assert!(ast.iter().any(|n| matches!(n, AstNode::FormField(name) if name == "name")));
        assert!(ast.iter().any(|n| matches!(n, AstNode::Variable(name) if name == "date")));
        assert!(ast.iter().any(|n| matches!(n, AstNode::If { condition, .. } if condition == "form:urgent?")));
    }

    #[test]
    fn parses_nested_if_else_repeat_and_computed() {
        let src = "{if:form:urgent?}{upper:form:name}{else}{repeat:2}{calc:1+2}{/repeat}{/if}";
        let ast = parse_template(src).expect("parse");
        assert_eq!(ast.len(), 1);
        let AstNode::If {
            then_branch,
            else_branch,
            ..
        } = &ast[0]
        else {
            panic!("expected if node");
        };
        assert!(matches!(&then_branch[0], AstNode::Computed { func, .. } if func == "upper"));
        assert!(matches!(&else_branch[0], AstNode::Repeat { count, .. } if *count == 2));
    }
}

