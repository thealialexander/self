---
slot: chrono.sessions
name: Chrono Sessions
description: Compact dated session index, not transcripts.
privacy: private
default_load: on-demand
open_when: older session continuity, counts, or date ranges are needed
do_not_open_when: latest.md is enough
update_policy: session-summarizer-with-user-redaction
max_load: relevant date range only
---

# Chrono Sessions

## Sessions

| Date | Count | Summary |
| --- | --- | --- |
| 2026-04-30 | 1 | Starter created with no real user history. |

## Counting Rule

For questions such as "How many sessions did we do last week?", count dated rows that fall within the requested range. If the history is incomplete, say so.
