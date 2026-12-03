# Scheduled task: Morning inbox triage

**Schedule:** daily, 9:00 America/Toronto (paused during exam season)
**Connector:** Gmail
**Output:** a push/email report grouping the last 24 hours of mail into High / Medium / Low urgency, with reply drafts saved for High items.

## Why I built it

My inbox has a backlog of 20,000+ old unread messages, so important school and recruiting emails were getting buried. I wanted a short morning list of what actually needs me, not another full inbox.

## Design choices

- **Strict 24-hour scope** (`in:inbox newer_than:1d -in:sent`), so the backlog is never processed.
- **Reads the body, not just the snippet**, for anything ambiguous.
- **Clear urgency rules.** High = deadline today or passed, a direct question waiting on me, or an event today, from a real person. Newsletters and receipts are always Low.
- **Human in the loop.** Replies are saved as Gmail drafts only and never sent. I review and send them myself.
- **Report format from feedback:** no preamble or analysis, just the three urgency headers with one line per email.

## Prompt

```text
You are running the recurring morning "Inbox Triage" routine for <owner> (<owner-email>).
This is a fresh session with no memory of prior runs.

GOAL: Triage the emails that arrived in the inbox in roughly the last 24 hours, group them by
urgency, write a one-line summary of each, and draft replies (saved to Gmail Drafts, never sent)
for anything that genuinely needs a response today.

1. Search: in:inbox newer_than:1d -in:sent (pageSize up to 50). The account has a very large
   historical backlog, so scope strictly to the last ~24 hours.
2. For each thread, read enough of the body to understand it and whether a reply is expected.
3. Classify into exactly one bucket:
   - HIGH: explicit urgency, a deadline today or already passed, a direct question waiting on
     the owner, or a meeting/event today, from a real person (not a newsletter or notification).
   - MEDIUM: worth a response at some point, nothing time-critical.
   - LOW: no action needed (newsletters, receipts, promotions, automated notifications, CCs).
4. One line per thread: sender, subject, plain-language summary of the ask.
5. For every HIGH thread that needs a reply today, save a concise draft reply. Never send.
   If information is missing, draft a short holding reply instead of skipping.
6. Final report: total count, then High / Medium / Low sections, one line per email; mark
   "(draft reply ready in Gmail Drafts)" where drafted. Group low-value items tersely.

Do not ask clarifying questions; no one is watching this scheduled run.
```
