<p align="center"><img src="assets/banner.svg" alt="SudoStudy" width="100%"></p>

# SudoStudy

**Study cybersecurity by doing it.** SudoStudy is a hands-on cybersecurity platform for schools and computer science classrooms, starting with a full CompTIA Security+ track. Short lessons, spaced-repetition flashcards and practice questions sit next to guided labs in a simulated Linux terminal, so you practice the skill, not just the definition.

**[Try the live demo →](https://steven-t0764.github.io/sudostudy-demo/demo/)** · [Project page](https://steven-t0764.github.io/sudostudy-demo/)

> This is the public showcase. The full application is in active development in a private repository. The demo here is a small, separate build with sample content only.

## What's inside the full app

| | |
| --- | --- |
| **Security+ modules** | A module for every exam domain: short lessons with real-world examples, then activities (multiple choice, sorting, typed recall, permission scenarios). |
| **Spaced-repetition flashcards** | Cards scheduled with [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), so each card comes back right before you'd forget it. Includes an acronym drill. |
| **Adaptive practice** | Quick practice picks questions from what you've missed and haven't seen. Every answer explains why each option is right or wrong. Misses wait in Review mistakes. |
| **Mock exams** | Timed full, short and per-domain exams with a readiness estimate. |
| **Guided terminal labs** | A simulated Linux shell for SSH hardening, file permissions, service failures, packages with `apt-get`, and a free-roam terminal sandbox. |
| **SIEM investigations** | Triage alerts and search logs in a practice SIEM console: brute force, privilege escalation and more. |
| **Challenges** | Capture-the-flag style puzzles, a daily challenge, and a study streak. |
| **Career roadmaps** | Security Analyst, SOC Analyst and Cloud Security Engineer paths that link skills to labs. |
| **Private by design** | No ads, no tracking. Progress is stored in your browser, with a downloadable backup. |

## Screens

| | |
| --- | --- |
| ![Home](screenshots/home.png) | ![Security+ modules](screenshots/secplus-modules.png) |
| Home | Security+ modules |
| ![Flashcards](screenshots/flashcards.png) | ![Guided SSH lab](screenshots/lab-ssh.png) |
| Flashcards | Guided lab with a simulated terminal |
| ![SIEM console](screenshots/siem-console.png) | ![Challenges](screenshots/challenges.png) |
| SIEM investigation | Challenges and streak |

## The demo

The [demo](https://steven-t0764.github.io/sudostudy-demo/demo/) is plain HTML, CSS and JavaScript with no build step and no network calls. It includes:

It is laid out like the full app:

- **Learning path:** one sample module, *Identity and access management* (objective 4.5). Every check opens with a New topic intro and a "Learn this first" card, with the topic's lesson beside it. Check types: sorting, spot the issue, scenario, put in order and fill in.
- **Terminal lab:** *Fix file permissions*, two guided tasks beside a simulated shell (`ls -l`, `id`, `cat`, `sudo -u`, `chmod`, `chgrp`, `chown`), with a "? Commands" panel (this lab's commands and a Linux cheat sheet).
- **SOC lab:** *Password spray against the VPN*, a small Sudo SOC queue: alert queue, log search and a case workspace (guide, verdicts, lookups), then a scorecard and wrap-up questions.
- **Flashcards:** six cards with flip and retry.
- **For teachers:** what a class gets (planned features labeled Planned), a sample class period, and how each activity maps to objectives.

Run it locally by serving the folder, for example `python3 -m http.server`, then open http://localhost:8000.

## Roadmap

- [x] Study core: FSRS flashcards, adaptive practice, review of mistakes, notes, learner dashboard
- [x] Hands-on: guided Linux labs, terminal sandbox, SIEM investigations, challenges, career roadmaps, mock exams
- [ ] **Now:** polish Security+ (review every module and lab, grow the question bank and performance-based questions)
- [ ] Classroom tools: accounts, class codes and a teacher view
- [ ] More courses and certification tracks, built the same hands-on way

## Content and sources

All study content is original. It is written from public sources: NIST publications and MITRE ATT&CK®. Security+ objective numbers follow a provisional SY0-801 mapping and are not confirmed by CompTIA.

## Legal

SudoStudy is an independent study tool. It is not affiliated with, endorsed by, or sponsored by CompTIA. CompTIA and Security+ are trademarks of CompTIA, Inc.

ATT&CK® is a registered trademark of The MITRE Corporation. ATT&CK content is © The MITRE Corporation and is used under its terms of use.

© 2026 SudoStudy. All rights reserved. The code and content in this repository are shared for viewing only; no license is granted to copy, modify or redistribute them. See [NOTICE](NOTICE).
