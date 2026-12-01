// Demo Sudo SOC lab UI: lesson start page, then alert queue · log search · case workspace (Guide, Case, Lookups).
import { h, sourceList } from "./dom.js?v=3";
import { alerts, reasons, lookups, guideSearches, evidence, wrapUp, socSources, search, fields } from "./soc-data.js?v=3";

const hhmm = (iso) => iso.slice(11, 19);
let refreshChecks = () => {}; // redraws the Guide checklist after a search, without rebuilding the page

const state = { started: false, open: null, verdicts: {}, ran: [], lastQuery: "", tab: "Guide", finished: false, wrap: {}, lookup: "" };
export function resetSoc() { Object.assign(state, { started: false, open: null, verdicts: {}, ran: [], lastQuery: "", tab: "Guide", finished: false, wrap: {}, lookup: "" }); }

export function renderSoc(mount) {
  if (!state.started) return renderStart(mount);
  if (state.finished) return renderScore(mount);
  return renderQueue(mount);
}

function header(sub) {
  return h("div", { class: "page-title" },
    h("h1", {}, "SOC lab: password spray against the VPN"),
    h("p", {}, sub));
}

function renderStart(mount) {
  mount(
    header("3 alerts · Starter level · Sudo SOC lab queue · about 15 min"),
    h("section", { class: "card lesson-card soc-start" },
      h("h2", {}, "Lesson"),
      h("div", { class: "objective" }, h("strong", {}, "Objective: "), "Escalate the real sign-in incident (two alerts, one attack), close the false alarm with its reason, and back each call with the searches that decide it."),
      h("p", {}, "A SIEM collects sign-in logs from the VPN, the mail server, the file server and the helpdesk in one place. An alert is a rule that matched something: a lead, not a verdict. Your job is to find out which leads are real."),
      h("h3", {}, "Key ideas"),
      h("div", { class: "idea-grid" },
        h("div", { class: "idea" }, h("strong", {}, "Spraying vs brute force"), h("p", {}, "Brute force throws many passwords at one account. Spraying tries a few common passwords against many accounts, so no single account locks out.")),
        h("div", { class: "idea" }, h("strong", {}, "Did it work?"), h("p", {}, "After any guessing alert, ask if a login_success followed from the same address. If it did, the attacker is inside, and everything after belongs to them.")),
        h("div", { class: "idea" }, h("strong", {}, "Same rule, different story"), h("p", {}, "Failures can also be a phone using an old password after a reset. Who, from where, and what happened just before decide it."))),
      h("p", { class: "sources" }, "Practice mode: the Guide tab beside the queue lists the searches to use and how to read them. In the full app, an Assessed mode hides the guide and rates you."),
      h("div", { class: "actions" }, h("button", { class: "btn primary", onclick: () => { state.started = true; renderSoc(mount); } }, "Start the queue"))));
}

function renderQueue(mount) {
  const resolved = Object.keys(state.verdicts).length;
  const top = h("div", { class: "card soc-top" },
    h("div", {}, h("strong", {}, "SOC lab: password spray against the VPN"),
      h("div", { class: "muted small" }, `Practice · Lakeview High School (example) · ${resolved} of ${alerts.length} alerts resolved`)),
    h("div", { class: "soc-top-actions" },
      h("button", { class: "btn sm", onclick: () => { resetSoc(); renderSoc(mount); } }, "Restart"),
      h("button", { class: "btn sm primary", disabled: resolved < alerts.length, title: resolved < alerts.length ? "File a verdict on every alert first" : null,
        onclick: () => { state.finished = true; renderSoc(mount); } }, "Finish")));

  // Alert queue
  const queue = h("section", { class: "card soc-col" },
    h("div", { class: "col-head" }, h("div", {}, h("div", { class: "eyebrow-sm" }, "Monitoring"), h("h2", {}, `Alert queue (${alerts.length})`)), h("span", { class: "live" }, "Live")),
    h("ul", { class: "alert-list" }, ...alerts.map((a) => {
      const v = state.verdicts[a.id];
      return h("li", {}, h("button", { class: "alert-item" + (state.open === a.id ? " open" : ""), type: "button", onclick: () => { state.open = a.id; state.tab = "Case"; if (!state.lastQuery) state.lastQuery = a.pivot; renderSoc(mount); } },
        h("div", { class: "alert-row" }, h("span", { class: `sev ${a.severity.toLowerCase()}` }, a.severity), h("span", { class: "mono small muted" }, `${a.id} · ${hhmm(a.time)}`)),
        h("strong", {}, a.title),
        h("span", { class: "small muted" }, a.summary),
        v ? h("span", { class: "status done" }, v.verdict === "escalate" ? "Escalated" : "Closed") : h("span", { class: "status" }, state.open === a.id ? "Investigating" : "New")));
    })));

  // Log search
  const input = h("input", { class: "query", type: "text", value: state.lastQuery, "aria-label": "Search query", spellcheck: "false", autocomplete: "off", placeholder: "event:login_failed | count by src_ip" });
  const results = h("div", { class: "results" });
  const runQuery = (q) => {
    state.lastQuery = q;
    input.value = q;
    if (q.trim() && !state.ran.includes(q.trim())) state.ran.push(q.trim());
    drawResults(results, q);
    refreshChecks();
  };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") runQuery(input.value); });
  const chips = ["auth", "helpdesk", "fileserver", "mail"].map((src) => h("button", { class: "chip", type: "button", onclick: () => runQuery(`source:${src}`) }, src));
  const searchCol = h("section", { class: "card soc-col soc-search" },
    h("div", { class: "col-head" }, h("div", {}, h("div", { class: "eyebrow-sm" }, "Investigation"), h("h2", {}, "Log search")), h("span", { class: "mono small muted" }, "Log time 08:06 UTC")),
    h("div", { class: "query-row" }, input, h("button", { class: "btn primary", type: "button", onclick: () => runQuery(input.value) }, "Run")),
    h("div", { class: "chips" }, ...chips),
    results,
    h("details", { class: "query-help" }, h("summary", {}, "Query help"),
      h("p", {}, "Type field:value terms (all must match), then optionally | count by FIELD. A value ending in * matches a prefix, e.g. src_ip:198.51.100.*. A bare word matches any field."),
      h("p", { class: "mono small" }, `Fields: ${fields.join(", ")}`)));
  if (state.lastQuery) drawResults(results, state.lastQuery);
  else results.append(h("p", { class: "muted" }, "Open an alert, or type a search. The SIEM shows today's logs up to 08:06."));

  // Case workspace
  const tabs = ["Guide", "Case", "Lookups"];
  const body = h("div", { class: "ws-body" });
  const tabBar = h("div", { class: "seg", role: "tablist" }, ...tabs.map((name) =>
    h("button", { role: "tab", type: "button", "aria-selected": String(state.tab === name), onclick: () => { state.tab = name; renderSoc(mount); } }, name)));
  refreshChecks = () => {};
  if (state.tab === "Guide") body.append(guideTab(runQuery));
  else if (state.tab === "Case") body.append(caseTab(mount));
  else body.append(lookupTab(mount));
  const ws = h("section", { class: "card soc-col" }, h("div", { class: "col-head" }, h("div", {}, h("div", { class: "eyebrow-sm" }, "Investigation"), h("h2", {}, "Case workspace"))), tabBar, body);

  mount(top, h("div", { class: "soc-grid" }, queue, searchCol, ws));
}

function drawResults(box, q) {
  const r = search(q);
  if (r.error) { box.replaceChildren(h("p", { class: "err-line" }, r.error)); return; }
  if (r.count) {
    box.replaceChildren(h("p", { class: "muted small" }, `${r.rows.length} values`),
      h("table", { class: "log-table" }, h("thead", {}, h("tr", {}, h("th", {}, r.count), h("th", {}, "count"))),
        h("tbody", {}, ...r.rows.map(([k, n]) => h("tr", {}, h("td", { class: "mono" }, k), h("td", { class: "mono" }, String(n)))))));
    return;
  }
  const shown = r.rows.slice(0, 60);
  box.replaceChildren(h("p", { class: "muted small" }, `${r.rows.length} events${r.rows.length > shown.length ? `, first ${shown.length} shown` : ""}`),
    h("div", { class: "table-scroll" }, h("table", { class: "log-table" },
      h("thead", {}, h("tr", {}, ...["time", "source", "event", "user", "src_ip", "detail"].map((f) => h("th", {}, f)))),
      h("tbody", {}, ...shown.map((row) => h("tr", {},
        h("td", { class: "mono" }, hhmm(row.time)), h("td", {}, row.source), h("td", { class: "mono" }, row.event), h("td", {}, row.user ?? ""),
        h("td", { class: "mono" }, row.src_ip ?? ""), h("td", { class: "small" }, [row.service, row.assigned_ip ? `assigned_ip ${row.assigned_ip}` : null, row.detail].filter(Boolean).join(" · "))))))));
}

function guideTab(runQuery) {
  const done = (id) => state.ran.some((q) => evidence.find((e) => e.id === id).test(q));
  const checks = h("ul", { class: "checklist" });
  refreshChecks = () => checks.replaceChildren(...evidence.map((e) => h("li", { class: done(e.id) ? "done" : "" }, e.label)));
  refreshChecks();
  return h("div", {},
    h("div", { class: "objective" }, h("strong", {}, "Objective: "), "Escalate the real incident, close the false alarm with its reason, and back each call with the searches that decide it."),
    checks,
    h("h3", { class: "sub-h" }, "Searches in this lab"),
    ...guideSearches.map((g) => h("div", { class: "guide-q" },
      h("button", { class: "code-btn", type: "button", onclick: () => runQuery(g.q), title: "Run this search" }, g.q),
      h("p", {}, h("strong", {}, "Asks: "), g.asks),
      h("p", {}, h("strong", {}, "How to read it: "), g.read))),
    h("h3", { class: "sub-h" }, "Traps"),
    h("p", { class: "small" }, "Don't close an alert just because the failures stopped: check for a success. Don't escalate on volume alone: check who, from where, and what happened just before."));
}

function caseTab(mount) {
  const a = alerts.find((x) => x.id === state.open);
  if (!a) return h("p", { class: "muted" }, "Open an alert from the queue to work its case.");
  const prev = state.verdicts[a.id];
  const verdict = h("div", { class: "radio-col" }, ...[["escalate", "Escalate: this is a real incident"], ["close", "Close: false alarm"]].map(([v, label]) =>
    h("label", { class: "radio" }, h("input", { type: "radio", name: "verdict", value: v, checked: prev?.verdict === v }), " ", label)));
  const reason = h("select", { "aria-label": "Reason" }, h("option", { value: "" }, "Choose the reason..."), ...reasons.map((r) => h("option", { value: r.id, selected: prev?.reason === r.id }, r.text)));
  const fb = h("div");
  return h("div", {},
    h("div", { class: "case-head" }, h("span", { class: `sev ${a.severity.toLowerCase()}` }, a.severity), h("strong", {}, `${a.id} · ${a.title}`)),
    h("p", { class: "small muted" }, `${a.summary} · fired ${hhmm(a.time)} UTC`),
    h("p", { class: "small" }, "Start with the pivot search: ", h("code", {}, a.pivot)),
    h("h3", { class: "sub-h" }, "Verdict"), verdict,
    h("h3", { class: "sub-h" }, "Reason"), reason,
    h("div", { class: "actions" }, h("button", { class: "btn primary", type: "button", onclick: () => {
      const v = verdict.querySelector("input:checked")?.value;
      if (!v || !reason.value) { fb.replaceChildren(h("div", { class: "feedback no" }, h("strong", {}, "Pick a verdict and a reason first."))); return; }
      state.verdicts[a.id] = { verdict: v, reason: reason.value };
      const next = alerts.find((x) => !state.verdicts[x.id]);
      state.open = next?.id ?? a.id;
      renderSoc(mount);
    } }, prev ? "Update verdict" : "File verdict")),
    fb,
    h("p", { class: "small muted" }, "Feedback comes on the scorecard after Finish, like a real shift review."));
}

function lookupTab(mount) {
  const input = h("input", { type: "text", value: state.lookup, placeholder: "An IP address or a username", "aria-label": "Lookup" });
  const go = () => { state.lookup = input.value.trim(); renderSoc(mount); };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  const hit = lookups[state.lookup];
  return h("div", {},
    h("div", { class: "query-row" }, input, h("button", { class: "btn", type: "button", onclick: go }, "Look up")),
    h("div", { class: "chips" }, ...Object.keys(lookups).map((k) => h("button", { class: "chip", type: "button", onclick: () => { state.lookup = k; renderSoc(mount); } }, k))),
    state.lookup ? (hit
      ? h("div", { class: "lookup" }, h("div", { class: "eyebrow-sm" }, hit.kind), h("strong", { class: "mono" }, state.lookup), h("ul", {}, ...hit.lines.map((l) => h("li", {}, l))))
      : h("p", { class: "muted" }, "No record for that value in this demo.")) : null);
}

function renderScore(mount) {
  const ranAny = (id) => state.ran.some((q) => evidence.find((e) => e.id === id).test(q));
  let right = 0;
  const rows = alerts.map((a) => {
    const v = state.verdicts[a.id] || {};
    const okV = v.verdict === a.answer.verdict, okR = v.reason === a.answer.reason;
    if (okV && okR) right++;
    return h("div", { class: "score-row" + (okV && okR ? " right" : " wrong") },
      h("strong", {}, `${a.id} · ${a.title}`),
      h("p", { class: "small" }, `Verdict: ${okV ? "correct" : "should be " + (a.answer.verdict === "escalate" ? "Escalate" : "Close")}. Reason: ${okR ? "correct" : reasons.find((r) => r.id === a.answer.reason).text}.`));
  });
  const wrap = wrapUp.map((q) => {
    const pick = state.wrap[q.id];
    return h("div", { class: "wrap-q" }, h("p", { class: "q" }, q.prompt),
      h("div", { class: "choices" }, ...q.choices.map((c, i) => h("button", { class: "choice" + (pick == null ? "" : i === q.answer ? " right" : i === pick ? " wrong" : ""), type: "button", disabled: pick != null,
        onclick: () => { state.wrap[q.id] = i; renderSoc(mount); } }, h("span", { class: "k" }, String.fromCharCode(65 + i)), h("span", {}, c)))),
      pick != null ? h("div", { class: `feedback ${pick === q.answer ? "ok" : "no"}` }, h("strong", {}, pick === q.answer ? "Correct" : "Not quite"), q.explain) : null);
  });
  mount(
    header("Scorecard · Practice mode coaches instead of rating you"),
    h("div", { class: "two-col" },
      h("section", { class: "card" }, h("h2", {}, `${right} of ${alerts.length} alerts called right`), ...rows,
        h("h3", { class: "sub-h" }, "Evidence you gathered"),
        h("ul", { class: "checklist" }, ...evidence.map((e) => h("li", { class: ranAny(e.id) ? "done" : "" }, e.label))),
        h("p", { class: "small" }, "The story: 203.0.113.45 sprayed 12 accounts with 3 passwords each, got into mlopez at 07:59, read two business files and hid mail containing \"invoice\". jchen's failures were a phone with the old password after the 07:40 reset."),
        sourceList(socSources),
        h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => { resetSoc(); renderSoc(mount); } }, "Run it again"))),
      h("section", { class: "card" }, h("h2", {}, "Close the case"), ...wrap)));
}
