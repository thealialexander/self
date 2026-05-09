# Self Bridge for Claude Code

This project uses the Self Context Standard.

## Loading Rule

- Read `self/SELF.md` first when Self is relevant.
- Do not import every Self file into memory at session start.
- Use the slot catalog to choose the smallest relevant file.
- Treat `self/user.md` and `self/chrono/` as private by default.
- If a task edits a file inside `self/`, review afterward whether `self/SKILL.md`, `self/SELF.md`, or bridge guidance should also change so future skill discovery stays aligned.
- Do not assume `self/manifest.json` or local helper scripts are read automatically. In portable uploaded-skill environments, treat `self/SKILL.md` and `self/SELF.md` as the runtime source of truth.
- Use Claude Code memory, rules, hooks, and subagents as harness features, not as replacements for Self slots.

## Claude Code Compatibility

This file is only a bridge. Keep project setup, commands, and coding rules in the normal CLAUDE.md hierarchy.

If Claude Code Skills are available, install the portable `self` skill folder under `.claude/skills/self/`. The skill provides the same progressive-disclosure behavior through native skill discovery.
