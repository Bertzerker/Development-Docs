# Remote Agents, Remote Control, and SSH

[Course](README.md) · [Quick reference](reference.md) · [Python SDK](python-sdk.md) · [Delivery-lab comparison](delivery-lab-comparison.md)

Antigravity gives you four ways to work across machines. Ignore the word "remote" and answer two questions: **where are you typing?** and **where should the work run?**

## Pick the right remote mode

| Mode | Where work runs | If your laptop sleeps | Files & tools | Best for |
| --- | --- | --- | --- | --- |
| **[Remote Agents](https://antigravity.google/docs/remote-agents)** | Google-managed cloud sandbox | Keeps running in the cloud | GitHub repos, Google Drive, or uploads (no local-only tools) | Repo tasks, mobile workflows, cloud automations while away |
| **[Remote Control](https://antigravity.google/docs/remote-control)** | Your own desktop or server | Host must stay awake | Local folders, uncommitted edits, local engines/toolchains | Checking progress or approving steps from phone/browser |
| **[Connect over SSH](https://antigravity.google/docs/ssh)** | Your 64-bit Linux server (OpenSSH) | Keeps running on the server | Remote server folders, toolchains, and `.agents/` | Opening a remote dev box or Linux build server in the App |
| **[Web UI (`agy --hub`)](https://antigravity.google/docs/cli/hub/)** | Machine running `agy` (`localhost` / `ssh -L`) | Host must stay awake | Same filesystem as the `agy` process | Visual browser UI on WSL/headless Linux with no cloud relay |

## Availability check

Check plan and account limits before designing a team workflow around Remote Agents:

- **Personal Google Accounts** (Free, Google AI Plus, Pro, and Ultra): supported on web (`antigravity.google.com`), App, CLI, and Antigravity Mobile (Android 14+, iOS 26+ / iPadOS 26+).
- **Work accounts** (Gemini Team and Google Workspace pay-as-you-go): an admin must enable **Hosted remote agents** (off by default) in the Gemini Admin Console. Requires App `2.40.0+` or CLI `1.5.28+`. GitHub repository attachments and OAuth Marketplace plugins (GitHub, Gmail, Docs, Sheets, Slides, Drive, Calendar) are **personal-account only**.
- **Gemini Enterprise**: Remote Agents are not supported; use local App/CLI, IDE extensions, or Connect over SSH.
- **Cloud Automations** (`/automation` on web): require Google AI Pro, Ultra, eligible Gemini Team, or Workspace pay-as-you-go (not Free or Plus).

## 1. Start a Remote Agents session

- **Web**: open [antigravity.google.com](https://antigravity.google.com) (no local install needed) and start a chat or create a remote project.
- **App**: switch the composer runtime selector from **This Computer** to **Remote** (or **New Project > Remote**). To mirror a GitHub-backed local project, use **Clone from This Computer**.
- **CLI**:

```sh
agy --remote-agent                          # default project: CLI Project (<hostname>)
agy --remote-agent --project="My project"   # open an existing remote project
agy --remote-agent --new-project            # create a project named after cwd
agy --remote-agent -c                       # continue most recent remote chat
agy agentview --remote-agent                # monitor/triage cloud sessions (v1.6.0+)
```

Run `/projects` inside a `--remote-agent` session to attach resources or edit the setup script. Local-only conversations do not open in `--remote-agent` mode (and vice versa).

## 2. Attach resources and know the upload limits

| Resource | Notes & limits |
| --- | --- |
| **GitHub repositories** *(personal accounts)* | OAuth-connected repos are cloned into the cloud workspace. Private repos in one project must belong to the **same** GitHub user or org owner—use separate projects for multiple owners. |
| **Google Drive** | Docs, Sheets, Slides, PDFs, or folders read on demand. |
| **Uploaded files** | Up to **8 MiB per file**, **50 files / 100 MiB per project**, **2 GiB total** per account; mounted at `/home/antigravity/upload`. Inline chat attachments are also capped at 8 MiB per file (voice recordings exempt). |

> **Remember** — Remote Agents cannot see uncommitted local edits, local Unity/Unreal installs, or local-only MCP servers. Commit and push what a cloud task needs, or switch to Remote Control / SSH.

## 3. Reproducible cloud setup and secrets

Each new remote conversation starts in a fresh environment. Automating setup avoids repeating manual installs:

- **Repository setup (`.agents/environment.json`)** — best for GitHub repos shared with teammates. Copy or adapt [templates/environment.example.json](templates/environment.example.json):

```json
{
  "install": "node --version",
  "terminals": [
    {
      "name": "workbench",
      "command": "node antigravity/lab/workbench.mjs"
    }
  ]
}
```

- **Project setup script** — saved in **Project Settings > Environment > Setup script** (or `/projects` in CLI) and executed at `/home/antigravity/env-setup.sh` *after* `.agents/environment.json`.
- **Interactive helper** — run `/env-setup` inside a remote chat to let the agent inspect attached files, test install commands, and propose `.agents/environment.json` or the setup script.

Never hardcode tokens in `environment.json` or `setup.sh`. Store credentials in **Settings > Environments** (or `/credentials` in CLI, masked so values never hit prompt history):

- **Network secrets** — preferred for API keys. Never exposed inside the container; injected by the proxy only on outbound HTTP requests to allowed hosts.
- **Environment variables** — exposed inside the shell (`KEY=VALUE`) for build/test code that must read them directly.

## 4. Rules, skills, previews, and permissions

- **Loaded automatically**: `AGENTS.md`, `GEMINI.md`, and `.agents/skills/` committed in attached GitHub repos, plus persistent `~/.gemini` rules and personal skills uploaded in **Plugins > Skills** (up to **2 MiB** and 100 files per skill).
- **Interactive terminal & previews**: App and web show **Review** (Git diffs/commits/push), **Terminal**, live `localhost:<port>` previews, and live browser view (including **Watch live** on Mobile; mobile previews support HTTP only, not WebSockets/SSE). In CLI `--remote-agent`, use `!` on an empty prompt for remote bash commands.
- **Permission preset default**: Remote Agents default to **Always proceed (Turbo)** inside the isolated cloud environment. Switch to **Request Review** (`proceed-in-sandbox` in CLI `/config`) if you want confirmation before sensitive actions.

## 5. Run the crafting lab in Remote Agents

Push your copy of `Development-Docs` (with `antigravity/`) to a personal GitHub repo, attach it to a Remote project, and try:

```text
Run node antigravity/lab/replay.mjs and
node --test antigravity/lab/acceptance.mjs. Start
antigravity/lab/workbench.mjs in the background if not already running,
open http://127.0.0.1:4173 with the browser agent, reproduce the
130-scrap double refund, and report the first divergent step and
screenshot. Do not edit or push files yet.
```

## Current Remote Agents limits (CLI and presets)

- **`Auto` permission preset** / `--mode auto` is not available on Remote Agents yet.
- **Unsupported in `agy --remote-agent` CLI sessions**: `--print` headless mode, `--conversation-path`, `GEMINI_API_KEY` auth (requires Google Account sign-in), `/diff`, `/fork`, `/rewind`, `/btw`, `/voice live` (dictation works), `@`-messaging subagents directly, and local-only MCP servers/plugins/skills.
- **Rule of thumb for game dev**: Use **Remote Agents** for pure-logic Node/Python/Rust tests, web/WASM previews, PR reviews, and docs. Use **Remote Control** or **SSH** when the task needs a local GPU, engine editor, SDK license, or large binary asset cache.

[← Course](README.md) · [Next → Automating with the Python SDK](python-sdk.md)
