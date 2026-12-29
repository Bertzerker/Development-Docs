# 05 · Decide where instructions belong

[Course](README.md) · 10 minutes · **ChatGPT + Codex** · [Next → Review](06-review.md)

“Use the docks save today” expires after one investigation. “Run the save checks after every reward change” should outlive a chat. “Only write inside this workspace” needs an actual permission boundary.

## Choose the smallest scope

| You want to… | Put it here | Example |
| --- | --- | --- |
| Limit this task | Prompt | “Change only reward.mjs.” |
| Keep several design conversations consistent | ChatGPT project instructions | “Distinguish observations from design decisions.” |
| Share project commands with Codex | `AGENTS.md` | “Run the replay from the lab directory.” |
| Specify how a recurring review works | [Skill](07-skills.md) | Compare replay, reload and a second save slot. |
| Set local execution defaults | `config.toml` | Choose a sandbox and approval policy. |
| Enforce the payout rule on every proposed change | Automated test in continuous integration (CI) | Fail the check if the same ID pays twice. |

Use memory for helpful preferences. Put decisions that must be reproducible in reviewed files. ChatGPT web and local Codex have separate memory controls. [Memories](https://learn.chatgpt.com/docs/customization/memories) · [Configuration basics](https://learn.chatgpt.com/docs/config-file/config-basic)

## Try a project rule

In the **practice checkout**, read [AGENTS.example.md](templates/AGENTS.example.md). Copy its contents into `lab/AGENTS.md` under this guide, merging any existing instructions. Launch a new Codex session **from that lab directory**. The template's location in this documentation keeps it inactive until you choose to use it.

```text
Before doing any work, summarize the project instructions that apply
here. List the protected files, the replay command and the acceptance
command. State the directory each command expects. Make no changes.
```

Look for `node replay.mjs` and `node --test acceptance.mjs`. If the answer says `npm test`, ask where that command is defined. The lab has no package manifest.

## Diagnose an unexpected answer

```mermaid
flowchart TD
    A["Personal Codex guidance"] --> B["Repository root"]
    B --> C["Directories on the path to the working folder"]
    C --> D["Working folder"]
    D --> E["Combined instructions for the session"]
```

Codex starts with personal guidance under its home directory, then reads along the path from the project root to the working directory. At each level a nonempty `AGENTS.override.md` takes priority over `AGENTS.md`. Closer project guidance can refine earlier rules. Restart the session after edits. [How Codex discovers instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

**Experiment.** In your practice copy, start once at the repository root and once inside the lab. Repeat the same prompt. A root session does not automatically collect every child folder's guidance at startup. Check the directory with `git rev-parse --show-prefix`.

## Keep settings separate

For a single inspection, try the [read-only CLI command](04-codex.md#start-with-a-map). For repeated use, the following is an optional fragment for a trusted project's `.codex/config.toml`. Review existing settings and merge individual keys at the top level, above any table headers.

```toml
sandbox_mode = "read-only"
approval_policy = "on-request"
```

Here the sandbox restricts shell actions and the approval policy allows a request for additional permission. Personal defaults normally live in `~/.codex/config.toml`. Trusted project settings can override them, and managed requirements can restrict the available choices. Inspect the active configuration with `/status`. [Configuration precedence](https://learn.chatgpt.com/docs/config-file/config-basic) · [Approvals](https://learn.chatgpt.com/docs/agent-approvals-security)

<details>
<summary>Self-check · A contributor edits AGENTS.md to allow all network traffic. What changed?</summary>

The contributor changed written guidance. The runtime still applies its own sandbox, approval and workspace policies. Review configuration and actual tool access separately.

</details>

[← Codex](04-codex.md) · [Next → Review a convincing but wrong patch](06-review.md)
