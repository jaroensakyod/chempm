import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const scopePath = path.join(root, "content", "unified", "reference-chemistry-scope.json");
const reportPath = path.join(root, "content", "unified", "full-chemistry-coverage-audit.json");
const scope = JSON.parse(fs.readFileSync(scopePath, "utf8"));

const allowedStatuses = new Set(["covered", "partial", "missing"]);
const errors = [];
const warnings = [];
const sectionIds = [];
const mappedFiles = new Set();

if (scope.chapters.length !== scope.completion_target.reference_chapters) {
  errors.push(`chapter count ${scope.chapters.length} != ${scope.completion_target.reference_chapters}`);
}

for (const chapter of scope.chapters) {
  if (!allowedStatuses.has(chapter.status)) {
    errors.push(`chapter ${chapter.chapter}: invalid status ${chapter.status}`);
  }
  if (chapter.status === "covered" && chapter.gaps.length > 0) {
    errors.push(`chapter ${chapter.chapter}: covered chapter still has gaps`);
  }
  if (chapter.status !== "covered" && chapter.gaps.length === 0) {
    errors.push(`chapter ${chapter.chapter}: ${chapter.status} chapter has no actionable gaps`);
  }
  for (const section of chapter.sections) {
    const match = section.match(/^(\d+\.\d+)\s+/);
    if (!match) {
      errors.push(`chapter ${chapter.chapter}: malformed section ${section}`);
      continue;
    }
    if (Number(match[1].split(".")[0]) !== chapter.chapter) {
      errors.push(`chapter ${chapter.chapter}: section ${match[1]} belongs to another chapter`);
    }
    sectionIds.push(match[1]);
  }
  for (const relativePath of chapter.mapped_lessons) {
    mappedFiles.add(relativePath);
    if (!fs.existsSync(path.join(root, relativePath))) {
      errors.push(`chapter ${chapter.chapter}: mapped lesson missing: ${relativePath}`);
    }
  }
}

const uniqueSectionIds = new Set(sectionIds);
if (sectionIds.length !== scope.completion_target.reference_sections) {
  errors.push(`section count ${sectionIds.length} != ${scope.completion_target.reference_sections}`);
}
if (uniqueSectionIds.size !== sectionIds.length) {
  errors.push(`duplicate section IDs: ${sectionIds.length - uniqueSectionIds.size}`);
}
if (scope.appendices.length !== scope.completion_target.appendices) {
  errors.push(`appendix count ${scope.appendices.length} != ${scope.completion_target.appendices}`);
}

const volumeChapterIds = scope.volumes.flatMap((volume) => volume.chapters);
const uniqueVolumeChapterIds = new Set(volumeChapterIds);
if (volumeChapterIds.length !== 24 || uniqueVolumeChapterIds.size !== 24) {
  errors.push("volume chapter mapping must cover chapters 1-24 exactly once");
}
for (let chapter = 1; chapter <= 24; chapter += 1) {
  if (!uniqueVolumeChapterIds.has(chapter)) {
    errors.push(`chapter ${chapter} is not assigned to a volume`);
  }
}

const corpus = [...mappedFiles]
  .map((relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8"))
  .join("\n")
  .toLowerCase();

const evidenceChecks = [
  {
    id: "thermodynamics_ii",
    label: "เอนโทรปีและพลังงานอิสระกิบส์",
    patterns: [/เอนโทรปี|entropy/i, /พลังงานอิสระกิบส์|gibbs free energy|\\delta g/i],
    expected: "partial"
  },
  {
    id: "advanced_bonding",
    label: "VBT และ Molecular Orbital",
    patterns: [/valence bond theory|ทฤษฎีพันธะเวเลนซ์/i, /molecular orbital|mo theory/i],
    expected: "partial"
  },
  {
    id: "aqueous_ionic_equations",
    label: "สมการไอออนิกสุทธิและกฎการละลาย",
    patterns: [/สมการไอออนิกสุทธิ|net ionic/i, /กฎการละลาย|solubility rule/i],
    expected: "partial"
  },
  {
    id: "xray_crystallography",
    label: "ผลึกศาสตร์รังสีเอกซ์และกฎของ Bragg",
    patterns: [/x-ray crystallography|ผลึกศาสตร์รังสีเอกซ์/i, /bragg/i],
    expected: "partial"
  },
  {
    id: "main_group_13_16",
    label: "ปฏิกิริยา Main Group หมู่ 13-16",
    patterns: [/หมู่ 13/i, /หมู่ 14/i, /หมู่ 15/i, /หมู่ 16/i],
    expected: "partial"
  },
  {
    id: "biochemical_projections",
    label: "Fischer และ Haworth projections",
    patterns: [/fischer/i, /haworth/i],
    expected: "partial"
  }
].map((check) => {
  const matches = check.patterns.map((pattern) => pattern.test(corpus));
  return {
    id: check.id,
    label: check.label,
    expected_status: check.expected,
    pattern_hits: matches,
    all_patterns_present: matches.every(Boolean)
  };
});

for (const check of evidenceChecks) {
  if (check.expected_status === "missing" && check.all_patterns_present) {
    warnings.push(`${check.id}: keyword evidence now exists; re-review chapter status`);
  }
}

const statusCounts = scope.chapters.reduce(
  (counts, chapter) => {
    counts[chapter.status] += 1;
    return counts;
  },
  { covered: 0, partial: 0, missing: 0 }
);
const appendixStatusCounts = scope.appendices.reduce(
  (counts, appendix) => {
    counts[appendix.status] += 1;
    return counts;
  },
  { covered: 0, partial: 0, missing: 0 }
);

const report = {
  schema_version: "1.0.0",
  generated_at: new Date().toISOString(),
  pass: errors.length === 0,
  scope_locked: errors.length === 0,
  summary: {
    chapters: scope.chapters.length,
    sections: sectionIds.length,
    appendices: scope.appendices.length,
    volumes: scope.volumes.length,
    final_pdfs_planned: scope.completion_target.student_editions + scope.completion_target.tutor_editions,
    chapter_status: statusCounts,
    appendix_status: appendixStatusCounts,
    mapped_lesson_files: mappedFiles.size,
    actionable_gap_groups: scope.chapters.reduce((sum, chapter) => sum + chapter.gaps.length, 0),
    reference_asset_direct_reuse_allowed: false
  },
  priority_queue: [
    { priority: 1, chapter: 16, task: "สร้าง proof ของ Thermodynamics II ในบริบทเล่ม 3" },
    { priority: 2, chapter: 19, task: "สร้างคลังโจทย์ VBT/MO และตรวจบทเรียนรอบสอง" },
    { priority: 3, chapter: 4, task: "สร้างคลังโจทย์ปฏิกิริยาในน้ำและตรวจ proof เล่ม 1" },
    { priority: 4, chapter: 2, task: "สร้างคลังโจทย์การเรียกชื่อสารและตรวจศัพท์ใน proof เล่ม 1" },
    { priority: 5, chapter: 15, task: "สร้างคลังโจทย์สมดุลสารละลายขั้นสูงและตรวจ proof เล่ม 3" },
    { priority: 6, chapter: 18, task: "สร้างคลังโจทย์ Main Group และตรวจบทเรียนรอบสอง" },
    { priority: 7, chapter: 20, task: "สร้างคลังโจทย์โลหะแทรนซิชัน/Band theory และตรวจบทเรียนรอบสอง" },
    { priority: 8, chapter: 10, task: "สร้างคลังโจทย์ผลึกศาสตร์/X-ray และตรวจบทเรียนรอบสอง" },
    { priority: 9, chapter: 24, task: "สร้างคลังโจทย์สเตอริโอเคมีชีวโมเลกุลและตรวจบทเรียนรอบสอง" },
    { priority: 10, chapter: 1, task: "สร้างคลังโจทย์การจำแนกสสารและตรวจบทเรียนรอบสอง" },
    { priority: 11, chapter: 7, task: "สร้างคลังโจทย์คลื่น/ควอนตัมและตรวจบทเรียนรอบสอง" }
  ],
  evidence_checks: evidenceChecks,
  rights_gate: {
    reference_license: scope.generated_from.license,
    direct_copy_of_reference_text_tables_or_images: "blocked_without_separate_commercial_permission",
    approved_workflow: "original_text_original_questions_original_tables_original_visuals"
  },
  errors,
  warnings
};

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("full chemistry scope audit passed");
