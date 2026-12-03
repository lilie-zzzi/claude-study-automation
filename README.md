# claude-study-automation

AI workflows I built and use every week as a second-year Commerce student at McMaster (DeGroote), using **Claude Agent Skills** and **scheduled tasks**. They turn lecture slides into exam-ready notes, summarize each week's lectures, track deadlines across six courses, and triage my inbox every morning.

I'm not a software engineer. I'm a business student who wanted to spend less time organizing and more time understanding. Each workflow started as a repeated manual task. I wrote down exactly how I wanted it done, then kept refining the instructions after every real use.

## What's inside

| Workflow | Type | What it does |
|---|---|---|
| [`course-notes-docx`](skills/course-notes-docx/SKILL.md) | Agent Skill + Node.js script | Turns lecture slides or textbook chapters into a formatted Word revision document: definition → explanation → example, timeline tables, yellow-highlighted exam points, and a fixed "must-memorize" + "common traps" ending. |
| [`lecture-ppt-summary`](skills/lecture-ppt-summary/SKILL.md) | Agent Skill | Explains a week's lecture in plain language in chat, one point per line, with notes on how each idea connects to the previous and next weeks. |
| [Six-course daily digest](scheduled-tasks/course-daily-digest.md) | Scheduled task (weekdays) | Works out the current week from the run date and lists lecture content, tasks, quiz windows (with hours remaining) and every deadline in the next 14 days. |
| [Morning inbox triage](scheduled-tasks/inbox-triage.md) | Scheduled task (daily) | Sorts the last 24 hours of email into High / Medium / Low urgency and saves reply drafts for urgent items. It never sends anything. |

## How it works

```
Course outlines / slides / inbox
        │
        ▼
Instructions (SKILL.md or scheduled-task prompt)
  - exact output structure
  - rules learned from real use
  - "never invent data" guardrails
        │
        ▼
Claude runs the workflow  ──►  build_notes.js renders a locked .docx template
        │
        ▼
Notes I study from, a digest with deadlines, an inbox report with drafts I review
```

- **Skills** are folders of instructions (plus optional scripts) that Claude loads when a task matches. `course-notes-docx` separates content from formatting: Claude writes a `content.json`, and `scripts/build_notes.js` (using the `docx` npm package) renders it into a fixed visual template, so every chapter looks the same.
- **Scheduled tasks** run on their own on a schedule, with access to Gmail and Google Drive, and send me the result.

## What I learned designing these

- **Specific instructions beat clever prompts.** The biggest improvements came from rules like "one point per line, never join facts with a semicolon" and "a timeline table for anything involving timing". I wrote these after noticing what actually confused me when I studied.
- **Encode how you learn.** The notes skill has a section on how I learn. I understood annuity due only once I compared the summation index ranges (i = 1 to 5 vs. i = 0 to 4), so the skill now puts that comparison under every timeline.
- **Guardrails matter more than features.** The digest must write "TBD" rather than guess an exam date. Overdue items go on a separate line so they're never mistaken for upcoming ones. Inbox replies are drafts only, so a human always decides what gets sent.
- **Split content from presentation.** Letting the model write JSON and a script handle the formatting made the output consistent and easy to check.

## Try the notes renderer

```bash
cd skills/course-notes-docx
npm install docx
node scripts/build_notes.js examples/annuity_example.json "Annuity Notes.docx"
```

## Privacy

This repo contains no personal data: no emails, credentials or account IDs. The inbox prompt uses placeholders, and the digest shows the structure with one example course rather than my full schedule.

---

Huitong (Lilie) Zhang · Commerce, McMaster University
