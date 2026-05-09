# Self Bridge for Codex

This repository uses the Self Context Standard.

## Loading Rule

- Read `self/SELF.md` first when Self is relevant.
- Do not load the whole `self/` folder by default.
- Use the slot catalog to choose the smallest relevant file.
- Treat `self/user.md` and `self/chrono/` as private by default.
- If a task edits a file inside `self/`, review afterward whether `self/SKILL.md`, `self/SELF.md`, or bridge guidance should also change so future skill discovery stays aligned.
- Do not assume `self/manifest.json` or local helper scripts are read automatically. In portable uploaded-skill environments, treat `self/SKILL.md` and `self/SELF.md` as the runtime source of truth.
- If a task involves scripts, tools, permissions, app state, or local harness behavior, inspect `self/harness.md` or `self/scripts/README.md` as needed.

## Codex Compatibility

This file is only a bridge. Keep normal Codex AGENTS.md guidance for project workflow, tests, and code style in the appropriate AGENTS.md layer.

If Codex Skills are available, install the portable `self` skill folder under `.agents/skills/self/`. The skill provides the same progressive-disclosure behavior through native skill discovery.
