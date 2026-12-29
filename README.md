# Development Docs

Practical guides to building, investigating and porting games with AI agents.

**New to Codex or ChatGPT?** [Debug a double payout in 15 minutes](codex-and-chatgpt/01-first-fix.md) using a five-event playtest and a small set of automated checks.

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
