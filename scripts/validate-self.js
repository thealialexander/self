#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const syncSpec = require("./sync-self-spec.js");

const root = path.resolve(__dirname, "..");
const examplesRoot = path.join(root, "examples");
const selfRoot = path.join(examplesRoot, "self");
const appPath = path.join(root, "app.js");

let failures = 0;

function pass(message) {
  console.log("PASS " + message);
}

function fail(message) {
  failures += 1;
  console.error("FAIL " + message);
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function hasFrontmatter(text) {
  return /^---\n[\s\S]+?\n---\n/.test(text);
}

function countApproxTokens(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function loadManifest() {
  const manifestPath = path.join(selfRoot, "manifest.json");
  try {
    const manifest = JSON.parse(readText(manifestPath));
    pass("manifest JSON parses");
    return manifest;
  } catch (error) {
    fail("manifest JSON parses: " + error.message);
    return { files: [], resources: [], progressive_disclosure: {} };
  }
}

function getEntries(manifest) {
  return (manifest.files || []).concat(manifest.resources || []);
}

function getStarterFiles() {
  const source = readText(appPath);
  const match = source.match(/var starterFiles = (\{[\s\S]*?\n  \});/);
  if (!match) {
    fail("app.js exposes starterFiles");
    return {};
  }

  try {
    const starterFiles = Function("return " + match[1])();
    pass("app.js starterFiles parses");
    return starterFiles;
  } catch (error) {
    fail("app.js starterFiles parses: " + error.message);
    return {};
  }
}

function walkFiles(dirPath) {
  const found = [];
  fs.readdirSync(dirPath, { withFileTypes: true }).forEach((entry) => {
    const entryPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      found.push.apply(found, walkFiles(entryPath));
      return;
    }
    found.push(entryPath);
  });
  return found;
}

function diskPathToEmbeddedPath(filePath) {
  const relativePath = path.relative(examplesRoot, filePath).split(path.sep).join("/");
  if (relativePath.indexOf("self/") === 0) {
    return relativePath;
  }
  if (relativePath.indexOf("codex/") === 0) {
    return "adapters/codex/" + relativePath.slice("codex/".length);
  }
  if (relativePath.indexOf("claude/") === 0) {
    return "adapters/claude/" + relativePath.slice("claude/".length);
  }
  return "";
}

function embeddedPathToDiskPath(embeddedPath) {
  if (embeddedPath.indexOf("self/") === 0) {
    return path.join(examplesRoot, embeddedPath);
  }
  if (embeddedPath.indexOf("adapters/codex/") === 0) {
    return path.join(examplesRoot, "codex", embeddedPath.slice("adapters/codex/".length));
  }
  if (embeddedPath.indexOf("adapters/claude/") === 0) {
    return path.join(examplesRoot, "claude", embeddedPath.slice("adapters/claude/".length));
  }
  return "";
}

function getDefaultContextPaths(starterFiles, manifest) {
  const privateFiles = [];
  const privateRoots = [];

  getEntries(manifest).forEach((entry) => {
    if (entry.privacy !== "private") {
      return;
    }

    if (entry.slot === "chrono") {
      privateRoots.push("self/chrono/");
      return;
    }

    privateFiles.push(entry.path);
  });

  return Object.keys(starterFiles)
    .sort()
    .filter((filePath) => {
      if (privateFiles.indexOf(filePath) !== -1) {
        return false;
      }
      return privateRoots.every((rootPath) => filePath.indexOf(rootPath) !== 0);
    });
}

const manifest = loadManifest();
const entries = getEntries(manifest);
const starterFiles = getStarterFiles();
const generatedSkill = syncSpec.renderSkillMarkdown().replace(/\n$/, "");
const generatedSelf = syncSpec.syncSelfMarkdown(readText(path.join(selfRoot, "SELF.md"))).replace(/\n$/, "");
const generatedManifest = JSON.stringify(syncSpec.syncManifest(), null, 2);
const generatedMetadata = JSON.stringify(syncSpec.syncMetadata(), null, 2);
const skillText = readText(path.join(selfRoot, "SKILL.md"));
const selfText = readText(path.join(selfRoot, "SELF.md"));
const skillFrontmatter = syncSpec.parseFrontmatter(skillText);
const selfFrontmatter = syncSpec.parseFrontmatter(selfText);
const triggerConfig = syncSpec.getTriggerConfig();
const skillName = String(skillFrontmatter.name || "");
const skillDescription = String(skillFrontmatter.description || "");
const skillCompatibility = String(skillFrontmatter.compatibility || "");
const skillWhenToUse = String(skillFrontmatter.when_to_use || "");
const skillLineCount = skillText.split("\n").length;
const skillApproxTokens = countApproxTokens(skillText);

if (Array.isArray(selfFrontmatter.trigger_examples) && selfFrontmatter.trigger_examples.length > 0) {
  pass("SELF.md trigger examples exist");
} else {
  fail("SELF.md trigger examples exist");
}

if (Array.isArray(triggerConfig.domains) && triggerConfig.domains.length > 0) {
  pass("slot-level trigger domains exist");
} else {
  fail("slot-level trigger domains exist");
}

if (manifest.progressive_disclosure && manifest.progressive_disclosure.entrypoint === "self/SELF.md") {
  pass("progressive disclosure entrypoint is self/SELF.md");
} else {
  fail("progressive disclosure entrypoint is self/SELF.md");
}

if (
  manifest.progressive_disclosure &&
  manifest.progressive_disclosure.skill_trigger &&
  Array.isArray(manifest.progressive_disclosure.skill_trigger.examples)
) {
  pass("manifest mirrors the markdown trigger config");
} else {
  fail("manifest mirrors the markdown trigger config");
}

if (skillName.length >= 1 && skillName.length <= 64) {
  pass("self/SKILL.md name stays within the Agent Skills limit");
} else {
  fail("self/SKILL.md name stays within the Agent Skills limit");
}

if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName)) {
  pass("self/SKILL.md name matches the Agent Skills pattern");
} else {
  fail("self/SKILL.md name matches the Agent Skills pattern");
}

if (skillDescription.length >= 1 && skillDescription.length <= 1024) {
  pass("self/SKILL.md description length is valid");
} else {
  fail("self/SKILL.md description length is valid");
}

if (skillCompatibility.length >= 1 && skillCompatibility.length <= 500) {
  pass("self/SKILL.md compatibility stays within the Agent Skills limit");
} else {
  fail("self/SKILL.md compatibility stays within the Agent Skills limit");
}

if (skillDescription.length + skillWhenToUse.length <= 1536) {
  pass("self/SKILL.md listing text stays within Claude's per-skill listing cap");
} else {
  fail("self/SKILL.md listing text stays within Claude's per-skill listing cap");
}

if (skillLineCount <= 500) {
  pass("self/SKILL.md stays within the Agent Skills line-count recommendation");
} else {
  fail("self/SKILL.md stays within the Agent Skills line-count recommendation");
}

if (skillApproxTokens < 5000) {
  pass("self/SKILL.md stays within the approximate 5000-token recommendation");
} else {
  fail("self/SKILL.md stays within the approximate 5000-token recommendation");
}

entries.forEach((entry) => {
  const declaredPath = path.join(examplesRoot, entry.path);
  if (fs.existsSync(declaredPath)) {
    pass(entry.path + " exists");
  } else {
    fail(entry.path + " exists");
  }

  if (entry.path.slice(-3) === ".md" && fs.existsSync(declaredPath)) {
    if (hasFrontmatter(readText(declaredPath))) {
      pass(entry.path + " has frontmatter");
    } else {
      fail(entry.path + " has frontmatter");
    }
  }
});

[
  "self/SKILL.md",
  "adapters/claude/.claude/skills/self/SKILL.md",
  "adapters/codex/.agents/skills/self/SKILL.md"
].forEach((embeddedPath) => {
  const diskPath = embeddedPathToDiskPath(embeddedPath);
  if (!diskPath || !fs.existsSync(diskPath)) {
    fail(embeddedPath + " renders from the markdown trigger contract");
    return;
  }

  if (readText(diskPath).replace(/\n$/, "") === generatedSkill) {
    pass(embeddedPath + " renders from the markdown trigger contract");
  } else {
    fail(embeddedPath + " renders from the markdown trigger contract");
  }
});

if (readText(path.join(selfRoot, "SELF.md")).replace(/\n$/, "") === generatedSelf) {
  pass("self/SELF.md purpose summary stays in sync with the markdown trigger contract");
} else {
  fail("self/SELF.md purpose summary stays in sync with the markdown trigger contract");
}

if (readText(path.join(selfRoot, "manifest.json")).trim() === generatedManifest.trim()) {
  pass("manifest.json mirrors the markdown trigger contract");
} else {
  fail("manifest.json mirrors the markdown trigger contract");
}

if (readText(path.join(selfRoot, "metadata.json")).trim() === generatedMetadata.trim()) {
  pass("metadata.json is a minimal Self diagnostic stamp");
} else {
  fail("metadata.json is a minimal Self diagnostic stamp");
}

const requiredPrivate = ["self/user.md", "self/chrono/latest.md", "self/chrono/sessions.md"];
requiredPrivate.forEach((requiredPath) => {
  const entry = entries.find((item) => item.path === requiredPath);
  if (entry && entry.privacy === "private") {
    pass(requiredPath + " is private");
  } else {
    fail(requiredPath + " is private");
  }
});

const defaultContext = getDefaultContextPaths(starterFiles, manifest);
const privateLeak = defaultContext.filter((filePath) => {
  return filePath === "self/user.md" || filePath.indexOf("self/chrono/") === 0;
});

if (privateLeak.length === 0) {
  pass("default context excludes private user and chrono slots");
} else {
  fail("default context excludes private user and chrono slots: " + privateLeak.join(", "));
}

Object.keys(starterFiles).sort().forEach((embeddedPath) => {
  const diskPath = embeddedPathToDiskPath(embeddedPath);
  if (!diskPath || !fs.existsSync(diskPath)) {
    fail(embeddedPath + " maps to a disk file");
    return;
  }

  const diskText = readText(diskPath).replace(/\n$/, "");
  if (diskText === starterFiles[embeddedPath]) {
    pass(embeddedPath + " matches disk");
  } else {
    fail(embeddedPath + " matches disk");
  }
});

walkFiles(examplesRoot).forEach((filePath) => {
  const embeddedPath = diskPathToEmbeddedPath(filePath);
  if (!embeddedPath) {
    return;
  }
  if (Object.prototype.hasOwnProperty.call(starterFiles, embeddedPath)) {
    pass(embeddedPath + " is embedded");
  } else {
    fail(embeddedPath + " is embedded");
  }
});

if (failures > 0) {
  console.error("\nSelf validation failed with " + failures + " issue(s).");
  process.exit(1);
}

console.log("\nSelf validation passed.");
