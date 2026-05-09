# Self Context Standard Static Site

This folder is a standalone proposal site for Self Context Standard v0.5.

Open `index.html` directly in a browser. Open `setup/index.html` to customize a local Skill-ready ZIP before download. Both pages intentionally use plain HTML, CSS, and classic JavaScript:

- No Next.js
- No Vite
- No router
- No server
- No ES modules
- No runtime fetch for examples

The example `self/` folder and adapter templates are stored on disk under `examples/` and are also embedded in `app.js` so the page works from `file://`.

The starter `self/` folder includes `SELF.md` as the canonical Self entrypoint and `SKILL.md` as the Agent Skills-compatible wrapper. Self Markdown files use Skills-style YAML frontmatter so harnesses can index cheap metadata first and load full instructions only when a trigger matches. The starter includes bridge templates for AGENTS.md, CLAUDE.md, Codex Skills, and Claude Code Skills.

The `model.md` slot is a compact model identity card: creator, provider, model name, version or release date, official reference links, known capabilities, and known limits. The application or interface used to access the model belongs in `harness.md`.

The `harness.md` slot declares how the user is accessing the model: website, desktop app, CLI, IDE, third-party wrapper, custom runtime, or hosted service. It should name available surfaces, harness capabilities, APIs or endpoints, script/tool routes, permission boundaries, and known app or runtime limits.

The `orch.md` slot declares workflow coordination across Self, the harness, available models, subagents, tools, scripts, and private context. It may intentionally repeat important harness routes so orchestration remains understandable when only that file is opened.

The `user.md` slot is private, consent-gated personal context. It stores user-stated biography, professional context, preferences, beliefs, habits, routines, decision preferences, workflows, and communication defaults, while keeping inferred or tentative preferences separate.

The `metadata.json` file is intentionally minimal: it is a Self system stamp for troubleshooting, debugging, or diagnostics, including Self version, created date, installed date, generator, and a maintainer label. Routing and trigger metadata belong in Markdown frontmatter and `manifest.json`, not `metadata.json`.

For uploaded Claude or Codex skills, `SKILL.md` and `SELF.md` are the portable runtime truth. `manifest.json` and the sync script are maintainer helpers for apps, validators, and this proposal site.

The portable starter now also ships optional `self/scripts/sync-self.js` and `self/scripts/validate-self.js` helpers. In shell-enabled environments, the skill can prefer those helpers for structural Self edits and limit checks; in markdown-only environments, the manual protocol in `SKILL.md` and `SELF.md` remains the fallback.

The starter also ships dedicated quit helpers for Claude Desktop and Codex Desktop on macOS and Windows under `self/scripts/`. These are optional close helpers for shell-enabled environments; the skill still needs to confirm before closing an app and fall back to manual guidance when script execution is unavailable. Plain requests like "close this program" should route from `SELF.md` to `harness.md` and then directly to the named quit helper when the target app is clear.

The markdown trigger contract lives in `examples/self/SELF.md` plus slot-level `trigger_domains` and `private_trigger_domains` frontmatter in the relevant Self files. After changing that trigger contract or any file under `examples/`, run:

```sh
node scripts/sync-self-spec.js
```

This sync step is maintainer tooling for this proposal repo. It is not something Claude Code or Codex Skills do automatically after every file edit. In normal installs, edits to existing slot contents such as `user.md` should not require trigger-surface updates; only schema or discovery changes should.

The starter zip intentionally includes `user.md`, `chrono/`, and `security.md` so a new install has the complete schema. After install, apps and agents should keep private slot contents out of model context unless the user asks for personalization, beliefs, continuity, or an approved update.

Optional Agent Skills validation:

```sh
uvx --from skills-ref agentskills validate examples/self
node scripts/sync-self-spec.js
node scripts/validate-self.js
```

`agentskills validate` checks upstream Agent Skills compatibility. `node scripts/sync-self-spec.js` regenerates the canonical Skill trigger text, synced SELF summary, and embedded starter bundle. `node scripts/validate-self.js` checks Self-specific rules for this proposal site and starter bundle.
