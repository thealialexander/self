---
slot: scripts
name: Scripts
description: Catalogs executable helpers, harness actions, runtime affordances, permissions, and failure modes.
privacy: public
default_load: summary
open_when: selecting, explaining, retrying, or troubleshooting an executable helper or harness action
do_not_open_when: no script, tool, or app action is needed
update_policy: harness-maintainer
max_load: README first, then one focused script or reference file
---

# Scripts

## Catalog

| Resource | Path | Common uses | Permission needs |
| --- | --- | --- | --- |
| shell | scripts/shell.md | inspect files, run tests, validate examples | local execution approval or sandbox policy |
| browser | scripts/browser.md | inspect local static pages or web app states | browser automation access |
| self-sync | scripts/sync-self.js | rebuild `SKILL.md` from the markdown trigger contract after structural Self edits | Bash or terminal access plus Node.js |
| self-validate | scripts/validate-self.js | check `SKILL.md` limits and markdown-trigger coherence after structural Self edits | Bash or terminal access plus Node.js |
| quit-claude | scripts/quit-claude.sh, scripts/quit-claude.ps1 | close the Claude desktop app when the current harness or target app is Claude | confirmation plus Bash on macOS or PowerShell on Windows |
| quit-codex | scripts/quit-codex.sh, scripts/quit-codex.ps1 | close the Codex desktop app when the current harness or target app is Codex | confirmation plus Bash on macOS or PowerShell on Windows |

## Rule

Treat this README as a backup registry. Open it when `harness.md` does not already name the exact helper, or when you need platform, permission, or failure-mode details. Open only the file needed for the task.

For uploaded-skill environments, scripts are optional accelerators. If Bash and Node.js are available, prefer `scripts/sync-self.js` and `scripts/validate-self.js` for structural Self changes. If they are unavailable, follow the manual maintenance rules in `SELF.md` and `SKILL.md`.

For close-program requests, `harness.md` should normally point straight to the dedicated quit helper. Use this registry only when the target helper or platform is unclear:

- macOS Claude: `bash self/scripts/quit-claude.sh`
- macOS Codex: `bash self/scripts/quit-codex.sh`
- Windows Claude: `powershell -ExecutionPolicy Bypass -File self/scripts/quit-claude.ps1`
- Windows Codex: `powershell -ExecutionPolicy Bypass -File self/scripts/quit-codex.ps1`

Quit helpers are only for environments where the current shell can control the same host machine as the target app. Do not run them from remote sandboxes, browser-only sessions, or Linux containers that cannot reach the user's local Claude or Codex desktop process.

Treat plain requests such as "close this program", "close the app", "quit Claude", or "quit Codex" as direct harness close requests. Confirm the target and any unsaved-work risk, then pick the matching helper before improvising a generic shell command.

## App Tool Endpoints

For hosted apps, use this folder to describe safe endpoints and tool actions the agent may use when the user asks a Self-aware question. Prefer narrow actions with clear permissions, inputs, outputs, and failure modes. Do not expose broad account access when a focused status or retry endpoint would answer the question.

## Compatibility

Agent Skills uses `scripts/` for executable code. Self may also store short Markdown guides beside scripts when the resource describes how an agent should decide whether a script or harness action is safe to use.
