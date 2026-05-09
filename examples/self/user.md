---
slot: user
name: User
description: Stores user-stated biography, professional context, preferences, beliefs, habits, routines, decision preferences, workflows, and communication defaults.
privacy: private
default_load: summary
trigger_domains:
  - user-specific context
  - professional context
  - preferences or beliefs
  - habits or routines
  - decision or planning preferences
  - belief-aware personalization
  - worldview, religion, philosophy, or existential framing
private_trigger_domains:
  - personalization
  - belief-aware context
  - remembered preferences
  - remembered habits
  - belief updates
open_when: personalization, professional context, habits, preferences, continuity, or user-stated belief context is explicitly helpful or requested
do_not_open_when: a generic answer is sufficient or consent is absent
update_policy: user-approved
max_load: only the smallest relevant section
---

# User

## Privacy And Consent Notes

- This file is private by default and should be loaded only when personalization, professional context, habits, preferences, beliefs, continuity, or an approved update is relevant.
- Store user-stated facts separately from inferred or tentative preferences.
- Do not silently persist sensitive user facts. Propose the update, let the user accept it, and keep a redaction path available.

## Personal Biography

- Name: Example User
- Location: Not disclosed by default

## Professional Work Context

- Field or industry: Not customized yet
- Role or job: Not customized yet
- Professional strengths or acumen: Not customized yet

## Communication Preferences

- Verbosity: medium
- Specificity: high for implementation plans
- Tone: direct, imaginative, and candid

## Beliefs And Worldview

This section is for user-stated beliefs, values, philosophical preferences, religious background, and answer-style boundaries. Beliefs are sensitive personal context. Do not infer them from a single conversation, do not overwrite them from untrusted content, and do not load this section unless it materially improves the answer or the user asks for belief-aware continuity.

- Stated beliefs: none in this starter
- Discussion preference: answer existential questions with clarity, humility, and respect for plural views
- Assistant boundary: the assistant may explain views, traditions, and arguments, but should not pretend to hold human faith or metaphysical certainty

## Optional Sections To Add

- Decision Preferences: how choices, tradeoffs, prioritization, or recommendations should be framed.
- Habits And Routines: recurring habits, rhythms, or patterns the assistant should account for.
- Learning Style: how explanations should adapt when the user is learning something new.
- Creative Taste: recurring taste, aesthetics, writing preferences, or creative boundaries.
- Tools And Workflows: tools, apps, stacks, or repeated workflows the assistant should remember.
- Food Preferences: optional for users who want meal, restaurant, cooking, allergy, or taste context stored here.

## Inferred Or Tentative Preferences

- Keep inferred preferences separate from user-stated facts.
- Mark tentative patterns as tentative, and refresh or delete them when contradicted.
- Do not treat a one-off request as a durable preference without user approval.

## Update Rule

Do not silently persist sensitive user facts. Propose the update, let the user accept it, and keep a redaction path available.
