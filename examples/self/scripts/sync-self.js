#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const selfRoot = path.resolve(__dirname, "..");
const skillPath = path.join(selfRoot, "SKILL.md");
const manifestPath = path.join(selfRoot, "manifest.json");

const SKILL_COMPATIBILITY =
  "Portable Agent Skills bundle for Claude Code, Codex, and compatible clients. Markdown files are the primary runtime source of truth; manifest.json and scripts are optional helpers for apps and maintainers.";

const SLOT_TRIGGER_ORDER = [
  "SELF.md",
  "model.md",
  "orch.md",
  "harness.md",
  "user.md",
  "chrono/latest.md"
];

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function writeText(filePath, text) {
  if (fs.existsSync(filePath) && readText(filePath) === text) {
    return false;
  }
  fs.writeFileSync(filePath, text, "utf8");
  return true;
}

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function writeJson(filePath, value) {
  return writeText(filePath, JSON.stringify(value, null, 2) + "\n");
}

function uniqueStrings(values) {
  const seen = new Set();
  return values.filter((value) => {
    const normalized = String(value).trim().toLowerCase();
    if (!normalized || seen.has(normalized)) {
      return false;
    }
    seen.add(normalized);
    return true;
  });
}

function joinPhrases(values, conjunction) {
  if (values.length === 0) {
    return "";
  }
  if (values.length === 1) {
    return values[0];
  }
  if (values.length === 2) {
    return values[0] + " " + conjunction + " " + values[1];
  }
  return values.slice(0, -1).join(", ") + ", " + conjunction + " " + values[values.length - 1];
}

function extractFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
  return match ? match[1] : "";
}

function parseFrontmatter(text) {
  const frontmatter = extractFrontmatter(text);
  const result = {};
  const lines = frontmatter.split("\n");
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!keyMatch) {
      index += 1;
      continue;
    }

    const key = keyMatch[1];
    const rest = typeof keyMatch[2] === "string" ? keyMatch[2] : "";

    if (rest) {
      result[key] = rest.trim();
      index += 1;
      continue;
    }

    const items = [];
    index += 1;
    while (index < lines.length) {
      const itemMatch = lines[index].match(/^\s*-\s+(.*)$/);
      if (!itemMatch) {
        break;
      }
      items.push(itemMatch[1].trim());
      index += 1;
    }
    result[key] = items;
  }

  return result;
}

function getTriggerSources() {
  const explicit = SLOT_TRIGGER_ORDER.map((relativePath) => path.join(selfRoot, relativePath));
  const explicitSet = new Set(explicit);
  const discovered = [];

  function walk(dirPath) {
    fs.readdirSync(dirPath, { withFileTypes: true }).forEach((entry) => {
      const entryPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walk(entryPath);
        return;
      }
      if (entry.name.endsWith(".md") && entryPath !== skillPath) {
        discovered.push(entryPath);
      }
    });
  }

  walk(selfRoot);

  return explicit
    .concat(discovered.filter((filePath) => !explicitSet.has(filePath)).sort())
    .filter((filePath) => fs.existsSync(filePath))
    .map((filePath) => ({
      filePath,
      relativePath: path.relative(selfRoot, filePath).split(path.sep).join("/"),
      frontmatter: parseFrontmatter(readText(filePath))
    }));
}

function getTriggerConfig() {
  const sources = getTriggerSources();
  const selfSource = sources.find((source) => source.relativePath === "SELF.md");
  const domains = [];
  const privateTriggers = [];

  sources.forEach((source) => {
    domains.push.apply(domains, Array.isArray(source.frontmatter.trigger_domains) ? source.frontmatter.trigger_domains : []);
    privateTriggers.push.apply(
      privateTriggers,
      Array.isArray(source.frontmatter.private_trigger_domains) ? source.frontmatter.private_trigger_domains : []
    );
  });

  return {
    domains: uniqueStrings(domains),
    privateTriggers: uniqueStrings(privateTriggers),
    summaryDomains:
      selfSource && Array.isArray(selfSource.frontmatter.trigger_summary_domains)
        ? uniqueStrings(selfSource.frontmatter.trigger_summary_domains)
        : uniqueStrings(domains),
    examples:
      selfSource && Array.isArray(selfSource.frontmatter.trigger_examples)
        ? uniqueStrings(selfSource.frontmatter.trigger_examples)
        : [],
    summaryExamples:
      selfSource && Array.isArray(selfSource.frontmatter.trigger_summary_examples)
        ? uniqueStrings(selfSource.frontmatter.trigger_summary_examples)
        : selfSource && Array.isArray(selfSource.frontmatter.trigger_examples)
          ? uniqueStrings(selfSource.frontmatter.trigger_examples)
          : [],
    whenInDoubt:
      selfSource && typeof selfSource.frontmatter.trigger_when_in_doubt === "string"
        ? selfSource.frontmatter.trigger_when_in_doubt.trim()
        : "check Self before answering from memory",
    sources
  };
}

function buildSkillDescription(config) {
  let domains = config.summaryDomains.slice();
  let examples = config.summaryExamples.slice();

  function compose(nextDomains, nextExamples) {
    return (
      "Use when the user's request depends on " +
      joinPhrases(nextDomains, "or") +
      ". This includes " +
      joinPhrases(nextExamples, "or") +
      "."
    );
  }

  let description = compose(domains, examples);

  while (description.length > 1024 && examples.length > 3) {
    examples.pop();
    description = compose(domains, examples);
  }

  while (description.length > 1024 && domains.length > 6) {
    domains.pop();
    description = compose(domains, examples);
  }

  if (description.length > 1024) {
    description = "Use when the user's request depends on " + joinPhrases(config.summaryDomains.slice(0, 6), "or") + ".";
  }

  return description;
}

function buildSkillLead(config) {
  return (
    "When the user's question depends on runtime self-knowledge about " +
    joinPhrases(config.domains, "or") +
    ", or when the user asks to change the Self system itself, read `SELF.md` first. When in doubt, " +
    config.whenInDoubt +
    "."
  );
}

function buildPrivateTriggerInstruction(config) {
  return (
    "3. Read private slots such as `user.md` and `chrono/` only when the user requests " +
    joinPhrases(config.privateTriggers, "or") +
    "."
  );
}

function renderSkillMarkdown() {
  const config = getTriggerConfig();
  return (
    "---\n" +
    "name: self\n" +
    "description: " +
    buildSkillDescription(config) +
    "\n" +
    "compatibility: " +
    SKILL_COMPATIBILITY +
    "\n" +
    "---\n\n" +
    "# Self\n\n" +
    buildSkillLead(config) +
    "\n\n" +
    "## Self Edit Protocol\n\n" +
    "If the user asks to add, edit, move, remove, summarize, rename, or explain anything inside `self/`, treat that request as Self-aware work.\n\n" +
    "1. Read `SELF.md`.\n" +
    "2. Open the smallest matching Self file.\n" +
    "3. Make the requested change.\n" +
    "4. Review whether the change affects when Self should trigger, which slot should open, what private context should load, or how bridge guidance should steer the harness.\n" +
    "5. If discovery or routing changed, update `SKILL.md`, `SELF.md`, and any installed bridge copies in the same task.\n\n" +
    "## Keyword Compression Rule\n\n" +
    "Do not grow the `SKILL.md` description by appending every new belief, preference, synonym, or example literally. Prefer short umbrella domains such as `beliefs`, `runtime environment`, `session history`, or `self-system maintenance`. Merge overlaps, deduplicate terms, and keep the description compact enough to stay within platform limits.\n\n" +
    "## Instructions\n\n" +
    "1. Read `SELF.md` first.\n" +
    "2. Use the slot catalog to choose the smallest relevant file.\n" +
    buildPrivateTriggerInstruction(config) +
    "\n" +
    "4. If the user asks to add, edit, move, remove, or explain anything inside `self/`, open the smallest matching Self file and make the change there.\n" +
    "5. For structural Self changes, or plain-language requests such as \"make Self notice this next time,\" \"make this easier for Claude or Codex to find,\" \"check Self is up to date,\" \"scan Self after this change,\" or \"keep the skill in sync,\" prefer the local script helpers when Bash and Node are available: run `node self/scripts/sync-self.js` to rebuild `SKILL.md` and mirror trigger hints into `manifest.json`, then run `node self/scripts/validate-self.js` to check limits and coherence. If scripts are unavailable, follow the manual fallback rules in `SELF.md`.\n" +
    "6. After any edit inside `self/`, review whether the change also affects skill discovery or Self routing. If a Markdown slot gained a new recurring domain, update that file's `trigger_domains` or `private_trigger_domains` frontmatter before refining `SKILL.md` and `SELF.md`.\n" +
    "7. For non-Markdown resources that introduce recurring trigger domains, refine the trigger guidance in `SELF.md` directly because those files cannot carry frontmatter trigger lists. Keep `metadata.json` as a minimal diagnostic stamp, not a routing file.\n" +
    "8. If you refine the `SKILL.md` frontmatter description, keep it broad, deduplicated, and within the 1024-character Agent Skills limit. If a `when_to_use` field is present, keep `description` plus `when_to_use` within Claude's 1536-character listing cap. Prefer umbrella domains over appending every new fact word-for-word.\n" +
    "9. Do not assume the harness automatically reads `manifest.json`, `app.js`, or files in `scripts/`. In uploaded-skill environments, `SKILL.md` and `SELF.md` are the runtime truth. Open other files only when the current environment exposes them and the task requires them.\n" +
    "10. Prefer natural-language Self maintenance rules even when scripts are unavailable. Use script helpers as accelerators, not as the only way to keep Self coherent.\n" +
    "11. If the user says to close the program, close the app, quit Claude, or quit Codex, treat that as a harness app-control request. Read `harness.md`, verify the current shell can control the same host machine as the target app, confirm the target and any unsaved-work risk, then open the matching quit helper for the current OS directly. If the shell is remote, sandboxed, browser-only, or on the wrong OS, explain the limitation instead of running the helper. Use `scripts/README.md` only if the helper or platform is unclear.\n" +
    "12. For other script or tool questions, read `harness.md`, then `scripts/README.md`, then only the specific script or harness-action file.\n" +
    "13. For install, setup, or first-use wiring, read `skills/first-use.md`.\n" +
    "14. Report which Self files influenced the answer when that helps the user understand the response.\n"
  );
}

function syncManifest() {
  if (!fs.existsSync(manifestPath)) {
    return null;
  }

  const manifest = readJson(manifestPath);
  const config = getTriggerConfig();
  const sourceMap = new Map(
    config.sources.map((source) => [
      "self/" + source.relativePath,
      {
        triggerHints: Array.isArray(source.frontmatter.trigger_domains) ? source.frontmatter.trigger_domains : [],
        privateTriggerHints: Array.isArray(source.frontmatter.private_trigger_domains)
          ? source.frontmatter.private_trigger_domains
          : []
      }
    ])
  );

  manifest.progressive_disclosure = manifest.progressive_disclosure || {};
  manifest.progressive_disclosure.skill_trigger = {
    examples: config.examples,
    when_in_doubt: config.whenInDoubt
  };

  ((manifest.files || []).concat(manifest.resources || [])).forEach((entry) => {
    const mirrored = sourceMap.get(entry.path);
    if (!mirrored) {
      delete entry.trigger_hints;
      delete entry.private_trigger_hints;
      return;
    }
    if (mirrored.triggerHints.length > 0) {
      entry.trigger_hints = mirrored.triggerHints;
    } else {
      delete entry.trigger_hints;
    }
    if (mirrored.privateTriggerHints.length > 0) {
      entry.private_trigger_hints = mirrored.privateTriggerHints;
    } else {
      delete entry.private_trigger_hints;
    }
  });

  return manifest;
}

function syncFiles() {
  let changed = 0;
  if (writeText(skillPath, renderSkillMarkdown())) {
    changed += 1;
  }
  const manifest = syncManifest();
  if (manifest && writeJson(manifestPath, manifest)) {
    changed += 1;
  }
  return changed;
}

if (require.main === module) {
  const changed = syncFiles();
  console.log(changed > 0 ? "Updated " + changed + " file(s)." : "Already in sync.");
}

module.exports = {
  parseFrontmatter,
  getTriggerConfig,
  renderSkillMarkdown,
  syncManifest,
  syncFiles
};
