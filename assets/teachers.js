// "For teachers" page of the demo: what a class gets, a sample class period, and how the demo maps to objectives.
// Anything not built yet is labeled Planned. Keep this in step with the waitlist page's teacher section.
import { h } from "./dom.js?v=3";

const READY = "In the demo", FULL = "In the full app", PLANNED = "Planned";
const badge = (s) => h("span", { class: "badge " + (s === READY ? "ready" : s === FULL ? "full" : "planned") }, s);

const features = [
  { title: "Lessons with built-in checks", body: "Every check teaches first (a topic intro and a short \"Learn this first\" card), then asks. The lesson stays beside the question, so students read and do on one screen.", status: READY, go: "path" },
  { title: "Guided terminal labs", body: "Students type real Linux commands in a simulated terminal. Steps explain what to type, how to read the output and why. The checklist ticks itself as they work.", status: READY, go: "lab" },
  { title: "SOC investigation labs", body: "Students work an alert queue like an entry-level security analyst: search logs, look up addresses, escalate or close each alert, then review a scorecard.", status: READY, go: "soc" },
  { title: "Flashcards with spaced repetition", body: "Try a short deck here. The full app schedules each card with FSRS so it comes back right before students forget it.", status: READY, go: "cards" },
  { title: "Full courses and practice exams", body: "16 Security+ modules across all five domains, plus A+ and Network+ courses, more labs, and timed 90-question practice exams.", status: FULL },
  { title: "Class codes and rosters", body: "Make a class, share a code, and students join with their own progress.", status: PLANNED },
  { title: "Teacher dashboard", body: "See each student's progress by lab and by objective, and who is stuck, without grading by hand.", status: PLANNED },
  { title: "Assignments and grade export", body: "Assign modules and labs with due dates, and export results for your gradebook.", status: PLANNED },
];

const period = [
  ["0 to 5 min", "Warm-up", "Flashcards: each student clears the six-card deck. Ask who got the RPO vs RTO card on the first try."],
  ["5 to 20 min", "Learn and check", "Learning path, steps 1 to 4. Students read the \"Learn this first\" card, then do the check. Pause after the password policy step to discuss why rules changed."],
  ["20 to 40 min", "Hands-on lab", "Fix file permissions, in pairs: one types, one reads the steps aloud, then swap for task 2. The checklist shows you which pairs are done."],
  ["40 to 48 min", "Exit ticket", "Ask: \"Why is 640 safer than 644 here?\" Or assign the SOC lab as homework and use its \"Close the case\" questions next class."],
  ["48 to 50 min", "Wrap-up", "One sentence each: what least privilege means, in their own words."],
];

const mapping = [
  ["Learning path: SSO, federation and MFA", "4.5 Managing identities, authentication, accounts and access", "Choose SAML, OAuth, OIDC or Kerberos; judge a password policy; pick phishing-resistant MFA", "Sorting, spot-the-issue and scenario checks"],
  ["Learning path: access control models", "4.5 Managing identities, authentication, accounts and access", "Name DAC, MAC, RBAC and ABAC; order AAA; spot privilege creep", "Sorting, ordering, scenario and fill-in checks"],
  ["Terminal lab: fix file permissions", "4.5, and 4.1 hardening systems", "Read and set Linux permissions with least privilege, then verify", "Auto-ticked checklist from terminal actions, plus a question check"],
  ["SOC lab: password spray against the VPN", "4.4 alerts and monitoring, 4.7 incidents, 4.8 investigation evidence", "Triage alerts, search logs, separate an attack from a false alarm", "Verdict and reason per alert, evidence gathered, wrap-up questions"],
];

export function renderTeachers(mount, go) {
  mount(
    h("div", { class: "page-title" },
      h("h1", {}, "For teachers"),
      h("p", {}, "This demo shows our Linux and security labs, the next step after our Python course (in development with pilot schools). Below: what a class gets, how one class period could use the demo, and how each activity maps to the Security+ objectives.")),

    h("section", { class: "card" },
      h("h2", {}, "What a class gets"),
      h("p", { class: "muted" }, "Badges say what you can try here today, what the full app already has, and what is still planned."),
      h("div", { class: "feature-grid" }, ...features.map((f) => h("div", { class: "feature" },
        h("div", { class: "feature-head" }, h("strong", {}, f.title), badge(f.status)),
        h("p", {}, f.body),
        f.go ? h("button", { class: "btn sm", type: "button", onclick: () => { go(f.go); window.scrollTo({ top: 0 }); } }, "Try it") : null)))),

    h("section", { class: "card" },
      h("h2", {}, "A sample 50-minute class period"),
      h("p", { class: "muted" }, "A suggestion using only what's in this demo. Adjust the timing for your class."),
      h("div", { class: "table-scroll" }, h("table", { class: "plan-table" },
        h("thead", {}, h("tr", {}, h("th", {}, "Time"), h("th", {}, "Part"), h("th", {}, "What students do"))),
        h("tbody", {}, ...period.map(([t, p, d]) => h("tr", {}, h("td", { class: "nowrap" }, t), h("td", {}, h("strong", {}, p)), h("td", {}, d))))))),

    h("section", { class: "card" },
      h("h2", {}, "How the demo maps to objectives"),
      h("p", { class: "muted" }, "Objective numbers follow a provisional CompTIA Security+ SY0-801 mapping that CompTIA has not confirmed. Every activity names the objective it practices, so you can line it up with your syllabus."),
      h("div", { class: "table-scroll" }, h("table", { class: "plan-table" },
        h("thead", {}, h("tr", {}, h("th", {}, "Activity"), h("th", {}, "Objective"), h("th", {}, "Skill"), h("th", {}, "Evidence of learning"))),
        h("tbody", {}, ...mapping.map((row) => h("tr", {}, ...row.map((c, i) => h("td", {}, i === 0 ? h("strong", {}, c) : c)))))))),

    h("div", { class: "two-col" },
      h("section", { class: "card" },
        h("h2", {}, "Safe for a classroom"),
        h("ul", { class: "plain-list" },
          h("li", {}, "Labs run in a simulated terminal in the browser. Nothing connects to real systems or your school network."),
          h("li", {}, "Addresses and accounts in the labs are made up, from ranges reserved for documentation."),
          h("li", {}, "The labs teach defense: finding and fixing problems, and investigating alerts."),
          h("li", {}, "This demo needs no account and saves nothing outside the browser tab."))),
      h("section", { class: "card" },
        h("h2", {}, "What students need"),
        h("ul", { class: "plain-list" },
          h("li", {}, "A computer with a current web browser."),
          h("li", {}, "No installs and no admin rights."),
          h("li", {}, "No prior Linux experience: every lab step says what to type and how to read the result.")),
        h("div", { class: "actions" }, h("a", { class: "btn primary", href: "../#join" }, "Join the waitlist"), h("a", { class: "btn", href: "../overview.html" }, "See what's inside")))));
}
