---
slot: chrono
name: Chrono Latest
description: Latest compact session summary for continuity without transcripts.
privacy: private
default_load: summary
trigger_domains:
  - prior sessions or continuity
  - session history
private_trigger_domains:
  - continuity
open_when: resuming, counting, or comparing sessions
do_not_open_when: session continuity is irrelevant
update_policy: session-summarizer-with-user-redaction
max_load: latest summary first; older sessions only when needed
---

# Chrono Latest

## Latest Session

No prior session is pinned in this starter. Add a 1-2 sentence summary after a real session, not a transcript.

## Load Order

Read this file before `chrono/sessions.md`. Open older history only if the latest summary does not answer the user's continuity question.
