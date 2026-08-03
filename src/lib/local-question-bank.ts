import fs from "node:fs";
import path from "node:path";
import masterData from "../../content/unified/master-chemistry-map.json";

export type LocalQuestion = {
  id: string;
  unitId: string;
  unitTitle: string;
  lessonId: string;
  subtopic: string;
  difficulty: number;
  stem: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

const units = masterData.units;
const unitByTopic = new Map(units.flatMap((unit) => unit.question_topics.map((topic) => [topic, unit] as const)));
const unitById = new Map(units.map((unit) => [unit.id, unit]));

export function loadLocalQuestionBank(): LocalQuestion[] {
  const root = process.cwd();
  const output: LocalQuestion[] = [];
  const seen = new Set<string>();
  function add(row: Record<string, unknown>, source: string, index: number, explicitUnit?: string) {
    const unit = explicitUnit ? unitById.get(explicitUnit) : unitByTopic.get(String(row.topic ?? ""));
    const stem = String(row.stem ?? "").trim();
    const choices = Array.isArray(row.choices) ? row.choices.map(String) : [];
    const correctIndex = Number(row.correct_index ?? -1);
    if (!unit || !stem || choices.length !== 4 || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) return;
    const key = `${unit.id}:${stem.toLowerCase().replace(/\s+/g, " ")}`;
    if (seen.has(key)) return;
    seen.add(key);
    output.push({
      id: String(row.id ?? `${source}:${index + 1}`), unitId: unit.id, unitTitle: unit.title,
      lessonId: unit.lesson_ids[0] ?? unit.id, subtopic: String(row.subtopic ?? row.blueprint_subtopic_id ?? "ทั่วไป"),
      difficulty: Math.max(1, Math.min(5, Number(row.difficulty ?? 1))), stem, choices, correctIndex,
      explanation: String(row.explanation ?? ""),
    });
  }
  const published = path.join(root, "content", "questions");
  for (const file of fs.readdirSync(published).filter((name) => name.endsWith(".json")).sort()) {
    const rows = JSON.parse(fs.readFileSync(path.join(published, file), "utf8")) as Array<Record<string, unknown>>;
    rows.forEach((row, index) => add(row, file, index));
  }
  const intake = path.join(root, "content", "intake");
  for (const file of fs.readdirSync(intake).filter((name) => name.endsWith(".intake.json")).sort()) {
    const payload = JSON.parse(fs.readFileSync(path.join(intake, file), "utf8")) as { questions?: Array<Record<string, unknown>> };
    (payload.questions ?? []).forEach((row, index) => add(row, file, index, String(row.unit_id ?? "")));
  }
  return output;
}

export function balancedQuestions(rows: LocalQuestion[], count: number, seed = 1) {
  const buckets = new Map<string, LocalQuestion[]>();
  for (const row of rows) {
    const bucket = buckets.get(row.subtopic) ?? [];
    bucket.push(row); buckets.set(row.subtopic, bucket);
  }
  const keys = [...buckets.keys()].sort();
  for (const bucket of buckets.values()) bucket.sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id));
  const output: LocalQuestion[] = [];
  for (let round = 0; output.length < count && [...buckets.values()].some((bucket) => round < bucket.length); round += 1) {
    for (let offset = 0; offset < keys.length && output.length < count; offset += 1) {
      const key = keys[(offset + seed) % keys.length];
      const row = buckets.get(key)?.[round];
      if (row) output.push(row);
    }
  }
  return output;
}

export function buildDiagnosticQuestions(perUnit = 2) {
  const bank = loadLocalQuestionBank();
  return units.flatMap((unit, unitIndex) => balancedQuestions(bank.filter((row) => row.unitId === unit.id), perUnit, unitIndex + 1));
}

export function buildPracticeQuestions(unitId: string, count = 20) {
  return balancedQuestions(loadLocalQuestionBank().filter((row) => row.unitId === unitId), count, 3);
}

export const learningUnits = units.map((unit, index) => ({ id: unit.id, title: unit.title, order: index + 1, lessonId: unit.lesson_ids[0] ?? unit.id }));
