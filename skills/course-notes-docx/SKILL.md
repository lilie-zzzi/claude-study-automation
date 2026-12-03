---
name: "course-notes-docx"
description: Turn lecture slides, PDFs, textbook chapters, or class materials into the user's personal exam-revision notes as a Word (.docx) file — Morandi-blue headings, Arimo, fluorescent-yellow exam-point highlighting, definition→explanation→example structure, and a fixed 必背清单 + 高频陷阱 ending. Use this skill whenever the user uploads course material and asks for notes, a summary, 笔记, 总结, "帮我 summary slides", "做成 docx", "按我的模板", "follow my note format", or asks to add a new chapter/lecture to notes they already have. Also use it when they ask for study notes without naming a format — this template is their default. Do NOT use for casual explanations they will only read in chat.
---

# Course Notes (docx)

Produces one revision document per lecture/chapter, written so the user never has to re-open the source slides. Everything in the source that is examinable must exist in the notes.

## Workflow

1. Read every page of the source material. Before writing, state in chat (2-4 sentences only) the single causal thread running through the material, i.e. how the topics connect from problem → why it arises → how it is solved → result. Do not list the deliverable's structure back to the user.
2. Check exam-scope markers: **blue slide titles = not examinable**. Omit that content entirely — never write "此处略". Tell the user explicitly in chat where the non-examinable range starts and ends. If nothing is blue, say so. Pure section-divider slides (title + logo only, no content) carry no knowledge points; skip them silently.
3. Write `content.json` (schema below) into the working directory.
4. Render: `node scripts/build_notes.js content.json "/mnt/user-data/outputs/<Course> <Lecture> Notes.docx"`
5. Verify by rendering to images and reading them (see Verify), then `present_files` the .docx.
6. In chat, report what changed or what was added, and flag any gap between the notes and the source. Do not restate the notes' content.

## Content rules

- **100% coverage.** Every knowledge point, term, figure label, glossary entry, and named example in the examinable range appears. Numbers and proper nouns are copied verbatim, never paraphrased.
- **Three beats per concept**: definition → explanation → example. The explanation says *how the conclusion is arrived at*, not just what to memorise. Plain language; assume zero prior knowledge.
- **One continuous argument**, not parallel unrelated entries. Each section opens by connecting to what came before (e.g. "上一节说 X 有用, 那它具体长什么样").
- **No references to the source's own geography.** Never write "slide 17", "第 14 页", "这份 slides 里", "原文给的". The reader has only these notes. Say the content directly. Figure numbers (Figure 1.1) and named sections (Glossary) are fine — those are labels the exam itself uses.
- **Surface reversals and easy-to-miss points actively**, e.g. a term that belongs to two categories at once, or wording that is deliberately weaker than expected (`good` vs `best`, `may prove to be` vs `is`).
- **No preamble, no process narration, no closing summary inside the document.** It starts at the content.

## How Lilie learns (apply to notes AND to follow-up explanations in chat)

These rules come from how she actually worked through Chapter 6 (annuity due) and how she rewrote the notes herself. Follow them whenever you teach her a new point, whether in the .docx or in a plain-text rewrite she will paste into her own doc.

1. **Timeline first, as a table.** Any concept that involves timing gets a timeline she can see: columns `t = 0, 1, 2, ...`, one row per scenario being compared, and a final column counting the payments (`共 5 笔`). In the .docx render it with a `table` block, never ASCII art. She called the timeline comparison the best part of an explanation and was annoyed when a rewrite dropped it — never cut it for brevity.
2. **Anchor to the summation index.** Her own breakthrough was reading the concept off the Σ range, e.g. `Ordinary 是 i = (1 to 5); Due 是 i = (0 to 4)`. Put that one-line index summary directly under the timeline, highlighted. Then derive the rule from the exponents, e.g. every term's exponent is 1 smaller → every term is × (1 + r) → the whole sum is × (1 + r).
3. **Prove with concrete numbers, then with exponents.** When she asks why, answer in two passes: (a) a small worked example carried line by line (e.g. 550.46 × 1.09 = 600.00 → 654.00 → ... → 846.95, so she sees the first multiplication just undoes the division); (b) the exponent bookkeeping (1.09⁻¹ × 1.09⁵ = 1.09⁴; net exponent = distance to the valuation date). Always end with a numeric check that the two routes give the same answer.
4. **Say what question the section answers.** Headings state the job of the section after an arrow, e.g. `3.3 Ordinary annuity vs. Annuity due → 要不要乘 (1 + r)`; `3.4 Same relationship, four variables → 公式要解哪个字母`. Definitions go as short `-` lines under the heading, not crammed into it.
5. **Relate each section to its neighbours.** She repeatedly asks how two sections differ (Topic 2 vs Topic 3; 3.3 vs 3.4). Open each section with one sentence placing it: special case of what, or which different question it answers.
6. **Pre-empt apparent contradictions.** When a new rule looks like it reverses an earlier one, name both and resolve them. Chapter 6 example: "往回搬 = 除 (1 + r)" vs "annuity due = 乘 (1 + r)". Resolution: moving the *same* cash flow to a different valuation date vs the cash flow *itself* happening one period earlier with the valuation date fixed — the single rule "离 valuation date 隔几期就除几次" covers both.
7. **Name the likely wrong reading explicitly.** State the misreading and correct it in one line, e.g. "不是多付一笔: 笔数一样, 每一笔少折现一次". Common ones: counting by "第几笔" instead of distance; thinking an earlier start adds a payment; confusing "the interest earned" with "the contribution".
8. **Keep prose lean, keep structure.** Her own rewrite cut long 辨析 paragraphs and long worked sums down to: purpose heading → definition lines → timeline table → highlighted index line → one short 解释 sentence ending in the formula → one-line eg → 识别信号词 → 考点. Detail belongs in tables, timelines and formulas; prose explains only the step that makes the conclusion follow.
9. **Plain-text requests.** When she asks for 纯文本 to paste into her doc: no markdown markers (`**`, `==`, `#`), formulas on their own lines, and give timelines in a form that survives pasting (a pipe/tab table she can convert, or a monospace block with a one-line note to set a monospace font).

## Language and punctuation

- Technical terms in English throughout; never mix mid-sentence. On first use a small Chinese gloss in parentheses is allowed, then never translated again.
- Half-width punctuation only: `. , : ?` — no `。，：？` in English sentences. Chinese connective prose uses `,` and `。` consistently with the rest of the document; do not switch styles mid-file.
- Colons are followed immediately by content on the same line — no line break, no blank line.
- Sequence: `→` or `⇒`. Contrast: a table, never a pile of long sentences.
- Bullets only when a list genuinely aids clarity; otherwise join with `;`.
- No emoji. No `#` level-one markdown headings or decorative heading styles.

## Fixed fields

Use these labels verbatim where they apply: `eg.` / `识别信号词:` / `辨析:` / `记:` / `考点:` / `(易出细节题)` / `(几乎必考)` / `答题模板`.

## Three levels of emphasis

| Marker | Meaning | Use for |
|---|---|---|
| `**bold**` | key term / conclusion sentence | term names, the one sentence that carries the point |
| `==highlight==` | fluorescent yellow | 考点 and must-memorise sentences only |
| `__underline__` | word-level qualifier | `不被要求`, `一定程度`, `可能`, `good` vs `best`, `may prove to be`, `not limited to` |

Markers nest: `==考点: 措辞是 find __good__ decisions==` renders as a highlighted sentence with `good` underlined inside it.

## Required ending

Every document ends with exactly two sections, in this order:

1. `N. 必背清单` — numbered, one item per line, verbatim definitions and fixed orderings.
2. `N+1. 高频陷阱` — numbered, each written as "正确说法: X。不要选 Y。"

Give these two their own `list` names in the JSON so their numbering restarts at 1.

## content.json schema

```json
{
  "blocks": [
    { "type": "meta",   "text": "Commerce 2DA3  |  Lecture 1.2  |  Chapter 1" },
    { "type": "h1",     "text": "1. Decision Making" },
    { "type": "h2",     "text": "3.3 Ordinary annuity vs. Annuity due → 要不要乘 (1 + r)" },
    { "type": "bullet", "text": "Ordinary annuity 的 payments occur __at the end of each period__;" },
    { "type": "p",      "text": "解释: ..." },
    { "type": "bullet", "text": "**Linear regression** (线性回归): ..." },
    { "type": "num",    "text": "Identify and define the problem.", "list": "steps" },
    { "type": "table",  "widths": [1560, 1200, 1200, 1200, 1200, 1200, 1200, 600],
                        "rows": [["","t = 0","t = 1","t = 2","t = 3","t = 4","t = 5",""],
                                 ["Ordinary","","1,000","1,000","1,000","1,000","1,000","共 5 笔"],
                                 ["Due","1,000","1,000","1,000","1,000","1,000","","共 5 笔"]] },
    { "type": "p",      "text": "==Ordinary 是 i = (1 to 5); Due 是 i = (0 to 4)==" },
    { "type": "table",  "widths": [1560, 2600, 2600, 2600],
                        "rows": [["属性","Strategic","Tactical","Operational"],
                                 ["决策者","Senior Management","Middle Management","Junior Management"]] },
    { "type": "formula","symbolic": "Budgeted Unit Product Cost = Direct Materials per Unit + Direct Labour per Unit + Manufacturing Overhead per Unit",
                        "numeric":  "Budgeted Unit Product Cost = (2 kg × $4/kg) + (2 labour hours × $10/hour) + (2 labour hours × $8/hour) = $8 + $20 + $16 = $44 per unit" },
    { "type": "spacer" }
  ]
}
```

Rules for the JSON:

- `h2` text is `N.M English term (中文) → 这一节回答的问题` (e.g. `3.3 Ordinary annuity vs. Annuity due → 要不要乘 (1 + r)`). Put the definition(s) as `bullet` blocks directly underneath, one per line.
- Table `widths` must sum to **9360** (US Letter, 1" margins). Row 0 is the header; column 0 of every other row renders bold automatically. A spacer is inserted after each table automatically.
- `num` blocks sharing a `list` value share one counter; a new `list` value restarts at 1. Use distinct names per list (`steps`, `mustknow`, `traps`).
- Formulas are their own block — never inside a bullet. Symbolic line first, numeric substitution directly underneath.

## Visual template (locked — do not improvise)

| Element | Spec |
|---|---|
| Font | Arimo, body 10.5pt, line spacing 1.25 |
| H1 | 15pt bold, `#2F4858`, bottom rule `#B7C4CE` |
| H2 | 12pt bold, `#44586B` |
| Highlight | Word `yellow` only — never a Morandi tint, it must be catchable at a glance |
| Table header | fill `#E4EAEF`, text `#2F4858` bold; grid `#D3DCE3`, outer `#B7C4CE` |
| Meta line | 10pt `#7C8C99`, top of page 1 |
| Page | US Letter, 1" margins |

## Verify before delivering

```bash
node scripts/build_notes.js content.json "/mnt/user-data/outputs/Notes.docx"
cp "/mnt/user-data/outputs/Notes.docx" out.docx
python /mnt/skills/public/docx/scripts/office/soffice.py --headless --convert-to pdf out.docx
pdftoppm -jpeg -r 80 out.pdf page
```

Then read the page images and check: no literal `<u>`, `**`, or `==` characters anywhere; underline and yellow highlight actually rendered; every numbered list restarts at 1; tables not clipped and columns aligned; no large blank gaps; content complete to the last line.

## Adding to existing notes

If the user supplies a previous .docx, read it with `pandoc -t markdown file.docx` first, keep its section numbering continuous, and rebuild the whole document from one `content.json` rather than appending — that keeps formatting identical across chapters.
