// Demo flashcards: six original cards written from public NIST and MITRE ATT&CK sources.
// The full app has hundreds of cards on an FSRS schedule.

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
