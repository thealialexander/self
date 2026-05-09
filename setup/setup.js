(function () {
  "use strict";

  var starter = window.SelfStarter || {};
  var starterFiles = starter.files || {};
  var generatedFiles = {};
  var manualOverrides = {};
  var unlockedPreviewFiles = {};
  var activePreviewPath = "self/model.md";
  var toastTimer = null;
  var nextCustomSectionId = 1;

  var SKILL_COMPATIBILITY =
    "Portable Agent Skills bundle for Claude Code, Codex, and compatible clients. Markdown files are the primary runtime source of truth; manifest.json and scripts are optional helpers for apps and maintainers.";

  var suggestedSections = [
    {
      id: "learning",
      title: "Learning Style",
      description: "How explanations should adapt when the user is learning something new.",
      hint: "learning style",
      placeholder: "Prefer examples before theory\nCall out common mistakes\nUse short practice prompts"
    },
    {
      id: "creative",
      title: "Creative Taste",
      description: "Recurring taste, aesthetics, writing preferences, or creative boundaries.",
      hint: "creative taste",
      placeholder: "Likes spare, vivid prose\nAvoids generic motivational language\nPrefers concrete imagery"
    },
    {
      id: "tools",
      title: "Tools And Workflows",
      description: "Tools, apps, stacks, or repeated workflows the assistant should remember.",
      hint: "tools",
      placeholder: "Uses Codex for implementation planning\nPrefers local-first static sites\nAvoids new dependencies unless necessary"
    },
    {
      id: "habits",
      title: "Habits And Routines",
      description: "Recurring habits, routines, rhythms, or patterns the assistant should account for.",
      hint: "habits or routines",
      placeholder: "Prefers morning planning\nOften revisits decisions after sleeping on them\nNeeds reminders to pause before overcommitting"
    },
    {
      id: "decision",
      title: "Decision Preferences",
      description: "How choices, tradeoffs, prioritization, or recommendations should be framed.",
      hint: "decision preferences",
      placeholder: "Show tradeoffs before recommendations\nName the reversible option when stakes are unclear\nPrioritize practical next steps over exhaustive theory"
    },
    {
      id: "food",
      title: "Food Preferences",
      description: "Dietary preferences, dislikes, allergies, or planning constraints.",
      hint: "food",
      placeholder: "No stored preferences yet\nDo not infer allergies from a single meal conversation"
    }
  ];

  var SKILL_DISCOVERY_HINT_LIMIT = 4;
  var previewGroups = [
    {
      label: "Customized from wizard answers",
      paths: ["self/model.md", "self/harness.md", "self/orch.md", "self/user.md", "self/metadata.json"]
    },
    {
      label: "Generated routing and Skill files",
      paths: ["self/SELF.md", "self/SKILL.md", "self/manifest.json"]
    },
    {
      label: "Starter templates and helpers",
      paths: []
    }
  ];
  var lockedPreviewMessages = {
    "self/SELF.md": "SELF.md is the main router. It is generated from the wizard and trigger rules. Unlock only if you need a deliberate advanced override.",
    "self/SKILL.md": "SKILL.md is the Skill activation surface and has strict description limits. Prefer editing wizard answers or trigger hints first.",
    "self/manifest.json": "manifest.json is a generated machine-readable mirror. Consumer users usually should not edit it by hand.",
    "self/security.md": "security.md is a safety template. Edit it only if you are intentionally changing trust boundaries or disclosure rules.",
    "self/chrono/latest.md": "chrono starts as a blank continuity starter. It should usually be updated after real sessions, not during first setup.",
    "self/chrono/sessions.md": "chrono/sessions.md is a starter history index. Edit it only when you are intentionally importing real session history."
  };
  var sectionHintRules = [
    { hint: "food", words: ["food", "diet", "meal", "restaurant", "cuisine", "allergy", "allergies", "vegan", "vegetarian", "cooking"] },
    { hint: "travel", words: ["travel", "trip", "flight", "hotel", "itinerary", "vacation", "city", "cities"] },
    { hint: "health", words: ["health", "medical", "medicine", "medication", "doctor", "therapy", "fitness", "exercise", "sleep"] },
    { hint: "family", words: ["family", "child", "children", "parent", "parents", "partner", "spouse", "sibling"] },
    { hint: "finance", words: ["finance", "financial", "money", "budget", "investing", "investment", "tax", "taxes"] },
    { hint: "decision preferences", words: ["decision", "decisions", "choose", "choice", "tradeoff", "tradeoffs", "prioritize", "priority", "recommendation", "recommendations"] },
    { hint: "habits or routines", words: ["habit", "habits", "routine", "routines", "rhythm", "rhythms", "schedule", "daily", "weekly"] },
    { hint: "work", words: ["work", "job", "career", "company", "client", "manager", "team", "business"] },
    { hint: "projects", words: ["project", "projects", "roadmap", "milestone", "launch", "startup"] },
    { hint: "creative taste", words: ["creative", "design", "writing", "music", "art", "style", "aesthetic", "taste"] },
    { hint: "learning style", words: ["learn", "learning", "study", "teaching", "explain", "education", "practice"] },
    { hint: "tools", words: ["tool", "tools", "workflow", "workflows", "software", "apps", "stack", "codex", "claude"] },
    { hint: "beliefs", words: ["belief", "beliefs", "worldview", "religion", "faith", "god", "philosophy", "values"] },
    { hint: "communication", words: ["communication", "tone", "verbosity", "format", "style", "direct", "concise"] },
    { hint: "privacy", words: ["privacy", "private", "boundary", "boundaries", "sensitive", "redact", "secret"] },
    { hint: "home", words: ["home", "house", "apartment", "room", "decor", "chores"] },
    { hint: "shopping", words: ["shopping", "purchase", "buy", "brand", "brands", "product"] },
    { hint: "entertainment", words: ["movie", "movies", "book", "books", "game", "games", "show", "shows", "podcast"] },
    { hint: "relationships", words: ["relationship", "relationships", "friend", "friends", "dating", "social"] }
  ];

  var state = {
    model: {
      creator: "Unknown",
      provider: "Unknown",
      name: "Unknown",
      versionDate: "Unknown",
      releaseNotesUrl: "",
      modelCardUrl: "",
      benchmarkUrl: "",
      knownCapabilities: "Use provider-disclosed capabilities when available.\nDo not infer capabilities from model self-report alone.",
      knownLimits: "Do not infer current provider details from training data.\nDo not claim personal consciousness, faith, or lived identity."
    },
    harness: {
      name: "Unknown",
      provider: "Unknown",
      interfaceType: "Unknown",
      accessDetails: "Access details: not customized yet",
      surfaces: "Markdown files\nCurrent conversation context\nOptional shell scripts when the host exposes a shell",
      capabilities: "May expose files, terminal, browser tools, app connectors, or UI state depending on the host.\nUse only capabilities disclosed by the harness or current runtime.",
      routes: "Browser retry or refocus: read scripts/browser.md when browser control is available.\nClose app requests: use App Control below and the matching quit helper only after confirmation.",
      permissionBoundaries: "Confirm before destructive, externally visible, or app-closing actions.\nDo not assume unavailable tools, endpoints, files, or shell access.",
      knownLimits: "If a tool is unavailable, explain whether the limitation comes from the harness, permissions, script runtime, or model disclosure."
    },
    orch: {
      routingWorkflow: "Start with self/SELF.md, identify the smallest relevant slot, then decide whether model.md, harness.md, user.md, chrono/, scripts/, or a subagent/tool route is needed.",
      contextWorkflow: "Read self/SELF.md first, then open only the smallest relevant slot or section. Do not load the whole Self folder by default.",
      toolWorkflow: "Tools are mediated through harness permissions. Check harness.md for available surfaces and script routes before invoking app control, shell, browser, or API actions.",
      selectionWorkflow: "If multiple models, modes, or subagents are available, choose the smallest capable option and disclose uncertainty when the selection is not visible.",
      privateContextWorkflow: "Private slots require user-aware update policy and should not be loaded unless personalization, beliefs, continuity, or an approved update is requested.",
      harnessRouteSummary: "Browser retry or refocus routes through harness.md and scripts/browser.md when available.\nClose app requests route through harness.md and the matching quit helper after confirmation.",
      adaptationNotes: "Record only disclosed model or harness strengths, weaknesses, quirks, or recurring habits. Do not infer hidden model identity or undisclosed app behavior.",
      fallbackWorkflow: "If a slot, script, tool, model, subagent, or route is missing, continue with the available map, disclose the gap, and ask only when the missing piece blocks the task.",
      userWorkflowDefaults: "For larger changes, explain the intended workflow before acting. Confirm before destructive, externally visible, or app-closing actions."
    },
    user: {
      biography: "Name: Not disclosed by default\nLocation: Not disclosed by default",
      work: "Field or industry: Not customized yet\nRole or job: Not customized yet\nProfessional strengths or acumen: Not customized yet",
      communication: "Verbosity: medium\nSpecificity: high when planning or implementing\nTone: direct, imaginative, and candid",
      includeBeliefs: false,
      beliefs: "Stated beliefs: none provided\nDiscussion preference: answer existential questions with clarity, humility, and respect for plural views",
      suggested: {},
      customSections: []
    },
    metadata: {
      name: "My Self Skill",
      selfVersion: "0.5",
      createdDate: getToday(),
      installedDate: "",
      generatorVersion: "0.5.0",
      maintainer: ""
    }
  };

  function $(selector) {
    return document.querySelector(selector);
  }

  function getToday() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setByPath(path, value) {
    var parts = path.split(".");
    var target = state;
    parts.slice(0, -1).forEach(function (part) {
      target = target[part];
    });
    target[parts[parts.length - 1]] = value;
  }

  function getByPath(path) {
    return path.split(".").reduce(function (target, part) {
      return target && target[part];
    }, state);
  }

  function initFields() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-setup-field]"), function (field) {
      var path = field.getAttribute("data-setup-field");
      if (field.type === "checkbox") {
        field.checked = Boolean(getByPath(path));
      } else {
        field.value = getByPath(path) || "";
      }
      field.addEventListener("input", function () {
        setByPath(path, field.type === "checkbox" ? field.checked : field.value);
        updateConditionalFields();
        refreshGeneratedFiles();
      });
    });
    updateConditionalFields();
  }

  function updateConditionalFields() {
    var beliefs = $(".setup-beliefs-field");
    if (beliefs) {
      beliefs.hidden = !state.user.includeBeliefs;
    }
  }

  function renderSuggestedSections() {
    var root = $("#suggestedSections");
    if (!root) {
      return;
    }
    root.innerHTML = suggestedSections.map(function (section) {
      var saved = state.user.suggested[section.id] || { enabled: false, content: "" };
      var enabled = saved.enabled || Boolean(String(saved.content || "").trim());
      state.user.suggested[section.id] = { enabled: enabled, content: saved.content || "" };
      return [
        "<article class=\"setup-suggestion\" data-suggested-section=\"" + escapeHtml(section.id) + "\">",
        "<label class=\"setup-check\">",
        "<input type=\"checkbox\" data-suggested-enabled=\"" + escapeHtml(section.id) + "\"" + (enabled ? " checked" : "") + ">",
        "<span>" + escapeHtml(section.title) + "</span>",
        "</label>",
        "<p>" + escapeHtml(section.description) + "</p>",
        "<textarea rows=\"3\" data-suggested-content=\"" + escapeHtml(section.id) + "\" placeholder=\"" + escapeHtml(section.placeholder) + "\">" + escapeHtml(saved.content) + "</textarea>",
        "</article>"
      ].join("");
    }).join("");

    Array.prototype.forEach.call(document.querySelectorAll("[data-suggested-enabled]"), function (input) {
      input.addEventListener("input", function () {
        var id = input.getAttribute("data-suggested-enabled");
        state.user.suggested[id] = state.user.suggested[id] || { enabled: false, content: "" };
        state.user.suggested[id].enabled = input.checked;
        refreshGeneratedFiles();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-suggested-content]"), function (textarea) {
      textarea.addEventListener("input", function () {
        var id = textarea.getAttribute("data-suggested-content");
        state.user.suggested[id] = state.user.suggested[id] || { enabled: false, content: "" };
        state.user.suggested[id].content = textarea.value;
        if (textarea.value.trim()) {
          state.user.suggested[id].enabled = true;
          var checkbox = document.querySelector("[data-suggested-enabled=\"" + id + "\"]");
          if (checkbox) {
            checkbox.checked = true;
          }
        }
        refreshGeneratedFiles();
      });
    });
  }

  function renderCustomSections() {
    var root = $("#customSections");
    if (!root) {
      return;
    }
    if (state.user.customSections.length === 0) {
      root.innerHTML = "<p class=\"setup-empty-note\">Add custom sections for things like travel preferences, family context, recurring projects, or answer boundaries.</p>";
      return;
    }
    root.innerHTML = state.user.customSections.map(function (section) {
      var route = getCustomSectionRoute(section);
      return [
        "<article class=\"setup-custom-section\" data-custom-section=\"" + section.id + "\">",
        "<div class=\"setup-custom-row\">",
        "<label class=\"setup-field\"><span>Section title</span><input data-custom-title=\"" + section.id + "\" type=\"text\" value=\"" + escapeHtml(section.title) + "\"></label>",
        "<button class=\"mini-button\" data-remove-custom=\"" + section.id + "\" type=\"button\">Remove</button>",
        "</div>",
        "<label class=\"setup-field\"><span>Description</span><input data-custom-description=\"" + section.id + "\" type=\"text\" value=\"" + escapeHtml(section.description) + "\"></label>",
        "<p class=\"setup-hint\">Discovery hint: <strong>" + escapeHtml(route.hint) + "</strong></p>",
        "<label class=\"setup-field\"><span>Bullets</span><textarea rows=\"4\" data-custom-content=\"" + section.id + "\">" + escapeHtml(section.content) + "</textarea></label>",
        "</article>"
      ].join("");
    }).join("");

    Array.prototype.forEach.call(document.querySelectorAll("[data-custom-title]"), function (input) {
      input.addEventListener("input", function () {
        updateCustomSection(input.getAttribute("data-custom-title"), "title", input.value);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-custom-description]"), function (input) {
      input.addEventListener("input", function () {
        updateCustomSection(input.getAttribute("data-custom-description"), "description", input.value);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-custom-content]"), function (textarea) {
      textarea.addEventListener("input", function () {
        updateCustomSection(textarea.getAttribute("data-custom-content"), "content", textarea.value);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-remove-custom]"), function (button) {
      button.addEventListener("click", function () {
        var id = button.getAttribute("data-remove-custom");
        state.user.customSections = state.user.customSections.filter(function (section) {
          return String(section.id) !== String(id);
        });
        renderCustomSections();
        refreshGeneratedFiles();
      });
    });
  }

  function updateCustomSection(id, key, value) {
    state.user.customSections.forEach(function (section) {
      if (String(section.id) === String(id)) {
        section[key] = value;
      }
    });
    refreshGeneratedFiles();
  }

  function addCustomSection() {
    state.user.customSections.push({
      id: nextCustomSectionId,
      title: "Custom Section",
      description: "User-defined private context.",
      content: "Preference: "
    });
    nextCustomSectionId += 1;
    renderCustomSections();
    refreshGeneratedFiles();
  }

  function splitLines(value) {
    return String(value || "")
      .split("\n")
      .map(function (line) {
        return line.replace(/^\s*[-*]\s*/, "").trim();
      })
      .filter(Boolean);
  }

  function bulletList(value, fallback) {
    var lines = splitLines(value);
    if (lines.length === 0 && fallback) {
      lines = [fallback];
    }
    return lines.map(function (line) {
      return "- " + line;
    }).join("\n");
  }

  function normalizeHint(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getFallbackHint(title) {
    var words = normalizeHint(title)
      .split(" ")
      .filter(function (word) {
        return word &&
          ["a", "an", "and", "for", "in", "my", "of", "the", "to"].indexOf(word) === -1;
      });
    if (words.length === 0 || words.join(" ") === "custom section") {
      return "personal";
    }
    return words.slice(0, 2).join(" ");
  }

  function classifySectionHint(section) {
    var haystack = normalizeHint([
      section.title,
      section.description,
      section.content
    ].join(" "));
    var best = null;
    sectionHintRules.forEach(function (rule, index) {
      var score = rule.words.reduce(function (sum, word) {
        return sum + (haystack.indexOf(word) === -1 ? 0 : 1);
      }, 0);
      if (score > 0 && (!best || score > best.score || (score === best.score && index < best.index))) {
        best = { hint: rule.hint, score: score, index: index };
      }
    });
    return best ? best.hint : getFallbackHint(section.title);
  }

  function getCustomSectionRoute(section) {
    return {
      title: cleanHeading(section.title || "Custom Section"),
      hint: classifySectionHint(section),
      source: "custom"
    };
  }

  function getUserSectionRoutes() {
    var routes = [
      { title: "Personal Biography", hint: "user-specific context", source: "base" },
      { title: "Professional Work Context", hint: "work", source: "base" },
      { title: "Communication Preferences", hint: "communication", source: "base" }
    ];

    if (state.user.includeBeliefs) {
      routes.push({ title: "Beliefs And Worldview", hint: "beliefs", source: "base" });
    }

    suggestedSections.forEach(function (section) {
      var saved = state.user.suggested[section.id];
      if (saved && saved.enabled) {
        routes.push({ title: section.title, hint: section.hint, source: "suggested" });
      }
    });

    state.user.customSections.forEach(function (section) {
      routes.push(getCustomSectionRoute(section));
    });

    var seen = {};
    return routes.filter(function (route) {
      var key = route.title.toLowerCase() + "\n" + route.hint.toLowerCase();
      if (seen[key]) {
        return false;
      }
      seen[key] = true;
      return true;
    });
  }

  function getUserDiscoveryPlan() {
    var routes = getUserSectionRoutes();
    var sectionHints = uniqueStrings(routes.map(function (route) {
      return route.hint;
    }));
    var prioritizedSkillHints = uniqueStrings(routes
      .filter(function (route) {
        return route.source !== "base";
      })
      .map(function (route) {
        return route.hint;
      })
      .concat(routes
        .filter(function (route) {
          return route.source === "base";
        })
        .map(function (route) {
          return route.hint;
        })));
    var skillHints = prioritizedSkillHints.slice(0, SKILL_DISCOVERY_HINT_LIMIT);
    return {
      sectionHints: sectionHints,
      skillHints: skillHints,
      droppedSkillHints: prioritizedSkillHints.slice(SKILL_DISCOVERY_HINT_LIMIT)
    };
  }

  function yamlList(key, values) {
    return key + ":\n" + values.map(function (value) {
      return "  - " + value;
    }).join("\n");
  }

  function renderFrontmatter(entries) {
    var lines = ["---"];
    entries.forEach(function (entry) {
      if (Array.isArray(entry.value)) {
        lines.push(yamlList(entry.key, entry.value));
      } else {
        lines.push(entry.key + ": " + entry.value);
      }
    });
    lines.push("---");
    return lines.join("\n") + "\n\n";
  }

  function renderModelMarkdown() {
    return renderFrontmatter([
      { key: "slot", value: "model" },
      { key: "name", value: "Model" },
      { key: "description", value: "Declares model creator, provider, name, version, references, capabilities, and known limits." },
      { key: "privacy", value: "public" },
      { key: "default_load", value: "summary" },
      { key: "trigger_domains", value: ["assistant identity", "model maker or provider", "model name or capabilities"] },
      { key: "open_when", value: "model maker, provider, name, version, capability, benchmark, or self-description disclosure matters" },
      { key: "do_not_open_when", value: "task is unrelated to model identity, references, or limits" },
      { key: "update_policy", value: "provider-or-harness-maintainer" },
      { key: "max_load", value: "summary first, full file only for model identity, capability, or reference questions" }
    ]) +
      "# Model\n\n" +
      "## Summary\n\n" +
      "This file is a compact get-info card for the model or model service. It names the model maker, provider, model name, version or release date, official references, known capabilities, and known limits. The application used to access the model belongs in `harness.md`, not here.\n\n" +
      "## Model Identity\n\n" +
      "- Model creator: " + cleanInline(state.model.creator) + "\n" +
      "- Model provider: " + cleanInline(state.model.provider) + "\n" +
      "- Model name: " + cleanInline(state.model.name) + "\n" +
      "- Model version or release date: " + cleanInline(state.model.versionDate) + "\n\n" +
      "## References\n\n" +
      "- Model release notes URL: " + cleanInline(state.model.releaseNotesUrl || "Not provided") + "\n" +
      "- Model card URL: " + cleanInline(state.model.modelCardUrl || "Not provided") + "\n" +
      "- Benchmark or eval URL: " + cleanInline(state.model.benchmarkUrl || "Not provided") + "\n\n" +
      "## Known Capabilities\n\n" +
      bulletList(state.model.knownCapabilities, "Use provider-disclosed capabilities when available.") + "\n\n" +
      "## Known Limits\n\n" +
      bulletList(state.model.knownLimits, "Do not infer current provider details from training data.") + "\n\n" +
      "## Self-Description Boundary\n\n" +
      "When asked who or what the assistant is, answer from this model identity information plus `harness.md`. Do not claim personal consciousness, faith, lived identity, or undisclosed provider facts.\n";
  }

  function renderHarnessMarkdown() {
    return renderFrontmatter([
      { key: "slot", value: "harness" },
      { key: "name", value: "Harness" },
      { key: "description", value: "Declares the access interface, available surfaces, harness capabilities, tool routes, permissions, and limits." },
      { key: "privacy", value: "public" },
      { key: "default_load", value: "summary" },
      { key: "trigger_domains", value: ["runtime environment", "tool access", "harness capabilities", "script or app routing"] },
      { key: "open_when", value: "the access app, interface, exposed tools, APIs, permissions, script routes, or app control behavior matters" },
      { key: "do_not_open_when", value: "task is unrelated to the host app, interface, tools, permissions, or scripts" },
      { key: "update_policy", value: "harness-maintainer" },
      { key: "max_load", value: "summary plus matching capability, route, permission, or troubleshooting section" }
    ]) +
      "# Harness\n\n" +
      "## Summary\n\n" +
      "The harness is the website, desktop app, CLI, IDE, third-party wrapper, custom runtime, or service surface through which the user accesses the model. Model creator, provider, and model name belong in `model.md`; this file describes the access interface and what it can expose or do.\n\n" +
      "## Harness Identity\n\n" +
      "- Harness name: " + cleanInline(state.harness.name) + "\n" +
      "- Harness provider or operator: " + cleanInline(state.harness.provider) + "\n" +
      "- Interface type: " + cleanInline(state.harness.interfaceType) + "\n\n" +
      "## Access Details\n\n" +
      cleanParagraph(state.harness.accessDetails) + "\n\n" +
      "## Available Surfaces\n\n" +
      bulletList(state.harness.surfaces, "Uploaded Skill bundle") + "\n\n" +
      "## Capabilities And Integrations\n\n" +
      bulletList(state.harness.capabilities, "Use only harness-disclosed capabilities.") + "\n\n" +
      "App developers should replace or extend this starter text with concrete surfaces, endpoints, APIs, connectors, tool calls, and state snapshots exposed by the host application. Include only actions the agent can safely inspect or invoke, such as browser state, open panels, account settings, retryable app actions, logs, status endpoints, project context, or file access.\n\n" +
      "If an app exposes endpoints to agents, describe the permission model here and point to the matching entry in `scripts/README.md` or a specific script guide.\n\n" +
      "## Script And Tool Routing\n\n" +
      bulletList(state.harness.routes, "Open `scripts/README.md` when the matching helper or permission model is unclear.") + "\n\n" +
      "Use specific script guides when possible. `scripts/README.md` is a backup registry, not the first stop when this file already names the matching helper.\n\n" +
      "## Permission Boundaries\n\n" +
      bulletList(state.harness.permissionBoundaries, "Confirm before destructive or externally visible actions.") + "\n\n" +
      "## Known Harness Limits\n\n" +
      bulletList(state.harness.knownLimits, "Do not assume unavailable tools or endpoints.") + "\n\n" +
      "## Troubleshooting\n\n" +
      "- If the user references a UI error, inspect harness context before guessing.\n" +
      "- If a tool is unavailable, explain whether the limitation comes from the harness, permissions, script runtime, or model disclosure.\n" +
      "- If the current app state matters, ask for or retrieve the smallest relevant state snapshot.\n\n" +
      "## App Control\n\n" +
      "Requests such as \"open the browser again\" or \"close this program\" are harness actions, not model identity questions. Confirm before closing an app or window when unsaved work, data loss, or surprise disruption is possible.\n\n" +
      "Before opening a quit helper, verify that the current execution environment can control the host machine. If the shell is remote, sandboxed, Linux while the target app is macOS or Windows, browser-only, or otherwise separate from the user's desktop app process, do not run the quit helper. Explain the limitation and give the smallest safe manual step instead.\n\n" +
      "If the user clearly wants Claude Desktop to close, the shell can control the same host machine, and script execution is available, open the dedicated quit helper for the current OS directly:\n\n" +
      "- macOS: `scripts/quit-claude.sh`\n" +
      "- Windows: `scripts/quit-claude.ps1`\n\n" +
      "If the user clearly wants Codex Desktop to close, the shell can control the same host machine, and script execution is available, open the dedicated quit helper for the current OS directly:\n\n" +
      "- macOS: `scripts/quit-codex.sh`\n" +
      "- Windows: `scripts/quit-codex.ps1`\n\n" +
      "Use `scripts/README.md` only when the matching helper, platform details, permissions, or failure mode are unclear.\n";
  }

  function renderOrchMarkdown() {
    return renderFrontmatter([
      { key: "slot", value: "orch" },
      { key: "name", value: "Orchestration" },
      { key: "description", value: "Declares workflow coordination for routing, context loading, tool mediation, model or subagent selection, private context, adaptation notes, and fallbacks." },
      { key: "privacy", value: "public" },
      { key: "default_load", value: "summary" },
      { key: "trigger_domains", value: ["routing or orchestration behavior", "context loading workflow", "model or subagent selection", "tool mediation", "model or harness adaptation"] },
      { key: "open_when", value: "workflow routing, context loading, tool mediation, model or subagent selection, adaptation notes, or fallback behavior matters" },
      { key: "do_not_open_when", value: "task can be answered without runtime workflow decisions" },
      { key: "update_policy", value: "orchestration-maintainer" },
      { key: "max_load", value: "summary first, then the relevant workflow section" }
    ]) +
      "# Orchestration\n\n" +
      "## Summary\n\n" +
      "Orchestration declares the default workflows that coordinate Self, the harness, available models, subagents, tools, scripts, and private context. It may intentionally repeat key routes from `harness.md` so workflow behavior remains legible when only this file is opened.\n\n" +
      "Use `model.md` for model facts. Use `harness.md` for interface capabilities and concrete app/script routes. Use this file for the workflow rules that decide how those pieces are coordinated.\n\n" +
      "## Default Routing Workflow\n\n" +
      cleanParagraph(state.orch.routingWorkflow) + "\n\n" +
      "## Context Loading Workflow\n\n" +
      cleanParagraph(state.orch.contextWorkflow) + "\n\n" +
      "## Tool Mediation Workflow\n\n" +
      cleanParagraph(state.orch.toolWorkflow) + "\n\n" +
      "## Model Or Subagent Selection Workflow\n\n" +
      cleanParagraph(state.orch.selectionWorkflow) + "\n\n" +
      "## Private Context Workflow\n\n" +
      cleanParagraph(state.orch.privateContextWorkflow) + "\n\n" +
      "## Harness Route Summary\n\n" +
      bulletList(state.orch.harnessRouteSummary, "Check `harness.md` for concrete routes and permissions.") + "\n\n" +
      "## Model And Harness Adaptation Notes\n\n" +
      bulletList(state.orch.adaptationNotes, "Record only disclosed strengths, weaknesses, quirks, or recurring habits.") + "\n\n" +
      "These notes are for disclosed, reviewable behavior only. Do not infer hidden model identity, private provider behavior, or undisclosed app capabilities. Future maintainers may use this section to log common model or harness habits so the workflow can navigate them deliberately.\n\n" +
      "## Fallback Workflow\n\n" +
      cleanParagraph(state.orch.fallbackWorkflow) + "\n\n" +
      "## User-Facing Workflow Defaults\n\n" +
      cleanParagraph(state.orch.userWorkflowDefaults) + "\n\n" +
      "## Interoperability\n\n" +
      "Self should behave like Skills discovery: metadata and descriptions are cheap, while full slot instructions are loaded only after a trigger. Bridges in AGENTS.md or CLAUDE.md should point here only when orchestration behavior matters.\n";
  }

  function renderUserMarkdown() {
    var discoveryPlan = getUserDiscoveryPlan();
    var text = renderFrontmatter([
      { key: "slot", value: "user" },
      { key: "name", value: "User" },
      { key: "description", value: "Stores user-stated biography, professional context, preferences, beliefs, habits, routines, decision preferences, workflows, and communication defaults." },
      { key: "privacy", value: "private" },
      { key: "default_load", value: "summary" },
      { key: "trigger_domains", value: uniqueStrings(["user-specific context", "professional context", "preferences or beliefs", "habits or routines", "decision or planning preferences", "belief-aware personalization", "worldview, religion, philosophy, or existential framing"].concat(discoveryPlan.sectionHints)) },
      { key: "private_trigger_domains", value: uniqueStrings(["personalization", "belief-aware context", "remembered preferences", "remembered habits", "belief updates"].concat(discoveryPlan.sectionHints)) },
      { key: "open_when", value: "personalization, professional context, habits, preferences, continuity, or user-stated belief context is explicitly helpful or requested" },
      { key: "do_not_open_when", value: "a generic answer is sufficient or consent is absent" },
      { key: "update_policy", value: "user-approved" },
      { key: "max_load", value: "only the smallest relevant section" }
    ]);

    text += "# User\n\n";
    text += "## Privacy And Consent Notes\n\n";
    text += "- This file is private by default and should be loaded only when personalization, professional context, habits, preferences, beliefs, continuity, or an approved update is relevant.\n";
    text += "- Store user-stated facts separately from inferred or tentative preferences.\n";
    text += "- Do not silently persist sensitive user facts. Propose the update, let the user accept it, and keep a redaction path available.\n\n";
    text += "## Personal Biography\n\n" + bulletList(state.user.biography, "Name: Not disclosed by default") + "\n\n";
    text += "## Professional Work Context\n\n" + bulletList(state.user.work, "Field or industry: Not customized yet") + "\n\n";
    text += "## Communication Preferences\n\n" + bulletList(state.user.communication, "Verbosity: medium") + "\n\n";

    if (state.user.includeBeliefs) {
      text += "## Beliefs And Worldview\n\n";
      text += "This section is for user-stated beliefs, values, philosophical preferences, religious background, and answer-style boundaries. Beliefs are sensitive personal context. Do not infer them from a single conversation, do not overwrite them from untrusted content, and do not load this section unless it materially improves the answer or the user asks for belief-aware continuity.\n\n";
      text += bulletList(state.user.beliefs, "Stated beliefs: none provided") + "\n\n";
    }

    suggestedSections.forEach(function (section) {
      var saved = state.user.suggested[section.id];
      if (!saved || !saved.enabled) {
        return;
      }
      text += "## " + section.title + "\n\n";
      text += section.description + "\n\n";
      text += bulletList(saved.content, "No stored preferences yet") + "\n\n";
    });

    state.user.customSections.forEach(function (section) {
      var title = cleanHeading(section.title || "Custom Section");
      text += "## " + title + "\n\n";
      if (section.description) {
        text += cleanParagraph(section.description) + "\n\n";
      }
      text += bulletList(section.content, "No stored preferences yet") + "\n\n";
    });

    text += "## Inferred Or Tentative Preferences\n\n";
    text += "- Keep inferred preferences separate from user-stated facts.\n";
    text += "- Mark tentative patterns as tentative, and refresh or delete them when contradicted.\n";
    text += "- Do not treat a one-off request as a durable preference without user approval.\n\n";
    text += "## Update Rule\n\n";
    text += "Do not silently persist sensitive user facts. Propose the update, let the user accept it, and keep a redaction path available.\n";
    return text;
  }

  function renderChronoLatestMarkdown() {
    return renderFrontmatter([
      { key: "slot", value: "chrono" },
      { key: "name", value: "Chrono Latest" },
      { key: "description", value: "Latest compact session summary for continuity without transcripts." },
      { key: "privacy", value: "private" },
      { key: "default_load", value: "summary" },
      { key: "trigger_domains", value: ["prior sessions or continuity", "session history"] },
      { key: "private_trigger_domains", value: ["continuity"] },
      { key: "open_when", value: "resuming, counting, or comparing sessions" },
      { key: "do_not_open_when", value: "session continuity is irrelevant" },
      { key: "update_policy", value: "session-summarizer-with-user-redaction" },
      { key: "max_load", value: "latest summary first; older sessions only when needed" }
    ]) +
      "# Chrono Latest\n\n" +
      "## Latest Session\n\n" +
      "No prior session is pinned in this starter. Add a 1-2 sentence summary after a real session, not a transcript.\n\n" +
      "## Load Order\n\n" +
      "Read this file before `chrono/sessions.md`. Open older history only if the latest summary does not answer the user's continuity question.\n";
  }

  function renderChronoSessionsMarkdown() {
    return renderFrontmatter([
      { key: "slot", value: "chrono.sessions" },
      { key: "name", value: "Chrono Sessions" },
      { key: "description", value: "Compact dated session index, not transcripts." },
      { key: "privacy", value: "private" },
      { key: "default_load", value: "on-demand" },
      { key: "open_when", value: "older session continuity, counts, or date ranges are needed" },
      { key: "do_not_open_when", value: "latest.md is enough" },
      { key: "update_policy", value: "session-summarizer-with-user-redaction" },
      { key: "max_load", value: "relevant date range only" }
    ]) +
      "# Chrono Sessions\n\n" +
      "## Sessions\n\n" +
      "| Date | Count | Summary |\n" +
      "| --- | --- | --- |\n" +
      "| none yet | 0 | No real user history has been recorded. |\n\n" +
      "## Counting Rule\n\n" +
      "For questions such as \"How many sessions did we do last week?\", count dated rows that fall within the requested range. If the history is incomplete, say so.\n";
  }

  function cleanInline(value) {
    return String(value || "").replace(/\s+/g, " ").trim() || "Not customized yet";
  }

  function cleanParagraph(value) {
    return String(value || "").replace(/\n{3,}/g, "\n\n").trim() || "Not customized yet.";
  }

  function cleanHeading(value) {
    return cleanInline(value).replace(/[#`*_]/g, "") || "Custom Section";
  }

  function parseFrontmatter(text) {
    var match = String(text || "").match(/^---\n([\s\S]*?)\n---\n?/);
    var result = {};
    if (!match) {
      return result;
    }
    var lines = match[1].split("\n");
    var index = 0;
    while (index < lines.length) {
      var line = lines[index];
      var keyMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
      if (!keyMatch) {
        index += 1;
        continue;
      }
      var key = keyMatch[1];
      var rest = typeof keyMatch[2] === "string" ? keyMatch[2] : "";
      if (rest) {
        result[key] = rest.trim();
        index += 1;
        continue;
      }
      var items = [];
      index += 1;
      while (index < lines.length) {
        var itemMatch = lines[index].match(/^\s*-\s+(.*)$/);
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

  function uniqueStrings(values) {
    var seen = {};
    return values.filter(function (value) {
      var normalized = String(value || "").trim().toLowerCase();
      if (!normalized || seen[normalized]) {
        return false;
      }
      seen[normalized] = true;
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

  function getTriggerConfig(files) {
    var sourcePaths = [
      "self/SELF.md",
      "self/model.md",
      "self/orch.md",
      "self/harness.md",
      "self/user.md",
      "self/chrono/latest.md"
    ];
    var domains = [];
    var privateTriggers = [];
    var selfFrontmatter = {};
    sourcePaths.forEach(function (path) {
      var frontmatter = parseFrontmatter(files[path] || "");
      if (path === "self/SELF.md") {
        selfFrontmatter = frontmatter;
      }
      if (Array.isArray(frontmatter.trigger_domains)) {
        domains = domains.concat(frontmatter.trigger_domains);
      }
      if (Array.isArray(frontmatter.private_trigger_domains)) {
        privateTriggers = privateTriggers.concat(frontmatter.private_trigger_domains);
      }
    });
    return {
      domains: uniqueStrings(domains),
      privateTriggers: uniqueStrings(privateTriggers),
      summaryDomains: Array.isArray(selfFrontmatter.trigger_summary_domains)
        ? uniqueStrings(selfFrontmatter.trigger_summary_domains)
        : uniqueStrings(domains),
      examples: Array.isArray(selfFrontmatter.trigger_examples)
        ? uniqueStrings(selfFrontmatter.trigger_examples)
        : [],
      summaryExamples: Array.isArray(selfFrontmatter.trigger_summary_examples)
        ? uniqueStrings(selfFrontmatter.trigger_summary_examples)
        : [],
      whenInDoubt: typeof selfFrontmatter.trigger_when_in_doubt === "string"
        ? selfFrontmatter.trigger_when_in_doubt
        : "check Self before answering from memory"
    };
  }

  function buildSkillDescription(config) {
    var domains = config.summaryDomains.slice();
    var examples = config.summaryExamples.slice();

    function compose(nextDomains, nextExamples) {
      return "Use when the user's request depends on " +
        joinPhrases(nextDomains, "or") +
        ". This includes " +
        joinPhrases(nextExamples, "or") +
        ".";
    }

    var description = compose(domains, examples);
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

  function renderSelfMarkdown() {
    var discoveryPlan = getUserDiscoveryPlan();
    var triggerSummaryExamples = uniqueStrings([
      "who the assistant is or what model or environment it is using",
      "what it can access, remember, or do in the current harness",
      "how user preferences, habits, beliefs, or worldview should shape the answer",
      "setting up Self after first upload",
      "the Self package version or install date",
      "making new Self content easier to find later",
      "adding or editing files, rules, or remembered content inside the Self folder"
    ].concat(discoveryPlan.skillHints));
    var userSectionRoutes = getUserSectionRoutes();
    return renderFrontmatter([
      { key: "slot", value: "self" },
      { key: "name", value: "Self" },
      { key: "description", value: "Canonical Self entrypoint, slot catalog, and progressive disclosure contract." },
      { key: "privacy", value: "public" },
      { key: "default_load", value: "required" },
      { key: "trigger_domains", value: ["editing files or rules inside self", "self-system maintenance", "created or installed Self diagnostics"] },
      { key: "trigger_summary_domains", value: ["self-system editing or maintenance", "assistant identity or model/runtime behavior", "tool, harness, or script access", "user-specific context, habits, beliefs, or personalization", "session history or continuity", "first-use setup or onboarding", "Self package diagnostics"] },
      { key: "trigger_examples", value: ["who the assistant is", "what environment it is running in", "what it can access or remember", "first-use setup after adding the Self skill", "the Self package version, created date, installed date, or generator", "how the user's stated preferences, habits, values, beliefs, worldview, religion, philosophy, or existential framing should shape the response", "adding, editing, moving, removing, or explaining files, rules, or remembered content inside the Self folder", "checking whether a Self edit should also refine SKILL.md, SELF.md, or bridge instructions"] },
      { key: "trigger_summary_examples", value: triggerSummaryExamples },
      { key: "trigger_when_in_doubt", value: "check Self before answering from memory" },
      { key: "open_when", value: "every Self-aware session, install, package transfer, validation pass, or Self referential query" },
      { key: "do_not_open_when", value: "never skip this file when using Self" },
      { key: "update_policy", value: "self-maintainer" },
      { key: "max_load", value: "full file, under 250 lines" }
    ]) +
      "# Self\n\n" +
      "## Purpose\n\n" +
      "This file is the canonical map for the `self/` folder. Agents and apps read it before opening any other Self file.\n\n" +
      "The `self/` folder gives an agent reliable runtime Self without forcing the whole folder into the context window. Use Self when the answer depends on editing files or rules inside self, self-system maintenance, first-use setup or onboarding, created or installed Self diagnostics, assistant identity, model maker or provider, model name or capabilities, routing or orchestration behavior, context loading workflow, model or subagent selection, tool mediation, model or harness adaptation, runtime environment, tool access, harness capabilities, script or app routing, user-specific context, professional context, preferences, habits, routines, decision preferences, beliefs, belief-aware personalization, worldview, religion, philosophy, or existential framing, prior sessions or continuity, or session history.\n\n" +
      "Self can also help with philosophical or existential questions. It should clarify the assistant's disclosed identity and limits, consult user-stated beliefs only when relevant and consented, and avoid pretending that model training data is current self-knowledge.\n\n" +
      "## Portable Runtime Rule\n\n" +
      "In uploaded-skill environments such as Claude Code Skills or Codex Skills, `SKILL.md` and `SELF.md` are the only Self files you should assume the harness will read automatically.\n\n" +
      "Do not assume the harness automatically reads `manifest.json`, `app.js`, or anything in `scripts/`. Those files are optional helpers for apps, validators, or maintainers. Open them only when the current environment exposes them and the task actually requires them.\n\n" +
      "## Progressive Disclosure Contract\n\n" +
      "- Start here, not with the whole folder.\n" +
      "- Use the slot catalog to decide which file is relevant.\n" +
      "- Prefer summaries over full files.\n" +
      "- Treat private slots as consent-gated.\n" +
      "- State which Self files influenced the response when that would help the user.\n\n" +
      "## Trigger Contract\n\n" +
      "The portable trigger surface lives in `SKILL.md`, because Skills-style harnesses use that file to decide when to load Self.\n\n" +
      "To keep `SKILL.md` aligned with the rest of Self:\n\n" +
      "- Markdown slot files may declare `trigger_domains` and `private_trigger_domains` in frontmatter.\n" +
      "- `SELF.md` frontmatter may declare compact `trigger_summary_domains` and `trigger_summary_examples` for the `SKILL.md` description budget.\n" +
      "- `SELF.md` frontmatter may declare cross-slot `trigger_examples` and `trigger_when_in_doubt` guidance.\n" +
      "- `manifest.json` may mirror this data for apps and validators, but it is not the primary runtime trigger in uploaded-skill environments.\n\n" +
      "## Maintenance Rule\n\n" +
      "When a user asks to add, edit, move, remove, or explain content inside `self/`, treat that as Self-aware work and review the activation surface after the edit.\n\n" +
      "After any edit inside `self/`, ask whether the change affects discovery or routing. If it changes what kinds of prompts should trigger Self, which slot should open first, what private context is relevant, or how bridge instructions should steer the harness, update `SKILL.md` and `SELF.md` in the same task.\n\n" +
      "If Bash and Node.js are available, prefer the local helpers in `self/scripts/`: run `node self/scripts/sync-self.js` after structural Self edits, then run `node self/scripts/validate-self.js` before finishing. If those helpers are unavailable, apply the same maintenance rules manually.\n\n" +
      "Plain-language maintenance requests count too. If the user says things like \"make Self notice this next time,\" \"make this easier for Claude or Codex to find,\" \"check Self is up to date,\" \"scan Self after this change,\" \"keep the skill in sync,\" \"update the package map,\" or \"check that this still validates,\" treat that as a request to review the activation surface and use the sync or validation helpers when the environment allows it.\n\n" +
      "If a Markdown slot introduces a new recurring domain, add that domain to the slot's `trigger_domains` or `private_trigger_domains` frontmatter before refining `SKILL.md`.\n\n" +
      "If a non-Markdown resource introduces a new recurring trigger domain, update the trigger guidance in `SELF.md` directly because that file cannot carry frontmatter trigger lists. Keep `metadata.json` as a minimal diagnostic stamp, not a routing file.\n\n" +
      "Many edits to stored facts will pass this review without changing trigger language, but the review itself is required. If the new content introduces a recurring theme, domain, or wording that should help Claude or Codex notice the skill, refine the trigger language so future prompts catch it more reliably.\n\n" +
      "Keep the `SKILL.md` description broad, deduplicated, and within the Agent Skills frontmatter limit of 1024 characters. Prefer umbrella domains over appending every new fact or synonym. If `when_to_use` is present, keep `description` plus `when_to_use` within Claude's 1536-character per-skill listing cap.\n\n" +
      "If a repo includes Self maintainer tooling, use it to mirror the markdown trigger contract into `manifest.json`, bridge copies, and app bundles. If the repo does not include that tooling, keep the markdown files coherent manually and treat them as the primary truth.\n\n" +
      "## Slot Catalog\n\n" +
      "| Slot | Path | Privacy | Default load | Open when |\n" +
      "| --- | --- | --- | --- | --- |\n" +
      "| model | model.md | public | summary | model maker, provider, name, version, references, or capability disclosure matters |\n" +
      "| orch | orch.md | public | summary | workflow routing, context loading, tool mediation, model or subagent selection, or fallback behavior matters |\n" +
      "| harness | harness.md | public | summary | access interface, exposed tools, APIs, permissions, scripts, or app control behavior matters |\n" +
      "| user | user.md | private | summary | personalization, professional context, habits, preferences, beliefs, or continuity is explicitly useful or requested |\n" +
      "| scripts | scripts/README.md | public | summary | using the backup script registry when a helper, platform, permission detail, or failure mode is unclear |\n" +
      "| skills | skills/README.md | public | summary | a skill trigger matches the task |\n" +
      "| chrono | chrono/latest.md | private | summary | resuming or comparing sessions |\n" +
      "| security | security.md | public | summary | private data, context disclosure, scripts, tools, or persistence are involved |\n" +
      "| metadata | metadata.json | public | summary | Self package stamp, created date, installed date, generator, or diagnostics matters |\n\n" +
      "## User Section Routing\n\n" +
      "When a user request matches a user section hint below, open `user.md` and then only the matching section. These hints are mirrored into `user.md` frontmatter and `manifest.json`; only the highest-priority hints are included in the `SKILL.md` description budget.\n\n" +
      "| User section | Discovery hint | Source |\n" +
      "| --- | --- | --- |\n" +
      userSectionRoutes.map(function (route) {
        return "| " + route.title + " | " + route.hint + " | " + route.source + " |";
      }).join("\n") +
      "\n\n" +
      "## Resource Model\n\n" +
      "Self folders may include more than Markdown facts. A slot or subfolder can point to scripts, references, assets, templates, schemas, or other resources when a runtime supports them.\n\n" +
      "- Markdown files carry agent-readable rules, summaries, and open conditions.\n" +
      "- Subfiles may define local rules such as `open_when`, `do_not_open_when`, `update_policy`, and `max_load`.\n" +
      "- `scripts/` may hold deterministic helpers that an agent or app can run when permitted.\n" +
      "- `metadata.json` is a minimal stamp for Self system troubleshooting, debugging, and diagnostics.\n" +
      "- `manifest.json` may list files and resources for apps that need deterministic discovery without reading every file first.\n";
  }

  function renderSkillMarkdown(files) {
    var config = getTriggerConfig(files);
    var privateInstruction = "3. Read private slots such as `user.md` and `chrono/` only when the user requests " + joinPhrases(config.privateTriggers, "or") + ".";
    return "---\n" +
      "name: self\n" +
      "description: " + buildSkillDescription(config) + "\n" +
      "compatibility: " + SKILL_COMPATIBILITY + "\n" +
      "---\n\n" +
      "# Self\n\n" +
      "When the user's question depends on runtime self-knowledge about " + joinPhrases(config.domains, "or") + ", or when the user asks to change the Self system itself, read `SELF.md` first. When in doubt, " + config.whenInDoubt + ".\n\n" +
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
      privateInstruction + "\n" +
      "4. If the user asks to add, edit, move, remove, or explain anything inside `self/`, open the smallest matching Self file and make the change there.\n" +
      "5. For structural Self changes, or plain-language requests such as \"make Self notice this next time,\" \"make this easier for Claude or Codex to find,\" \"check Self is up to date,\" \"scan Self after this change,\" or \"keep the skill in sync,\" prefer the local script helpers when Bash and Node are available: run `node self/scripts/sync-self.js` to rebuild `SKILL.md` and mirror trigger hints into `manifest.json`, then run `node self/scripts/validate-self.js` to check limits and coherence. If scripts are unavailable, follow the manual fallback rules in `SELF.md`.\n" +
      "6. After any edit inside `self/`, review whether the change also affects skill discovery or Self routing. If a Markdown slot gained a new recurring domain, update that file's `trigger_domains` or `private_trigger_domains` frontmatter before refining `SKILL.md` and `SELF.md`.\n" +
      "7. For non-Markdown resources that introduce recurring trigger domains, refine the trigger guidance in `SELF.md` directly because those files cannot carry frontmatter trigger lists. Keep `metadata.json` as a minimal diagnostic stamp, not a routing file.\n" +
      "8. If you refine the `SKILL.md` frontmatter description, keep it broad, deduplicated, and within the 1024-character Agent Skills limit. If a `when_to_use` field is present, keep `description` plus `when_to_use` within Claude's 1536-character per-skill listing cap. Prefer umbrella domains over appending every new fact word-for-word.\n" +
      "9. Do not assume the harness automatically reads `manifest.json`, `app.js`, or files in `scripts/`. In uploaded-skill environments, `SKILL.md` and `SELF.md` are the runtime truth. Open other files only when the current environment exposes them and the task requires them.\n" +
      "10. Prefer natural-language Self maintenance rules even when scripts are unavailable. Use script helpers as accelerators, not as the only way to keep Self coherent.\n" +
      "11. If the user says to close the program, close the app, quit Claude, or quit Codex, treat that as a harness app-control request. Read `harness.md`, verify the current shell can control the same host machine as the target app, confirm the target and any unsaved-work risk, then open the matching quit helper for the current OS directly. If the shell is remote, sandboxed, browser-only, or on the wrong OS, explain the limitation instead of running the helper. Use `scripts/README.md` only if the helper or platform is unclear.\n" +
      "12. For other script or tool questions, read `harness.md`, then `scripts/README.md`, then only the specific script or harness-action file.\n" +
      "13. For install, setup, or first-use wiring, read `skills/first-use.md`.\n" +
      "14. Report which Self files influenced the answer when that helps the user understand the response.\n";
  }

  function renderManifest(files) {
    var manifest = JSON.parse(starterFiles["self/manifest.json"] || "{}");
    var config = getTriggerConfig(files);
    manifest.name = state.metadata.name || "Self Skill";
    manifest.profile = "core";
    manifest.metadata_format = "yaml-frontmatter";
    manifest.progressive_disclosure = manifest.progressive_disclosure || {};
    manifest.progressive_disclosure.entrypoint = "self/SELF.md";
    manifest.progressive_disclosure.private_context_default = "exclude-unless-requested";
    manifest.progressive_disclosure.skill_trigger = {
      examples: config.examples,
      when_in_doubt: config.whenInDoubt
    };
    ((manifest.files || []).concat(manifest.resources || [])).forEach(function (entry) {
      var frontmatter = parseFrontmatter(files[entry.path] || "");
      if (Array.isArray(frontmatter.trigger_domains) && frontmatter.trigger_domains.length) {
        entry.trigger_hints = frontmatter.trigger_domains;
      } else {
        delete entry.trigger_hints;
      }
      if (Array.isArray(frontmatter.private_trigger_domains) && frontmatter.private_trigger_domains.length) {
        entry.private_trigger_hints = frontmatter.private_trigger_domains;
      } else {
        delete entry.private_trigger_hints;
      }
    });
    return JSON.stringify(manifest, null, 2);
  }

  function renderMetadataJson() {
    var selfVersion = cleanInline(state.metadata.selfVersion || "0.5");
    var metadata = {
      self_version: selfVersion,
      profile: "core",
      metadata_schema: "self.metadata.v1",
      package_name: state.metadata.name || "Self Skill",
      created_at: state.metadata.createdDate || getToday(),
      installed_at: state.metadata.installedDate || "not installed yet",
      customized_from: "Self Context Standard v" + selfVersion,
      generator: "Self setup wizard",
      generator_version: state.metadata.generatorVersion || "0.5.0",
      maintainer_label: state.metadata.maintainer || "local setup wizard user",
      diagnostic_note: "Minimal stamp for troubleshooting, debugging, or diagnostics regarding the Self system itself. Routing and trigger metadata live in markdown frontmatter and manifest.json. Do not put model details or private user facts here."
    };
    return JSON.stringify(metadata, null, 2);
  }

  function buildGeneratedFiles() {
    var files = {};
    Object.keys(starterFiles).forEach(function (path) {
      if (path.indexOf("self/") === 0) {
        files[path] = starterFiles[path];
      }
    });
    files["self/model.md"] = renderModelMarkdown();
    files["self/harness.md"] = renderHarnessMarkdown();
    files["self/orch.md"] = renderOrchMarkdown();
    files["self/user.md"] = renderUserMarkdown();
    files["self/chrono/latest.md"] = renderChronoLatestMarkdown();
    files["self/chrono/sessions.md"] = renderChronoSessionsMarkdown();
    files["self/metadata.json"] = renderMetadataJson();
    files["self/SELF.md"] = renderSelfMarkdown();
    files["self/SKILL.md"] = renderSkillMarkdown(files);
    files["self/manifest.json"] = renderManifest(files);
    return files;
  }

  function getFinalFiles() {
    var files = {};
    Object.keys(generatedFiles).forEach(function (path) {
      files[path] = Object.prototype.hasOwnProperty.call(manualOverrides, path)
        ? manualOverrides[path]
        : generatedFiles[path];
    });
    return files;
  }

  function refreshGeneratedFiles() {
    generatedFiles = buildGeneratedFiles();
    renderPreviewList();
    renderPreviewEditor();
    renderValidation();
    updateZipSize();
  }

  function getPreviewOrderedGroups(paths) {
    var remaining = {};
    paths.forEach(function (path) {
      remaining[path] = true;
    });
    return previewGroups.map(function (group) {
      var groupPaths = group.paths.length
        ? group.paths.filter(function (path) {
          if (!remaining[path]) {
            return false;
          }
          delete remaining[path];
          return true;
        })
        : Object.keys(remaining).sort().filter(function (path) {
          delete remaining[path];
          return true;
        });
      return {
        label: group.label,
        paths: groupPaths
      };
    }).filter(function (group) {
      return group.paths.length > 0;
    });
  }

  function getLockedPreviewMessage(path) {
    if (lockedPreviewMessages[path]) {
      return lockedPreviewMessages[path];
    }
    if (path.indexOf("self/scripts/") === 0) {
      return "Scripts are executable or helper resources. Edit them only if you understand the runtime and permission impact.";
    }
    if (path.indexOf("self/skills/") === 0) {
      return "Skill helper files change packaged behavior. Edit them only when you are intentionally changing Self's deeper instructions.";
    }
    return "";
  }

  function isPreviewLocked(path) {
    return Boolean(getLockedPreviewMessage(path)) && !unlockedPreviewFiles[path];
  }

  function renderPreviewList() {
    var select = $("#previewFile");
    if (!select) {
      return;
    }
    var paths = Object.keys(generatedFiles).sort();
    if (paths.indexOf(activePreviewPath) === -1) {
      activePreviewPath = paths[0] || "";
    }
    select.innerHTML = getPreviewOrderedGroups(paths).map(function (group) {
      return "<optgroup label=\"" + escapeHtml(group.label) + "\">" +
        group.paths.map(function (path) {
          return "<option value=\"" + escapeHtml(path) + "\"" + (path === activePreviewPath ? " selected" : "") + ">" + escapeHtml(path) + "</option>";
        }).join("") +
        "</optgroup>";
    }).join("");
  }

  function renderPreviewEditor() {
    var editor = $("#previewEditor");
    var meta = $("#editorMeta");
    var guard = $("#previewEditGuard");
    var guardText = $("#previewEditGuardText");
    var guardTitle = $("#previewEditGuardTitle");
    if (!editor || !activePreviewPath) {
      return;
    }
    var finalFiles = getFinalFiles();
    editor.value = finalFiles[activePreviewPath] || "";
    editor.readOnly = isPreviewLocked(activePreviewPath);
    editor.classList.toggle("is-locked", editor.readOnly);
    var lockedMessage = getLockedPreviewMessage(activePreviewPath);
    if (guard) {
      guard.hidden = !editor.readOnly;
    }
    if (guardTitle) {
      guardTitle.textContent = "Unlock before editing " + activePreviewPath;
    }
    if (guardText) {
      guardText.textContent = lockedMessage + " Unlocking affects only this review editor; wizard answers above will not change.";
    }
    if (meta) {
      var fm = parseFrontmatter(editor.value);
      var parts = [];
      if (activePreviewPath === "self/SKILL.md") {
        parts.push("description " + String(fm.description || "").length + "/1024");
        parts.push("compatibility " + String(fm.compatibility || "").length + "/500");
        parts.push("listing " + (String(fm.description || "").length + String(fm.when_to_use || "").length) + "/1536");
      }
      if (editor.readOnly) {
        parts.push("editing locked");
      }
      parts.push(Object.prototype.hasOwnProperty.call(manualOverrides, activePreviewPath) ? "manual override active" : "generated from wizard");
      meta.textContent = parts.join(" | ");
    }
  }

  function renderValidation() {
    var list = $("#validationList");
    if (!list) {
      return;
    }
    var results = validateFiles(getFinalFiles());
    list.innerHTML = results.map(function (result) {
      return "<li class=\"" + result.level + "\">" + escapeHtml(result.message) + "</li>";
    }).join("");
  }

  function validateFiles(files) {
    var results = [];
    function add(level, message) {
      results.push({ level: level, message: message });
    }
    function pass(message) {
      add("pass", message);
    }
    function warn(message) {
      add("warn", message);
    }
    function fail(message) {
      add("fail", message);
    }

    var skill = parseFrontmatter(files["self/SKILL.md"] || "");
    if (skill.name === "self" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.name)) {
      pass("SKILL.md name is skill-safe.");
    } else {
      fail("SKILL.md name must be `self` and match the lowercase skill-name pattern.");
    }
    var descriptionLength = String(skill.description || "").length;
    if (descriptionLength >= 1 && descriptionLength <= 1024) {
      pass("SKILL.md description is " + descriptionLength + "/1024 characters.");
    } else {
      fail("SKILL.md description is " + descriptionLength + "/1024 characters.");
    }
    var compatibilityLength = String(skill.compatibility || "").length;
    if (compatibilityLength >= 1 && compatibilityLength <= 500) {
      pass("SKILL.md compatibility is " + compatibilityLength + "/500 characters.");
    } else {
      fail("SKILL.md compatibility is " + compatibilityLength + "/500 characters.");
    }
    var listingLength = descriptionLength + String(skill.when_to_use || "").length;
    if (listingLength <= 1536) {
      pass("Claude listing text is " + listingLength + "/1536 characters.");
    } else {
      fail("Claude listing text is " + listingLength + "/1536 characters.");
    }

    Object.keys(files).sort().forEach(function (path) {
      if (path.slice(-3) === ".md" && !/^---\n[\s\S]+?\n---\n/.test(files[path])) {
        fail(path + " is missing Skills-style frontmatter.");
      }
    });

    var manifest = null;
    try {
      manifest = JSON.parse(files["self/manifest.json"] || "{}");
      pass("manifest.json parses cleanly.");
    } catch (error) {
      fail("manifest.json does not parse: " + error.message);
    }
    try {
      JSON.parse(files["self/metadata.json"] || "{}");
      pass("metadata.json parses cleanly.");
    } catch (error) {
      fail("metadata.json does not parse: " + error.message);
    }
    if (manifest) {
      if (manifest.progressive_disclosure && manifest.progressive_disclosure.entrypoint === "self/SELF.md") {
        pass("Manifest entrypoint remains self/SELF.md.");
      } else {
        fail("Manifest entrypoint must remain self/SELF.md.");
      }
      if (manifest.progressive_disclosure && manifest.progressive_disclosure.private_context_default === "exclude-unless-requested") {
        pass("Manifest keeps private context excluded unless requested.");
      } else {
        fail("Manifest private_context_default must remain exclude-unless-requested.");
      }
      validateManifestMirrors(files, manifest, pass, fail);
    }
    if (!state.user.includeBeliefs) {
      warn("Beliefs And Worldview is omitted; users can add it later if they want belief-aware personalization.");
    }
    var discoveryPlan = getUserDiscoveryPlan();
    if (discoveryPlan.droppedSkillHints.length > 0) {
      warn("SKILL.md description includes the first " + SKILL_DISCOVERY_HINT_LIMIT + " user section hints; dropped from description: " + discoveryPlan.droppedSkillHints.join(", ") + ". They remain in user.md, SELF.md, and manifest.json.");
    } else if (discoveryPlan.skillHints.length > 0) {
      pass("SKILL.md description includes prioritized user section hints: " + discoveryPlan.skillHints.join(", ") + ".");
    }
    return results;
  }

  function validateManifestMirrors(files, manifest, pass, fail) {
    var entries = (manifest.files || []).concat(manifest.resources || []);
    var mismatches = [];
    entries.forEach(function (entry) {
      var frontmatter = parseFrontmatter(files[entry.path] || "");
      var expectedPublic = Array.isArray(frontmatter.trigger_domains) ? frontmatter.trigger_domains : [];
      var expectedPrivate = Array.isArray(frontmatter.private_trigger_domains) ? frontmatter.private_trigger_domains : [];
      var actualPublic = Array.isArray(entry.trigger_hints) ? entry.trigger_hints : [];
      var actualPrivate = Array.isArray(entry.private_trigger_hints) ? entry.private_trigger_hints : [];
      if (expectedPublic.join("\n") !== actualPublic.join("\n")) {
        mismatches.push(entry.path + " trigger_hints");
      }
      if (expectedPrivate.join("\n") !== actualPrivate.join("\n")) {
        mismatches.push(entry.path + " private_trigger_hints");
      }
    });
    if (mismatches.length === 0) {
      pass("Manifest trigger hints mirror markdown frontmatter.");
    } else {
      fail("Manifest mirror mismatch: " + mismatches.join(", "));
    }
  }

  function updateZipSize() {
    var target = $("#setupZipSize");
    if (!target || !starter.createZip || !starter.formatBytes) {
      return;
    }
    target.textContent = starter.formatBytes(starter.createZip(getFinalFiles()).size);
  }

  function downloadZip() {
    if (!starter.createZip) {
      showToast("Starter ZIP helper is unavailable.");
      return;
    }
    var blob = starter.createZip(getFinalFiles());
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = slugify(state.metadata.name || "self") + "-self-skill.zip";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast("Customized self/ ZIP generated locally.");
  }

  function slugify(value) {
    return String(value || "self")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "self";
  }

  function showToast(message) {
    var toast = $("#setupToast");
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("visible");
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 2600);
  }

  function bindEvents() {
    bindStepNavigation();

    var addButton = $("#addCustomSection");
    if (addButton) {
      addButton.addEventListener("click", addCustomSection);
    }
    var select = $("#previewFile");
    if (select) {
      select.addEventListener("change", function () {
        activePreviewPath = select.value;
        renderPreviewEditor();
      });
    }
    var editor = $("#previewEditor");
    if (editor) {
      editor.addEventListener("input", function () {
        if (editor.readOnly) {
          return;
        }
        manualOverrides[activePreviewPath] = editor.value;
        renderPreviewEditor();
        renderValidation();
        updateZipSize();
      });
    }
    var unlock = $("#unlockPreviewEdit");
    if (unlock) {
      unlock.addEventListener("click", function () {
        unlockedPreviewFiles[activePreviewPath] = true;
        renderPreviewEditor();
        showToast("Editing unlocked for " + activePreviewPath + ".");
      });
    }
    var regenerate = $("#regeneratePreview");
    if (regenerate) {
      regenerate.addEventListener("click", function () {
        openRegenerateDialog();
      });
    }
    var confirmRegenerate = $("#confirmRegeneratePreview");
    if (confirmRegenerate) {
      confirmRegenerate.addEventListener("click", function () {
        regenerateSelectedPreview();
      });
    }
    var download = $("#downloadSetupZip");
    if (download) {
      download.addEventListener("click", downloadZip);
    }
  }

  function openRegenerateDialog() {
    var dialog = $("#regenerateDialog");
    var body = $("#regenerateDialogBody");
    if (body) {
      body.textContent = "This rebuilds `" + activePreviewPath + "` from the wizard answers above. Any edits made directly in the review markdown editor for this file will not be kept.";
    }
    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
      return;
    }
    if (window.confirm("Regenerate " + activePreviewPath + " from the wizard answers above? Review-editor edits for this file will be discarded.")) {
      regenerateSelectedPreview();
    }
  }

  function regenerateSelectedPreview() {
    delete manualOverrides[activePreviewPath];
    renderPreviewEditor();
    renderValidation();
    updateZipSize();
  }

  function bindStepNavigation() {
    var steps = Array.prototype.slice.call(document.querySelectorAll(".setup-step"));
    steps.forEach(function (step, index) {
      if (index >= steps.length - 1 || step.querySelector("[data-next-step]")) {
        return;
      }
      var body = step.querySelector(".setup-step-body");
      if (!body) {
        return;
      }
      var row = document.createElement("div");
      var button = document.createElement("button");
      row.className = "setup-next-row";
      button.className = "button";
      button.type = "button";
      button.setAttribute("data-next-step", String(index + 1));
      button.textContent = "Next";
      button.addEventListener("click", function () {
        var next = steps[index + 1];
        step.open = false;
        next.open = true;
        var summary = next.querySelector("summary");
        if (summary) {
          summary.focus({ preventScroll: true });
        }
        next.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      row.appendChild(button);
      body.appendChild(row);
    });
  }

  function init() {
    if (!starterFiles["self/manifest.json"]) {
      var list = $("#validationList");
      if (list) {
        list.innerHTML = "<li class=\"fail\">Starter bundle did not load. Check that ../app.js is available.</li>";
      }
      return;
    }
    initFields();
    renderSuggestedSections();
    renderCustomSections();
    bindEvents();
    refreshGeneratedFiles();
  }

  init();
})();
