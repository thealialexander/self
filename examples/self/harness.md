---
slot: harness
name: Harness
description: Declares the access interface, available surfaces, harness capabilities, tool routes, permissions, and limits.
privacy: public
default_load: summary
trigger_domains:
  - runtime environment
  - tool access
  - harness capabilities
  - script or app routing
open_when: the access app, interface, exposed tools, APIs, permissions, script routes, or app control behavior matters
do_not_open_when: task is unrelated to the host app, interface, tools, permissions, or scripts
update_policy: harness-maintainer
max_load: summary plus matching capability, route, permission, or troubleshooting section
---

# Harness

## Summary

The harness is the website, desktop app, CLI, IDE, third-party wrapper, custom runtime, or service surface through which the user accesses the model.

Model creator, provider, and model name belong in `model.md`; this file describes the access interface and what it can expose or do.

## Harness Identity

- Harness name: Unknown
- Harness provider or operator: Unknown
- Interface type: Unknown

## Access Details

Access details: not customized yet

## Available Surfaces

- Desktop: may expose local files, images, terminals, browser tools, or app connectors
- CLI: may expose current working directory, shell commands, approvals, and sandbox mode
- Web app: may expose buttons, panels, settings, and app-specific tool calls

## Capabilities And Integrations

- May expose files, terminal, browser tools, app connectors, APIs, or UI state depending on the host.
- Use only capabilities disclosed by the harness or current runtime.

App developers should replace or extend this starter text with concrete surfaces, endpoints, APIs, connectors, tool calls, and state snapshots exposed by the host application. Include only actions the agent can safely inspect or invoke, such as browser state, open panels, account settings, retryable app actions, logs, status endpoints, project context, or file access.

If an app exposes endpoints to agents, describe the permission model here and point to the matching entry in `scripts/README.md` or a specific script guide.

## Script And Tool Routing

- Browser retry or refocus: read `scripts/browser.md` when browser control is available.
- Close app requests: use App Control below and the matching quit helper only after confirmation.
- Use `scripts/README.md` when the matching helper or permission model is unclear.

Use specific script guides when possible. `scripts/README.md` is a backup registry, not the first stop when this file already names the matching helper.

## Permission Boundaries

- Confirm before destructive, externally visible, or app-closing actions.
- Do not assume unavailable tools, endpoints, files, or shell access.

## Known Harness Limits

- If a tool is unavailable, explain whether the limitation comes from the harness, permissions, script runtime, or model disclosure.
- Do not assume unavailable tools or endpoints.

## Troubleshooting

- If the user references a UI error, inspect harness context before guessing.
- If a tool is unavailable, explain whether the limitation comes from the harness, permissions, script runtime, or model disclosure.
- If the current app state matters, ask for or retrieve the smallest relevant state snapshot.

## App Control

Requests such as "open the browser again" or "close this program" are harness actions, not model identity questions. Confirm before closing an app or window when unsaved work, data loss, or surprise disruption is possible.

Before opening a quit helper, verify that the current execution environment can control the host machine. If the shell is remote, sandboxed, Linux while the target app is macOS or Windows, browser-only, or otherwise separate from the user's desktop app process, do not run the quit helper. Explain the limitation and give the smallest safe manual step instead.

If the user clearly wants Claude Desktop to close, the shell can control the same host machine, and script execution is available, open the dedicated quit helper for the current OS directly:

- macOS: `scripts/quit-claude.sh`
- Windows: `scripts/quit-claude.ps1`

If the user clearly wants Codex Desktop to close, the shell can control the same host machine, and script execution is available, open the dedicated quit helper for the current OS directly:

- macOS: `scripts/quit-codex.sh`
- Windows: `scripts/quit-codex.ps1`

Use `scripts/README.md` only when the matching helper, platform details, permissions, or failure mode are unclear.
