"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";

function chemistrySpeciesToTex(token: string): string {
  const normalized = token.replaceAll("−", "-");
  let base = normalized;
  let charge = "";
  const explicitCharge = normalized.match(/^(.*)\^(\d*)([+-])$/);
  if (explicitCharge) {
    [, base] = explicitCharge;
    charge = `${explicitCharge[2]}${explicitCharge[3]}`;
  } else {
    const implicitCharge = normalized.match(/^(.*?)(\d*)([+-])$/);
    if (implicitCharge) {
      const possibleBase = implicitCharge[1];
      const atoms = [...possibleBase.matchAll(/[A-Z][a-z]?/g)];
      base = possibleBase;
      charge = `${atoms.length === 1 ? implicitCharge[2] : ""}${implicitCharge[3]}`;
      if (atoms.length > 1 && implicitCharge[2]) base += implicitCharge[2];
    }
  }
  const formula = base.replace(/([A-Z][a-z]?)(\d+)/g, "$1_$2");
  return `\\mathrm{${formula}${charge ? `^{${charge}}` : ""}}`;
}

function mathifyPlainChemistry(segment: string): string {
  const tokens: string[] = [];
  const stash = (tex: string) => {
    const marker = `@@CHEM_MATH_${tokens.length}@@`;
    tokens.push(tex);
    return marker;
  };

  let value = segment
    .replace(/\[((?:[A-Z][a-z]?\d*)+(?:\^?\d*[+−-])?)\]/g, (_, species: string) => stash(`[${chemistrySpeciesToTex(species)}]`))
    .replace(/\b(pK[abw]|K[abw])\b/g, (symbol) => stash(symbol.startsWith("pK") ? `pK_{${symbol.at(-1)}}` : `K_{${symbol.at(-1)}}`))
    .replace(/\b(pOH|pH)\b/g, (symbol) => stash(`\\mathrm{${symbol}}`))
    .replace(/(?<![A-Za-z0-9])((?:[A-Z][a-z]?\d*)+(?:\^?\d*[+−-])?)(?![A-Za-z0-9])/g, (species) => {
      if (/^[A-Z]$/.test(species) || species === "M" || species === "L") return species;
      return stash(chemistrySpeciesToTex(species));
    });

  value = value.replace(/@@CHEM_MATH_(\d+)@@/g, (_, index: string) => `$${tokens[Number(index)]}$`);
  return value;
}

function formatSolutionMarkdown(source: string): string {
  const protectedMarkdown = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|!\[[^\]]*\]\([^)]+\)|\[[^\]]*\]\([^)]+\)|`[^`]*`)/g;
  const mathified = source
    .split(protectedMarkdown)
    .map((segment) => /^(?:\$|!\[|\[|`)/.test(segment) ? segment : mathifyPlainChemistry(segment))
    .join("");

  let value = mathified
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, math: string) => `$$\n${math.trim()}\n$$`)
    .replace(/[ \t]+(?=\*\*(?:หลักคิด|วิธีคิด|ขั้นที่\s*\d+|คำนวณ|ตรวจสอบ|ข้อควรระวัง|ระวัง|ตัวลวง|ตอบ))/g, "\n\n")
    .replace(/\s*;\s*/g, "\n\n");

  if (source.length >= 140) {
    value = value
      .replace(/[ \t]+(?=(?:หลัง(?:ผสม|อัด|ปฏิกิริยา)|ที่สมดุล|จากนั้น|จึง(?:ได้|มี)|ดังนั้น|เพราะ|ตั้ง(?=\s*\$)|รากที่|ตรวจแล้ว|ความเข้มข้นที่(?:ตก|เหลือ)|คูณ\s|ตัวลวง(?=\s|:)))/g, "\n\n")
      .replace(/[ \t]+(?=ดังนั้น[^\n]{0,45}(?:=|\$))/g, "\n\n");
  }
  return value.replace(/\n{3,}/g, "\n\n").trim();
}

// ย่อหน้าที่ hast (root/element/text) — พิมพ์แบบย่อ กันไม่ต้องพึ่ง @types/hast
type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
};

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

// จัดกล่องเน้นความสำคัญ (หลักคิด/ขั้นที่/ตรวจสอบ/ระวัง/ตอบ) จากรูปแบบ **ป้าย:** —
// ต้องคง logic เดียวกับ styleCallouts() ใน scripts/build-worksheet.mjs เสมอ (คนละ runtime
// พอร์ตแยกกันคนละไฟล์ เพราะไฟล์นั้นเป็น Node ESM script ส่วนนี้เป็น Next/TS component)
function calloutInfo(rawLabel: string): { cls: string; stepNum?: string } | null {
  const label = rawLabel.replace(/[:：]\s*$/, "").trim();
  if (label === "ตอบ") return { cls: "cal-answer" };
  const stepMatch = label.match(/^ขั้นที่\s*\d+/);
  if (stepMatch) return { cls: "cal-step", stepNum: label.match(/\d+/)?.[0] };
  if (/หลักคิด|วิธีคิด|หลักการ|นิยาม|สูตรลัด|วิธีจำ|เกร็ดเพิ่ม/.test(label)) {
    return { cls: "cal-info" };
  }
  if (/ตรวจสอบ|^ตรวจ|สรุป|สังเกต|ข้อสังเกต/.test(label)) return { cls: "cal-check" };
  if (/ระวัง|ตัวลวง/.test(label)) return { cls: "cal-warn" };
  return null;
}

function walk(node: HastNode) {
  for (const child of node.children ?? []) walk(child);
  if (node.type !== "element" || node.tagName !== "p") return;
  const first = node.children?.[0];
  if (!first || first.type !== "element" || first.tagName !== "strong") return;
  const label = textOf(first).trim();
  if (!label || label.length > 50) return;
  const info = calloutInfo(label);
  if (!info) return;
  node.tagName = "div";
  node.properties = { ...(node.properties ?? {}), className: ["cal", info.cls] };
  if (info.cls === "cal-step" && info.stepNum) {
    node.children!.unshift({
      type: "element",
      tagName: "span",
      properties: { className: ["step-badge"] },
      children: [{ type: "text", value: info.stepNum }],
    });
  }
}

function rehypeCallouts() {
  return (tree: HastNode) => walk(tree);
}

export function MathMarkdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const markdown = className?.split(/\s+/).includes("solution-body")
    ? formatSolutionMarkdown(children)
    : children;
  return (
    <div className={`md-body ${className ?? ""}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        rehypePlugins={[[rehypeKatex, { strict: false }], rehypeCallouts as any]}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
