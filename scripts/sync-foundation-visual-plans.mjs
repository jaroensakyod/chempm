import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const intakeDir = path.join(root, "content", "intake", "lessons");
const configPath = path.join(root, "content", "unified", "lesson-visual-requirements.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const lessonIds = [
  "01-lab-basics",
  "02-atomic-structure",
  "03-periodic-table",
  "04-chemical-bonding",
  "05-mole-stoichiometry",
  "06-gases",
  "07-solutions",
  "08-solids-liquids",
  "15-thermochemistry",
  "21-thermodynamics-ii",
  "22-advanced-bonding",
  "23-aqueous-reactions",
  "24-inorganic-nomenclature",
  "25-advanced-solution-equilibria",
  "26-main-group-chemistry",
  "27-transition-metallurgy-band-theory",
  "28-crystallography-xray",
  "29-biochemical-stereochemistry",
  "30-matter-classification-properties",
  "31-wave-quantum-blackbody",
  "32-chemistry-toolkit-appendices"
];

function sectionsFrom(markdown) {
  const matches = [...markdown.matchAll(/^##\s+(.+)$/gm)];
  return matches.map((match, index) => ({
    title: match[1].trim(),
    body: markdown.slice((match.index ?? 0) + match[0].length, matches[index + 1]?.index ?? markdown.length)
  }));
}

for (const lessonId of lessonIds) {
  const metadataPath = path.join(intakeDir, `${lessonId}.lesson.json`);
  const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
  const markdown = fs.readFileSync(path.join(intakeDir, metadata.markdown_file), "utf8");
  const sections = sectionsFrom(markdown);

  config.lessons[lessonId] = {
    title: metadata.title,
    sections: sections.map((section, index) => {
      const images = [...section.body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1]);
      const isWritingSection = /Error log|สรุปสูตร|จุดที่เด็กพลาด/i.test(section.title);
      if (images.length > 0) {
        return {
          section: index + 1,
          need: "required",
          asset: images[0],
          reason: "ภาพต้นฉบับในหัวข้อนี้ช่วยเชื่อมโครงสร้างระดับอนุภาค กราฟ หรือขั้นตอนคำนวณกับข้อความโดยตรง"
        };
      }
      return {
        section: index + 1,
        need: isWritingSection ? "not_needed" : "recommended",
        asset: null,
        reason: isWritingSection
          ? "เก็บพื้นที่สำหรับการสรุป การวิเคราะห์ข้อผิด และแผนซ่อมความเข้าใจ"
          : "ข้อความ สมการ และตารางสื่อสารแกนหลักได้ก่อน และสามารถเพิ่มภาพต้นฉบับเมื่อทำ proof รายเล่ม"
      };
    })
  };
}

fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
console.log(`synced visual plans for ${lessonIds.length} lessons`);
