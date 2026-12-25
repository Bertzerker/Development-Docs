# Agent Workflow: Using `gstack`, `pstack`, `mstack`, `headroom`, and `astack`

This document defines a clean, repeatable operating workflow for AI coding agents working on your projects—especially reverse-engineering, binary/adapter rewrites, and multi-worktree engineering—while keeping all five upstream repositories synchronized as **curated reference sources** instead of blindly merged live dependencies.

> **Core Principle:** Upstream sync is **Mirror → Diff → Triage → PR** (never auto-overwrite live rules). Project execution is **Guard → Index → Compress (Reversibly) → Investigate → Implement → Verify → Checkpoint**.

---

## 1. Repository Map & Role Assignment

These five repositories move at different speeds and serve distinct layers of your workflow. Agents must use each repo strictly for its assigned role.

| Repo | Shape & Stability | Role in Workflow | Key Patterns / Commands | Caveat / Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **[`pstack`](https://github.com/cursor/plugins/tree/main/pstack)** | Subdirectory (`pstack/`) of `cursor/plugins` monorepo (`main`) | Investigation playbooks, tool-building, verification, formal checks, lesson encoding | `/poteto-mode`, `/setup-pstack`, `/how`, `/why`, `/recall`, `/teach`, `/correct`, `/create-verification-skill`, `/create-formal-verification-skill` | Sparse-checkout `pstack` only when mirroring so unrelated Cursor plugins are excluded. |
| **[`mstack`](https://github.com/markustripp/mstack)** | Standalone Rust repo (`main`, "copy, own, adapt" template) | Local deterministic Knowledge MCP server (`rmcp` + embedded Turso/SQLite + Axum) | `services/template`, `skills/mstack-sync`, `skills/mstack-deploy`, `cargo run -- serve`, optional Better Auth | Provides the *backend/MCP architecture*, not domain-specific RE tools; you implement custom query tools on top. |
| **[`headroom`](https://github.com/headroomlabs-ai/headroom)** | Standalone Python + TypeScript repo (`main`, library + proxy + MCP) | Local-first, **reversible** context compression (CCR) and optional cross-agent proxy memory | `headroom proxy --port 8787`, `headroom wrap claude --memory`, `headroom_retrieve`, `SmartCrusher`, `LogCompressor`, `DiffCompressor`, `SearchCompressor`, `headroom-ai` (PyPI / npm) | Never trust compressed output alone for hex/offsets, file-format specs, or contract invariants—call `headroom_retrieve` first. Keep CCR cache out of git. |
| **[`gstack`](https://github.com/garrytan/gstack)** | Fast-moving standalone repo (`main`, frequent commits/refactors) | Safety guards, session checkpoints, persistent memory, PR/merge discipline | `/guard` (`/careful` + `/freeze`), `/context-save`, `/context-restore`, `/sync-gbrain`, `/investigate`, `/review`, `/ship`, `gstack-ship-queue` / `merge-queue`, `gstack-upgrade` | Frequently refactors or renames slash commands. Note: `/pair-agent` is for browser/remote-agent pairing QA, **not** git worktree merging. |
| **[`astack`](https://github.com/astack-tech/astack)** | Public-beta TypeScript framework (`master`, APIs shift between beta releases) | **Offline** batch asset-to-spec preprocessing pipeline | `@astack-tech/core@beta`, `@astack-tech/components@beta`, `@astack-tech/tools`, `@astack-tech/integrations`, HLang/RxJS `Component`, `Pipeline`, `Port.I()` / `Port.O()` | Default branch is **`master`** (not `main`). Pin beta versions. Do **not** embed `astack` inside your interactive coding agent loop. |

---

## 2. Non-Negotiable Agent Rules

Copy or reference these nine rules in project-level `AGENTS.md` / `CLAUDE.md` files:

1. **Protect read-only originals (`gstack` `/guard` discipline):** Treat original game/application installs, extracted baseline dumps, and reference binaries as strictly read-only. Never write, move, clean, mutate, or run destructive commands targeting them. Restrict edits strictly to the active project boundary (`/freeze` mindset) and warn before any destructive shell command (`/careful` mindset).
2. **Investigate before editing (`pstack` `/how`, `/why`, `/recall`):** Before writing or modifying any adapter, decoder, or interface layer, perform a read-only investigation and produce a **Verified Interface Contract** (Section 7B).
3. **Build deterministic tools instead of manual grepping:** When exploring unpacked archives or cross-directory assets (e.g., `.pak`/`.pk3`, `.cfg`, `.shader`, `.json`, headers), write a reusable indexing script or query the local MCP server rather than feeding files manually or guessing with raw regex searches.
4. **Compress bulky context reversibly (`headroom` CCR discipline):** Route high-volume tool outputs (build/test logs, JSON dumps, grep bursts, large diffs) through `headroom` locally to cut token bloat without leaving your machine. Whenever a block carries a compression/hash marker and affects **exact offsets, hex/binary bytes, schema fields, error causes, or Verified Interface Contracts**, call `headroom_retrieve` to inspect the raw cached output before deciding or editing.
5. **Verify against ground truth (`pstack` verification skills):** Never claim an adapter, parser, or rewrite works based on compilation or unit mocks alone. Generate and run a project-local verification harness against the read-only original install, and add formal/property checks for parsers, file-format decoders, and state machines.
6. **Encode repeated corrections structurally (`pstack` `/correct`):** When the same mistake happens twice, fix it at the highest possible level in order:
   1. Architecture / boundary design
   2. Types, linters, hooks, or CI checks
   3. Automated tests / verification scripts
   4. Prose rules / docs *(last resort)*
7. **Persist one canonical memory (`gstack` `/context-save` + `/context-restore`):** Keep `.agent/brain/` and ~20–30 line git-anchored checkpoints (Section 7C) as the **single source of truth** across sessions and worktrees. If `headroom --memory` is enabled for cross-agent sharing, treat it strictly as an optional convenience cache—never store canonical invariants there alone.
8. **Isolate parallel edits & serialize merges (`gstack` merge-queue discipline):** Run independent tasks in separate git worktrees/branches. Every branch must carry verification proof before landing. Re-test sequentially (`A`, then `A + B`) when landing parallel branches to catch logical conflicts that git merges cleanly.
9. **Never blindly apply upstream changes:** Treat `upstream/` mirrors and Atom feed updates as read-only inputs. Diff, triage, and PR only verified patterns relevant to your stack.

---

## 3. End-to-End Project Workflow

```mermaid
flowchart TD
    U["Upstream Repos (pstack, mstack, headroom, gstack, astack)"] -->|"Mirror, Diff, Triage PR"| R["Personal Agent Stack & Rules"]
    R --> P0["Phase 0: Session Boot, Guardrails & Proxy (gstack + pstack + headroom)"]
    P0 --> P1{"New target binary or asset dump?"}
    P1 -->|"Yes"| A1["Phase 1: Offline Asset-to-Spec Pipeline (astack)"]
    A1 --> P2["Phase 2: Knowledge Index MCP Server (mstack / SQLite)"]
    P1 -->|"No (already indexed)"| P2
    P2 --> P3["Phase 3: Read-Only Investigation & Contract (pstack)"]
    P3 --> P4["Phase 4: Implement & Verify in Worktree (pstack + gstack)"]
    P4 --> P5["Phase 5: Merge Queue, Checkpoint & /correct (gstack + pstack)"]
    P5 -->|"Next task / session"| P0
    H["headroom Local CCR Proxy (Compress logs, JSON, diffs; headroom_retrieve on demand)"]
    P2 -.->|"Bulky tool outputs"| H
    P3 -.->|"Raw inspect via CCR"| H
    P4 -.->|"Build / test logs & diffs"| H
```

### Phase 0 — Session Boot, Guardrails & Context Restore
**Patterns used:** `gstack` (`/guard`, `/context-restore`, optional `/sync-gbrain`), `pstack` (`/recall`), `headroom` (optional local proxy check).

- **Inputs:** Current git branch/worktree, latest saved checkpoint, project brain/notes directory, declared read-only paths.
- **Agent actions:**
  1. Confirm the writable workspace boundary (`/freeze`) and list all read-only paths (original install dir, unpacked baseline, `upstream/` mirrors).
  2. Restore the latest session checkpoint (`/context-restore` style) and recall recent work, decisions, and open unknowns (`/recall` style).
  3. If GBrain or a local semantic index is configured, verify it is synced (`/sync-gbrain` pattern) before trusting historical search results.
  4. If `headroom` proxy/MCP is enabled for this session, verify `headroom_retrieve` is reachable so compressed outputs remain reversible.
  5. Refuse to modify code until any missing context or blocked prerequisites are identified.
- **Exit gate:** Agent can state (a) writable boundary, (b) read-only paths, (c) whether `headroom` CCR is active, (d) current task goal, and (e) active invariants/decisions in ≤ 10 lines.

### Phase 1 — Offline Asset-to-Spec Pipeline *(New Targets Only)*
**Patterns used:** `astack` (TypeScript reactive graph, run **offline** outside the coding agent).

- **When to run:** Once when starting reverse engineering on a new game, binary, or large unstructured asset dump—and re-run only when target assets or extractor rules change.
- **Pipeline stages:**

  ```text
  Unpack archives (e.g., .pak/.pk3)
    → Parse configs, scripts, JSON, shaders, asset headers
    → Group by subsystem (deterministic rules + optional LLM classification)
    → Cross-reference SDK headers, whitepapers, and verified notes
    → Emit Markdown subsystem specs + SQLite dependency index
  ```

- **Implementation notes:**
  - Model each stage as an `@astack-tech/core@beta` `Component` with explicit named ports (`Port.I()` / `Port.O()`) wired inside a `Pipeline` graph (HLang/RxJS).
  - Run deterministic parsers first; isolate LLM-assisted grouping/summarization in separate typed components so outputs stay reproducible and cacheable.
  - Pin exact npm beta versions (e.g., `@astack-tech/core@beta`, `@astack-tech/components@beta`) because `astack` is public beta and APIs may shift.
  - Write outputs to a dedicated generated directory (e.g., `docs/specs/` and `index/knowledge.db`). Never write into the original install.
- **Exit gate:** Generated subsystem Markdown specs and a machine-readable dependency index exist, with zero unparsed critical errors silently skipped (failures logged to a manifest).

### Phase 2 — Local Knowledge Index MCP Server + Reversible Compression
**Patterns used:** `mstack` (`rmcp` + embedded Turso/SQLite + Axum `/mcp`, copy-own-adapt template) — *or a minimal local SQLite MCP server for small projects* — paired with `headroom` CCR for bulky payloads.

- **Why:** Raw filesystem grep misses indirect references (for example, a JSON entry naming a model tag that implies an animation config in another directory), while raw tool dumps blow up the context window.
- **What to index in `mstack`:**
  1. Every unpacked archive file and its parsed edges (callers / callees / indirect tag references).
  2. Subsystem tags (e.g., `animations`, `physics`, `ui`, `audio`) mapped to explicit file globs/patterns.
  3. SDK snippets, whitepaper excerpts, memory-layout notes, and verified in-game/runtime assumptions (tagged by confidence: `verified`, `inferred`, `unknown`).
- **Project-specific MCP tools to build on top of `mstack`'s `services/template`:**
  *(These are example tool contracts you implement yourself; they do not ship pre-built in `mstack`.)*
  - `find_callers(asset_or_symbol)` — direct and indirect references pointing to a file, tag, or symbol.
  - `get_subsystem_spec(subsystem)` — linked files, entry points, and constraints for a subsystem.
  - `trace_indirect_ref(identifier)` — resolve tag/config/script indirection chains.
  - `get_invariants(topic)` — SDK rules, coordinate conventions, and recorded assumptions with source links.
- **How `headroom` pairs with `mstack`:**
  - `mstack` keeps targeted queries small and deterministic; `headroom` compresses unavoidable bulky outputs (large JSON arrays via `SmartCrusher`, grep/search bursts via `SearchCompressor`, build/test logs via `LogCompressor`, git diffs via `DiffCompressor`).
  - Keep `headroom`'s local proxy/CCR cache outside git (treat it as sensitive if tool outputs ever hold secrets or proprietary assets).
- **Lightweight alternative:** For single-user local projects without auth/deployment needs, keep the same schema and tool surface in a minimal local stdio/HTTP SQLite MCP server without Better Auth or Docker.
- **Exit gate:** A smoke query for a known indirect reference returns the exact linked files and notes without human file feeding, and (if `headroom` is active) calling `headroom_retrieve` on a compressed output returns the exact uncompressed bytes/lines.

### Phase 3 — Read-Only Investigation & Contract
**Patterns used:** `pstack` (`/how`, `/why`, `/recall`, `/teach`, tool-building) + `headroom_retrieve` for lossless inspection.

- **Agent actions:**
  1. Query the MCP index (or write a one-time indexing script if no MCP server exists yet) to map all files touched by the task.
  2. Read relevant SDK headers, whitepaper excerpts, and existing adapter code—**no edits yet**.
  3. If any inspected output was compressed by `headroom`, retrieve the raw content via `headroom_retrieve` before recording exact byte offsets, struct layouts, enum values, or edge-case behavior.
  4. Record verified invariants (coordinate system, endianness, alignment, state transitions, timing, error handling) and explicitly separate facts from assumptions.
  5. Fill out the **Verified Interface Contract** (Section 7B) and get alignment if anything relies on unverified assumptions.
- **Exit gate:** Complete Verified Interface Contract with cited file paths/offsets (confirmed uncompressed) and a concrete verification plan.

### Phase 4 — Implementation, Verification & Formal Checks
**Patterns used:** `pstack` (`/poteto-mode`, `/create-verification-skill`, `/create-formal-verification-skill`), `gstack` (worktree isolation, `/careful`), `headroom` (`LogCompressor` / `DiffCompressor` with CCR).

- **Agent actions:**
  1. Work inside the designated git worktree/branch and strictly within the writable directory boundary.
  2. Implement the minimal adapter/feature matching the Verified Interface Contract.
  3. Create (once per project) and execute a project-local verification skill (`verify-<app>`):
     - Runs the rewritten binary/adapter against the **read-only** original install.
     - Captures concrete outputs (transcripts, diffs, frames, screenshots, hashes, return codes, or logs).
     - Fails loudly on contract drift.
  4. For **parsers, binary/packet/file-format decoders, and state machines** (e.g., animation state transitions), add a formal or exhaustive verification harness (property tests, round-trip invariants, fuzzing, model checker, or SMT assertions as appropriate).
  5. When diagnosing a failure from a compressed build/test log, call `headroom_retrieve` whenever surrounding context lines are needed.
- **Exit gate:** All relevant build checks, `verify-<app>` end-to-end checks against the original install, and formal/property checks pass with attached evidence.

### Phase 5 — Merge Queue, Checkpoint & Structural Lessons
**Patterns used:** `gstack` (`merge-queue` / `gstack-ship-queue` semantics, `/review`, `/ship`, `/context-save`, `/sync-gbrain`), `pstack` (`/correct`).

- **Agent actions:**
  1. Inspect the **uncompressed** diff (not a compressed summary) for accidental writes, scope creep, and untouched baseline assumptions (`/review` pattern).
  2. Land parallel worktree branches **sequentially** (merge-queue discipline): rebase/integrate one branch, re-run verification on the combined head, then proceed to the next.
  3. Record a fresh ~20–30 line git-anchored checkpoint (Section 7C) and update `.agent/brain/` (and `mstack` index if new format quirks, mappings, or SDK facts were verified). Keep this canonical rather than relying on `headroom --memory`.
  4. Whenever the user corrected a repeatable mistake during the session, run a `/correct`-style root-cause pass and promote the fix into structure (architecture → type/lint/hook → test → rule/doc).
- **Exit gate:** Verified commit landed, clean working tree, fresh checkpoint written, and any repeated failure mode structurally prevented.

---

## 4. Recommended Adoption Order & `headroom` Quick Setup

Adopt incrementally rather than building all five layers up front:

1. **`pstack` verification + `/correct` loop:** Generate a project-local `verify-<app>` harness so agents prove adapters against the original install, and encode subsystem/convention corrections structurally so you stop repeating yourself.
2. **Small `mstack` (or lightweight SQLite) MCP server:** Index unpacked archive cross-references, subsystem tags, and SDK notes so agents stop relying on you to link files manually.
3. **`gstack` `/guard` (`/careful` + `/freeze`) rules + checkpoints:** Enforce read-only protection on original install directories and persist compact session checkpoints across worktrees.
4. **`headroom` local CCR proxy:** Add as a zero-code-change token/context saver in front of coding agents (especially useful once logs, JSON dumps, and multi-worktree diffs grow large).
5. **`astack` offline pipeline:** Add when onboarding a new large binary/game or whenever manual spec generation becomes a bottleneck.

### `headroom` Quick Setup (Local-First)

Install Python package (or TypeScript SDK `npm install headroom-ai`):

```powershell
# Using uv (recommended) or pip
uv tool install --python 3.13 "headroom-ai[all]"
# or: pip install "headroom-ai[all]"
```

Run the local proxy (add `--memory` only if you want optional cross-agent proxy memory in addition to `.agent/` checkpoints):

```powershell
# Terminal 1: start local compression proxy
headroom proxy --port 8787
```

Point your agent CLI at the proxy:

```powershell
# Windows PowerShell — Claude Code
$env:ANTHROPIC_BASE_URL = 'http://localhost:8787'
claude

# Or OpenAI-compatible client
$env:OPENAI_BASE_URL = 'http://localhost:8787/v1'
# or wrapper shortcut:
headroom wrap claude
```

---

## 5. Keeping Up With Upstream Repositories

Pick the sync mode that matches how you maintain your personal agent stack.

| Approach | Latency | Best For | Maintenance |
| :--- | :--- | :--- | :--- |
| **Option A: Atom Feed → Webhook → GitHub Action** *(Recommended)* | 1–5 min | Maintaining a personal `my-work-stack` repo via auto-opened PRs | Low |
| **Option B: Local Sparse Mirror + Agent Check Skill** | On-demand / 30 min–hourly | Local-only rules (`.claude/`, `.cursor/`, Obsidian vault) with zero cloud setup | Very low |
| **Option C: Native Auto-Update** | Automatic | Running `pstack` / `gstack` directly as installed tools rather than cherry-picking ideas | Zero |

### Option A: Near-Instant Sync via Atom Feeds + GitHub Actions

GitHub does not allow attaching native webhooks to repositories you do not own. Poll GitHub's commit Atom feeds and trigger `repository_dispatch` on your personal stack repo instead.

#### 1. Subscribe to path-scoped Atom feeds
Use n8n, Pipedream, Make, or Huginn to monitor these verified feeds—crucially using the **path-scoped** feed for `pstack` to ignore unrelated Cursor plugins, and **`master.atom`** for `astack`:

```text
https://github.com/garrytan/gstack/commits/main.atom
https://github.com/cursor/plugins/commits/main/pstack.atom
https://github.com/astack-tech/astack/commits/master.atom
https://github.com/markustripp/mstack/commits/main.atom
https://github.com/headroomlabs-ai/headroom/commits/main.atom
```

When a new entry appears, send:

```http
POST https://api.github.com/repos/<YOUR_USER>/<YOUR_WORK_STACK_REPO>/dispatches
Authorization: Bearer <GITHUB_PAT>
Content-Type: application/json

{ "event_type": "upstream-stack-updated" }
```

Use a fine-grained PAT scoped strictly to your stack repo (`contents: write`), stored in your automation platform's secret store—never commit tokens.

#### 2. Add `.github/workflows/sync-upstreams.yml` to your stack repo

```yaml
name: Sync Upstream Stacks

on:
  repository_dispatch:
    types: [upstream-stack-updated]
  schedule:
    - cron: '0 * * * *' # Fallback hourly check
  workflow_dispatch:

permissions:
  contents: write
  pull-requests: write

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Mirror upstream repos
        shell: bash
        run: |
          set -euo pipefail
          mkdir -p upstream

          # Full repos (shallow clone for speed)
          for repo in \
            "garrytan/gstack" \
            "astack-tech/astack" \
            "markustripp/mstack" \
            "headroomlabs-ai/headroom"; do
            name=$(basename "$repo")
            rm -rf "upstream/$name"
            git clone --depth 1 "https://github.com/$repo.git" "upstream/$name"
            rm -rf "upstream/$name/.git"
          done

          # Subdirectory-only sparse clone for pstack
          rm -rf upstream/pstack /tmp/cursor-plugins
          git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git /tmp/cursor-plugins
          git -C /tmp/cursor-plugins sparse-checkout set pstack
          cp -r /tmp/cursor-plugins/pstack upstream/pstack
          rm -rf /tmp/cursor-plugins

      # Optional AI triage step:
      # Pipe `git diff --stat upstream/` (and selective patch hunks) to your LLM CLI
      # and append a summary of genuinely new patterns/guardrails to the PR body.

      - name: Open PR if anything changed
        uses: peter-evans/create-pull-request@v7
        with:
          branch: sync/upstream-stacks
          title: "chore: sync upstream agent stacks"
          body: "Automated mirror update from gstack, pstack, astack, mstack, and headroom. Review diffs using the Upstream Diff Triage Checklist before cherry-picking changes into your live stack."
          delete-branch: true
```

### Option B: Local Reference Mirror + Agent Check Skill

Use this when you keep your personal stack locally (e.g., `~/.claude/`, `~/.cursor/`, Obsidian vault, or a local workspace folder) with zero cloud setup.

#### Windows PowerShell (Primary)

Save as `sync-stack-radar.ps1` and schedule via Windows Task Scheduler (e.g., every 30–60 minutes) or run manually:

```powershell
$ErrorActionPreference = 'Stop'
$radar = Join-Path $HOME '.stack-radar'
$tmp   = Join-Path $env:TEMP 'cursor-plugins-radar'

if (-not (Test-Path (Join-Path $radar '.git'))) {
  New-Item -ItemType Directory -Force -Path $radar | Out-Null
  git -C $radar init | Out-Null
}

$repos = @(
  'garrytan/gstack',
  'astack-tech/astack',
  'markustripp/mstack',
  'headroomlabs-ai/headroom'
)

foreach ($repo in $repos) {
  $name = Split-Path $repo -Leaf
  $dest = Join-Path $radar $name
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  git clone --depth 1 "https://github.com/$repo.git" $dest
  Remove-Item -Recurse -Force (Join-Path $dest '.git')
}

$pstackDest = Join-Path $radar 'pstack'
if (Test-Path $pstackDest) { Remove-Item -Recurse -Force $pstackDest }
if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git $tmp
git -C $tmp sparse-checkout set pstack
Copy-Item -Recurse (Join-Path $tmp 'pstack') $pstackDest
Remove-Item -Recurse -Force $tmp

git -C $radar add -A
$changes = git -C $radar status --porcelain
if ($changes) {
  $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
  git -C $radar commit -m "chore: snapshot upstreams ($stamp)"
}
```

#### macOS / Linux Equivalent

Run the same shallow/sparse sync logic from a `cron` job (every 30 min) or `launchd` plist targeting `~/.stack-radar/`, committing changes whenever `git status --porcelain` is non-empty.

#### Agent Check-Upstreams Skill / Prompt

Create a local `/check-upstreams` skill with this prompt:

> Run `git -C <radar-path> log --stat -p --since="24 hours ago"` (or since the last reviewed commit SHA). Compare against my personal rules/skills directory. Ignore churn, typos, and unrelated plugins. List only genuinely new workflow patterns, safety guardrails, verification techniques, compression/CCR changes, or breaking API changes (especially `astack` beta, `headroom` proxy flags, and `gstack` renamed commands), and propose targeted diffs without auto-applying them.

### Option C: Native Auto-Updates *(Direct Tool Usage Only)*

- **`pstack` in Claude Code:** Third-party marketplace auto-update defaults to off. Enable via `/plugin` → **Marketplaces** → `cursor-plugins` → **Enable auto-update**.
- **`gstack`:** Uses its built-in `gstack-upgrade` workflow to track released versions.
- Skip Option C if you only cherry-pick patterns into your own customized stack.

---

## 6. Recommended Project Directory Layout

```text
<project-root>/
├── AGENTS.md                   # References this workflow + project-specific boundaries
├── AGENT_WORKFLOW.md           # This document
├── original/                   # STRICTLY READ-ONLY (or external path declared read-only)
├── upstream/                   # Read-only mirrors (Option A only; git-ignored if using Option B)
├── .headroom/                  # Optional/example local CCR cache dir (ALWAYS git-ignored)
├── .agent/
│   ├── checkpoints/            # Lean 20–30 line git-anchored session checkpoints (canonical)
│   ├── brain/                  # Verified format quirks, memory layouts, SDK/whitepaper notes (canonical)
│   └── skills/
│       ├── verify-<app>/       # Project-local end-to-end verification skill (pstack)
│       └── verify-formal/      # Optional parser/state-machine formal checks (pstack)
├── pipeline/                   # Offline astack TypeScript asset-to-spec pipeline
├── mcp/                        # Local mstack (Rust/rmcp/Turso) or SQLite Knowledge MCP server
├── tools/                      # Deterministic one-time indexers/analyzers
├── docs/
│   ├── specs/                  # Generated subsystem specs (output of pipeline/)
│   └── contracts/              # Verified Interface Contracts (Phase 3 outputs)
├── src/                        # Writable adapter / rewrite code
└── tests/                      # Unit, round-trip, property, and integration tests
```

---

## 7. Copy-Paste Templates

### A. Minimal Project `AGENTS.md` Snippet

```markdown
## Workflow & Boundaries
Follow `AGENT_WORKFLOW.md`.
- **Writable paths:** `src/`, `tests/`, `tools/`, `docs/contracts/`, `.agent/checkpoints/`, `.agent/brain/`.
- **Read-only paths (never modify/clean/delete):** `<PATH_TO_ORIGINAL_INSTALL>`, `upstream/`, `docs/specs/` (regenerate only via `pipeline/`).
- **Compression rule:** When `headroom` CCR is active, call `headroom_retrieve` before locking byte offsets, hex/binary formats, error causes, or interface contracts. Keep `.agent/` checkpoints/brain as canonical memory.
- **Before coding:** Restore `.agent/checkpoints/latest.md`, query MCP index (`mcp/`), and produce `docs/contracts/<task>.md`.
- **Before merging:** Review uncompressed diffs, run `.agent/skills/verify-<app>/` against the read-only original install, and attach output evidence.
- **At session end:** Write an updated checkpoint and convert repeated mistakes into structural checks.
```

### B. Verified Interface Contract (`docs/contracts/<task>.md`)

```markdown
# Contract: <Task / Subsystem Name>

- **Status:** Draft | Verified | Implemented
- **Branch / Worktree:** `<branch>`
- **Subsystem Tag:** `<e.g., animations | physics | ui | network>`
- **Raw Sources Verified (if `headroom` active):** yes (no unresolved CCR markers) | n/a

## Source References (Read-Only Evidence)
- Unpacked / original files: `<path>` (`<what it defines>`)
- MCP / indirect refs: `<caller → callee / tag → target>`
- SDK / whitepaper notes: `<citation / offset / rule>`

## Interface Specification
- **Inputs:** `<types, ranges, encodings, coordinate conventions>`
- **Outputs:** `<types, side effects, invariants>`
- **State transitions / failure modes:** `<edge cases, invalid input behavior>`

## Facts vs. Assumptions
- **Verified facts:** `<with evidence>`
- **Assumptions to confirm:** `<test plan for each>`
- **Open unknowns:** `<blocked items>`

## Verification Plan
- **End-to-end check (`verify-<app>`):** `<command & expected match vs. original install>`
- **Formal / property check (if parser or state machine):** `<invariant / round-trip / transition check>`
```

### C. Lean Session Checkpoint (`.agent/checkpoints/latest.md`, ~20–30 lines)

```markdown
# Checkpoint: <YYYY-MM-DD HH:MM>

- **Branch / HEAD:** `<branch>` @ `<short-sha>`
- **Worktree state:** clean | `<dirty files>`
- **Active task:** `<one-line goal>`
- **Contract:** `docs/contracts/<task>.md`

## Verified Decisions & Discoveries
- `<decision or quirk>` — evidence: `<path / offset / command>`

## Reversals / Rejected Approaches
- `<what failed & why so next session does not retry>`

## Verification Status
- Last run: `<command>` → PASS | FAIL (`<summary>`)

## Next Concrete Steps
1. `<first exact action>`
2. `<second exact action>`

## Candidate `/correct` Promotions
- `<repeated mistake → proposed type/lint/test/hook fix>`
```

### D. Upstream Diff Triage Checklist (For `sync/upstream-stacks` PRs)

- [ ] Does the diff contain **new guardrails, verification patterns, or investigation playbooks** worth adopting?
- [ ] Were any `gstack` slash commands renamed, split, or removed that our docs/rules reference?
- [ ] Did `astack` beta change `Component`, `Pipeline`, `Port`, or provider signatures used by `pipeline/`?
- [ ] Did `mstack` update `rmcp`, Turso, auth, or `services/template` patterns relevant to `mcp/`?
- [ ] Did `headroom` change proxy flags, MCP tool names (`headroom_retrieve`), CCR cache behavior, or compressor defaults?
- [ ] Did `pstack` change skill layout or `SKILL.md` conventions under `pstack/`?
- [ ] **Never merge upstream mirror PRs blindly into live rules:** keep `upstream/` updated, then cherry-pick approved patterns in a separate focused edit.

---

## 8. Sources

- `garrytan/gstack` — https://github.com/garrytan/gstack
- `cursor/plugins` (`pstack`) — https://github.com/cursor/plugins/tree/main/pstack
  - `pstack/README.md` — https://github.com/cursor/plugins/blob/main/pstack/README.md
  - `pstack/docs/guide/README.md` — https://github.com/cursor/plugins/blob/main/pstack/docs/guide/README.md
  - `pstack/docs/guide/01-setup.md` — https://github.com/cursor/plugins/blob/main/pstack/docs/guide/01-setup.md
- `markustripp/mstack` — https://github.com/markustripp/mstack
- `headroomlabs-ai/headroom` — https://github.com/headroomlabs-ai/headroom
- `astack-tech/astack` — https://github.com/astack-tech/astack *(default branch: `master`)*
