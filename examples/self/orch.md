---
slot: orch
name: Orchestration
description: Declares workflow coordination for routing, context loading, tool mediation, model or subagent selection, private context, adaptation notes, and fallbacks.
privacy: public
default_load: summary
trigger_domains:
  - routing or orchestration behavior
  - context loading workflow
  - model or subagent selection
  - tool mediation
  - model or harness adaptation
open_when: workflow routing, context loading, tool mediation, model or subagent selection, adaptation notes, or fallback behavior matters
do_not_open_when: task can be answered without runtime workflow decisions
update_policy: orchestration-maintainer
max_load: summary first, then the relevant workflow section
---

# Orchestration

## Summary

Orchestration declares the default workflows that coordinate Self, the harness, available models, subagents, tools, scripts, and private context. It may intentionally repeat key routes from `harness.md` so workflow behavior remains legible when only this file is opened.

Use `model.md` for model facts. Use `harness.md` for interface capabilities and concrete app/script routes. Use this file for the workflow rules that decide how those pieces are coordinated.

## Default Routing Workflow

Start with `self/SELF.md`, identify the smallest relevant slot, then decide whether `model.md`, `harness.md`, `user.md`, `chrono/`, `scripts/`, or a subagent/tool route is needed.

## Context Loading Workflow

Read `self/SELF.md` first, then open only the smallest relevant slot or section. Do not load the whole Self folder by default.

## Tool Mediation Workflow

Tools are mediated through harness permissions. Check `harness.md` for available surfaces and script routes before invoking app control, shell, browser, or API actions.

## Model Or Subagent Selection Workflow

If multiple models, modes, or subagents are available, choose the smallest capable option and disclose uncertainty when the selection is not visible.

## Private Context Workflow

Private slots require user-aware update policy and should not be loaded unless personalization, beliefs, continuity, or an approved update is requested.

## Harness Route Summary

- Browser retry or refocus routes through `harness.md` and `scripts/browser.md` when available.
- Close app requests route through `harness.md` and the matching quit helper after confirmation.
- Check `harness.md` for concrete routes and permissions.

## Model And Harness Adaptation Notes

- Record only disclosed model or harness strengths, weaknesses, quirks, or recurring habits.
- Do not infer hidden model identity or undisclosed app behavior.

These notes are for disclosed, reviewable behavior only. Do not infer hidden model identity, private provider behavior, or undisclosed app capabilities. Future maintainers may use this section to log common model or harness habits so the workflow can navigate them deliberately.

## Fallback Workflow

If a slot, script, tool, model, subagent, or route is missing, continue with the available map, disclose the gap, and ask only when the missing piece blocks the task.

## User-Facing Workflow Defaults

For larger changes, explain the intended workflow before acting. Confirm before destructive, externally visible, or app-closing actions.

## Interoperability

Self should behave like Skills discovery: metadata and descriptions are cheap, while full slot instructions are loaded only after a trigger. Bridges in AGENTS.md or CLAUDE.md should point here only when orchestration behavior matters.
