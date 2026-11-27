// Demo content: a small sample of SudoStudy. One module (part of objective 4.5), four practice
// questions and six flashcards. The full app has every Security+ module, hundreds of questions and cards, and more labs.
// All wording is original SudoStudy content written from public NIST and MITRE ATT&CK sources.
export const demoModule = {
  "id": "identity-access-management",
  "title": "Identity and access management",
  "objectives": [
    "4.5"
  ],
  "steps": [
    {
      "id": "iam-sso",
      "mode": "lesson",
      "concept": "iam",
      "title": "SSO, federation and phishing-resistant authentication",
      "explanation": "Single sign-on (SSO) lets one sign-in unlock many applications. Federation extends that trust across organizations. SAML passes signed XML assertions and is common for enterprise web SSO. OAuth 2.0 is delegated authorization: an app gets a token to act on your behalf without learning your password. OpenID Connect adds an identity layer on top of OAuth so an app learns who you are. Kerberos is a ticket-based protocol used in directory domains; RADIUS and TACACS+ provide central AAA for network devices. Authentication factors are something you know (password), have (token, phone, smart card) and are (biometric), plus attributes such as location and behavior. Two secrets of the same factor, like a password and a PIN, are not multi-factor. MFA can be attacked by push bombing, and SMS codes can be relayed through a fake site. FIDO2 and WebAuthn authenticators tie their response to the real website's origin, so a look-alike site gets a useless response, which makes them phishing resistant. NIST guidance favors length and passphrases, screening against breached passwords, no forced periodic changes without evidence of compromise, no composition rules, and MFA.",
      "example": "A finance team uses an SSO portal with a hardware security key. An attacker sends a convincing fake login page. The key refuses to answer because the site's origin does not match, so the phishing attempt fails even though the user clicked.",
      "takeaway": "SSO reduces password sprawl. Phishing-resistant MFA stops the most common account takeovers.",
      "sources": [
        {
          "title": "NIST SP 800-63, Digital Identity Guidelines",
          "url": "https://pages.nist.gov/800-63-3/"
        },
        {
          "title": "W3C Web Authentication (WebAuthn) specification",
          "url": "https://www.w3.org/TR/webauthn-2/"
        }
      ]
    },
    {
      "id": "iam-oauth",
      "mode": "scenario",
      "concept": "iam",
      "title": "Which protocol",
      "prompt": "Which protocol gives an application a token to act on a user's behalf without revealing the user's password?",
      "choices": [
        {
          "id": "a",
          "text": "OAuth 2.0"
        },
        {
          "id": "b",
          "text": "RADIUS"
        },
        {
          "id": "c",
          "text": "ARP"
        },
        {
          "id": "d",
          "text": "SNMP"
        }
      ],
      "correct": "a",
      "explanation": "OAuth is delegated authorization. OpenID Connect adds identity on top of it.",
      "rationales": {
        "b": "RADIUS provides central AAA for network access.",
        "c": "ARP maps IP to MAC addresses.",
        "d": "SNMP manages devices."
      }
    },
    {
      "id": "iam-phish-resistant",
      "mode": "scenario",
      "concept": "iam",
      "title": "Strongest choice",
      "prompt": "Which MFA method resists phishing best?",
      "choices": [
        {
          "id": "a",
          "text": "A FIDO2 security key"
        },
        {
          "id": "b",
          "text": "An SMS code"
        },
        {
          "id": "c",
          "text": "A voice call code"
        },
        {
          "id": "d",
          "text": "A security question"
        }
      ],
      "correct": "a",
      "explanation": "FIDO2 binds responses to the site's origin, so look-alike sites get nothing useful.",
      "rationales": {
        "b": "SMS codes can be typed into a fake site and relayed.",
        "c": "Voice codes can be relayed too.",
        "d": "Answers can be researched or phished."
      }
    },
    {
      "id": "iam-factors",
      "mode": "sort",
      "concept": "iam",
      "title": "Which factor",
      "prompt": "Sort each item by authentication factor.",
      "explanation": "Know is memorized, have is a possession, are is a biometric trait.",
      "groups": [
        {
          "id": "know",
          "text": "Something you know"
        },
        {
          "id": "have",
          "text": "Something you have"
        },
        {
          "id": "are",
          "text": "Something you are"
        }
      ],
      "cards": [
        {
          "id": "c0",
          "text": "A passphrase",
          "group": "know"
        },
        {
          "id": "c1",
          "text": "A smart card",
          "group": "have"
        },
        {
          "id": "c2",
          "text": "A fingerprint",
          "group": "are"
        },
        {
          "id": "c3",
          "text": "A one-time code from an authenticator app",
          "group": "have"
        },
        {
          "id": "c4",
          "text": "A PIN",
          "group": "know"
        }
      ]
    },
    {
      "id": "accessmodels-models",
      "mode": "lesson",
      "concept": "accessmodels",
      "title": "Access control models and the lifecycle",
      "explanation": "Access control models differ in who decides. In discretionary access control (DAC) the owner of a resource grants access. In mandatory access control (MAC) the system enforces labels and users cannot change them. Role-based access control (RBAC) grants access by job role. Attribute-based access control (ABAC) decides from attributes of the user, the resource and the context, such as department, device health and time. Rule-based access control applies global rules such as time-of-day limits. The identity lifecycle covers provisioning when someone joins, assigning permissions by role, periodic access reviews, handling changes when roles move, and prompt de-provisioning when they leave. Automating the lifecycle prevents orphaned and over-privileged accounts. Separation of duties splits a sensitive task between people.",
      "example": "A nurse moves from the ER to billing. An access review notices she still has ER record access. Under RBAC her old role is removed and the billing role added, so permissions follow the job rather than accumulating.",
      "takeaway": "Pick the model by who decides, and keep access current with reviews and automation.",
      "sources": [
        {
          "title": "NIST SP 800-162, Guide to Attribute Based Access Control (ABAC)",
          "url": "https://csrc.nist.gov/pubs/sp/800/162/upd2/final"
        }
      ]
    },
    {
      "id": "accessmodels-model",
      "mode": "sort",
      "concept": "accessmodels",
      "title": "Name the model",
      "prompt": "Match each description to the access control model.",
      "explanation": "Owner decides in DAC, labels decide in MAC, roles in RBAC, attributes in ABAC.",
      "groups": [
        {
          "id": "dac",
          "text": "DAC"
        },
        {
          "id": "mac",
          "text": "MAC"
        },
        {
          "id": "rbac",
          "text": "RBAC"
        },
        {
          "id": "abac",
          "text": "ABAC"
        }
      ],
      "cards": [
        {
          "id": "c0",
          "text": "The file owner chooses who can read it",
          "group": "dac"
        },
        {
          "id": "c1",
          "text": "System labels such as Secret decide, and users cannot change them",
          "group": "mac"
        },
        {
          "id": "c2",
          "text": "Access is granted to the Payroll Clerk role",
          "group": "rbac"
        },
        {
          "id": "c3",
          "text": "Access depends on department, device health and time of day",
          "group": "abac"
        }
      ]
    },
    {
      "id": "accessmodels-review",
      "mode": "scenario",
      "concept": "accessmodels",
      "title": "Lifecycle",
      "prompt": "A user changed departments but kept all old permissions. Which process catches this?",
      "choices": [
        {
          "id": "a",
          "text": "Periodic access reviews"
        },
        {
          "id": "b",
          "text": "Disk defragmentation"
        },
        {
          "id": "c",
          "text": "Port scanning"
        },
        {
          "id": "d",
          "text": "Packet filtering"
        }
      ],
      "correct": "a",
      "explanation": "Access reviews and automated role changes remove permission creep.",
      "rationales": {
        "b": "Unrelated to permissions.",
        "c": "Unrelated to permissions.",
        "d": "Unrelated to permissions."
      }
    }
  ]
};

export const demoQuestions = [
  {
    "key": "zero-trust-model",
    "objective": "1.1",
    "stem": "A company stops trusting devices just because they are on the internal network. Every request is now checked against the user's identity, the device's health and the context of the request. Which model is it adopting?",
    "choices": [
      {
        "id": "a",
        "text": "Zero trust"
      },
      {
        "id": "b",
        "text": "Defense in depth"
      },
      {
        "id": "c",
        "text": "Perimeter-based trust"
      },
      {
        "id": "d",
        "text": "Separation of duties"
      }
    ],
    "correct": "a",
    "explanation": "Zero trust removes implicit trust based on network location and evaluates each request on its own, which is exactly what is described. Defense in depth means layering several controls; it does not by itself remove trust in the internal network. Perimeter-based trust is the old model being abandoned here. Separation of duties splits critical tasks between people and is unrelated to network trust.",
    "source": "NIST SP 800-207"
  },
  {
    "key": "password-storage",
    "objective": "1.3",
    "stem": "A developer must store user passwords so that no one, including a database administrator, can recover the original passwords. Which approach is best?",
    "choices": [
      {
        "id": "a",
        "text": "Encrypt them with AES-256 and keep the key on the same server"
      },
      {
        "id": "b",
        "text": "Hash them with a salted, deliberately slow password-hashing function"
      },
      {
        "id": "c",
        "text": "Base64-encode them"
      },
      {
        "id": "d",
        "text": "Hash them once with unsalted SHA-256"
      }
    ],
    "correct": "b",
    "explanation": "A salted, slow password-hashing function (a key derivation function such as PBKDF2) is one-way, and the salt and cost make offline guessing expensive. AES encryption is reversible, and with the key on the same server anyone who gets the server gets every password. Base64 is an encoding, not protection; anyone can decode it. Unsalted SHA-256 is one-way but fast and unsalted, so identical passwords share hashes and guessing is cheap.",
    "source": "NIST SP 800-63B"
  },
  {
    "key": "password-spraying-logs",
    "objective": "2.5",
    "stem": "Over ten minutes, the identity provider logs one failed login for each of 400 different accounts. Every attempt used the same password. Which attack is most likely?",
    "choices": [
      {
        "id": "a",
        "text": "Credential stuffing"
      },
      {
        "id": "b",
        "text": "Password spraying"
      },
      {
        "id": "c",
        "text": "Brute force against a single account"
      },
      {
        "id": "d",
        "text": "Pass-the-hash"
      }
    ],
    "correct": "b",
    "explanation": "One password tried once against many accounts is password spraying; it stays under per-account lockout limits. Credential stuffing replays leaked username and password pairs, so the passwords would differ per account. Brute force against one account would show many attempts on that single account. Pass-the-hash reuses a captured hash to authenticate and would not show up as a wave of failed password logins.",
    "source": "MITRE ATT&CK T1110.003"
  },
  {
    "key": "smishing",
    "objective": "2.3",
    "stem": "An employee gets a text message that claims to be from their bank and asks them to tap a link to 'verify' their account. What is this?",
    "choices": [
      {
        "id": "a",
        "text": "Smishing"
      },
      {
        "id": "b",
        "text": "Vishing"
      },
      {
        "id": "c",
        "text": "Whaling"
      },
      {
        "id": "d",
        "text": "Pharming"
      }
    ],
    "correct": "a",
    "explanation": "Smishing is phishing delivered by SMS text message. Vishing uses voice calls. Whaling is phishing aimed at senior executives; nothing here says the target is one. Pharming redirects users to a fake site by tampering with name resolution (such as DNS) rather than sending a lure.",
    "source": "MITRE ATT&CK T1566"
  }
];

export const demoCards = [
  {
    "key": "control-preventive-vs-detective",
    "objective": "1.1",
    "front": "What is the difference between a preventive control and a detective control?",
    "back": "A preventive control stops an event before it happens, such as a firewall rule that blocks a port. A detective control spots an event while it happens or afterwards, such as an IDS alert or a log review.",
    "source": "NIST CSF 2.0 (Protect and Detect functions)"
  },
  {
    "key": "cia-integrity-hash",
    "objective": "1.1",
    "front": "A file is published with its SHA-256 hash. Which part of the CIA triad does checking that hash support, and which parts does it not?",
    "back": "Integrity: a matching hash shows the file has not changed. It does nothing for confidentiality (the file is still readable) or availability (the file can still be deleted or made unreachable).",
    "source": "NIST SP 800-12r1; FIPS 180-4"
  },
  {
    "key": "symmetric-vs-asymmetric",
    "objective": "1.3",
    "front": "Symmetric vs asymmetric cryptography: which uses one shared key, and which is usually used to set up that key?",
    "back": "Symmetric algorithms such as AES use one shared secret key and are fast for bulk data. Asymmetric methods such as RSA or ECDH use a key pair and are usually used to establish or exchange the symmetric session key.",
    "source": "NIST SP 800-57 Part 1 Rev. 5"
  },
  {
    "key": "mfa-request-generation",
    "objective": "2.5",
    "front": "What is MFA request generation (also called MFA fatigue or push bombing)?",
    "back": "An attacker who already has a password triggers push prompts over and over, hoping the user approves one to make them stop. Number matching, rate limits and phishing-resistant MFA all reduce the risk.",
    "source": "MITRE ATT&CK T1621"
  },
  {
    "key": "password-spraying-indicator",
    "objective": "2.5",
    "front": "Hundreds of different accounts each show one failed login, all with the same password, from a small set of IP addresses. What attack does this suggest?",
    "back": "Password spraying: trying one or a few common passwords against many accounts, so no single account hits its lockout threshold.",
    "source": "MITRE ATT&CK T1110.003"
  },
  {
    "key": "rpo-vs-rto",
    "objective": "3.4",
    "front": "What is the difference between RPO and RTO?",
    "back": "RPO (recovery point objective) is the most data you can afford to lose, measured as time back to the last usable copy. RTO (recovery time objective) is the longest a system can be down before it must be restored.",
    "source": "NIST SP 800-34r1"
  }
];
