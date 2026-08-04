import fs from "node:fs";
import path from "node:path";
import { Document, Packer, Paragraph, TextRun, ImageRun, Header, BorderStyle, ShadingType } from "docx";
import sharp from "sharp";

const OUT_DIR = path.join(path.resolve(import.meta.dirname, ".."), "output", "sheets");

// ---------------------------------------------------------------- latex -> unicode

const SUBS = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎" };
const SUPS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾" };
const GREEK = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
  zeta: "ζ", eta: "η", theta: "θ", vartheta: "θ", iota: "ι", kappa: "κ",
  lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", omicron: "ο", pi: "π", rho: "ρ",
  sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ",
  Phi: "Φ", Psi: "Ψ", Omega: "Ω",
};
const SYMS = {
  times: "×", cdot: "·", pm: "±", mp: "∓",
  rightarrow: "→", leftarrow: "←", leftrightarrow: "↔",
  longrightarrow: "⟶", longleftarrow: "⟵", longleftrightarrow: "⟷",
  Longrightarrow: "⟹", Longleftarrow: "⟸",
  rightleftharpoons: "⇌", implies: "⇒", to: "→",
  approx: "≈", neq: "≠", leq: "≤", geq: "≥", ll: "≪", gg: "≫",
  infty: "∞", propto: "∝", partial: "∂", nabla: "∇", in: "∈", notin: "∉",
  subset: "⊂", subseteq: "⊆", cup: "∪", cap: "∩", sum: "∑", prod: "∏", int: "∫",
  degree: "°", circ: "°", angstrom: "Å", bullet: "•", dots: "…", ldots: "…", cdots: "⋯",
  therefore: "∴", because: "∵", equiv: "≡", cong: "≅", sim: "∼", simeq: "≃", hbar: "ℏ",
  oplus: "⊕", ominus: "⊖", otimes: "⊗", sqrt: "√",
};

function stripCmd(text, cmd) {
  const pattern = new RegExp("\\\\" + cmd + "\\{");
  const out = [];
  let i = 0;
  while (i < text.length) {
    const m = pattern.exec(text.slice(i));
    if (!m) { out.push(text.slice(i)); break; }
    const start = i + m.index;
    out.push(text.slice(i, start));
    let depth = 0;
    let j = start + m[0].length - 1; // position of '{'
    while (j < text.length) {
      if (text[j] === "{") depth += 1;
      else if (text[j] === "}") { depth -= 1; if (depth === 0) break; }
      j += 1;
    }
    out.push(text.slice(start + m[0].length, j));
    i = j + 1;
  }
  return out.join("");
}

function toSub(s) { return [...s].map((ch) => SUBS[ch] ?? ch).join(""); }
function toSup(s) { return [...s].map((ch) => SUPS[ch] ?? ch).join(""); }

export function latexToUnicode(text) {
  let t = String(text ?? "");
  t = t.replace(/\\\[/g, " ").replace(/\\\]/g, " ");
  t = t.replace(/\\\(/g, " ").replace(/\\\)/g, " ");
  t = t.replace(/\$\$/g, " ");
  t = t.replace(/\$/g, " ");
  t = t.replace(/\{,\}/g, ","); // thousands separator
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ""); // markdown images
  t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // links
  t = t.replace(/`/g, "");
  // x^{2} x_{i}
  t = t.replace(/\^\{([^{}]*)\}/g, (_, g) => toSup(g));
  t = t.replace(/_\{([^{}]*)\}/g, (_, g) => toSub(g));
  t = stripCmd(t, "ce");
  for (const cmd of ["mathrm", "text", "textrm", "mathbf", "mathit", "mathsf", "textbf", "rm", "it", "bf", "ce"]) {
    t = stripCmd(t, cmd);
  }
  t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `(${a})/(${b})`);
  t = t.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `(${a})/(${b})`);
  t = t.replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `(${a})/(${b})`);
  t = t.replace(/\\sqrt(?:\[[^\]]*\])?\{([^{}]*)\}/g, (_, g) => `√(${g})`);
  t = t.replace(/\^([0-9A-Za-z+\-])/g, (_, g) => toSup(g));
  t = t.replace(/_([0-9A-Za-z+\-])/g, (_, g) => toSub(g));
  // spacing commands (last alternative is a plain space, i.e. "\ ")
  t = t.replace(/\\(?:,|;|!|:|quad|qquad|enspace|hspace\{[^}]*\}|vspace\{[^}]*\}| )/g, " ");
  t = t.replace(/~/g, " ");
  t = t.replace(/\\\\/g, "\n");
  // \left/\right must not eat prefixes of \leftarrow/\rightarrow
  t = t.replace(/\\(?:left|right)(?![A-Za-z])/g, "");
  t = t.replace(/\\big[gl]?/g, "");
  t = t.replace(/\\Big/g, "");
  t = t.replace(/\\\{/g, "{").replace(/\\\}/g, "}").replace(/\\%/g, "%");
  t = t.replace(/\\&/g, "&").replace(/\\#/g, "#").replace(/\\_/g, "_");
  for (const [name, glyph] of Object.entries(SYMS)) t = t.replace(new RegExp("\\\\" + name + "\\b", "g"), glyph);
  for (const [name, glyph] of Object.entries(GREEK)) t = t.replace(new RegExp("\\\\" + name + "\\b", "g"), glyph);
  t = t.replace(/\\[a-zA-Z]+\*?/g, ""); // leftover control words
  t = t.replace(/[ \t]+/g, " ");
  t = t.replace(/ *\n */g, "\n");
  t = t.replace(/\*\*/g, "").replace(/__/g, "").replace(/\*/g, "");
  return t.trim();
}

function splitParagraphs(text) {
  return String(text ?? "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
}

// ---------------------------------------------------------------- document build

const LABELS = ["ก", "ข", "ค", "ง", "จ"];
const PAGE_W = 11906; // A4 in twips
const PAGE_H = 16838;
const MARGIN = { top: 736, right: 794, bottom: 736, left: 794 }; // ~13mm / 14mm

function answerText(question) {
  const rtype = String(question.response_type ?? "multiple_choice");
  if (rtype === "multiple_choice") {
    const ci = Number(question.correct_index);
    if (Number.isInteger(ci) && ci >= 0 && ci < LABELS.length) return LABELS[ci];
    return "—";
  }
  const answer = question.answer;
  if (!answer || typeof answer !== "object") return "";
  const value = String(answer.value ?? "").trim();
  const unit = String(answer.unit ?? "").trim();
  if (rtype === "numeric") return `${value} ${unit}`.trim();
  const explanation = String(question.explanation ?? "").trim();
  if (value && !explanation.startsWith(value)) return `${value} ${unit}`.trim();
  return "";
}

function paragraph({ text, runs, bold, color, size, indent, spacingAfter, borderBottom, keepNext, shading, box }) {
  const children = runs ?? [];
  if (text !== undefined) {
    children.push(new TextRun({ text, bold, color, size, font: "Tahoma" }));
  }
  const border = {};
  if (borderBottom) border.bottom = { color: "c7c3ba", space: 1, style: BorderStyle.SINGLE, size: 6 };
  if (box) {
    const edge = { color: "2D5B8F", space: 4, style: BorderStyle.SINGLE, size: 6 };
    if (box.top) border.top = edge;
    if (box.bottom) border.bottom = edge;
    border.left = edge;
    border.right = edge;
  }
  return new Paragraph({
    children,
    indent: indent ? { left: indent } : undefined,
    keepNext: keepNext ?? false,
    spacing: spacingAfter !== undefined ? { after: spacingAfter, line: 300, lineRule: "auto" } : undefined,
    border: Object.keys(border).length ? border : undefined,
    shading: shading ? { fill: shading, type: ShadingType.CLEAR, color: "auto" } : undefined,
  });
}

function buildDocument(payload) {
  const edition = String(payload.edition ?? "student");
  const title = String(payload.title ?? "ชีท");
  const writing = String(payload.writing_space ?? "standard");
  const questions = Array.isArray(payload.questions) ? payload.questions : [];
  const writingLines = writing === "generous" ? 3 : 2;

  const children = [];
  children.push(paragraph({
    runs: [
      new TextRun({ text: "CHEM P'M", bold: true, size: 34, color: "203B4D", font: "Tahoma" }),
      new TextRun({ text: `    ${title}`, bold: true, size: 30, color: "203B4D", font: "Tahoma" }),
    ],
    spacingAfter: 120,
  }));
  children.push(paragraph({
    text: edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู + เฉลยละเอียด",
    size: 18,
    color: "6D7478",
    spacingAfter: 200,
  }));
  children.push(paragraph({
    runs: [
      new TextRun({ text: "ชื่อ ", size: 22, font: "Tahoma" }),
      new TextRun({ text: "_".repeat(28), size: 22, font: "Tahoma" }),
      new TextRun({ text: "    วันที่ ", size: 22, font: "Tahoma" }),
      new TextRun({ text: "_".repeat(16), size: 22, font: "Tahoma" }),
    ],
    spacingAfter: 240,
  }));

  questions.forEach((question, index) => {
    const number = index + 1;
    children.push(paragraph({
      runs: [
        new TextRun({ text: `ข้อ ${number}`, bold: true, size: 30, color: "C86543", font: "Tahoma" }),
        new TextRun({ text: `    ${question.subtopic ?? ""} · ระดับ ${question.difficulty ?? "—"}`, size: 18, color: "6D7478", font: "Tahoma" }),
      ],
      spacingAfter: 80,
      keepNext: true,
    }));
    for (const p of splitParagraphs(latexToUnicode(question.stem))) {
      children.push(paragraph({ text: p, size: 22, spacingAfter: 80 }));
    }
    (Array.isArray(question.choices) ? question.choices : []).forEach((choice, ci) => {
      const label = ci < LABELS.length ? LABELS[ci] : `${ci + 1}.`;
      children.push(paragraph({
        runs: [
          new TextRun({ text: `${label}. `, bold: true, size: 22, color: "C86543", font: "Tahoma" }),
          new TextRun({ text: latexToUnicode(choice), size: 22, font: "Tahoma" }),
        ],
        indent: 360,
        spacingAfter: 40,
      }));
    });

    if (edition === "student") {
      children.push(paragraph({ text: "พื้นที่ทำโจทย์", size: 16, color: "6D7478", spacingAfter: 80 }));
      for (let i = 0; i < writingLines; i += 1) {
        children.push(paragraph({ text: " ", size: 22, spacingAfter: 300, borderBottom: true }));
      }
    } else {
      const answer = answerText(question);
      const answerPars = [];
      answerPars.push(paragraph({
        runs: [
          new TextRun({ text: "เฉลย  ", bold: true, size: 20, color: "FFFFFF", font: "Tahoma", shading: { fill: "2D5B8F", type: ShadingType.CLEAR, color: "auto" } }),
          new TextRun({ text: "คำตอบ: ", bold: true, size: 22, color: "2D5B8F", font: "Tahoma" }),
          new TextRun({ text: answer, bold: true, size: 22, color: "203B4D", font: "Tahoma" }),
        ],
        spacingAfter: 60,
        shading: "EAF2FA",
        box: { top: true },
      }));
      const explPars = splitParagraphs(latexToUnicode(question.explanation));
      if (!explPars.length) explPars.push("ใช้หลักการตามหัวข้อและตรวจหน่วยก่อนสรุปคำตอบ");
      explPars.forEach((p, index) => {
        answerPars.push(paragraph({
          text: p,
          size: 20,
          color: "203B4D",
          spacingAfter: index === explPars.length - 1 ? 40 : 60,
          shading: "EAF2FA",
          box: { bottom: index === explPars.length - 1 },
        }));
      });
      children.push(...answerPars);
    }
  });

  return { children };
}

async function buildWatermarkImage(text) {
  // A4 at 96 dpi: 794 x 1123 px; rotated centered text at ~9% opacity
  const width = 794;
  const height = 1123;
  const fontSize = Math.min(120, Math.max(48, 560 / Math.max(4, text.length) * 14));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        font-family="Tahoma, sans-serif" font-size="${fontSize}" font-weight="bold"
        fill="rgba(32,59,77,0.10)" transform="rotate(-30 ${width / 2} ${height / 2})">${escapeXml(text)}</text>
</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

async function buildDocx(payload, outPath) {
  const { children } = buildDocument(payload);
  const watermark = String(payload.watermark ?? "").trim();
  let header;
  if (watermark) {
    const png = await buildWatermarkImage(watermark);
    header = new Header({
      children: [
        new Paragraph({
          children: [
            new ImageRun({
              type: "png",
              data: png,
              transformation: { width: 794, height: 1123 },
              floating: {
                behindDocument: true,
                allowOverlap: true,
                horizontalPosition: { relative: "page", align: "center" },
                verticalPosition: { relative: "page", align: "center" },
              },
            }),
          ],
        }),
      ],
    });
  } else {
    header = new Header({ children: [new Paragraph({ children: [new TextRun({ text: " ", font: "Tahoma" })] })] });
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Tahoma", size: 22 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: MARGIN,
          },
        },
        headers: { default: header },
        children,
      },
    ],
  });
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  return { ok: true, file: path.relative(path.join(OUT_DIR, ".."), outPath), bytes: buffer.length };
}

const payloadPath = process.argv[2];
let outPath = path.join(OUT_DIR, path.basename(payloadPath).replace(/\.json$/, ".docx"));
const outFlag = process.argv.indexOf("--out");
if (outFlag !== -1 && process.argv[outFlag + 1]) outPath = process.argv[outFlag + 1];

const payload = JSON.parse(fs.readFileSync(payloadPath, "utf8"));
const result = await buildDocx(payload, outPath);
console.log(JSON.stringify(result));
