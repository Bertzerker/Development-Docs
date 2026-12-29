# 09 · Hooks and Bash `/sandbox`

[Course](README.md) · 15 minutes · **Claude Code** · [Next → Worktrees, agent teams, and `claude -p`](10-parallel-and-headless.md)

`CLAUDE.md` asks nicely; **hooks** execute deterministically at lifecycle events (`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`, `SubagentStart`, `SubagentStop`, `PreCompact`, `SessionEnd`, and more). Pair them with permissions and Bash `/sandbox` for layered defense. [Hooks reference](https://code.claude.com/docs/en/hooks) · [Sandboxing](https://code.claude.com/docs/en/sandboxing)

## 1. Know Claude Code's exact hook exit codes

| Exit code | Behavior on blocking events (e.g. `PreToolUse`) | Where reason/context goes |
| :---: | --- | --- |
| **`0`** | Continues—unless stdout JSON returns `hookSpecificOutput.permissionDecision: "deny"`. | On `SessionStart` / `UserPromptSubmit`, plain-text `stdout` is added as context! |
| **`2`** | **Blocks** the tool call or prompt immediately (even if stdout JSON says `"allow"`). | `stderr` becomes the error message shown to Claude. |
| **`1`** (other) | **Non-blocking** error (unless that specific event fails closed). Tool call proceeds! | Notice shown with `stderr`. |

> **Compare with Antigravity** — In Claude Code, `exit 2` blocks natively and `exit 1` does *not*. In Antigravity, user/workspace hooks fail open on non-zero exits and must exit `0` with `{"decision": "deny"}`. Don't mix hook scripts without adapting their exit contract!

## 2. Try a cross-platform `SessionStart` hook

Use Node instead of bash/jq scripts so your hooks work identically on macOS, Linux, and Windows.

1. In your **practice checkout**, copy [templates/session-rev-hook.mjs](templates/session-rev-hook.mjs) into `.claude/hooks/session-rev-hook.mjs`.
2. Merge [templates/settings.example.json](templates/settings.example.json) into `.claude/settings.json`:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/session-rev-hook.mjs\"",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

3. Smoke-test both templates from your shell first:

```powershell
# PowerShell — test SessionStart hook and fail-closed PreToolUse hook
'{"cwd":"."}' | node claude-code/templates/session-rev-hook.mjs
'{"tool_input":{"command":"rm -rf /tmp/test"}}' | node claude-code/templates/block-destructive-hook.mjs; Write-Output "exit=$LASTEXITCODE"
```

Expect `Starting revision <sha>...` on `SessionStart`, and `exit=2` with a `Blocked destructive command` stderr message from [templates/block-destructive-hook.mjs](templates/block-destructive-hook.mjs) (it also exits `2` on invalid JSON so parser errors fail closed).

## 3. Understand Bash `/sandbox` boundaries

Run `/sandbox` in Claude Code (macOS, Linux, and **WSL2** on Windows) to restrict file writes and network access for shell commands. Know what it does *not* cover:

- **Covers**: `Bash`, `PowerShell` (if enabled), and `Monitor` commands.
- **Does *not* cover**: built-in `Read`, `Edit`, `Write` tools (governed by permissions instead), command **hooks**, and local **MCP servers**.
- **Not a security boundary**: the official docs warn that someone who controls the commands Claude runs can bypass it—use a **container or VM** when running against untrusted repositories.

<details>
<summary>Self-check · Your `PreToolUse` hook throws an uncaught error and exits with code 1. Did it block `rm -rf`?</summary>

No—exit code `1` without blocking JSON is non-blocking. Wrap your hook in `try/catch` and call `process.exit(2)` with an explanation on `stderr` so failures fail closed.

</details>

[← MCP and plugins](08-mcp-and-plugins.md) · [Next → Worktrees, agent teams, and `claude -p`](10-parallel-and-headless.md)
