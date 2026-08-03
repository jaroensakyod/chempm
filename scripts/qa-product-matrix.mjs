import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cases = [
  { preset: "daily-free", unit: "lab-basics", questions: 1, breadth: 1, lessons: false, responseTypes: { multiple_choice: 1 } },
  { preset: "lead-magnet", track: "posn_selection", questions: 5, breadth: 4, lessons: false, responseTypes: { multiple_choice: 5 } },
  { preset: "diagnostic-30", track: "posn_selection", questions: 30, breadth: 6, lessons: false, responseTypes: { multiple_choice: 30 } },
  { preset: "summary-sheet", unit: "atomic-structure", questions: 10, breadth: 1, lessons: true },
  { preset: "mini-course", unit: "chemical-bonding", questions: 30, breadth: 3, lessons: true },
  { preset: "topic-workbook", unit: "mole-stoichiometry", questions: 80, breadth: 6, lessons: true },
  { preset: "posn-selection-mock", track: "posn_selection", questions: 50, breadth: 8, lessons: false },
  { preset: "alevel-official-shape", track: "alevel", questions: 35, breadth: 10, lessons: false, responseTypes: { multiple_choice: 30, numeric: 5 }, choiceCounts: { 5: 30 }, difficulties: 5, sections: { "chemical-change": 16, "lab-calculation": 3, properties: 16 } },
  { preset: "nine-subject-official-shape", track: "nine_subject_chem", questions: 50, breadth: 13, lessons: false, responseTypes: { multiple_choice: 50 }, choiceCounts: { 5: 50 }, difficulties: 5, categories: { "acid-base": 4, "atom-periodic": 5, biomolecules: 3, bonding: 5, electrochemistry: 3, "element-compounds": 4, equilibrium: 4, industrial: 3, kinetics: 3, organic: 4, petroleum: 3, "states-gases": 4, stoichiometry: 5 } },
  { preset: "full-chapter-book", unit: "inorganic-advanced", questions: 150, breadth: 8, lessons: true },
];

function parse(output) {
  for (let index = output.lastIndexOf("{"); index >= 0; index = output.lastIndexOf("{", index - 1)) {
    try { return JSON.parse(output.slice(index)); } catch { /* continue */ }
  }
  throw new Error("builder output is not JSON");
}

const rows = [];
const errors = [];
for (const test of cases) {
  const args = [path.join(ROOT, "scripts", "build-polymers-complete.mjs"), "--preset", test.preset, "--seed", "2", "--dry-run"];
  if (test.track) args.push("--track", test.track); else args.push("--unit", test.unit);
  const result = spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (result.status !== 0) { errors.push(`${test.preset}: builder failed: ${result.stderr || result.stdout}`); continue; }
  const data = parse(result.stdout);
  if (data.questions !== test.questions) errors.push(`${test.preset}: expected ${test.questions}, found ${data.questions}`);
  if (test.lessons && data.sections < 1) errors.push(`${test.preset}: expected lesson sections`);
  if (!test.lessons && data.sections !== 0) errors.push(`${test.preset}: expected no lesson sections`);
  if (test.responseTypes && JSON.stringify(data.response_types) !== JSON.stringify(test.responseTypes)) errors.push(`${test.preset}: response types ${JSON.stringify(data.response_types)}`);
  if (test.choiceCounts && JSON.stringify(data.choice_counts) !== JSON.stringify(test.choiceCounts)) errors.push(`${test.preset}: choice counts ${JSON.stringify(data.choice_counts)}`);
  if (test.difficulties && data.coverage.difficulties.length !== test.difficulties) errors.push(`${test.preset}: difficulty coverage ${JSON.stringify(data.coverage.difficulties)}`);
  if (test.sections && JSON.stringify(data.coverage.exam_sections) !== JSON.stringify(test.sections)) errors.push(`${test.preset}: section quotas ${JSON.stringify(data.coverage.exam_sections)}`);
  if (test.categories && JSON.stringify(data.coverage.exam_categories) !== JSON.stringify(test.categories)) errors.push(`${test.preset}: category quotas ${JSON.stringify(data.coverage.exam_categories)}`);
  const actualBreadth = test.track ? data.coverage.units.length : data.coverage.subtopics.length;
  if (actualBreadth < test.breadth) errors.push(`${test.preset}: breadth ${actualBreadth}<${test.breadth}`);
  rows.push({ preset: test.preset, scope: data.scope, questions: data.questions, response_types: data.response_types, breadth: actualBreadth, sections: data.sections, available: data.available, passed: errors.every((error) => !error.startsWith(`${test.preset}:`)) });
}

const report = { generated_at: new Date().toISOString(), presets_tested: cases.length, passed: rows.filter((row) => row.passed).length, failed: errors.length, rows, errors };
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
