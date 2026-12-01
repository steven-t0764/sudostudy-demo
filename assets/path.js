// Demo learning path: one Security+ module sample (objective 4.5) in the same shape as the full app.
// Every check shows a "New topic" intro and a "Learn this first" teaching card above the task, with the
// topic's lesson beside it. Original wording written from the public sources listed on each topic.

const NIST_63B = { title: "NIST SP 800-63B-4, Authentication and Authenticator Management", url: "https://pages.nist.gov/800-63-4/sp800-63b.html" };
const OIDC = { title: "OpenID Connect Core 1.0", url: "https://openid.net/specs/openid-connect-core-1_0.html" };
const OAUTH = { title: "RFC 6749, The OAuth 2.0 Authorization Framework", url: "https://www.rfc-editor.org/rfc/rfc6749" };
const NIST_53 = { title: "NIST SP 800-53 Rev. 5 (AC-5 separation of duties, AC-6 least privilege)", url: "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final" };
const NIST_162 = { title: "NIST SP 800-162, Guide to Attribute Based Access Control", url: "https://csrc.nist.gov/pubs/sp/800/162/upd2/final" };
const ATTACK_MFA = { title: "MITRE ATT&CK T1621, Multi-Factor Authentication Request Generation", url: "https://attack.mitre.org/techniques/T1621/" };

export const pathModule = {
  title: "Identity and access management",
  meta: "Sample module · Domain 4 · Objective 4.5",
  summary: "Single sign-on and federation, phishing-resistant MFA, access control models and least privilege.",
  goals: [
    "Choose between SAML, OAuth 2.0, OpenID Connect and Kerberos for a sign-in problem.",
    "Judge a password policy against current NIST guidance, and pick phishing-resistant MFA.",
    "Pick the right access control model and spot privilege creep.",
  ],
};

/** The lesson shown beside every check of a topic. */
export const topics = {
  sso: {
    title: "SSO, federation and phishing-resistant authentication",
    intro: "Users shouldn't need a different password for every app, and apps shouldn't see passwords at all. Single sign-on centralizes sign-in, and phishing-resistant MFA protects that one sign-in.",
    goal: "Choose SSO, federation and MFA options, and judge a password policy against current NIST guidance.",
    keyIdeas: [
      ["SSO", "One sign-in unlocks many applications."],
      ["Federation", "Trust across organizations: a partner's staff sign in with their own identity provider."],
      ["SAML", "Signed XML assertions from an identity provider. Common for enterprise web SSO."],
      ["OAuth 2.0 vs OpenID Connect", "OAuth delegates authorization (an app acts for you). OIDC adds identity on top (the app learns who you are)."],
      ["Kerberos", "Ticket-based sign-in inside a directory domain such as Active Directory."],
      ["Phishing-resistant MFA", "FIDO2/WebAuthn keys bind their answer to the real site, so a lookalike site gets nothing it can reuse."],
      ["NIST password guidance", "Favor length, screen against breached passwords, allow password managers. No forced periodic changes and no composition rules."],
    ],
    traps: "Two things you know (a password and a PIN) are one factor, not two. OAuth on its own is not authentication.",
    sources: [NIST_63B, OAUTH, OIDC, ATTACK_MFA],
  },
  access: {
    title: "Access control models and least privilege",
    intro: "Once someone is signed in, the system still has to decide what they may touch. Access control models set who makes that decision, and least privilege keeps the answer small.",
    goal: "Pick the right access control model, and spot privilege creep and separation-of-duties gaps.",
    keyIdeas: [
      ["DAC", "Discretionary: the owner decides who gets access, like Linux file permissions."],
      ["MAC", "Mandatory: the system compares labels (Secret, Top Secret) with clearances. Users can't override it."],
      ["RBAC", "Role-based: permissions attach to job roles, and people get roles."],
      ["ABAC", "Attribute-based: rules weigh attributes of the user, resource and context (department, time, device)."],
      ["Least privilege", "Give only the access a job needs, for only as long as it's needed."],
      ["Privilege creep", "Access piles up as people change jobs. Access reviews catch it."],
      ["AAA", "Authentication proves who you are, authorization decides what you may do, accounting records what you did."],
    ],
    traps: "Rule-based access (a firewall rule list) is not the same as role-based. Identification (a username) comes before authentication.",
    sources: [NIST_53, NIST_162],
  },
};

/**
 * Steps. type: category (pick a group for each item), spot (tick the problems), mcq, order (put in order), fill (type the term).
 * Each has learn (title, paras, example), a task line, and its own explanation for feedback.
 */
export const pathSteps = [
  {
    id: "match-protocol", topic: "sso", type: "category", label: "Sorting round", title: "Match the protocol",
    learn: {
      title: "Identity protocols",
      paras: [
        "SAML passes signed XML assertions from an identity provider to an app, and is common for enterprise web single sign-on. OAuth 2.0 is delegated authorization: an app gets a token to act for you (for example, read your calendar) without ever seeing your password.",
        "OpenID Connect (OIDC) adds an identity layer on top of OAuth 2.0, so the app also learns who you are (\"Sign in with...\"). Kerberos is ticket-based sign-in inside a directory domain.",
      ],
      example: "A scheduling app asks to read your school calendar: that's OAuth. Signing in to the app \"with Google\" uses OIDC.",
    },
    task: "Match each description to SAML, OAuth 2.0, OpenID Connect or Kerberos.",
    groups: ["SAML", "OAuth 2.0", "OpenID Connect", "Kerberos"],
    items: [
      { text: "Signed XML assertions for enterprise web SSO", group: "SAML" },
      { text: "An app gets a token to act for you without your password", group: "OAuth 2.0" },
      { text: "Adds an identity layer so the app learns who you are", group: "OpenID Connect" },
      { text: "Ticket-based sign-in inside a directory domain", group: "Kerberos" },
    ],
    explain: "SAML is XML assertions, OAuth is delegated authorization, OIDC is identity on top of OAuth, and Kerberos uses tickets from a domain controller.",
  },
  {
    id: "spot-policy", topic: "sso", type: "spot", label: "Spot the issue", title: "Spot the outdated rules",
    learn: {
      title: "What NIST asks of passwords now",
      paras: [
        "NIST SP 800-63B-4 moved away from complexity rules. Forced changes every few months and \"must include a symbol\" rules push people to predictable patterns like Summer2026!, so verifiers shouldn't impose them.",
        "What helps instead: length (at least 15 characters when a password is the only factor), checking new passwords against lists of breached and common ones, and allowing paste so password managers work. Password hints are out, because they help attackers too.",
      ],
      example: "A district changes its rule from \"8 characters with a symbol, changed every 90 days\" to \"15 or more characters, checked against breached lists, changed only if there's a sign of compromise\".",
    },
    task: "This policy was written years ago. Tick every rule current NIST guidance says not to use.",
    items: [
      { text: "Passwords must be changed every 90 days", bad: true },
      { text: "Passwords must include an uppercase letter, a number and a symbol", bad: true },
      { text: "Users may set a password hint to help them remember", bad: true },
      { text: "New passwords are checked against a list of breached passwords", bad: false },
      { text: "Paste is allowed so password managers work", bad: false },
      { text: "Passwords used on their own must be at least 15 characters", bad: false },
    ],
    explain: "Periodic changes, composition rules and hints are the outdated three. Breach screening, allowing paste and a long minimum length are all current guidance.",
  },
  {
    id: "push-bombing", topic: "sso", type: "mcq", label: "Scenario", title: "Stop the push prompts",
    learn: {
      title: "Not all MFA resists phishing",
      paras: [
        "Push approvals and one-time codes still help, but an attacker who has a password can spam push prompts until a tired user taps Approve (MFA request generation), or relay a code typed into a fake site in real time.",
        "FIDO2/WebAuthn security keys and passkeys are phishing-resistant: the key signs a challenge tied to the real site's address, so a lookalike site can't collect anything reusable, and there's no prompt to approve by mistake.",
      ],
      example: "A user gets 30 push prompts at 2 a.m. and approves one to make them stop. With a security key there's nothing to approve.",
    },
    task: "Choose the control that best fixes this.",
    stem: "Several teachers report waves of MFA push prompts they didn't start, and one approved a prompt by mistake. The school also saw a fake sign-in page last month. Which change best addresses both problems?",
    choices: [
      { id: "a", text: "Move staff to FIDO2 security keys or passkeys", why: "" },
      { id: "b", text: "Switch push prompts to SMS codes", why: "SMS codes can still be typed into a fake site and relayed, and SIM swapping is another risk." },
      { id: "c", text: "Require a longer password", why: "The attacker already has the password. Length doesn't stop prompt spam or a fake site." },
      { id: "d", text: "Lock accounts after three failed passwords", why: "The password is right, so lockout never triggers." },
    ],
    correct: "a",
    explain: "Security keys and passkeys are phishing-resistant: nothing to approve by mistake and nothing a fake site can reuse.",
  },
  {
    id: "match-model", topic: "access", type: "category", label: "Sorting round", title: "Name the access model",
    learn: {
      title: "Who decides access?",
      paras: [
        "Discretionary access control (DAC) lets the owner decide, like a student sharing a document or Linux file permissions. Mandatory access control (MAC) compares labels with clearances, and users can't change it.",
        "Role-based access control (RBAC) attaches permissions to job roles. Attribute-based access control (ABAC) evaluates rules over attributes such as department, device and time of day.",
      ],
      example: "\"Teachers can edit grades\" is RBAC. \"Teachers can edit grades for their own sections, from a school device, during the term\" is ABAC.",
    },
    task: "Match each situation to DAC, MAC, RBAC or ABAC.",
    groups: ["DAC", "MAC", "RBAC", "ABAC"],
    items: [
      { text: "A file's owner runs chmod to let their group read it", group: "DAC" },
      { text: "A Secret document opens only for users with Secret clearance or higher", group: "MAC" },
      { text: "Everyone in the Counselor role can view student schedules", group: "RBAC" },
      { text: "Access is allowed only from a managed device during school hours", group: "ABAC" },
    ],
    explain: "Owner decides: DAC. Labels and clearances: MAC. Job role: RBAC. Rules over attributes like device and time: ABAC.",
  },
  {
    id: "order-aaa", topic: "access", type: "order", label: "Put in order", title: "Order a sign-in",
    learn: {
      title: "The steps behind every sign-in",
      paras: [
        "Identification is claiming an identity (typing a username). Authentication proves the claim (password plus a security key). Authorization decides what that identity may do. Accounting records what it did, so it can be reviewed later.",
        "The last three are often called AAA. RADIUS and TACACS+ are protocols that provide central AAA for networks and devices.",
      ],
      example: "A student types their ID, taps a passkey, gets read-only access to the class drive, and the drive logs which files they opened.",
    },
    task: "Put the steps in the order they happen.",
    items: ["Identification: the user enters a username", "Authentication: the user proves it with a password and a key", "Authorization: the system decides what the user may open", "Accounting: the system logs what the user did"],
    explain: "Claim, prove, permit, record. Identification, authentication, authorization, accounting.",
  },
  {
    id: "creep", topic: "access", type: "mcq", label: "Scenario", title: "The access that stayed",
    learn: {
      title: "Least privilege over time",
      paras: [
        "Least privilege means each account gets only the access its job needs. It drifts: when someone changes jobs, new access gets added but old access rarely gets removed. That build-up is privilege creep.",
        "Regular access reviews (managers confirm each person's access) and removing old roles when someone moves are the fixes. Separation of duties means no single person can finish a sensitive task alone.",
      ],
      example: "A teacher who moved from the business office still has payroll access a year later.",
    },
    task: "Name the problem.",
    stem: "An audit finds that a staff member who moved from the front office to the library still has rights to change student attendance records, a year after the move. What is this called?",
    choices: [
      { id: "a", text: "Separation of duties", why: "That's the control that splits sensitive tasks between people, not the problem found here." },
      { id: "b", text: "Privilege creep", why: "" },
      { id: "c", text: "Mandatory access control", why: "MAC is a model based on labels. Nothing here involves labels." },
      { id: "d", text: "Federation", why: "Federation is trust between organizations' sign-ins." },
    ],
    correct: "b",
    explain: "Old access that stays after a job change is privilege creep. A periodic access review would have caught it.",
  },
  {
    id: "fill-lp", topic: "access", type: "fill", label: "Fill in", title: "Name the principle",
    learn: {
      title: "Small access, short time",
      paras: [
        "The principle of least privilege appears in NIST SP 800-53 as control AC-6. It applies to people, service accounts and programs: a backup job needs to read files, not delete them.",
        "Just-in-time access goes further: admin rights are granted for a short window when needed, then removed automatically.",
      ],
      example: "A help desk tech gets admin rights on one laptop for 30 minutes to install software, then loses them.",
    },
    task: "Type the missing term.",
    prompt: "Giving each account only the access its job needs, and nothing more, is the principle of ______.",
    answers: ["least privilege", "least-privilege", "least privileges", "minimal privilege"],
    hint: "Two words. The first means \"smallest\".",
    explain: "Least privilege: the smallest set of rights that still lets the job get done.",
  },
];
