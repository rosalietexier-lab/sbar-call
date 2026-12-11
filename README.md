# SBAR Call

<img src="assets/logo.png" alt="SBAR Call logo" width="160">

Practice emergency SBAR calls with your own voice and get instant feedback.

- ▶ **Try it:** https://rosalietexier-lab.github.io/sbar-call/
- 🎬 **Demo video:** https://rosalietexier-lab.github.io/sbar-call/demo.mp4 (recorded with an early version)
- 🎤 **Pitch video:** https://rosalietexier-lab.github.io/sbar-call/pitch.mp4
- 📄 **Pitch deck (PDF):** [pitch.pdf](pitch.pdf)

> **Educational prototype.** SBAR Call is a practice tool for new midwives and nurses. It does not diagnose, treat or replace clinical judgment. All cases are fictional. Do not enter real patient information. Clinical content (case details, CTG levels, doctor replies, scoring rules) still needs review by qualified obstetric educators — see [docs/](docs/).

## About

### The problem and the idea

In an obstetric emergency, new staff must report fast and clearly. It is hard to practice that under real pressure.

- New midwives and nurses must call a doctor in an emergency
- They need to say the most dangerous fact first
- SBAR Call lets them practice this call alone, as many times as they like

### What is in the app now

Four scenario groups, 55 fictional cases in total, shown in random order (no repeats until every case in the group has been shown):

| Scenario | Cases | Examples |
|---|---|---|
| Postpartum hemorrhage | 16 | atony, laceration, retained placenta, previa, abruption, transfer, uterine rupture (Grade A) |
| Reading and reporting CTG | 22 | normal to Level 5 traces, cord prolapse, abruption; pick a level first, then report |
| Maternal deterioration | 9 | eclampsia, PE, peripartum cardiomyopathy, DVT, amniotic fluid embolism, sepsis, HELLP, Mg toxicity |
| Labor emergencies | 8 | shoulder dystocia, inversion, breech, arrest, transverse lie, epidural hypotension, meconium |

Mild and severe cases are mixed. A few night cases ask whether the call should wait until morning.

### How it works

1. Choose a scenario and read the patient chart (you can hide it and report from memory).
2. Tap to call the doctor, then speak your SBAR report (Web Speech API; works best in Chrome).
3. No microphone? Type your report in the backup text box, or insert a model or rambling example.
4. See your results:
   - **Priority** — were the required facts given, and did the most dangerous fact come first?
   - **Brevity** — filler words and length (target: about 30 seconds)
   - Missing information, an SBAR checklist, your transcript with key facts and fillers highlighted
   - For CTG, your level vs. the expected level, with a short explanation
   - The doctor's reply, which can be read aloud: a follow-up question if something is missing; for CTG, a challenge if the stated level does not fit; otherwise a case-specific reply (night cases reply differently). Replies are AI-written examples awaiting expert review — see [docs/doctor-replies-review.md](docs/doctor-replies-review.md)
5. Practice again with another case. Recent scores are kept in your browser.

Japanese and English, soft pink and cream design.

### How scoring works (and its limits)

Scoring is rule-based keyword matching (regular expressions per SBAR element), not AI. It can be fooled: for example it does not understand negation ("no decelerations" still counts as mentioning decelerations) and it cannot judge whether a recommendation is clinically right. Use the feedback as a prompt for reflection, not as a grade.

### What's next (ideas, not implemented)

- A doctor role played by AI with natural voice conversation and follow-up questions
- More specific educational feedback on each report

These would need a server-side component so that no API key is ever placed in the public code.

## For developers

- `index.html` — the whole app (HTML/CSS/JS in one file, no build step, no external requests)
- `tests/check-cases.js` — checks that every case's model report contains all required elements and leads with the most important fact
  - `node tests/check-cases.js` or, on macOS without Node, `osascript -l JavaScript tests/check-cases.js index.html`
- `docs/` — review notes for clinical content
  - [ctg-level-review.md](docs/ctg-level-review.md) — CTG answer levels checked against the JSOG 5-level classification (AI-assisted; some cases mismatch or cannot be decided from the chart, awaiting expert review)
  - [doctor-replies-review.md](docs/doctor-replies-review.md) — every doctor reply, as a checklist for reviewers
- `IDEA.md` — the original idea log (Japanese). `index.html` is the source of truth where they differ.

### Case data

Each scenario in `SCENES` has `elements` (SBAR items with a weight, `key` flag and ja/en regex) and `cases`. A case can set:

- `ok` — the doctor's reply when nothing is missing (otherwise the scenario default)
- `skip` — element ids not required for this case (when the chart does not give that information)
- `lead` — overrides the scenario's most important element; `null` turns off the order check (e.g. a normal trace)
- `night` — replies for night calls that could wait until morning
- CTG only: `k` (trace shape), `base` (baseline bpm), `low` (optional nadir bpm of a prolonged deceleration, default 74), `ci` (minutes between contractions, default 3; 0 = none, "irr" = irregular), `ans` (level 1–5), `why`

## How it was made

Built by shaping the idea together with AI (Claude) and publishing the AI-written code.
The full conversation is in [IDEA.md](IDEA.md) (Japanese).

## Files

- `index.html` — the app (a single self-contained file)
- `IDEA.md` — the idea log
- `tests/check-cases.js` — case data check
- `docs/` — clinical content review notes
- `pitch.pdf` — the pitch deck
- `assets/logo.png` — the logo
