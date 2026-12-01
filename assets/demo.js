// SudoStudy demo: a small, separately written sample laid out like the full app.
// Plain DOM, no framework, no network. Text is always set with textContent, never innerHTML.
import { h, sourceList } from "./dom.js?v=3";
import { demoCards } from "./content.js?v=3";
import { pathModule, topics, pathSteps } from "./path.js?v=3";
import { newWorld, run, complete, fileState } from "./shell.js?v=3";
import { labSteps, labCommands, cheatSheet } from "./lab-guide.js?v=3";
import { renderSoc } from "./soc.js?v=3";
import { renderTeachers } from "./teachers.js?v=3";

const view = document.getElementById("view");
const mount = (...nodes) => { view.replaceChildren(...nodes); };
let cleanup = null;
const pageTitle = (title, sub, back) => h("div", { class: "page-title" },
  back ? h("button", { class: "back", type: "button", onclick: back.onclick }, "← ", back.label) : null,
  h("h1", {}, title), sub ? h("p", {}, sub) : null);
const ctaStrip = () => h("div", { class: "cta-strip" },
  h("p", {}, "That's the end of this sample. The full app has 16 Security+ modules plus A+ and Network+ courses, more labs and practice exams."),
  h("a", { class: "btn primary", href: "../#join" }, "Join the waiting list"));

// ================================================================ Learning path
const path = { step: -1, done: new Set() };

function renderPath() {
  if (path.step < 0 || path.step >= pathSteps.length) return renderPathList();
  const s = pathSteps[path.step];
  const topic = topics[s.topic];
  const n = path.step + 1;
  const next = () => { path.done.add(s.id); path.step++; renderPath(); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const bar = h("div", { class: "progress", role: "progressbar", "aria-label": "Module progress", "aria-valuemin": 0, "aria-valuemax": pathSteps.length, "aria-valuenow": n },
    h("div", { style: `width:${(n / pathSteps.length) * 100}%` }));
  const lessonPanel = h("aside", { class: "card lesson-panel" },
    h("div", { class: "eyebrow-sm" }, "Lesson"),
    h("h2", {}, topic.title),
    h("p", {}, topic.intro),
    h("h3", {}, "Key ideas"),
    h("dl", { class: "key-ideas" }, ...topic.keyIdeas.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)])),
    h("h3", {}, "Exam traps"),
    h("p", {}, topic.traps),
    sourceList(topic.sources));
  const toggle = h("button", { class: "btn sm", type: "button", onclick: () => {
    const hidden = layout.classList.toggle("no-lesson");
    toggle.textContent = hidden ? "Show lesson" : "Hide lesson";
  } }, "Hide lesson");

  const left = h("div", { class: "step-col" },
    h("div", {}, toggle),
    h("section", { class: "card topic-card" },
      h("div", { class: "eyebrow-sm" }, "New topic"),
      h("h3", {}, topic.title),
      h("p", {}, topic.intro),
      h("p", { class: "muted" }, `By the end of this topic: ${topic.goal}`)),
    h("section", { class: "card" },
      h("div", { class: "eyebrow-sm" }, "Learn this first"),
      h("h3", {}, s.learn.title),
      ...s.learn.paras.map((p) => h("p", {}, p)),
      h("div", { class: "callout" }, h("strong", {}, "Worked example"), h("p", {}, s.learn.example))),
    h("section", { class: "card" },
      h("div", { class: "callout" }, h("strong", {}, "Your task: "), s.task),
      activity(s, next)));
  const layout = h("div", { class: "step-layout" }, left, lessonPanel);

  mount(
    pageTitle("CompTIA Security+ (sample)", "SY0-801 · one sample module from the 16 in the full app"),
    h("div", { class: "step-top" },
      h("button", { class: "back", type: "button", onclick: () => { path.step = -1; renderPath(); } }, "← Back to module"),
      h("span", { class: "muted small" }, `${pathModule.title} · Step ${n} of ${pathSteps.length}`)),
    bar,
    h("div", { class: "muted small" }, `${topic.title} · ${s.label}`),
    h("h2", { class: "step-title" }, s.title),
    goalsBox(),
    layout);
}

const goalsBox = () => h("div", { class: "objective goals" }, h("strong", {}, "By the end of this module you can:"),
  h("ul", {}, ...pathModule.goals.map((g) => h("li", {}, g))));

function renderPathList() {
  const firstOpen = pathSteps.findIndex((s) => !path.done.has(s.id));
  const allDone = firstOpen < 0;
  mount(
    pageTitle("CompTIA Security+ (sample)", "SY0-801 · one sample module from the 16 in the full app"),
    h("section", { class: "card module-card" },
      h("div", { class: "module-head" },
        h("div", {}, h("div", { class: "muted small" }, pathModule.meta), h("h2", {}, pathModule.title)),
        h("span", { class: "muted small" }, `2 topics · ${pathSteps.length} checks · about 15 min`)),
      h("p", {}, pathModule.summary),
      goalsBox(),
      allDone ? h("div", { class: "feedback ok" }, h("strong", {}, "Module sample complete"), "In the full app, anything you missed goes to Review mistakes and comes back as a new scenario.") : null,
      h("ol", { class: "step-list" }, ...pathSteps.map((s, i) => h("li", {},
        h("span", { class: "num" + (path.done.has(s.id) ? " done" : "") }, path.done.has(s.id) ? "✓" : String(i + 1)),
        h("div", {}, h("strong", {}, s.title), h("div", { class: "muted small" }, `${s.label} · ${topics[s.topic].title}${i === firstOpen ? " · Up next" : ""}`)),
        h("button", { class: "btn sm" + (i === firstOpen ? " primary" : ""), type: "button", onclick: () => { path.step = i; renderPath(); window.scrollTo({ top: 0 }); } }, path.done.has(s.id) ? "Review" : "Open"))))),
    allDone ? ctaStrip() : null);
}

/** Builds the interactive check for a step. Calls next() from the Continue button. */
function activity(s, next) {
  const fb = h("div");
  const actions = h("div", { class: "actions" });
  const finish = (ok, msg, extra) => {
    fb.replaceChildren(h("div", { class: `feedback ${ok ? "ok" : "no"}` }, h("strong", {}, ok ? "Correct" : msg || "Not quite"), s.explain, extra || null));
    actions.replaceChildren(h("button", { class: "btn primary", type: "button", onclick: next }, path.step + 1 < pathSteps.length ? "Continue →" : "Finish module"));
    actions.querySelector("button").focus();
  };

  if (s.type === "category") {
    const shuffled = s.items.map((it, i) => ({ ...it, i })).sort((a, b) => (a.text.length % 3) - (b.text.length % 3));
    const selects = shuffled.map((it) => h("select", { "aria-label": `Category for ${it.text}` }, h("option", { value: "" }, "Choose a category"), ...s.groups.map((g) => h("option", { value: g }, g))));
    const cells = shuffled.map((it, i) => h("div", { class: "sort-item" }, h("div", { class: "t" }, it.text), selects[i]));
    const check = h("button", { class: "btn primary", type: "button", disabled: true, onclick: () => {
      let right = 0;
      shuffled.forEach((it, i) => { const ok = selects[i].value === it.group; right += ok; cells[i].classList.add(ok ? "right" : "wrong"); selects[i].disabled = true;
        if (!ok) cells[i].append(h("div", { class: "small" }, `Answer: ${it.group}`)); });
      finish(right === s.items.length, `${right} of ${s.items.length} correct`);
    } }, "Check categories");
    selects.forEach((sel) => sel.addEventListener("change", () => { check.disabled = selects.some((x) => !x.value); }));
    actions.append(check);
    return h("div", {}, h("div", { class: "sort-grid" }, cells), fb, actions);
  }

  if (s.type === "spot") {
    const boxes = s.items.map((it) => h("input", { type: "checkbox" }));
    const rows = s.items.map((it, i) => h("label", { class: "spot-item" }, boxes[i], h("span", {}, it.text)));
    actions.append(h("button", { class: "btn primary", type: "button", onclick: () => {
      let right = 0;
      s.items.forEach((it, i) => { const ok = boxes[i].checked === it.bad; right += ok; boxes[i].disabled = true; rows[i].classList.add(ok ? "right" : "wrong");
        rows[i].append(h("span", { class: "tag" }, it.bad ? "Outdated" : "Current")); });
      finish(right === s.items.length, `${right} of ${s.items.length} right`);
    } }, "Check"));
    return h("div", {}, h("div", { class: "spot-list" }, rows), fb, actions);
  }

  if (s.type === "mcq") {
    const buttons = s.choices.map((c, i) => h("button", { class: "choice", type: "button", onclick: () => {
      const ok = c.id === s.correct;
      buttons.forEach((b, j) => { b.disabled = true; if (s.choices[j].id === s.correct) b.classList.add("right"); else if (j === i) b.classList.add("wrong"); });
      finish(ok, null, !ok && c.why ? h("p", {}, h("em", {}, "Your pick: "), c.why) : null);
    } }, h("span", { class: "k" }, String.fromCharCode(65 + i)), h("span", {}, c.text)));
    return h("div", {}, h("p", { class: "q" }, s.stem), h("div", { class: "choices" }, buttons), fb, actions);
  }

  if (s.type === "order") {
    // Start from a fixed scramble so the answer isn't the starting order.
    let order = [2, 0, 3, 1].map((i) => s.items[i]);
    const list = h("ol", { class: "order-list" });
    const draw = () => list.replaceChildren(...order.map((text, i) => h("li", {},
      h("span", { class: "grow" }, text),
      h("button", { class: "icon-btn sm", type: "button", "aria-label": `Move up: ${text}`, disabled: i === 0, onclick: () => { [order[i - 1], order[i]] = [order[i], order[i - 1]]; draw(); } }, "↑"),
      h("button", { class: "icon-btn sm", type: "button", "aria-label": `Move down: ${text}`, disabled: i === order.length - 1, onclick: () => { [order[i + 1], order[i]] = [order[i], order[i + 1]]; draw(); } }, "↓"))));
    draw();
    actions.append(h("button", { class: "btn primary", type: "button", onclick: () => {
      const right = order.filter((t, i) => t === s.items[i]).length;
      list.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      [...list.children].forEach((li, i) => li.classList.add(order[i] === s.items[i] ? "right" : "wrong"));
      finish(right === s.items.length, `${right} of ${s.items.length} in the right place`, right === s.items.length ? null : h("p", {}, "Order: ", s.items.map((t) => t.split(":")[0]).join(" → ")));
    } }, "Check order"));
    return h("div", {}, h("p", { class: "small muted" }, "Use the arrows to move a step up or down."), list, fb, actions);
  }

  if (s.type === "fill") {
    const input = h("input", { type: "text", class: "fill-input", "aria-label": "Your answer", autocomplete: "off" });
    let tries = 0;
    const check = () => {
      const v = input.value.trim().toLowerCase().replace(/\s+/g, " ");
      if (!v) return;
      if (s.answers.includes(v)) { input.disabled = true; finish(true); return; }
      tries++;
      if (tries >= 2) { input.disabled = true; finish(false, "Not quite", h("p", {}, `Answer: ${s.answers[0]}`)); }
      else fb.replaceChildren(h("div", { class: "feedback no" }, h("strong", {}, "Try again. "), `Hint: ${s.hint}`));
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    actions.append(h("button", { class: "btn primary", type: "button", onclick: check }, "Check"));
    return h("div", {}, h("p", { class: "q" }, s.prompt), input, fb, actions);
  }
  return h("p", {}, "Unknown activity.");
}

// ================================================================ Terminal lab
const WEEKLY = "/srv/reports/weekly.txt";
let world = newWorld();
let termLog = [];
const cmdHistory = [];
const fixed = (w) => { const f = fileState(w, WEEKLY); return f.owner === "root" && f.group === "reports" && (f.mode & 0o040) && !(f.mode & 0o007) && !(f.mode & 0o020); };
const labTasks = [
  { title: "Read the permissions", mins: 4, steps: labSteps.slice(0, 3),
    setup: "You're learner on a practice server, with sudo. The report service account needs to read /srv/reports/weekly.txt, but right now only root can.",
    teach: "Every file has an owner, a group and three sets of permission bits: one for the owner, one for the group and one for everyone else (others). Linux uses exactly one set: the owner's if you own the file, else the group's if you're in its group, else others.",
    checks: [
      { label: "List the file's owner, group and mode", done: (w) => !!w.flags.listed },
      { label: "See which groups report is in", done: (w) => !!w.flags.idReport },
      { label: "See the report account refused on weekly.txt", done: (w) => !!w.flags.sawDenied },
    ] },
  { title: "Fix it with least privilege", mins: 4, steps: labSteps.slice(3),
    setup: "Give report read access without letting guest in, and keep root as the only account that can edit the file.",
    teach: "Least privilege means the smallest change that does the job. Here that is moving the file into a group report is already in, and giving that group read only. Opening it to everyone (644) or to anyone for writing (777) would also \"work\" and is exactly what a security review flags.",
    checks: [
      { label: "Give the reports group, and only that group, read access", done: fixed },
      { label: "Keep root as the only account that can edit it", done: (w) => { const f = fileState(w, WEEKLY); return f.owner === "root" && !(f.mode & 0o022); } },
      { label: "Prove report can now read it", done: (w) => fixed(w) && !!w.flags[`read:report:${WEEKLY}`] },
      { label: "Prove guest is still refused", done: (w) => fixed(w) && !!w.flags[`denied:guest:${WEEKLY}`] },
    ],
    question: { prompt: "What octal mode is -rw-r----- ?", answers: ["640", "0640"], hint: "Add r=4, w=2, x=1 for each of owner, group and others.", explain: "640: owner rw- (6), group r-- (4), others --- (0)." } },
];
const lab = { task: 0, expanded: false, help: false, helpTab: "lab", answered: false };

function renderLab() {
  const task = labTasks[lab.task];
  let tryIt = () => {};
  const cmdLine = (c) => h("div", { class: "cmd-line" }, h("code", {}, c),
    h("button", { class: "btn sm", type: "button", onclick: () => tryIt(c), "aria-label": `Put ${c} in the terminal` }, "Try it"));

  const list = h("ul", { class: "checklist" });
  const doneNote = h("div", { class: "feedback ok", hidden: true });
  const drawList = () => {
    if (world.flags[`denied:report:${WEEKLY}`]) world.flags.sawDenied = true; // stays ticked after later changes
    list.replaceChildren(...task.checks.map((o) => h("li", { class: o.done(world) ? "done" : "" }, o.label)));
    const all = task.checks.every((o) => o.done(world));
    doneNote.hidden = !all;
    doneNote.replaceChildren(h("strong", {}, all && lab.task === 0 ? "Task complete" : "Lab complete"),
      lab.task === 0 ? "Next, fix it the least-privilege way." : "Group read only, nothing for others, and you tested both sides. The full lab ends with a goals-only challenge on a fresh server.",
      lab.task === 0 ? h("div", { class: "actions" }, h("button", { class: "btn primary sm", type: "button", onclick: () => { lab.task = 1; renderLab(); } }, "Next task →")) : null);
  };

  let question = null;
  if (task.question) {
    const q = task.question;
    const input = h("input", { type: "text", class: "fill-input sm", inputmode: "numeric", "aria-label": q.prompt, placeholder: "e.g. 755" });
    const qfb = h("p", { class: "small" }, lab.answered ? `✓ ${q.explain}` : "");
    const check = () => { if (q.answers.includes(input.value.trim())) { lab.answered = true; qfb.textContent = `✓ ${q.explain}`; } else qfb.textContent = `Not quite. ${q.hint}`; };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    question = h("div", { class: "lab-q" }, h("h3", { class: "sub-h" }, "Question check"), h("p", {}, q.prompt), h("div", { class: "row" }, input, h("button", { class: "btn sm", type: "button", onclick: check }, "Check")), qfb);
  }

  const brief = h("section", { class: "card lab-brief" },
    h("h2", {}, task.title, h("span", { class: "muted small" }, ` ${task.mins} min`)),
    h("div", { class: "callout plain" }, task.setup),
    h("p", { class: "muted" }, task.teach),
    h("h3", { class: "sub-h" }, "What to do"),
    h("ol", { class: "lab-steps" }, ...task.steps.map((st) => h("li", {},
      h("strong", {}, st.title),
      cmdLine(st.cmd), st.cmd2 ? cmdLine(st.cmd2) : null,
      h("details", { class: "explain" }, h("summary", {}, "How to read it"),
        h("p", {}, st.read), h("p", {}, h("span", { class: "lbl" }, "Why: "), st.why))))),
    h("p", { class: "small muted" }, "Paths start with / (/srv/reports). Without the slash, the shell looks inside your current folder instead."),
    h("h3", { class: "sub-h" }, "Checklist"), list, doneNote,
    question,
    h("div", { class: "secplus" }, h("strong", {}, "Security+ note: "), "This is discretionary access control (the owner sets the bits) and least privilege, both under objective 4.5. Testing as the user is how you verify a fix."),
    sourceList([{ title: "NIST SP 800-123, Guide to General Server Security", url: "https://csrc.nist.gov/pubs/sp/800/123/final" }, { title: "chmod(1) manual page", url: "https://man7.org/linux/man-pages/man1/chmod.1.html" }]));

  // Terminal
  const out = h("div", { class: "out", "aria-live": "polite" });
  const input = h("input", { type: "text", "aria-label": "Terminal input", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
  const ps = h("span", { class: "ps" });
  tryIt = (c) => { input.value = c; input.focus(); input.setSelectionRange(c.length, c.length); };
  const drawPs = () => { ps.textContent = `learner@server:${world.cwd.replace(/^\/home\/learner/, "~")}$`; };
  const print = (text, cls) => { termLog.push({ text, cls }); out.append(h("div", { class: cls || "" }, text)); out.scrollTop = out.scrollHeight; };
  const replay = () => { out.replaceChildren(...termLog.map((l) => h("div", { class: l.cls || "" }, l.text))); out.scrollTop = out.scrollHeight; };
  let hIdx = cmdHistory.length;
  let lastTab = "";
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const line = input.value;
      print(`${ps.textContent} ${line}`, "cmd");
      if (line.trim()) cmdHistory.push(line);
      hIdx = cmdHistory.length;
      input.value = "";
      if (/^\s*ls\s+-l\b/.test(line) && line.includes("/srv/reports")) world.flags.listed = true;
      if (/^\s*id\s+report\b/.test(line)) world.flags.idReport = true;
      const res = run(world, line);
      if (res.clear) { termLog = []; out.replaceChildren(); }
      res.out.forEach((o) => print(o.text, o.cls));
      drawPs(); drawList();
    } else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = cmdHistory[--hIdx]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(cmdHistory.length, hIdx + 1); input.value = cmdHistory[hIdx] || ""; }
    else if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const r = complete(world, input.value);
      input.value = r.line;
      if (r.options.length > 1 && lastTab === r.line) print(r.options.join("  "), "dim");
      lastTab = r.line;
    } else if (e.key === "Escape") { input.blur(); }
    else lastTab = "";
  });
  const boot = () => { out.replaceChildren(); print("Practice terminal ready. Type help to list commands.", "dim"); };
  const termBtn = (label, onclick, extra = {}) => h("button", { type: "button", onclick, ...extra }, label);
  const term = h("div", { class: "terminal" + (lab.expanded ? " tall" : "") },
    h("div", { class: "bar" }, h("i"), h("i"), h("i"), h("span", { class: "title" }, "Server / Bash"),
      h("div", { class: "bar-btns" },
        termBtn("? Commands", () => { lab.help = !lab.help; renderLab(); }, { class: "accent", "aria-expanded": String(lab.help) }),
        termBtn(lab.expanded ? "Shrink" : "Expand", () => { lab.expanded = !lab.expanded; renderLab(); }),
        termBtn("Reset", () => { world = newWorld(); termLog = []; boot(); drawPs(); drawList(); input.focus(); }))),
    out, h("div", { class: "line-in" }, ps, input),
    h("div", { class: "term-foot" }, "Tab completes, press it twice to list options. Up and Down walk history. Esc then Tab leaves the terminal."));
  term.addEventListener("click", (e) => { if (!e.target.closest("button") && !getSelection().toString()) input.focus(); });

  const help = lab.help ? commandHelp() : null;
  const pills = h("div", { class: "pills" }, ...labTasks.map((t, i) => h("button", { class: "pill", type: "button", "aria-pressed": String(i === lab.task), onclick: () => { lab.task = i; renderLab(); } },
    h("span", { class: "n" }, String(i + 1)), t.title)),
    h("span", { class: "pill locked", title: "In the full app" }, h("span", { class: "n" }, "3"), "Challenge: lock down a shared folder", h("span", { class: "tag" }, "Full app")));

  mount(
    pageTitle("Fix file permissions", "Two guided tasks in a simulated Linux terminal. The full lab adds a goals-only challenge.", null),
    pills,
    h("div", { class: "lab-grid" + (lab.expanded ? " expanded" : "") }, brief,
      h("div", { class: "term-col" }, h("div", { class: "term-wrap" + (help ? " with-help" : "") }, term, help),
        h("p", { class: "small muted" }, "Practice terminal. It's a simulation that runs in your browser: no real server, no network. Users and files are made up."))));
  if (termLog.length) replay(); else boot();
  drawPs(); drawList();
}

/** Floating help beside the terminal: this lab's commands, and a general Linux cheat sheet with a filter. */
function commandHelp() {
  const body = h("div", { class: "help-body" });
  const filter = h("input", { type: "text", placeholder: "Filter, e.g. chmod or logs", "aria-label": "Filter commands" });
  const draw = () => {
    const q = filter.value.trim().toLowerCase();
    if (lab.helpTab === "lab") {
      body.replaceChildren(h("dl", {}, ...labCommands.filter((c) => !q || (c.syntax + c.what).toLowerCase().includes(q)).flatMap((c) => [
        h("dt", {}, h("code", {}, c.syntax)), h("dd", {}, c.what, h("br"), h("span", { class: "lbl" }, "Example: "), h("code", {}, c.ex))])));
    } else {
      body.replaceChildren(...cheatSheet.map((g) => {
        const items = g.items.filter((i) => !q || (i.cmd + " " + i.what + " " + g.group).toLowerCase().includes(q));
        if (!items.length) return null;
        return h("section", {}, h("h4", {}, g.group), h("dl", {}, ...items.flatMap((i) => [
          h("dt", {}, h("code", {}, i.cmd), i.demo ? h("span", { class: "demo-tag", title: "Works in this demo's terminal" }, "demo") : null), h("dd", {}, i.what)])));
      }).filter(Boolean));
    }
    if (!body.textContent) body.append(h("p", { class: "muted" }, "No match."));
  };
  filter.addEventListener("input", draw);
  const tab = (id, label) => h("button", { role: "tab", type: "button", "aria-selected": String(lab.helpTab === id), onclick: () => { lab.helpTab = id; renderLab(); } }, label);
  draw();
  return h("div", { class: "help-pop card", role: "dialog", "aria-label": "Command help" },
    h("div", { class: "help-head" }, h("div", { class: "seg", role: "tablist" }, tab("lab", `Commands in this lab (${labCommands.length})`), tab("cheat", "Linux cheat sheet")),
      h("button", { class: "icon-btn sm", type: "button", "aria-label": "Close command help", onclick: () => { lab.help = false; renderLab(); } }, "✕")),
    filter, body);
}

// ================================================================ Flashcards
const fc = { queue: [], flipped: false, firstTry: new Set(), seen: new Set() };
function resetCards() { fc.queue = demoCards.map((_, i) => i); fc.flipped = false; fc.firstTry = new Set(); fc.seen = new Set(); }
resetCards();
function renderCards() {
  const title = pageTitle("Flashcards", "Six sample cards. The full app schedules hundreds with FSRS spaced repetition.");
  if (!fc.queue.length) {
    mount(title, h("div", { class: "card done-card" },
      h("h2", {}, "Deck cleared"),
      h("p", {}, `${fc.firstTry.size} of ${demoCards.length} recalled on the first try.`),
      h("p", { class: "muted" }, "In the full app each card comes back the day you're about to forget it, with four ratings (Again, Hard, Good, Easy)."),
      h("div", { class: "actions center" }, h("button", { class: "btn", onclick: () => { resetCards(); renderCards(); } }, "Study again"))), ctaStrip());
    return;
  }
  const idx = fc.queue[0];
  const c = demoCards[idx];
  const inner = h("div", { class: "flash-inner" + (fc.flipped ? " flipped" : ""), role: "button", tabindex: 0, "aria-label": fc.flipped ? "Card answer" : "Card question. Press Space to flip" },
    h("div", { class: "flash-face front" }, h("div", { class: "lbl" }, `Question · Objective ${c.objective}`), h("div", { class: "txt" }, c.front)),
    h("div", { class: "flash-face back" }, h("div", { class: "lbl" }, "Answer"), h("div", { class: "txt" }, c.back), h("div", { class: "src" }, `Source: ${c.source}`)));
  const flip = () => { fc.flipped = !fc.flipped; inner.classList.toggle("flipped", fc.flipped); rate.hidden = !fc.flipped; };
  inner.addEventListener("click", flip);
  const rateIt = (ok) => {
    fc.queue.shift();
    if (ok) { if (!fc.seen.has(idx)) fc.firstTry.add(idx); }
    else fc.queue.splice(Math.min(2, fc.queue.length), 0, idx);
    fc.seen.add(idx); fc.flipped = false; renderCards();
  };
  const rate = h("div", { class: "rate", hidden: !fc.flipped },
    h("button", { class: "btn", onclick: () => rateIt(false) }, "Still learning ", h("kbd", {}, "1")),
    h("button", { class: "btn primary", onclick: () => rateIt(true) }, "Got it ", h("kbd", {}, "2")));
  mount(title, h("div", { class: "muted small center" }, `${demoCards.length - fc.queue.length} of ${demoCards.length} cleared · ${fc.queue.length} left`),
    h("div", { class: "flash" }, inner), rate,
    h("p", { class: "small muted center" }, h("kbd", {}, "Space"), " flips, ", h("kbd", {}, "1"), " still learning, ", h("kbd", {}, "2"), " got it. A missed card comes back a couple of cards later."));
  const onKey = (e) => {
    if (e.target.closest("input, select, textarea")) return;
    if (e.key === " " || e.key === "Enter") { if (e.target.closest("button, a") && e.target !== inner) return; e.preventDefault(); flip(); }
    else if (fc.flipped && e.key === "1") rateIt(false);
    else if (fc.flipped && e.key === "2") rateIt(true);
  };
  document.addEventListener("keydown", onKey);
  cleanup = () => document.removeEventListener("keydown", onKey);
}

// ================================================================ Routing
const renderers = {
  path: renderPath,
  lab: renderLab,
  soc: () => renderSoc(mount),
  cards: renderCards,
  teachers: () => renderTeachers(mount, go),
};
function go(tab, push = true) {
  if (!renderers[tab]) tab = "path";
  cleanup?.(); cleanup = null;
  document.querySelectorAll("[data-tab]").forEach((b) => { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (push && location.hash !== `#${tab}`) { try { window.history.replaceState(null, "", `#${tab}`); } catch { location.hash = tab; } }
  renderers[tab]();
}
document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); go(b.dataset.tab); window.scrollTo({ top: 0 }); }));
window.addEventListener("hashchange", () => go(location.hash.slice(1), false));
// Old demo links (#module, #practice) land on the learning path.
go(location.hash.slice(1), false);
