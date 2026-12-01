// Demo SOC lab: "Password spray against the VPN". One small, made-up shift written for the demo.
// Addresses come from the documentation ranges (RFC 5737) and 10.0.0.0/8, so none of them are real hosts.

const day = "2026-03-09";
const t = (hhmmss) => `${day}T${hhmmss}Z`;

const sprayUsers = ["aharris", "bnguyen", "cdavis", "dpatel", "ekim", "fortiz", "gwright", "hlee", "ijones", "mlopez", "nshah", "okeefe"];
const ATTACKER = "203.0.113.45";

function buildLogs() {
  const logs = [];
  // Normal morning: staff sign in from home and on site.
  const normal = [
    ["07:31:12", "aharris", "198.51.100.14", "vpn"], ["07:33:40", "gwright", "10.20.3.18", "mail"], ["07:36:05", "mlopez", "198.51.100.61", "vpn"],
    ["07:38:51", "hlee", "10.20.4.22", "mail"], ["07:44:27", "dpatel", "198.51.100.88", "vpn"], ["07:49:02", "nshah", "10.20.3.41", "mail"],
    ["08:01:16", "ekim", "198.51.100.30", "vpn"], ["08:04:44", "bnguyen", "10.20.4.9", "mail"],
  ];
  for (const [time, user, ip, service] of normal) logs.push({ time: t(time), source: "auth", event: "login_success", user, src_ip: ip, service });
  // Two ordinary typos.
  logs.push({ time: t("07:33:20"), source: "auth", event: "login_failed", user: "gwright", src_ip: "10.20.3.18", service: "mail", detail: "bad password" });
  logs.push({ time: t("07:44:10"), source: "auth", event: "login_failed", user: "dpatel", src_ip: "198.51.100.88", service: "vpn", detail: "bad password" });

  // The false alarm: a helpdesk reset, then a phone that still has the old password.
  logs.push({ time: t("07:40:03"), source: "helpdesk", event: "password_reset", user: "jchen", detail: "Ticket HD-1042: teacher locked out, password reset by helpdesk" });
  ["07:41:10", "07:43:12", "07:45:15", "07:46:58", "07:49:30", "07:52:02"].forEach((time) =>
    logs.push({ time: t(time), source: "auth", event: "login_failed", user: "jchen", src_ip: "198.51.100.23", service: "mail", detail: "bad password (old password)" }));
  logs.push({ time: t("07:55:41"), source: "auth", event: "login_success", user: "jchen", src_ip: "198.51.100.23", service: "mail" });

  // The spray: one outside address, a few tries against many accounts.
  let s = 52 * 60 + 4; // 07:52:04
  for (let round = 0; round < 3; round++) {
    for (const user of sprayUsers) {
      const hh = 7, mm = Math.floor(s / 60) % 60, ss = s % 60;
      logs.push({ time: t(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`), source: "auth", event: "login_failed", user, src_ip: ATTACKER, service: "vpn", detail: "bad password" });
      s += 9;
    }
  }
  // It worked once.
  logs.push({ time: t("07:59:10"), source: "auth", event: "login_success", user: "mlopez", src_ip: ATTACKER, service: "vpn", assigned_ip: "10.20.8.77" });
  // What the attacker did next, from the VPN address.
  logs.push({ time: t("08:02:31"), source: "fileserver", event: "file_read", user: "mlopez", src_ip: "10.20.8.77", detail: "\\\\fs01\\business\\vendor-payments.xlsx" });
  logs.push({ time: t("08:03:05"), source: "fileserver", event: "file_read", user: "mlopez", src_ip: "10.20.8.77", detail: "\\\\fs01\\business\\staff-directory.csv" });
  logs.push({ time: t("08:05:48"), source: "mail", event: "rule_created", user: "mlopez", src_ip: "10.20.8.77", detail: "Inbox rule: move mail containing \"invoice\" to RSS Feeds" });

  return logs.sort((a, b) => a.time.localeCompare(b.time));
}

export const logs = buildLogs();
export const fields = ["time", "source", "event", "user", "src_ip", "service", "assigned_ip", "detail"];

export const alerts = [
  { id: "A-101", time: t("07:52:05"), severity: "Medium", title: "Repeated failed sign-ins for one account", summary: "user jchen · 6 failures in 11 minutes · mail", pivot: "user:jchen", answer: { verdict: "close", reason: "reset" } },
  { id: "A-102", time: t("07:58:40"), severity: "High", title: "Failed sign-ins from one source above threshold", summary: `src_ip ${ATTACKER} · 36 failures · vpn`, pivot: `src_ip:${ATTACKER}`, answer: { verdict: "escalate", reason: "spray" } },
  { id: "A-103", time: t("07:59:12"), severity: "High", title: "Sign-in from an address new to this account", summary: `user mlopez · ${ATTACKER} · vpn`, pivot: "user:mlopez", answer: { verdict: "escalate", reason: "success" } },
];

export const reasons = [
  { id: "spray", text: "Password spraying: one outside address trying a few passwords against many accounts" },
  { id: "success", text: "A sign-in from the spraying address succeeded, so the account is compromised" },
  { id: "reset", text: "A device still using the old password after a helpdesk reset" },
  { id: "normal", text: "Normal sign-in from the user's usual address" },
];

export const lookups = {
  [ATTACKER]: { kind: "IP address", lines: ["Hosting provider, not a school or home internet address", "Never seen before in this school's logs", "Listed on a (made-up) public abuse feed for VPN password attacks"] },
  "198.51.100.23": { kind: "IP address", lines: ["Residential internet provider", "jchen's usual address: 41 sign-ins in the last 30 days"] },
  "198.51.100.61": { kind: "IP address", lines: ["Residential internet provider", "mlopez's usual address: 37 sign-ins in the last 30 days"] },
  jchen: { kind: "Account", lines: ["Jordan Chen, math teacher", "Usually signs in from 198.51.100.23 (home) and 10.20.x.x (school)", "Password reset by helpdesk at 07:40 (ticket HD-1042)"] },
  mlopez: { kind: "Account", lines: ["Maria Lopez, business office", "Usually signs in from 198.51.100.61 (home) and 10.20.x.x (school)", "Has access to vendor payment files"] },
};

/** The searches this lab teaches, shown in the Guide tab with what each asks and how to read the answer. */
export const guideSearches = [
  { q: "event:login_failed | count by src_ip", asks: "How many failed sign-ins came from each address.", read: "One address far above the rest is the guesser. A handful from an address is normal typing." },
  { q: `src_ip:${ATTACKER} | count by user`, asks: "Which accounts that address tried.", read: "Many accounts with a few tries each is password spraying. One account with many tries is brute force." },
  { q: `src_ip:${ATTACKER} event:login_success`, asks: "Did any guess work?", read: "Any row here means the attacker is signed in. The assigned_ip is their address inside the network." },
  { q: "user:mlopez", asks: "Everything that account did today.", read: "Look after 07:59 for actions from the VPN address: files read, mail rules created." },
  { q: "user:jchen", asks: "Everything about jchen, including helpdesk tickets.", read: "Failures right after a password reset, from the user's usual address, point to a device with the old password." },
];

/** Evidence the scorecard looks for, matched against the searches the learner ran. */
export const evidence = [
  { id: "count", label: "Counted failures per source address", test: (q) => /event:login_failed/.test(q) && /count by src_ip/.test(q) },
  { id: "users", label: "Checked how many accounts the address tried", test: (q) => q.includes(ATTACKER) && /count by user/.test(q) },
  { id: "success", label: "Checked whether the spraying address got in", test: (q) => q.includes(ATTACKER) && /login_success/.test(q) },
  { id: "after", label: "Looked at what the compromised account did next", test: (q) => /user:mlopez/.test(q) && !/login_failed/.test(q) },
  { id: "reset", label: "Found the helpdesk reset behind the false alarm", test: (q) => /user:jchen/.test(q) || /password_reset|source:helpdesk/.test(q) },
];

export const wrapUp = [
  { id: "tech", prompt: "Which MITRE ATT&CK technique matches alert A-102?", choices: ["T1110.001 Password Guessing", "T1110.003 Password Spraying", "T1621 MFA Request Generation", "T1566 Phishing"], answer: 1, explain: "A few passwords against many accounts is Password Spraying (T1110.003). Guessing is many passwords against one account." },
  { id: "first", prompt: "What should happen to mlopez's account first?", choices: ["Wait for more alerts", "Disable it, end its sessions and reset the password", "Email Maria to ask if it was her", "Delete the inbox rule only"], answer: 1, explain: "Contain first: cut the attacker's session and change the password. Then remove the inbox rule and check the files read." },
  { id: "tune", prompt: "Which log proved A-101 was a false alarm?", choices: ["The firewall log", "The helpdesk ticket log", "The file server log", "There was none; it was a guess"], answer: 1, explain: "The helpdesk reset at 07:40, followed by failures from jchen's usual address, explains the alert." },
];

export const socSources = [
  { title: "MITRE ATT&CK T1110.003, Brute Force: Password Spraying", url: "https://attack.mitre.org/techniques/T1110/003/" },
  { title: "NIST SP 800-61 Rev. 3, Incident Response Recommendations", url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final" },
  { title: "RFC 5737, IPv4 Address Blocks Reserved for Documentation", url: "https://www.rfc-editor.org/rfc/rfc5737" },
];

/**
 * Runs a search. Syntax: space-separated terms, then an optional "| count by FIELD".
 * A term is field:value (value may end in * for a prefix match) or a bare word matched against every field.
 */
export function search(query) {
  const [filterPart, ...pipes] = query.split("|").map((p) => p.trim());
  const terms = filterPart ? filterPart.split(/\s+/).filter(Boolean) : [];
  const unknown = [];
  const tests = terms.map((term) => {
    const i = term.indexOf(":");
    if (i > 0) {
      const field = term.slice(0, i).toLowerCase();
      const raw = term.slice(i + 1).toLowerCase();
      if (!fields.includes(field)) unknown.push(field);
      const prefix = raw.endsWith("*");
      const want = prefix ? raw.slice(0, -1) : raw;
      return (row) => { const v = String(row[field] ?? "").toLowerCase(); return prefix ? v.startsWith(want) : v === want; };
    }
    const word = term.toLowerCase();
    return (row) => fields.some((f) => String(row[f] ?? "").toLowerCase().includes(word));
  });
  if (unknown.length) return { error: `Unknown field: ${unknown.join(", ")}. Fields: ${fields.join(", ")}.` };
  const rows = logs.filter((row) => tests.every((test) => test(row)));
  for (const pipe of pipes) {
    const m = /^count by (\w+)$/i.exec(pipe);
    if (!m) return { error: `Unknown command after |: "${pipe}". Try: count by src_ip` };
    const field = m[1].toLowerCase();
    if (!fields.includes(field)) return { error: `Unknown field: ${field}.` };
    const counts = new Map();
    for (const row of rows) { const k = row[field] ?? "(none)"; counts.set(k, (counts.get(k) || 0) + 1); }
    return { count: field, rows: [...counts.entries()].sort((a, b) => b[1] - a[1]) };
  }
  return { rows };
}
