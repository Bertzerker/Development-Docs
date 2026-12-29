# Automating Agents with the Antigravity Python SDK

[Course](README.md) · [Quick reference](reference.md) · [Remote Agents](remote-agents.md) · [Delivery-lab comparison](delivery-lab-comparison.md)

Use `agy -p` ([lesson 10](10-release.md#2-run-headless-analysis-with-agy--p)) when a shell one-liner is enough. Reach for the **Antigravity Python SDK** (`google-antigravity`) when your build tool, QA harness, or evaluation script needs typed Python tools, Pydantic schemas, declarative policies, custom lifecycle hooks, OpenTelemetry traces, or offline local models.

| Property | Value |
| --- | --- |
| Package | [`google-antigravity`](https://pypi.org/project/google-antigravity/) on PyPI (`v0.1.24`, Alpha `0.1.x`) |
| Runtime | Python `3.10+` (macOS, Linux, Windows prebuilt wheels) |
| License | Apache-2.0 (`google-antigravity/antigravity-sdk-python`) |
| Official docs | [SDK overview](https://antigravity.google/docs/sdk/overview) · [Quickstart](https://antigravity.google/docs/sdk/quickstart) |

> **Note** — The Python SDK runs the bundled Go `localharness` binary locally inside your process control. Always install via `pip`/`uv`/`poetry` from PyPI—cloning the GitHub repo alone omits the runtime binary. For a managed cloud REST/gRPC endpoint instead, see the Gemini API Antigravity Agent docs.

## Architecture at a glance

```mermaid
flowchart TD
    App["Your Python script<br/>(tools, hooks, policies, triggers)"] --> L1["Layer 1 · Agent<br/>Async lifecycle, safety defaults"]
    L1 --> L2["Layer 2 · Conversation<br/>ChatResponse streams, Step history, usage"]
    L2 --> L3["Layer 3 · Connection<br/>localharness binary over local WebSocket"]
    L3 --> M1["Gemini API / Vertex"]
    L3 --> M2["LiteRT (Gemma 4 on-device)"]
    L3 --> M3["Ollama / LM Studio / vLLM"]
```

## 1. Install and authenticate

```sh
python3 -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .venv\Scripts\activate
pip install google-antigravity
export GEMINI_API_KEY="your_api_key_here"
```

On Windows PowerShell, set `$env:GEMINI_API_KEY = "your_api_key_here"`. Optional extras:

- `pip install "google-antigravity[otel]"` — OpenTelemetry spans via `get_otel_hooks()`
- `pip install litert-lm` — on-device `.litertlm` checkpoints with `LiteRTAgentConfig`
- `pip install watchfiles` — filesystem triggers via `triggers.on_file_change()`

## 2. Example: audit `playtest.csv` with strict policy + structured output

Copy or run [templates/sdk_trace_audit.py](templates/sdk_trace_audit.py) from `antigravity/` (it reads `lab/playtest.csv` directly):

```python
import asyncio
from pathlib import Path

import pydantic
from google.antigravity import Agent, BuiltinTools, LocalAgentConfig, policy


class TraceAudit(pydantic.BaseModel):
    first_divergent_step: int | None
    final_scrap: int
    expected_final_scrap: int
    cannot_prove: str


async def main() -> None:
    csv_text = Path("lab/playtest.csv").read_text(encoding="utf-8")
    config = LocalAgentConfig(
        workspaces=[str(Path("lab").resolve())],
        system_instructions=(
            "Analyze only the provided CSV trace. Start at 100 scrap. "
            "Each order ID refunds once per save while pending."
        ),
        # Strict allowlist: no shell, no file writes; FINISH is required for response_schema.
        policies=[
            policy.deny_all(),
            policy.allow(BuiltinTools.FINISH.value),
        ],
        response_schema=TraceAudit,
    )

    async with Agent(config) as agent:
        response = await agent.chat(f"Audit this playtest CSV:\n\n{csv_text}")
        payload = await response.structured_output()
        if payload is None:
            print(f"No structured output (stop_reason={response.stop_reason.value})")
            print(await response.text())
            return
        audit = TraceAudit.model_validate(payload)
        print(audit.model_dump_json(indent=2))


if __name__ == "__main__":
    asyncio.run(main())
```

Two subtle details worth remembering:

- **`finish` tool rule** — When `response_schema` is set, the SDK binds it to the built-in `finish` tool (`BuiltinTools.FINISH`). If you use `policy.deny_all()`, explicitly add `policy.allow(BuiltinTools.FINISH.value)` or the agent cannot return structured output.
- **Validation retries** — Malformed schema outputs retry automatically up to **4 times** by default (override via `RetryConfig(model_output_retry=ModelOutputRetryConfig(max_retries=...))`). If retries run out, `await response.structured_output()` returns `None`.

## 3. Policies and sandboxing

`LocalAgentConfig` defaults to `policy.confirm_run_command()`, which allows workspace file tools while **denying** `run_command` when no interactive handler is supplied.

- **Never use `policy.allow_all()` alone** if you want workspace confinement—pair it with `policy.workspace_only(workspaces)` and OS command sandboxing (`RunCommandConfig(enable_sandbox=True)`).
- **Conditional rules** — `policy.deny(...)` and `policy.ask_user(...)` accept `when=` predicates (plain `dict`, typed `pydantic.BaseModel`, or `types.ToolCall`). Exceptions inside predicates **fail closed** (deny).
- **Subagent inheritance** — Root policies automatically enforce tool calls inside SDK subagents and workflows.

## 4. Lifecycle hooks, MCP, and dynamic workflows

The SDK exposes **10 lifecycle hooks** under `google.antigravity.hooks`:

| Category | Hooks |
| --- | --- |
| Inspect (read-only) | `@hooks.on_session_start`, `@hooks.on_session_end`, `@hooks.post_turn`, `@hooks.post_tool_call`, `@hooks.on_compaction` |
| Decide (allow / deny / rewrite args) | `@hooks.pre_turn`, `@hooks.pre_tool_call_decide` |
| Transform (shape output / control loop) | `@hooks.on_tool_error`, `@hooks.on_interaction`, `@hooks.stop` |

Additional building blocks for game-dev pipelines:

- **MCP servers** — Pass `mcp_servers=[McpStdioServer(...), McpStreamableHttpServer(...)]` explicitly on `LocalAgentConfig`. The SDK does **not** auto-load `~/.gemini/config/mcp_config.json` or `.agents/mcp_config.json`. [SDK MCP docs](https://antigravity.google/docs/sdk/mcp)
- **Dynamic workflows (`google.antigravity.beta.workflows`)** — Decorate Python functions with `@workflows.define` to orchestrate `workflows.parallel(...)`, `workflows.call_tool(...)`, and schema-constrained `workflows.agent(...)` steps deterministically in code (preview API). [SDK workflows docs](https://antigravity.google/docs/sdk/workflows)
- **Interactive debugging** — `run_interactive_loop(config)` from `google.antigravity.utils.interactive` gives you a local REPL without building a UI.

## 5. Run offline with local models

No API key or internet required for offline QA rigs or air-gapped studios ([Local models docs](https://antigravity.google/docs/sdk/local-models)):

- **`LiteRTAgentConfig`** — loads `.litertlm` checkpoints (e.g., Gemma 4 26B A4B, ~16.8 GB download, 24 GB VRAM/unified memory recommended, or NVIDIA TensorRT-RTX preview on 16 GB+ RTX 30+) directly on-device with GPU/NPU/CPU backends, KV prefix caching, and thought streaming. Always wrap `~` paths in `os.path.expanduser()` (`LiteRTAgentConfig` does not expand `~`).
- **`LocalOpenAIAgentConfig`** — connects to a local OpenAI-compatible server such as Ollama, LM Studio, or vLLM.

```python
import os
from google.antigravity import Agent, LiteRTAgentConfig, LiteRTBackend

config = LiteRTAgentConfig(
    model_path=os.path.expanduser("~/.litert-lm/models/gemma4-26b/model.litertlm"),
    backend=LiteRTBackend.GPU,
)
```

## 6. Load the official SDK skill when coding

If you build scripts with Antigravity itself, install the upstream skill so the agent has exact SDK signatures on demand:

```sh
npx skills add Google-Antigravity/antigravity-sdk-python --skill google-antigravity-sdk --global
```

[← Remote Agents](remote-agents.md) · [Next → Codex vs. Antigravity on the delivery lab](delivery-lab-comparison.md)
