import fs from "node:fs";
import path from "node:path";
import blueprintData from "../../content/unified/admission-exam-blueprints.json";
import masterData from "../../content/unified/master-chemistry-map.json";

export type MockExamId = "alevel" | "nine_subject_chem";

export type MockExamQuestion = {
  id: string;
  unitId: string;
  unitTitle: string;
  sectionId: string;
  sectionLabel: string;
  subtopic: string;
  difficulty: number;
  responseType: "multiple_choice" | "numeric";
  stem: string;
  choices?: string[];
  correctIndex?: number;
  numericAnswer?: { value: number; tolerance: number; unit: string };
  explanation: string;
};

export type MockExam = {
  id: MockExamId;
  label: string;
  durationMinutes: number;
  totalQuestions: number;
  sourceLabel: string;
  sourceUrl: string;
  questions: MockExamQuestion[];
};

type RawQuestion = Record<string, unknown>;
type ExamBlueprint = {
  id: MockExamId;
  label: string;
  duration_minutes: number;
  total_questions: number;
  source: { publisher: string; url: string };
  sections?: ExamSection[];
  categories?: ExamSection[];
};
type ExamSection = { id: string; label: string; mock_quota: number; units: string[] };

const unitTitle = new Map(masterData.units.map((unit) => [unit.id, unit.title] as const));

function approvedIntakeQuestions(): RawQuestion[] {
  const intakeDir = path.join(process.cwd(), "content", "intake");
  return fs.readdirSync(intakeDir)
    .filter((name) => name.endsWith(".intake.json"))
    .sort()
    .flatMap((name) => {
      const payload = JSON.parse(fs.readFileSync(path.join(intakeDir, name), "utf8")) as { questions?: RawQuestion[] };
      return payload.questions ?? [];
    });
}

function rotate<T>(rows: T[], offset: number) {
  if (!rows.length) return rows;
  const start = ((offset % rows.length) + rows.length) % rows.length;
  return [...rows.slice(start), ...rows.slice(0, start)];
}

function balancedPick(rows: RawQuestion[], count: number, seed: number, used: Set<string>) {
  const candidates = rows
    .filter((row) => !used.has(String(row.id)))
    .sort((a, b) => Number(a.difficulty ?? 1) - Number(b.difficulty ?? 1) || String(a.id).localeCompare(String(b.id)));
  const buckets = new Map<string, RawQuestion[]>();
  for (const row of candidates) {
    const key = `${String(row.unit_id)}:${String(row.blueprint_subtopic_id ?? row.subtopic ?? "general")}`;
    const bucket = buckets.get(key) ?? [];
    bucket.push(row);
    buckets.set(key, bucket);
  }
  const keys = rotate([...buckets.keys()].sort(), seed);
  const output: RawQuestion[] = [];
  for (let round = 0; output.length < count && keys.some((key) => round < (buckets.get(key)?.length ?? 0)); round += 1) {
    for (const key of keys) {
      const row = buckets.get(key)?.[round];
      if (!row) continue;
      output.push(row);
      used.add(String(row.id));
      if (output.length === count) break;
    }
  }
  return output;
}

function normalize(row: RawQuestion, section: ExamSection): MockExamQuestion {
  const responseType = row.response_type === "numeric" ? "numeric" : "multiple_choice";
  const answer = (row.answer ?? {}) as Record<string, unknown>;
  return {
    id: String(row.id),
    unitId: String(row.unit_id),
    unitTitle: unitTitle.get(String(row.unit_id)) ?? String(row.topic ?? "เคมี"),
    sectionId: section.id,
    sectionLabel: section.label,
    subtopic: String(row.subtopic ?? row.blueprint_subtopic_id ?? "ทั่วไป"),
    difficulty: Math.max(1, Math.min(5, Number(row.difficulty ?? 1))),
    responseType,
    stem: String(row.stem ?? ""),
    choices: responseType === "multiple_choice" && Array.isArray(row.choices) ? row.choices.map(String) : undefined,
    correctIndex: responseType === "multiple_choice" ? Number(row.correct_index) : undefined,
    numericAnswer: responseType === "numeric" ? {
      value: Number(answer.value),
      tolerance: Math.max(0, Number(answer.tolerance ?? 0)),
      unit: String(answer.unit ?? ""),
    } : undefined,
    explanation: String(row.explanation ?? ""),
  };
}

export function buildMockExam(examId: MockExamId, seed = 1): MockExam {
  const blueprint = (blueprintData.exams as ExamBlueprint[]).find((row) => row.id === examId);
  if (!blueprint) throw new Error(`Unknown mock exam: ${examId}`);
  const sections = blueprint.sections ?? blueprint.categories ?? [];
  const all = approvedIntakeQuestions();
  const used = new Set<string>();
  const questions: MockExamQuestion[] = [];
  const numericQuota = examId === "alevel" ? [2, 2, 1] : sections.map(() => 0);

  sections.forEach((section, sectionIndex) => {
    const base = all.filter((row) => {
      const tracks = Array.isArray(row.tracks) ? row.tracks.map(String) : [];
      return section.units.includes(String(row.unit_id)) && tracks.includes(examId);
    });
    const numericCount = numericQuota[sectionIndex] ?? 0;
    const multipleChoiceCount = section.mock_quota - numericCount;
    const multipleChoice = base.filter((row) => row.response_type === "multiple_choice" && Array.isArray(row.choices) && row.choices.length === 5);
    const numeric = base.filter((row) => {
      const answer = (row.answer ?? {}) as Record<string, unknown>;
      return row.response_type === "numeric" && Number.isFinite(Number(answer.value));
    });
    const selected = [
      ...balancedPick(multipleChoice, multipleChoiceCount, seed + sectionIndex * 7, used),
      ...balancedPick(numeric, numericCount, seed + sectionIndex * 11, used),
    ];
    if (selected.length !== section.mock_quota) {
      throw new Error(`${blueprint.label}: คลังข้อสอบส่วน ${section.label} มีไม่พอ (${selected.length}/${section.mock_quota})`);
    }
    questions.push(...selected.map((row) => normalize(row, section)));
  });

  if (questions.length !== blueprint.total_questions) {
    throw new Error(`${blueprint.label}: สร้างได้ ${questions.length}/${blueprint.total_questions} ข้อ`);
  }

  return {
    id: blueprint.id,
    label: blueprint.label,
    durationMinutes: blueprint.duration_minutes,
    totalQuestions: blueprint.total_questions,
    sourceLabel: blueprint.source.publisher,
    sourceUrl: blueprint.source.url,
    questions,
  };
}

export const mockExamOptions = (blueprintData.exams as ExamBlueprint[]).map((exam) => ({
  id: exam.id,
  label: exam.label,
  durationMinutes: exam.duration_minutes,
  totalQuestions: exam.total_questions,
}));
