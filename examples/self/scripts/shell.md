---
slot: scripts.shell
name: Shell Script
description: Guidance for local shell inspection, validation, and command failure handling.
privacy: public
default_load: on-demand
open_when: a shell command is needed or failed
do_not_open_when: no local command is involved
update_policy: harness-maintainer
max_load: full file only when shell use is relevant
---

# Shell Script

## Common Uses

- Read files and directory structure
- Run validation scripts and tests
- Check environment state

## Failure Modes

- Command unavailable
- Permission denied
- Sandbox or working directory mismatch

## When Not To Use

Do not use shell commands or scripts when a direct harness API or existing context is safer and sufficient.
