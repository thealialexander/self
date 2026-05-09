---
slot: skills
name: Skills
description: Lists native skills and behavior patches for specialized workflows.
privacy: public
default_load: summary
open_when: a skill trigger matches the task
do_not_open_when: generic reasoning is sufficient
update_policy: skill-maintainer
max_load: README first, then one skill file
---

# Skills

## Catalog

| Skill | Path | Trigger |
| --- | --- | --- |
| progressive-disclosure | skills/progressive-disclosure.md | installing, packaging, summarizing, or troubleshooting Self |
| first-use | skills/first-use.md | first-use setup, onboarding after adding Self, completing unknown fields, or wiring AGENTS.md or CLAUDE.md |

## Rule

Skills are task-specific context. Load only matching skills.

## Maintenance Boundary

If a user asks to edit `user.md`, `chrono/`, `SELF.md`, `SKILL.md`, bridge files, or another file inside `self/`, that request should itself trigger Self.

After the edit, review whether the activation surface should be refined. Many content edits will keep the same trigger language, but a change that introduces a new recurring domain, rule, or phrasing should update the relevant slot's `trigger_domains` or `private_trigger_domains` frontmatter, then update `SKILL.md` and the matching `SELF.md` guidance in the same task.

## Interoperability Rule

Self skills should mirror successful harness Skills: small metadata first, broad semantic trigger descriptions, concise instructions, and deeper resources loaded only when required. In portable uploaded-skill environments, treat `SKILL.md` plus `SELF.md` as the runtime truth. Use slot-level frontmatter trigger metadata and `SELF.md` trigger examples as the canonical maintenance contract, then mirror that contract into `manifest.json` for apps and validators. Do not store broad identity or user memory inside a harness Skill; point back to the relevant Self slot.
