use std::time::{Duration, Instant};

use chrono::Local;
use mlua::{Error, HookTriggers, Lua, Result, VmState};
use uuid::Uuid;

use crate::lua::ctx::RenderContext;

const EXECUTION_LIMIT: Duration = Duration::from_millis(100);
const MEMORY_LIMIT_BYTES: usize = 1024 * 1024;

pub struct LuaSandbox {
    lua: Lua,
}

impl LuaSandbox {
    pub fn new() -> Result<Self> {
        let lua = Lua::new();
        let _ = lua.set_memory_limit(MEMORY_LIMIT_BYTES)?;
        disable_unsafe_globals(&lua)?;
        Ok(Self { lua })
    }

    pub fn execute_render(&self, script: &str, ctx: &RenderContext) -> Result<String> {
        let globals = self.lua.globals();
        let ctx_table = build_ctx_table(&self.lua, ctx)?;
        globals.set("ctx", ctx_table)?;

        let started = Instant::now();
        self.lua.set_hook(
            HookTriggers {
                every_nth_instruction: Some(1000),
                ..HookTriggers::default()
            },
            move |_, _| {
                if started.elapsed() > EXECUTION_LIMIT {
                    return Err(Error::RuntimeError("execution limit exceeded".to_string()));
                }
                Ok(VmState::Continue)
            },
        );

        self.lua.load(script).exec()?;
        let render: mlua::Function = globals.get("render")?;
        let output: String = render.call(globals.get::<mlua::Table>("ctx")?)?;
        self.lua.remove_hook();
        Ok(output)
    }
}

fn disable_unsafe_globals(lua: &Lua) -> Result<()> {
    let globals = lua.globals();
    for name in ["io", "os", "package", "debug", "dofile", "loadfile", "require"] {
        globals.set(name, mlua::Nil)?;
    }
    Ok(())
}

fn build_ctx_table(lua: &Lua, ctx: &RenderContext) -> Result<mlua::Table> {
    let table = lua.create_table()?;

    let values = ctx.values.clone();
    table.set(
        "get",
        lua.create_function(move |_, (_self, key): (mlua::Table, String)| {
            Ok(values.get(&key).cloned().unwrap_or_else(|| {
                if key == "date" {
                    Local::now().format("%Y-%m-%d").to_string()
                } else if key == "time" {
                    Local::now().format("%H:%M:%S").to_string()
                } else if key == "clipboard" {
                    String::new()
                } else {
                    String::new()
                }
            }))
        })?,
    )?;

    let form_values = ctx.form_values.clone();
    table.set(
        "form",
        lua.create_function(move |_, (_self, key): (mlua::Table, String)| {
            Ok(form_values.get(&key).cloned().unwrap_or_default())
        })?,
    )?;

    table.set("date", lua.create_function(|_, (_self, ()): (mlua::Table, ())| Ok(Local::now().format("%Y-%m-%d").to_string()))?)?;
    table.set("time", lua.create_function(|_, (_self, ()): (mlua::Table, ())| Ok(Local::now().format("%H:%M:%S").to_string()))?)?;

    let clipboard = ctx.clipboard.clone();
    table.set("clipboard", lua.create_function(move |_, (_self, ()): (mlua::Table, ())| Ok(clipboard.clone()))?)?;

    table.set("upper", lua.create_function(|_, (_self, v): (mlua::Table, String)| Ok(v.to_uppercase()))?)?;
    table.set("lower", lua.create_function(|_, (_self, v): (mlua::Table, String)| Ok(v.to_lowercase()))?)?;
    table.set("trim", lua.create_function(|_, (_self, v): (mlua::Table, String)| Ok(v.trim().to_string()))?)?;
    table.set("calc", lua.create_function(|_, (_self, expr): (mlua::Table, String)| eval_calc(&expr))?)?;
    table.set(
        "random",
        lua.create_function(|_, (_self, ()): (mlua::Table, ())| Ok(Local::now().timestamp_nanos_opt().unwrap_or_default().to_string()))?,
    )?;
    table.set("uuid", lua.create_function(|_, (_self, ()): (mlua::Table, ())| Ok(Uuid::new_v4().to_string()))?)?;
    table.set(
        "json",
        lua.create_function(|_, (_self, v): (mlua::Table, String)| Ok(serde_json::to_string(&v).unwrap_or_else(|_| "\"\"".to_string())))?,
    )?;

    let truthy_form_values = ctx.form_values.clone();
    table.set(
        "truthy",
        lua.create_function(move |_, (_self, v): (mlua::Table, String)| {
            if let Some(name) = v.strip_prefix("form:") {
                let key = name.strip_suffix('?').unwrap_or(name);
                return Ok(!truthy_form_values.get(key).cloned().unwrap_or_default().is_empty());
            }
            Ok(!v.is_empty())
        })?,
    )?;

    Ok(table)
}

fn eval_calc(expr: &str) -> mlua::Result<String> {
    let (left, right) = expr
        .split_once('+')
        .ok_or_else(|| Error::RuntimeError("calc expects a+b".to_string()))?;
    let l: i64 = left.trim().parse().map_err(|_| Error::RuntimeError("invalid lhs".to_string()))?;
    let r: i64 = right.trim().parse().map_err(|_| Error::RuntimeError("invalid rhs".to_string()))?;
    Ok((l + r).to_string())
}

#[cfg(test)]
mod tests {
    use super::LuaSandbox;
    use crate::lua::ctx::RenderContext;

    #[test]
    fn blocks_unsafe_io_and_os() {
        let sandbox = LuaSandbox::new().expect("sandbox");
        let script = "function render(ctx) return tostring(io) .. tostring(os) end";
        let out = sandbox.execute_render(script, &RenderContext::default()).expect("render");
        assert!(out.contains("nil"));
    }

    #[test]
    fn executes_render_with_ctx_helpers() {
        let sandbox = LuaSandbox::new().expect("sandbox");
        let script = "function render(ctx) return ctx:upper('ok') .. ':' .. ctx:calc('1+2') end";
        let out = sandbox.execute_render(script, &RenderContext::default()).expect("render");
        assert_eq!(out, "OK:3");
    }

    #[test]
    fn execution_limit_triggers() {
        let sandbox = LuaSandbox::new().expect("sandbox");
        let script = "function render(ctx) while true do end end";
        let err = sandbox.execute_render(script, &RenderContext::default()).expect_err("must fail");
        assert!(err.to_string().contains("execution limit"));
    }
}
