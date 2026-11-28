// SudoStudy demo: four small tools in one page. Plain DOM, no framework, no network.
// Text is always set with textContent, never innerHTML.
import { demoModule, demoQuestions, demoCards } from "./content.js?v=2";
import { newWorld, run, complete, fileState } from "./shell.js?v=2";
import { labSteps, labCommands, cheatSheet } from "./lab-guide.js?v=2";

const view = document.getElementById("view");

/** Tiny element builder: h("p", { class: "x", onclick }, "text", child) */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v; // CSSOM, so the strict CSP (no inline style attributes) allows it
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return el;
}
const mount = (...nodes) => { view.replaceChildren(h("div", { class: "panel" }, ...nodes)); };
const ctaStrip = () => h("div", { class: "cta-strip" },
  h("p", {}, "That's the end of this sample. The full app has a module for every Security+ domain, hundreds of questions and cards, and more labs."),
  h("a", { class: "btn", href: "../#roadmap" }, "See the roadmap"));

let cleanup = null;

// ---------------------------------------------------------------- Module
const mod = { i: 0 };
function renderModule() {
  const steps = demoModule.steps;
  if (mod.i >= steps.length) {
    mount(h("div", { class: "card done-card" },
      h("h2", {}, "Module sample complete"),
      h("p", {}, `You worked through ${steps.length} steps of “${demoModule.title}”.`),
      h("div", { class: "actions", style: "justify-content:center" },
        h("button", { class: "btn", onclick: () => { mod.i = 0; renderModule(); } }, "Start over"),
        h("button", { class: "btn primary", onclick: () => go("practice") }, "Try practice questions →"))),
      ctaStrip());
    return;
  }
  const s = steps[mod.i];
  const next = () => { mod.i++; renderModule(); view.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const meta = h("div", { class: "step-meta" }, `${demoModule.title} · Step ${mod.i + 1} of ${steps.length} · ${s.mode === "lesson" ? "Lesson" : "Activity"}`);
  const bar = h("div", { class: "progress", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": steps.length, "aria-valuenow": mod.i }, h("div", { style: `width:${(mod.i / steps.length) * 100}%` }));

  if (s.mode === "lesson") {
    mount(bar, h("article", { class: "step card" }, meta,
      h("h2", {}, s.title),
      h("p", {}, s.explanation),
      h("p", { class: "example" }, h("strong", {}, "Example. "), s.example),
      h("p", { class: "takeaway" }, s.takeaway),
      s.sources?.length ? h("p", { class: "sources" }, "Sources: ", ...s.sources.flatMap((src, i) => [i ? " · " : "", src.url ? h("a", { href: src.url, target: "_blank", rel: "noopener noreferrer" }, src.title) : src.title])) : null,
      h("div", { class: "actions" }, h("button", { class: "btn primary", onclick: next }, "Continue →"))));
    return;
  }
  if (s.mode === "scenario") {
    mount(bar, h("article", { class: "step card" }, meta, h("h2", {}, s.title), h("p", {}, s.prompt),
      mcq(s.choices, s.correct, s.explanation, s.rationales, () => h("button", { class: "btn primary", onclick: next }, "Continue →"))));
    return;
  }
  if (s.mode === "sort") {
    const selects = s.cards.map((c) => h("select", { "aria-label": `Group for ${c.text}` },
      h("option", { value: "" }, "Choose…"), ...s.groups.map((g) => h("option", { value: g.id }, g.text))));
    const items = s.cards.map((c, i) => h("div", { class: "sort-item" }, h("div", { class: "t" }, c.text), selects[i]));
    const fb = h("div");
    const actions = h("div", { class: "actions" });
    const check = h("button", { class: "btn primary", onclick: () => {
      if (selects.some((sel) => !sel.value)) { fb.replaceChildren(h("div", { class: "feedback no" }, h("strong", {}, "Sort every item first."))); return; }
      let right = 0;
      s.cards.forEach((c, i) => { const ok = selects[i].value === c.group; right += ok; items[i].classList.add(ok ? "right" : "wrong"); selects[i].disabled = true;
        if (!ok) items[i].append(h("div", { class: "sources" }, `Answer: ${s.groups.find((g) => g.id === c.group).text}`)); });
      const all = right === s.cards.length;
      fb.replaceChildren(h("div", { class: `feedback ${all ? "ok" : "no"}` }, h("strong", {}, all ? "All correct" : `${right} of ${s.cards.length} correct`), s.explanation));
      actions.replaceChildren(h("button", { class: "btn primary", onclick: next }, "Continue →"));
    } }, "Check");
    actions.append(check);
    mount(bar, h("article", { class: "step card" }, meta, h("h2", {}, s.title), h("p", {}, s.prompt), h("div", { class: "sort-grid" }, items), fb, actions));
  }
}

/** Multiple choice block shared by the module and practice. `after` builds the button shown once answered. */
function mcq(choices, correct, explanation, rationales, after, onAnswer) {
  const fb = h("div");
  const actions = h("div", { class: "actions" });
  const buttons = choices.map((c, i) => h("button", { class: "choice", type: "button", onclick: () => pick(c.id) },
    h("span", { class: "k" }, String.fromCharCode(65 + i)), h("span", {}, c.text)));
  function pick(id) {
    const ok = id === correct;
    buttons.forEach((b, i) => { b.disabled = true; const cid = choices[i].id; if (cid === correct) b.classList.add("right"); else if (cid === id) b.classList.add("wrong"); });
    const why = !ok && rationales?.[id] ? h("p", { style: "margin:6px 0 0" }, h("em", {}, "Your pick: "), rationales[id]) : null;
    fb.replaceChildren(h("div", { class: `feedback ${ok ? "ok" : "no"}` }, h("strong", {}, ok ? "Correct" : "Not quite"), explanation, why));
    actions.replaceChildren(after());
    onAnswer?.(ok);
    actions.querySelector("button")?.focus();
  }
  return h("div", {}, h("div", { class: "choices" }, buttons), fb, actions);
}

// ---------------------------------------------------------------- Practice
const prac = { i: 0, score: 0 };
function renderPractice() {
  const qs = demoQuestions;
  if (prac.i >= qs.length) {
    mount(h("div", { class: "card done-card" },
      h("h2", {}, `${prac.score} of ${qs.length} correct`),
      h("p", {}, "In the full app, misses go to Review mistakes and come back until you get them right, and Quick practice picks your next set from what you've missed."),
      h("div", { class: "actions", style: "justify-content:center" },
        h("button", { class: "btn", onclick: () => { prac.i = 0; prac.score = 0; renderPractice(); } }, "Try again"),
        h("button", { class: "btn primary", onclick: () => go("cards") }, "Try flashcards →"))),
      ctaStrip());
    return;
  }
  const q = qs[prac.i];
  const next = () => { prac.i++; renderPractice(); };
  mount(h("div", { class: "progress" }, h("div", { style: `width:${(prac.i / qs.length) * 100}%` })),
    h("article", { class: "step card" },
      h("div", { class: "step-meta" }, `Question ${prac.i + 1} of ${qs.length} · Objective ${q.objective} · `, h("span", { class: "quiz-score" }, `Score ${prac.score}`)),
      h("p", { style: "font-size:1.08rem;font-weight:600" }, q.stem),
      mcq(q.choices, q.correct, q.explanation, null,
        () => h("div", {}, h("p", { class: "sources" }, `Source: ${q.source}`), h("button", { class: "btn primary", onclick: next }, prac.i + 1 < qs.length ? "Next question →" : "See results")),
        (ok) => { if (ok) prac.score++; })));
}

// ---------------------------------------------------------------- Flashcards
const fc = { queue: [], flipped: false, got: 0, again: 0, firstTry: new Set(), seen: new Set() };
function resetCards() { fc.queue = demoCards.map((_, i) => i); fc.flipped = false; fc.got = 0; fc.again = 0; fc.firstTry = new Set(); fc.seen = new Set(); }
resetCards();
function renderCards() {
  if (!fc.queue.length) {
    mount(h("div", { class: "card done-card" },
      h("h2", {}, "Deck cleared"),
      h("p", {}, `${fc.firstTry.size} of ${demoCards.length} recalled on the first try.`),
      h("p", { class: "sources" }, "The full app schedules each card with FSRS, so it comes back the day you're about to forget it, with four ratings (Again, Hard, Good, Easy)."),
      h("div", { class: "actions", style: "justify-content:center" },
        h("button", { class: "btn", onclick: () => { resetCards(); renderCards(); } }, "Study again"),
        h("button", { class: "btn primary", onclick: () => go("lab") }, "Try the lab →"))),
      ctaStrip());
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
    if (ok) { fc.got++; if (!fc.seen.has(idx)) fc.firstTry.add(idx); }
    else { fc.again++; fc.queue.splice(Math.min(2, fc.queue.length), 0, idx); }
    fc.seen.add(idx); fc.flipped = false; renderCards();
  };
  const rate = h("div", { class: "rate", hidden: !fc.flipped },
    h("button", { class: "btn", onclick: () => rateIt(false) }, "Still learning ", h("kbd", {}, "1")),
    h("button", { class: "btn primary", onclick: () => rateIt(true) }, "Got it ", h("kbd", {}, "2")));
  mount(h("div", { class: "step-meta" }, `${demoCards.length - fc.queue.length} of ${demoCards.length} cleared · ${fc.queue.length} left`),
    h("div", { class: "flash" }, inner), rate,
    h("p", { class: "sources" }, h("kbd", {}, "Space"), " flips, ", h("kbd", {}, "1"), " still learning, ", h("kbd", {}, "2"), " got it. A missed card comes back a couple of cards later."));
  const onKey = (e) => {
    if (e.target.closest("input, select, textarea")) return;
    if (e.key === " " || e.key === "Enter") { if (e.target.closest("button, a") && e.target !== inner) return; e.preventDefault(); flip(); }
    else if (fc.flipped && e.key === "1") rateIt(false);
    else if (fc.flipped && e.key === "2") rateIt(true);
  };
  document.addEventListener("keydown", onKey);
  cleanup = () => document.removeEventListener("keydown", onKey);
}

// ---------------------------------------------------------------- Lab
const WEEKLY = "/srv/reports/weekly.txt";
let world = newWorld();
let termLog = [];
const history = [];
const fixed = (w) => { const f = fileState(w, WEEKLY); return f.owner === "root" && f.group === "reports" && (f.mode & 0o040) && !(f.mode & 0o007) && !(f.mode & 0o020); };
const objectives = [
  { label: "See the report account refused on weekly.txt", done: (w) => !!w.flags[`denied:report:${WEEKLY}`] || w.flags.sawDenied },
  { label: "Give the reports group, and only that group, read access", done: fixed },
  { label: "Keep root as the only account that can edit it", done: (w) => { const f = fileState(w, WEEKLY); return f.owner === "root" && !(f.mode & 0o022); } },
  { label: "Prove report can now read it", done: (w) => fixed(w) && !!w.flags[`read:report:${WEEKLY}`] },
  { label: "Prove guest is still refused", done: (w) => fixed(w) && !!w.flags[`denied:guest:${WEEKLY}`] },
];
let octalAnswered = false;

function renderLab() {
  const list = h("ul", { class: "checklist" });
  const drawList = () => {
    if (world.flags[`denied:report:${WEEKLY}`]) world.flags.sawDenied = true; // stays ticked after later changes
    list.replaceChildren(...objectives.map((o) => h("li", { class: o.done(world) ? "done" : "" }, o.label)));
    const all = objectives.every((o) => o.done(world));
    doneNote.hidden = !all;
  };
  const doneNote = h("div", { class: "feedback ok", hidden: true }, h("strong", {}, "Lab complete"),
    "You fixed it the least-privilege way: group read only, nothing for others, and you tested both sides. The full lab ends with a goals-only challenge on a fresh server.");

  const octalInput = h("input", { type: "text", inputmode: "numeric", "aria-label": "Octal mode", placeholder: "e.g. 755", style: "width:110px;padding:6px 8px;border-radius:8px;border:1px solid var(--line-strong);background:var(--page)" });
  const octalFb = h("span", { class: "sources", style: "margin-left:8px" }, octalAnswered ? "✓ 640: owner rw- (6), group r-- (4), others --- (0)." : "");
  const checkOctal = () => {
    const v = octalInput.value.trim();
    if (v === "640" || v === "0640") { octalAnswered = true; octalFb.textContent = "✓ 640: owner rw- (6), group r-- (4), others --- (0)."; }
    else octalFb.textContent = "Not quite. Add r=4, w=2, x=1 for each of owner, group, others.";
  };

  // "Try it" puts a command into the terminal so the learner can read it before pressing Enter.
  let tryIt = () => {};
  const cmdLine = (c) => h("div", { class: "cmd-line" }, h("code", {}, c),
    h("button", { class: "btn sm ghost", type: "button", onclick: () => tryIt(c), "aria-label": `Put ${c} in the terminal` }, "Try it"));

  const steps = h("ol", { class: "lab-steps" }, ...labSteps.map((st) => h("li", {},
    h("strong", {}, st.title),
    cmdLine(st.cmd), st.cmd2 ? cmdLine(st.cmd2) : null,
    h("p", {}, h("span", { class: "lbl" }, "Read it: "), st.read),
    h("p", {}, h("span", { class: "lbl" }, "Why: "), st.why))));

  const commands = h("details", { class: "cmds" },
    h("summary", {}, `Commands in this lab (${labCommands.length})`),
    h("dl", {}, ...labCommands.flatMap((c) => [
      h("dt", {}, h("code", {}, c.syntax)),
      h("dd", {}, c.what, h("br"), h("span", { class: "lbl" }, "Example: "), h("code", {}, c.ex)),
    ])));

  const brief = h("div", { class: "brief card" },
    h("div", { class: "step-meta" }, "Guided lab · about 8 min · Security+ access control"),
    h("div", { class: "brief-head" }, h("h2", {}, "Fix file permissions"),
      h("button", { class: "btn sm", type: "button", onclick: openCheatSheet }, "Linux cheat sheet")),
    h("p", {}, "You're learner on a practice server, with sudo. The report service account needs to read /srv/reports/weekly.txt, but right now only root can. guest must stay out, and only root may edit it."),
    h("p", { class: "sources" }, "Paths start with / (/srv/reports). Without the slash, the shell looks inside your current folder instead."),
    commands,
    steps,
    h("h3", { class: "sub-h" }, "Checks"),
    list,
    h("p", { class: "quick-q" }, "Quick check: what octal mode is -rw-r----- ?"),
    h("div", {}, octalInput, " ", h("button", { class: "btn sm", onclick: checkOctal }, "Check"), octalFb),
    doneNote,
    h("p", { class: "sources" }, "Sources: ", h("a", { href: "https://csrc.nist.gov/pubs/sp/800/123/final", target: "_blank", rel: "noopener noreferrer" }, "NIST SP 800-123, Guide to General Server Security"), " · ",
      h("a", { href: "https://man7.org/linux/man-pages/man1/chmod.1.html", target: "_blank", rel: "noopener noreferrer" }, "chmod(1) manual page")));
  octalInput.addEventListener("keydown", (e) => { if (e.key === "Enter") checkOctal(); });

  // Terminal
  const out = h("div", { class: "out", "aria-live": "polite" });
  const input = h("input", { type: "text", "aria-label": "Terminal input", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
  const ps = h("span", { class: "ps" });
  tryIt = (c) => { input.value = c; input.focus(); input.setSelectionRange(c.length, c.length); };
  const drawPs = () => { ps.textContent = `learner@lab:${world.cwd.replace(/^\/home\/learner/, "~")}$`; };
  const print = (text, cls) => { termLog.push({ text, cls }); out.append(h("div", { class: cls || "" }, text)); out.scrollTop = out.scrollHeight; };
  const replay = () => { out.replaceChildren(...termLog.map((l) => h("div", { class: l.cls || "" }, l.text))); out.scrollTop = out.scrollHeight; };
  let hIdx = history.length;
  let lastTab = "";
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const line = input.value;
      print(`${ps.textContent} ${line}`, "cmd");
      if (line.trim()) history.push(line);
      hIdx = history.length;
      input.value = "";
      const res = run(world, line);
      if (res.clear) { termLog = []; out.replaceChildren(); }
      res.out.forEach((o) => print(o.text, o.cls));
      drawPs(); drawList();
    } else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
    else if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      const r = complete(world, input.value);
      input.value = r.line;
      if (r.options.length > 1 && lastTab === r.line) print(r.options.join("  "), "dim");
      lastTab = r.line;
    } else lastTab = "";
  });
  const reset = h("button", { type: "button", onclick: () => { world = newWorld(); termLog = []; boot(); drawPs(); drawList(); input.focus(); } }, "Reset");
  const term = h("div", { class: "terminal" },
    h("div", { class: "bar" }, h("i"), h("i"), h("i"), h("span", {}, "learner@lab · simulated, nothing runs on a real machine"), reset),
    out, h("div", { class: "line-in" }, ps, input));
  term.addEventListener("click", (e) => { if (!e.target.closest("button") && !getSelection().toString()) input.focus(); });
  function boot() { out.replaceChildren(); print("Practice terminal ready. Type help to list commands.", "dim"); }

  mount(h("div", { class: "lab" }, brief, h("div", {}, term, h("p", { class: "sources" }, "Tab completes, Up/Down walk history, Shift+Tab moves focus out. Users and files are made up."))));
  if (termLog.length) replay(); else boot();
  drawPs(); drawList();
}

// ---------------------------------------------------------------- Linux cheat sheet
let cheatDialog = null;
function openCheatSheet() {
  if (!cheatDialog) {
    const search = h("input", { type: "text", placeholder: "Filter, e.g. chmod or logs", "aria-label": "Filter commands" });
    const body = h("div", { class: "cheat-body" });
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      body.replaceChildren(...cheatSheet.map((g) => {
        const items = g.items.filter((i) => !q || (i.cmd + " " + i.what + " " + g.group).toLowerCase().includes(q));
        if (!items.length) return null;
        return h("section", {}, h("h3", {}, g.group), h("dl", {}, ...items.flatMap((i) => [
          h("dt", {}, h("code", {}, i.cmd), i.demo ? h("span", { class: "demo-tag", title: "Works in this demo's terminal" }, "demo") : null),
          h("dd", {}, i.what)])));
      }).filter(Boolean));
      if (!body.children.length) body.append(h("p", { class: "sources" }, "No match."));
    };
    search.addEventListener("input", draw);
    cheatDialog = h("dialog", { class: "cheat", "aria-labelledby": "cheat-title" },
      h("div", { class: "cheat-head" }, h("h2", { id: "cheat-title" }, "Common Linux commands"),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: () => cheatDialog.close() }, "✕")),
      h("p", { class: "sources" }, "Tagged demo = works in this demo's terminal. Add --help to any command, or read its man page, for every option."),
      search, body);
    cheatDialog.addEventListener("click", (e) => { if (e.target === cheatDialog) cheatDialog.close(); }); // click the backdrop to close
    document.body.append(cheatDialog);
    draw();
  }
  cheatDialog.showModal();
}

// ---------------------------------------------------------------- Tabs
const renderers = { module: renderModule, practice: renderPractice, cards: renderCards, lab: renderLab };
function go(tab, push = true) {
  if (!renderers[tab]) tab = "module";
  cleanup?.(); cleanup = null;
  document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  view.setAttribute("aria-labelledby", `tab-${tab}`);
  if (push && location.hash !== `#${tab}`) history_replace(tab);
  renderers[tab]();
}
function history_replace(tab) { try { window.history.replaceState(null, "", `#${tab}`); } catch { location.hash = tab; } }
document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => go(b.dataset.tab)));
document.querySelector("[role=tablist]").addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const tabs = [...document.querySelectorAll("[data-tab]")];
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
  n.focus(); go(n.dataset.tab);
});
window.addEventListener("hashchange", () => go(location.hash.slice(1), false));
go(location.hash.slice(1), false);
