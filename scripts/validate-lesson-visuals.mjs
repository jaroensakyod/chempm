import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE_DIR = path.join(ROOT, "content", "intake", "lessons");
const CONFIG_PATH = path.join(ROOT, "content", "unified", "lesson-visual-requirements.json");
const REPORT_PATH = path.join(ROOT, "content", "unified", "lesson-visual-audit-report.json");

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
const errors = [];
const warnings = [];
const lessons = [];

function sectionBodies(markdown) {
  const matches = [...markdown.matchAll(/^##\s+(.+)$/gm)];
  return matches.map((match, index) => ({
    index: index + 1,
    title: match[1].trim(),
    body: markdown.slice((match.index ?? 0) + match[0].length, matches[index + 1]?.index ?? markdown.length),
  }));
}

for (const [lessonId, plan] of Object.entries(config.lessons)) {
  const metadataFiles = fs.readdirSync(INTAKE_DIR).filter((name) => name.endsWith(".lesson.json"));
  const metadataFile = metadataFiles.find((name) => {
    const row = JSON.parse(fs.readFileSync(path.join(INTAKE_DIR, name), "utf8"));
    return row.lesson_id === lessonId;
  });
  if (!metadataFile) {
    errors.push(`${lessonId}: ไม่พบ metadata ของบทเรียน`);
    continue;
  }
  const metadata = JSON.parse(fs.readFileSync(path.join(INTAKE_DIR, metadataFile), "utf8"));
  const markdownPath = path.join(INTAKE_DIR, metadata.markdown_file);
  const sections = sectionBodies(fs.readFileSync(markdownPath, "utf8"));
  if (sections.length !== plan.sections.length) {
    errors.push(`${lessonId}: จำนวนหัวข้อจริง ${sections.length} ไม่ตรงกับแผนภาพ ${plan.sections.length}`);
  }

  const sectionResults = plan.sections.map((requirement) => {
    const section = sections[requirement.section - 1];
    const images = section ? [...section.body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)] : [];
    if (!section) return { ...requirement, status: "missing_section", images: [] };
    if (requirement.need === "required" && images.length === 0) {
      errors.push(`${lessonId} หัวข้อ ${requirement.section}: ต้องมีภาพ — ${requirement.reason}`);
    }
    if (requirement.asset && !images.some((match) => match[2] === requirement.asset)) {
      errors.push(`${lessonId} หัวข้อ ${requirement.section}: ไม่ได้อ้างภาพ ${requirement.asset}`);
    }
    for (const [, alt, source] of images) {
      if (alt.trim().length < 12) errors.push(`${lessonId} หัวข้อ ${requirement.section}: alt text สั้นเกินไป`);
      if (source.startsWith("/")) {
        const assetPath = path.join(ROOT, "public", source.replace(/^\//, ""));
        if (!fs.existsSync(assetPath)) errors.push(`${lessonId} หัวข้อ ${requirement.section}: ไม่พบไฟล์ ${source}`);
      } else {
        warnings.push(`${lessonId} หัวข้อ ${requirement.section}: ใช้ภาพภายนอก ${source} ต้องตรวจสิทธิ์ก่อนขาย`);
      }
    }
    return {
      section: requirement.section,
      title: section.title,
      need: requirement.need,
      reason: requirement.reason,
      image_count: images.length,
      assets: images.map((match) => match[2]),
      status: requirement.need === "required" && images.length === 0 ? "fail" : "pass",
    };
  });
  lessons.push({ lesson_id: lessonId, title: plan.title, sections: sectionResults });
}

const registered = new Set(Object.keys(config.lessons));
for (const file of fs.readdirSync(INTAKE_DIR).filter((name) => name.endsWith(".lesson.json"))) {
  const metadata = JSON.parse(fs.readFileSync(path.join(INTAKE_DIR, file), "utf8"));
  if (!metadata.visual_policy) errors.push(`${metadata.lesson_id}: metadata ยังไม่กำหนด visual_policy`);
  if (metadata.visual_policy === "required" && !registered.has(metadata.lesson_id)) {
    errors.push(`${metadata.lesson_id}: กำหนด visual_policy=required แต่ยังไม่มีแผนตัดสินใจภาพรายหัวข้อ`);
  } else if (!registered.has(metadata.lesson_id)) {
    warnings.push(`${metadata.lesson_id}: ยังไม่มีแผนตัดสินใจภาพรายหัวข้อ`);
  }
}

const report = {
  generated_at: new Date().toISOString(),
  policy: config.policy,
  summary: { lessons: lessons.length, errors: errors.length, warnings: warnings.length },
  lessons,
  errors,
  warnings,
};
fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + "\n", "utf8");

console.log(`ตรวจภาพบทเรียน ${lessons.length} บท — ${errors.length ? `ไม่ผ่าน ${errors.length} จุด` : "ผ่าน"}`);
for (const lesson of lessons) {
  const required = lesson.sections.filter((row) => row.need === "required").length;
  const supplied = lesson.sections.filter((row) => row.need === "required" && row.image_count > 0).length;
  console.log(`  ${lesson.lesson_id}: ภาพบังคับ ${supplied}/${required}`);
}
warnings.forEach((warning) => console.log(`คำเตือน: ${warning}`));
if (errors.length) {
  errors.forEach((error) => console.error(`ไม่ผ่าน: ${error}`));
  process.exit(1);
}
