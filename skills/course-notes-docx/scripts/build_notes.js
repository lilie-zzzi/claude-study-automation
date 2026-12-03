/*
 * build_notes.js — renders a course-notes JSON file into the locked visual template.
 *
 * Usage:  node build_notes.js content.json "/mnt/user-data/outputs/Notes.docx"
 *
 * Inline markup inside any text string (nesting allowed):
 *   **bold**        key terms and conclusion sentences
 *   __underline__   qualifiers that must be read word-by-word
 *   ==highlight==   exam points and must-memorise sentences (fluorescent yellow)
 *
 * Block types accepted in content.blocks:
 *   { "type": "meta",    "text": "course | lecture | chapter" }
 *   { "type": "h1",      "text": "1. Decision Making" }
 *   { "type": "h2",      "text": "1.2 Strategic decision (战略决策) 定义句紧跟标题同一行。" }
 *   { "type": "p",       "text": "..." }
 *   { "type": "bullet",  "text": "..." }
 *   { "type": "num",     "text": "...", "list": "steps" }   // list = counter name, restarts per name
 *   { "type": "table",   "widths": [1560,2600,2600,2600], "rows": [[...header...],[...],[...]] }
 *   { "type": "formula", "symbolic": "A = B + C", "numeric": "A = 1 + 2 = 3" }
 *   { "type": "spacer" }
 * Table widths must sum to 9360 (US Letter minus 1" margins).
 */
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
} = require('docx');
const fs = require('fs');

const FONT = "Arimo";
const NAVY = "2F4858";   // Morandi blue, H1
const SLATE = "44586B";  // Morandi blue, H2
const RULE = "B7C4CE";
const GRID = "D3DCE3";
const HEADFILL = "E4EAEF";
const MUTED = "7C8C99";
const BODY_SIZE = 21;    // half-points => 10.5pt
const CONTENT_WIDTH = 9360;

// ---- inline markup -> runs (recursive so markers can nest) ----
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|__[^_]+__|==[^=]+==)/g;
  let last = 0, m;
  const plain = (t) => { if (t) out.push(new TextRun(Object.assign({ text: t, font: FONT, size: BODY_SIZE }, base))); };
  while ((m = re.exec(text)) !== null) {
    plain(text.slice(last, m.index));
    const tok = m[0], inner = tok.slice(2, -2);
    const extra = tok.startsWith('**') ? { bold: true }
                : tok.startsWith('__') ? { underline: {} }
                : { highlight: "yellow" };
    runs(inner, Object.assign({}, base, extra)).forEach(r => out.push(r));
    last = re.lastIndex;
  }
  plain(text.slice(last));
  return out;
}

const P = (text) => new Paragraph({
  children: runs(text),
  spacing: { before: 60, after: 100, line: 300 },
});

const META = (text) => new Paragraph({
  spacing: { after: 240 },
  children: [new TextRun({ text, font: FONT, size: 20, color: MUTED })],
});

const H1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 380, after: 160 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: RULE, space: 6 } },
  children: [new TextRun({ text, font: FONT, size: 30, bold: true, color: NAVY })],
});

const H2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 280, after: 110, line: 300 },
  children: runs(text, { bold: true, color: SLATE }).map(r => r),
});

// H2 runs need size 24; rebuild explicitly
const H2sized = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 280, after: 110, line: 300 },
  children: (() => {
    const re = /(\*\*[^*]+\*\*|__[^_]+__|==[^=]+==)/g;
    const out = []; let last = 0, m;
    const push = (t, extra) => { if (t) out.push(new TextRun(Object.assign({ text: t, font: FONT, size: 24, bold: true, color: SLATE }, extra))); };
    while ((m = re.exec(text)) !== null) {
      push(text.slice(last, m.index), {});
      const tok = m[0];
      if (tok.startsWith('__')) push(tok.slice(2, -2), { underline: {} });
      else if (tok.startsWith('==')) push(tok.slice(2, -2), { highlight: "yellow" });
      else push(tok.slice(2, -2), {});
      last = re.lastIndex;
    }
    push(text.slice(last), {});
    return out;
  })(),
});

const BUL = (text) => new Paragraph({
  numbering: { reference: "bullets", level: 0 },
  children: runs(text),
  spacing: { before: 30, after: 30, line: 290 },
});

const NUM = (text, ref) => new Paragraph({
  numbering: { reference: ref, level: 0 },
  children: runs(text),
  spacing: { before: 30, after: 30, line: 290 },
});

// formulas: own line, never inside a bullet; symbolic line then numeric line
const FORMULA = (t, first) => new Paragraph({
  spacing: { before: first ? 120 : 20, after: first ? 20 : 120, line: 290 },
  indent: { left: 240 },
  children: [new TextRun({ text: t, font: FONT, size: BODY_SIZE, bold: first, color: first ? "000000" : "3B4A56" })],
});

const SPACER = () => new Paragraph({ children: [], spacing: { after: 120 } });

function cell(text, width, opts = {}) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: opts.head ? { type: ShadingType.CLEAR, fill: HEADFILL, color: "auto" } : undefined,
    margins: { top: 80, bottom: 80, left: 110, right: 110 },
    children: [new Paragraph({
      spacing: { before: 20, after: 20, line: 280 },
      children: [new TextRun({
        text, font: FONT, size: 20,
        bold: !!opts.head || !!opts.firstCol,
        color: opts.head ? NAVY : "000000",
      })],
    })],
  });
}

function buildTable(widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  if (total !== CONTENT_WIDTH) console.warn(`  ! table widths sum to ${total}, expected ${CONTENT_WIDTH}`);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: RULE },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE },
      left: { style: BorderStyle.SINGLE, size: 4, color: RULE },
      right: { style: BorderStyle.SINGLE, size: 4, color: RULE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: GRID },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: GRID },
    },
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0,
      children: r.map((t, j) => cell(String(t), widths[j], { head: i === 0, firstCol: i > 0 && j === 0 })),
    })),
  });
}

// ---------------- main ----------------
const [, , contentPath, outPath] = process.argv;
if (!contentPath || !outPath) {
  console.error('Usage: node build_notes.js content.json /mnt/user-data/outputs/Notes.docx');
  process.exit(1);
}
const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
const listNames = new Set(['ordered']);
(content.blocks || []).forEach(b => { if (b.type === 'num') listNames.add(b.list || 'ordered'); });

const children = [];
for (const b of content.blocks) {
  switch (b.type) {
    case 'meta':    children.push(META(b.text)); break;
    case 'h1':      children.push(H1(b.text)); break;
    case 'h2':      children.push(H2sized(b.text)); break;
    case 'p':       children.push(P(b.text)); break;
    case 'bullet':  children.push(BUL(b.text)); break;
    case 'num':     children.push(NUM(b.text, b.list || 'ordered')); break;
    case 'table':   children.push(buildTable(b.widths, b.rows), SPACER()); break;
    case 'formula': children.push(FORMULA(b.symbolic, true), FORMULA(b.numeric, false)); break;
    case 'spacer':  children.push(SPACER()); break;
    default: throw new Error('unknown block type: ' + b.type);
  }
}

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: BODY_SIZE }, paragraph: { spacing: { line: 300 } } } } },
  numbering: {
    config: [
      ...[...listNames].map(ref => ({
        reference: ref,
        levels: [{ level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.START,
          style: { paragraph: { indent: { left: 520, hanging: 380 } } } }],
      })),
      {
        reference: "bullets",
        levels: [{ level: 0, format: "bullet", text: "\u2022", alignment: AlignmentType.START,
          style: { paragraph: { indent: { left: 460, hanging: 280 } } } }],
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
      },
    },
    children,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log('wrote ' + outPath);
});
