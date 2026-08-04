import { NextResponse } from "next/server";
import { loadLocalQuestionBank } from "@/lib/local-question-bank";
import { buildMockExam } from "@/lib/mock-exam";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({ ids: [] })) as { ids?: unknown };
  const ids = Array.isArray(payload.ids) ? payload.ids.map(String).slice(0, 50) : [];
  const local = loadLocalQuestionBank().map((question) => ({ ...question, responseType: "multiple_choice" as const }));
  const mock = [buildMockExam("alevel"), buildMockExam("nine_subject_chem")].flatMap((exam) => exam.questions.map((question) => ({
    id: question.id,
    unitId: question.unitId,
    unitTitle: question.unitTitle,
    lessonId: question.unitId,
    subtopic: question.subtopic,
    difficulty: question.difficulty,
    stem: question.stem,
    choices: question.choices ?? [],
    correctIndex: question.correctIndex ?? -1,
    explanation: question.explanation,
    responseType: question.responseType,
    numericAnswer: question.numericAnswer,
  })));
  const bank = new Map([...local, ...mock].map((question) => [question.id, question] as const));
  return NextResponse.json({ questions: ids.flatMap((id) => bank.has(id) ? [bank.get(id)] : []) });
}
