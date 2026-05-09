#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const syncSelf = require("./sync-self.js");

const selfRoot = path.resolve(__dirname, "..");
const skillPath = path.join(selfRoot, "SKILL.md");
const manifestPath = path.join(selfRoot, "manifest.json");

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

function countApproxTokens(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const skillText = readText(skillPath);
const frontmatter = syncSelf.parseFrontmatter(skillText);
const expectedSkill = syncSelf.renderSkillMarkdown().replace(/\n$/, "");
const skillName = String(frontmatter.name || "");
const skillDescription = String(frontmatter.description || "");
const skillCompatibility = String(frontmatter.compatibility || "");
const skillWhenToUse = String(frontmatter.when_to_use || "");

if (skillName.length >= 1 && skillName.length <= 64) {
  pass("name length is valid");
} else {
  fail("name length is valid");
}

if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName)) {
  pass("name pattern is valid");
} else {
  fail("name pattern is valid");
}

if (skillDescription.length >= 1 && skillDescription.length <= 1024) {
  pass("description length is valid");
} else {
  fail("description length is valid");
}

if (skillCompatibility.length >= 1 && skillCompatibility.length <= 500) {
  pass("compatibility length is valid");
} else {
  fail("compatibility length is valid");
}

if (skillDescription.length + skillWhenToUse.length <= 1536) {
  pass("listing text stays within Claude's 1536-character cap");
} else {
  fail("listing text stays within Claude's 1536-character cap");
}

if (skillText.split("\n").length <= 500) {
  pass("line count stays within the Agent Skills recommendation");
} else {
  fail("line count stays within the Agent Skills recommendation");
}

if (countApproxTokens(skillText) < 5000) {
  pass("approximate token count stays within the Agent Skills recommendation");
} else {
  fail("approximate token count stays within the Agent Skills recommendation");
}

if (skillText.replace(/\n$/, "") === expectedSkill) {
  pass("SKILL.md matches the markdown trigger contract");
} else {
  fail("SKILL.md matches the markdown trigger contract");
}

if (fs.existsSync(manifestPath)) {
  const expectedManifest = JSON.stringify(syncSelf.syncManifest(), null, 2).trim();
  const actualManifest = readText(manifestPath).trim();
  if (actualManifest === expectedManifest) {
    pass("manifest.json mirrors the markdown trigger contract");
  } else {
    fail("manifest.json mirrors the markdown trigger contract");
  }
}

if (failures > 0) {
  console.error("\nSelf validation failed with " + failures + " issue(s).");
  process.exit(1);
}

console.log("\nSelf validation passed.");
