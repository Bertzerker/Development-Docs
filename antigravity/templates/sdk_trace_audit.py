"""Audit antigravity/lab/playtest.csv with the Antigravity Python SDK.

Usage (from the antigravity/ directory):
    pip install google-antigravity
    export GEMINI_API_KEY="your_api_key_here"   # PowerShell: $env:GEMINI_API_KEY="..."
    python templates/sdk_trace_audit.py
"""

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
    lab_dir = Path(__file__).resolve().parent.parent / "lab"
    csv_text = (lab_dir / "playtest.csv").read_text(encoding="utf-8")

    config = LocalAgentConfig(
        workspaces=[str(lab_dir)],
        system_instructions=(
            "Analyze only the provided CSV trace. Start at 100 scrap. "
            "Each order ID refunds once per save, only while pending. "
            "Do not assume a root cause not shown by the trace."
        ),
        # Strict read-only posture: block shell and file tools; allow FINISH
        # so response_schema can return structured output.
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
            print(f"No structured payload (stop_reason={response.stop_reason.value})")
            print(await response.text())
            return

        audit = TraceAudit.model_validate(payload)
        print(audit.model_dump_json(indent=2))


if __name__ == "__main__":
    asyncio.run(main())
