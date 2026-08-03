import fs from "node:fs";
import path from "node:path";
import SheetBuilder, { type BuilderQuestion } from "./SheetBuilder";

function loadQuestions(): BuilderQuestion[] {
  const seen = new Set<string>();
  const questions: BuilderQuestion[] = [];

  function appendRows(file: string, rows: Array<Record<string, unknown>>) {
    rows.forEach((row, index) => {
      const stem = String(row.stem ?? "").trim();
      if (!stem || seen.has(stem)) return;
      seen.add(stem);
      questions.push({
        id: String(row.id ?? `${file}:${index + 1}`),
        topic: String(row.topic ?? "ไม่ระบุหัวข้อ"),
        subtopic: String(row.subtopic ?? "ทั่วไป"),
        difficulty: Number(row.difficulty ?? 1),
        stem,
        choices: Array.isArray(row.choices) ? row.choices.map(String) : [],
        correctIndex: row.correct_index === null || row.correct_index === undefined
          ? -1
          : Number(row.correct_index),
        explanation: String(row.explanation ?? ""),
        responseType: String(row.response_type ?? "multiple_choice"),
        answer: row.answer && typeof row.answer === "object"
          ? row.answer as BuilderQuestion["answer"]
          : null,
      });
    });
  }

  const publishedDirectory = path.join(process.cwd(), "content", "questions");
  const publishedFiles = fs.readdirSync(publishedDirectory).filter((file) => file.endsWith(".json")).sort();
  for (const file of publishedFiles) {
    const rows = JSON.parse(fs.readFileSync(path.join(publishedDirectory, file), "utf8")) as Array<Record<string, unknown>>;
    appendRows(file, rows);
  }

  const intakeDirectory = path.join(process.cwd(), "content", "intake");
  const intakeFiles = fs.readdirSync(intakeDirectory).filter((file) => file.endsWith(".intake.json")).sort();
  for (const file of intakeFiles) {
    const payload = JSON.parse(fs.readFileSync(path.join(intakeDirectory, file), "utf8")) as {
      questions?: Array<Record<string, unknown>>;
    };
    appendRows(file, payload.questions ?? []);
  }

  return questions;
}

export default function SheetBuilderPage() {
  return <SheetBuilder questions={loadQuestions()} />;
}
