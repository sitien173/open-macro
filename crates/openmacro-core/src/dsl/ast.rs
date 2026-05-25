#[derive(Debug, Clone, PartialEq, Eq)]
pub enum AstNode {
    Text(String),
    Variable(String),
    FormField(String),
    Computed { func: String, arg: String },
    If {
        condition: String,
        then_branch: Vec<AstNode>,
        else_branch: Vec<AstNode>,
    },
    Repeat {
        count: usize,
        body: Vec<AstNode>,
    },
}
