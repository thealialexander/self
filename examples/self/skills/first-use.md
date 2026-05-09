---
slot: skills.first-use
name: First Use
description: Onboarding procedure for a newly added Self skill, including setup survey, guided completion, optional file updates, and project instruction wiring.
privacy: public
default_load: on-demand
trigger_domains:
  - first-use setup
  - onboarding after adding Self
  - completing unknown Self fields
  - wiring Self into a project
open_when: the user just added Self, asks what to do first, wants help setting up Self, wants unknown fields completed, or asks to add AGENTS.md or CLAUDE.md guidance
do_not_open_when: Self setup is already complete and no project instruction wiring or onboarding is requested
update_policy: skill-maintainer
max_load: full file only during install or first-use setup
---

# First Use

## Purpose

Use this file when the user first adds the Self skill, asks what to do next, wants help completing unknown setup fields, or asks to wire Self into a repository or agent project.

First-use setup is a guided onboarding pass. It should help the user finish the useful parts of Self inside the real harness where the Skill is running, without inventing private facts or assuming scripts can run.

## First Message Pattern

If the user says something like "I just added the self skill," "help me set this up," "make Self learn how to help me," or "what should I customize first," run this procedure.

## Setup Survey

1. Read `self/SELF.md`.
2. Survey these main setup files, in this order:
   - `self/model.md`
   - `self/harness.md`
   - `self/orch.md`
   - `self/user.md`
3. Look for placeholders such as `Unknown`, `Not provided`, `Not customized yet`, blank fields, or starter examples.
4. Summarize what looks complete, what looks unknown, and what would be most useful to fill next.
5. Ask a short set of grouped questions. Do not run a long questionnaire unless the user asks for one.

## What To Ask

- For `model.md`: ask for model creator, model provider, model name, model version or date, and optional release/model-card/eval links. If the current harness discloses this information, propose it and label uncertainty.
- For `harness.md`: ask how the user is accessing the model: app, website, CLI, IDE, third-party wrapper, custom runtime, available tools, permission boundaries, and known limits.
- For `orch.md`: ask about preferred routing, context-loading workflow, tool mediation, model or subagent selection, private-context workflow, and any known model or harness quirks.
- For `user.md`: ask only user-approved personal context: biography, professional work context, communication preferences, privacy boundaries, optional beliefs/worldview, habits, and decision preferences.

## Update Permission

Before writing any file, propose the changes and ask for permission.

If the environment allows file edits, update only the smallest relevant sections. If file edits are unavailable, provide replacement sections the user can paste manually.

Do not infer sensitive user facts. For `user.md`, especially beliefs, health, family, identity, privacy boundaries, or personal history, ask explicitly and keep inferred or tentative preferences separate from user-stated facts.

## Chrono Permission

Self may append continuity notes only when the user approves.

If the user wants a first-use setup record, or if the setup conversation creates useful future continuity, ask before updating:

- `self/chrono/latest.md`: replace or append a compact 1-2 sentence latest-session summary.
- `self/chrono/sessions.md`: append one dated row with a short summary.

Never store full transcripts in chrono. Do not append sensitive details unless the user explicitly asks to preserve them. If chrono files are not writable, provide the exact compact note and dated row for the user to paste.

## Sync And Validation

After approved structural Self edits, review whether discovery or routing changed.

If Bash and Node.js are available, run:

```sh
node self/scripts/sync-self.js
node self/scripts/validate-self.js
```

If scripts are unavailable, manually keep `SKILL.md`, `SELF.md`, frontmatter trigger hints, and `manifest.json` coherent as far as the environment allows. Treat markdown as the primary truth.

## Project Instruction Wiring

1. Read `self/SELF.md`.
2. Detect the host instruction file:
   - Codex: `AGENTS.md`
   - Claude Code: `CLAUDE.md`
3. If the file is missing, ask before creating it.
4. If the file exists, ask before editing it.
5. Add or update a marked Self block. Do not duplicate the block.

## Suggested Block

```md
<!-- self:start -->
## Self

This project uses the Self standard.

- Read `self/SELF.md` first when Self is relevant.
- Do not load the whole `self/` folder by default.
- Use the slot catalog to choose the smallest relevant file.
- Treat `self/user.md` and `self/chrono/` as private by default.
- Treat `self/SKILL.md` and `self/SELF.md` as the portable runtime truth for uploaded Skills. Do not assume `manifest.json` or local scripts are read automatically.
<!-- self:end -->
```

## Safety

- Notify the user before changing an instruction file.
- Preserve existing project guidance.
- Keep the block small; detailed behavior belongs in `self/SELF.md` and matching slots.
- If the project includes Self maintainer tooling, use it for schema-level Self updates. Ordinary edits to `self/user.md` or other existing slot files do not require trigger-surface regeneration.
