# Development Docs

Practical guides to building, investigating and porting games with AI agents.

**New to Codex or ChatGPT?** [Debug a double payout in 15 minutes](codex-and-chatgpt/01-first-fix.md) using a five-event playtest and a small set of automated checks.

**New to Google Antigravity?** [Fix a double refund in 15 minutes](antigravity/01-first-fix.md) using a six-event playtest trace, a live `/browser` workbench, and built-in checks.

**New to Claude Code?** [Fix a buff-stacking bug in 15 minutes](claude-code/01-first-fix.md) using a six-event status trace, Plan Mode, checkpoints, and built-in checks.

## Documents

### 1. [Reverse Engineering, Source Porting & Cross-Engine Porting](reverse-engineering-and-porting.md)
How to investigate an existing game or binary, modernize an existing codebase as a source port, or port assets and gameplay to another engine using AI agents.
- **Investigation methods:** Black-box, white-box, and gray-box analysis, repeatable baseline testing, and a worked Brink / Doom 3 / ETQW example.
- **Source porting:** Building the baseline verbatim first, isolating OS/ABI/graphics shims, fixing timing and 32/64-bit issues, and maintaining parity with golden tests.
- **Cross-engine porting:** Choosing between hybrid adapters, asset pipelines, and clean-room rewrites; translating coordinates, shaders, rigs, geometry, scripts, physics, audio, UI, and saves; and verifying side-by-side parity.
- **Multi-agent workflow & tooling stack:** Codex, Claude, and Antigravity Git worktree setup with copy-ready prompts; the core agent stack (`pstack`, `mstack`, `headroom`, `gstack`, `astack`); recommended code-map, dependency-graph, and anti-entropy tools (`aoci-code`, `depwire`, `CodeEraser`, plus optional `cortex`); and evaluated exclusions with upstream sync recipes and templates.

### 2. [Making a Game from Scratch (With or Without a Pre-Made Engine)](game-development.md)
How to plan, architect, build, test, optimize, and release an original game using a team of AI agents.
- **Foundation choice:** Deciding between a pre-made engine (Godot, Unreal, Source, id Tech, Unity), a lightweight framework, or a custom runtime built from scratch—including the minimum viable subsystem build order for no-engine projects.
- **Design, sandboxes & Git:** Writing `GAME_DESIGN.md` and `ENGINE.md`, isolating modules with stand-ins, and keeping `main` playable with branches, worktrees, and tags.
- **Multi-agent workflow:** Codex, Claude, and Antigravity hierarchy with copy-ready prompts, parallel feature ownership, a vertical slice plan, and parallel QA testing.
- **Production & release:** 3D modeling, rigging, and six-color motion capture; sound design; profiling and hardware-targeted optimization; and release packaging checklists.
- **Optional agent tooling stack:** Integrating `pstack`, `mstack`, `headroom`, `gstack`, and `astack`, plus `aoci-code`, `depwire`, `CodeEraser`, and optional `cortex` for greenfield game projects (including upstream sync).

### 3. [Codex & ChatGPT for Game Development](codex-and-chatgpt/README.md)
Follow a player report from the first suspicious event through a tested code change and a release decision.
- [Ten hands-on lessons](codex-and-chatgpt/README.md#ten-lessons) cover ChatGPT projects and data analysis, Codex setup, reviews, skills, MCP, hooks and parallel work.
- [Copyable templates](codex-and-chatgpt/README.md#copy-into-your-project) include project instructions, a bug handoff, an `AGENTS.md` example and a save replay review skill.
- [Four game workflows](codex-and-chatgpt/recipes.md) cover jump tuning, port comparisons, frame spikes and UI regressions.
- [Quick reference](codex-and-chatgpt/reference.md) collects prompts, CLI commands and troubleshooting steps.

### 4. [Google Antigravity for Game Development](antigravity/README.md)
Follow a crafting cancel bug from a six-row playtest trace and live `/browser` workbench through a verified fix, review, and headless release check.
- [Ten hands-on lessons](antigravity/README.md#ten-lessons) cover `/grill-me` and `/plan`, `/browser`, surfaces and sandboxing, layered rules, `/learn` and skills, MCP/plugins/hooks, `/swarm` and worktrees, and `agy -p` CI checks.
- [Deep dives and comparisons](antigravity/README.md#deep-dives-and-comparisons) cover a [side-by-side delivery-lab comparison with Codex](antigravity/delivery-lab-comparison.md), [Remote Agents / Remote Control / SSH](antigravity/remote-agents.md), and the [Antigravity Python SDK](antigravity/python-sdk.md).
- [Copyable templates](antigravity/README.md#copy-into-your-project) include `AGENTS.md`, a glob-scoped rule, a refund-review skill, a read-only custom subagent, a cross-platform `SessionStart` hook, a JSON report schema, a Python SDK audit script, and `.agents/environment.json`.
- [Four game workflows](antigravity/recipes.md) cover coyote-time planning, port parity diffs, `/boost` frame-spike triage, and live HUD clipping checks.
- [Quick reference](antigravity/reference.md) collects prompts, `agy` vs. `/` commands, a Claude Code / Codex translation table, and troubleshooting steps.

### 5. [Claude Code for Game Development](claude-code/README.md)
Follow a buff-stacking and timer-refresh bug from a six-row status trace through Plan Mode, `/rewind` checkpoints, review, fail-closed `exit 2` hooks, and `claude -p` CI checks.
- [Ten hands-on lessons](claude-code/README.md#ten-lessons) adapt [luongnv89/claude-howto](https://github.com/luongnv89/claude-howto) to this repository's style, covering `CLAUDE.md`/`AGENTS.md`, `paths:` rules, `/rewind`, merged skills, custom subagents, MCP/plugins, `exit 2` hooks, Bash `/sandbox`, Agent Teams, and `--bare` headless runs.
- [Copyable templates](claude-code/README.md#copy-into-your-project) include `CLAUDE.md`, a `paths:` rule, a buff-review skill, a read-only subagent, cross-platform `SessionStart` and `PreToolUse` (`exit 2`) hooks, and a JSON report schema.
- [Four game workflows](claude-code/recipes.md) cover jump-feel tuning with `/rewind`, port parity with `Explore`, frame-spike triage with `/debug`, and save-migration CI checks.
- [Quick reference](claude-code/reference.md) collects prompts, `claude` vs. `/` commands, a **three-way Codex ↔ Antigravity ↔ Claude Code** translation table, and troubleshooting steps.
