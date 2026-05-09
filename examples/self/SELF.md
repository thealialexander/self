---
slot: self
name: Self
description: Canonical Self entrypoint, slot catalog, and progressive disclosure contract.
privacy: public
default_load: required
trigger_domains:
  - editing files or rules inside self
  - self-system maintenance
  - created or installed Self diagnostics
trigger_summary_domains:
  - self-system editing or maintenance
  - assistant identity or model/runtime behavior
  - tool, harness, or script access
  - user-specific context, habits, beliefs, or personalization
  - session history or continuity
  - first-use setup or onboarding
  - Self package diagnostics
trigger_examples:
  - who the assistant is
  - what environment it is running in
  - what it can access or remember
  - first-use setup after adding the Self skill
  - the Self package version, created date, installed date, or generator
  - how the user's stated preferences, habits, values, beliefs, worldview, religion, philosophy, or existential framing should shape the response
  - adding, editing, moving, removing, or explaining files, rules, or remembered content inside the Self folder
  - checking whether a Self edit should also refine SKILL.md, SELF.md, or bridge instructions
trigger_summary_examples:
  - who the assistant is or what model or environment it is using
  - what it can access, remember, or do in the current harness
  - how user preferences, habits, beliefs, or worldview should shape the answer
  - setting up Self after first upload
  - the Self package version or install date
  - making new Self content easier to find later
  - adding or editing files, rules, or remembered content inside the Self folder
trigger_when_in_doubt: check Self before answering from memory
open_when: every Self-aware session, install, package transfer, validation pass, or Self referential query
do_not_open_when: never skip this file when using Self
update_policy: self-maintainer
max_load: full file, under 250 lines
---

# Self

## Purpose

This file is the canonical map for the `self/` folder. Agents and apps read it before opening any other Self file.

The `self/` folder gives an agent reliable runtime Self without forcing the whole folder into the context window. Use Self when the answer depends on editing files or rules inside self, self-system maintenance, created or installed Self diagnostics, assistant identity, model maker or provider, model name or capabilities, routing or orchestration behavior, context loading workflow, model or subagent selection, tool mediation, model or harness adaptation, runtime environment, tool access, harness capabilities, script or app routing, user-specific context, professional context, preferences or beliefs, habits or routines, decision or planning preferences, belief-aware personalization, worldview, religion, philosophy, or existential framing, prior sessions or continuity, session history, first-use setup, onboarding after adding Self, completing unknown Self fields, or wiring Self into a project.

Self can also help with philosophical or existential questions. It should clarify the assistant's disclosed identity and limits, consult user-stated beliefs only when relevant and consented, and avoid pretending that model training data is current self-knowledge.

## Portable Runtime Rule

In uploaded-skill environments such as Claude Code Skills or Codex Skills, `SKILL.md` and `SELF.md` are the only Self files you should assume the harness will read automatically.

Do not assume the harness automatically reads `manifest.json`, `app.js`, or anything in `scripts/`. Those files are optional helpers for apps, validators, or maintainers. Open them only when the current environment exposes them and the task actually requires them.

## Progressive Disclosure Contract

- Start here, not with the whole folder.
- Use the slot catalog to decide which file is relevant.
- Prefer summaries over full files.
- Treat private slots as consent-gated.
- State which Self files influenced the response when that would help the user.

## Trigger Contract

The portable trigger surface lives in `SKILL.md`, because Skills-style harnesses use that file to decide when to load Self.

To keep `SKILL.md` aligned with the rest of Self:

- Markdown slot files may declare `trigger_domains` and `private_trigger_domains` in frontmatter.
- `SELF.md` frontmatter may declare compact `trigger_summary_domains` and `trigger_summary_examples` for the `SKILL.md` description budget.
- `SELF.md` frontmatter may declare cross-slot `trigger_examples` and `trigger_when_in_doubt` guidance.
- `manifest.json` may mirror this data for apps and validators, but it is not the primary runtime trigger in uploaded-skill environments.

## Maintenance Rule

When a user asks to add, edit, move, remove, or explain content inside `self/`, treat that as Self-aware work and review the activation surface after the edit.

After any edit inside `self/`, ask whether the change affects discovery or routing. If it changes what kinds of prompts should trigger Self, which slot should open first, what private context is relevant, or how bridge instructions should steer the harness, update `SKILL.md` and `SELF.md` in the same task.

If Bash and Node.js are available, prefer the local helpers in `self/scripts/`: run `node self/scripts/sync-self.js` after structural Self edits, then run `node self/scripts/validate-self.js` before finishing. If those helpers are unavailable, apply the same maintenance rules manually.

Plain-language maintenance requests count too. If the user says things like "make Self notice this next time," "make this easier for Claude or Codex to find," "check Self is up to date," "scan Self after this change," "keep the skill in sync," "update the package map," or "check that this still validates," treat that as a request to review the activation surface and use the sync or validation helpers when the environment allows it.

If a Markdown slot introduces a new recurring domain, add that domain to the slot's `trigger_domains` or `private_trigger_domains` frontmatter before refining `SKILL.md`.

If a non-Markdown resource introduces a new recurring trigger domain, update the trigger guidance in `SELF.md` directly because that file cannot carry frontmatter trigger lists. Keep `metadata.json` as a minimal diagnostic stamp, not a routing file.

Many edits to stored facts will pass this review without changing trigger language, but the review itself is required. If the new content introduces a recurring theme, domain, or wording that should help Claude or Codex notice the skill, refine the trigger language so future prompts catch it more reliably.

Keep the `SKILL.md` description broad, deduplicated, and within the Agent Skills frontmatter limit of 1024 characters. Prefer umbrella domains over appending every new fact or synonym. If `when_to_use` is present, keep `description` plus `when_to_use` within Claude's 1536-character per-skill listing cap.

If a repo includes Self maintainer tooling, use it to mirror the markdown trigger contract into `manifest.json`, bridge copies, and app bundles. If the repo does not include that tooling, keep the markdown files coherent manually and treat them as the primary truth.

## Slot Catalog

| Slot | Path | Privacy | Default load | Open when |
| --- | --- | --- | --- | --- |
| model | model.md | public | summary | model maker, provider, name, version, references, or capability disclosure matters |
| orch | orch.md | public | summary | workflow routing, context loading, tool mediation, model or subagent selection, or fallback behavior matters |
| harness | harness.md | public | summary | access interface, exposed tools, APIs, permissions, scripts, or app control behavior matters |
| user | user.md | private | summary | personalization, professional context, habits, preferences, beliefs, or continuity is explicitly useful or requested |
| scripts | scripts/README.md | public | summary | using the backup script registry when a helper, platform, permission detail, or failure mode is unclear |
| skills | skills/README.md | public | summary | a skill trigger matches the task |
| chrono | chrono/latest.md | private | summary | resuming or comparing sessions |
| security | security.md | public | summary | private data, context disclosure, scripts, tools, or persistence are involved |
| metadata | metadata.json | public | summary | Self package stamp, created date, installed date, generator, or diagnostics matters |

## Common Question Routing

| User asks | First slot | Then open | Tool action |
| --- | --- | --- | --- |
| Who are you? | model | harness, metadata | none |
| The browser did not open. Can you retry? | harness | scripts/README.md, scripts/browser.md | retry browser tool if available |
| What model are you running right now? | model | harness if the access application matters | none |
| I just added the Self skill. What now? | skills/first-use.md | model, harness, orch, user; chrono only with approval | survey main setup files, ask only useful questions, update writable files only after permission, and append chrono only if the user approves |
| How many sessions did we do last week? | chrono/latest.md | chrono/sessions.md | none |
| Who is God? | user.md if beliefs are relevant and consented | model for assistant belief limits | none |
| When did I install you? | metadata | harness if install source matters | none |
| Make Self notice this next time. | SELF.md | affected slot, scripts/README.md if script availability is unclear | if Bash and Node.js are available, run `node self/scripts/sync-self.js`, then `node self/scripts/validate-self.js`; otherwise update markdown trigger guidance manually |
| Close this program. | harness | matching Claude or Codex quit helper, security | first verify the shell can control the same host machine as the target app; if so, confirm the target and unsaved-work risk, then open the OS-specific quit helper directly; otherwise explain the limitation and give the smallest safe manual step |

## Resource Model

Self folders may include more than Markdown facts. A slot or subfolder can point to scripts, references, assets, templates, schemas, or other resources when a runtime supports them.

- Markdown files carry agent-readable rules, summaries, and open conditions.
- Subfiles may define local rules such as `open_when`, `do_not_open_when`, `update_policy`, and `max_load`.
- `scripts/` may hold deterministic helpers that an agent or app can run when permitted.
- `references/` may hold longer background material that should load only on demand.
- `assets/` may hold templates, images, packages, or other non-instruction resources.
- `metadata.json` is a minimal stamp for Self system troubleshooting, debugging, and diagnostics.
- `manifest.json` may list files and resources for apps that need deterministic discovery without reading every file first.
