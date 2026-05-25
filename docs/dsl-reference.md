# OpenMacro DSL Reference

The OpenMacro engine utilizes a custom Domain Specific Language (DSL) to power dynamic text expansion. For more complex use-cases, the DSL can fallback to a secure Lua sandbox.

## Variables

Variables insert dynamic context directly into the text.

| Syntax | Output Example | Description |
|--------|----------------|-------------|
| `{date}` | 2026-05-25 | The current local date. |
| `{date:format=YYYY/MM/DD}` | 2026/05/25 | Date formatted dynamically. |
| `{time}` | 09:58 AM | The current local time. |
| `{clipboard}` | *Any text* | The current contents of the system clipboard. |
| `{cursor}` | `|` | Directs OpenMacro to place the cursor at this exact position after pasting the text. |

## Form Fields

Form fields pause the expansion and show a native GUI popup, allowing the user to provide inputs.

| Syntax | Description |
|--------|-------------|
| `{form:name}` | Standard text input labeled "name". |
| `{form:name=default value}` | Text input pre-filled with "default value". |
| `{form:color\|red\|blue\|green}` | Dropdown select with three options. |
| `{form:urgent?}` | A boolean toggle/checkbox. |
| `{form:due_date:date}` | A date picker widget. |

*Note: Once inputted, form variables can be referenced in conditionals or computed properties using `{form:name}`.*

## Conditionals

Conditionally include blocks of text based on form inputs.

```text
{if:form:urgent?}
🚨 URGENT: Please review the following immediately!
{else}
Standard review process applies.
{/if}
```

## Loops

Repeat blocks of text.

```text
{repeat:3}
- Action item {index}
{/repeat}
```

## Computed Expressions

Evaluate logic inline without writing Lua.

| Syntax | Example Output |
|--------|----------------|
| `{calc:2+2}` | 4 |
| `{upper:hello world}` | HELLO WORLD |
| `{lower:FOO}` | foo |
| `{trim:  spaces  }` | spaces |
| `{random:1-100}` | 42 |

## Nesting

DSL constructs can be infinitely nested.

```text
{upper:{form:name}}  // Uppercases the user's form input
{if:{calc:{form:qty}>10}}
  Bulk discount applied!
{/if}
```

## Lua Scripting (Power Users)

For advanced workflows, set the snippet mode to `lua`. The snippet body will be executed in a secure Lua 5.4 sandbox.

```lua
-- Snippet: ;changelog
function render(ctx)
  local date = ctx.date({ format = "YYYY-MM-DD" })
  local version = ctx.form["version"]
  local changes = ctx.form["changes"]

  local lines = {}
  for line in changes:gmatch("[^\n]+") do
    lines[#lines+1] = "  - " .. line
  end

  return string.format(
    "## [%s] - %s\n\n### Changed\n%s\n",
    version, date, table.concat(lines, "\n")
  )
end
```
