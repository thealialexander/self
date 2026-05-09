---
slot: scripts.browser
name: Browser Script
description: Guidance for browser automation, local previews, screenshots, and retrying failed browser actions.
privacy: public
default_load: on-demand
open_when: UI state, layout, interaction, screenshots, or browser retry behavior matters
do_not_open_when: static source inspection is enough
update_policy: harness-maintainer
max_load: full file only when browser use is relevant
---

# Browser Script

## Common Uses

- Open local files from `file://`
- Verify responsive layout
- Capture console errors
- Test clicks, copy actions, and downloads

## Troubleshooting

If browser automation is unavailable, fall back to static validation and tell the user what was not visually verified.

## Retry Rule

If the user says the browser did not open, reopen or refocus the target using the available browser script or browser tool. If the retry fails, report the harness-level failure and offer a manual URL or file path.
