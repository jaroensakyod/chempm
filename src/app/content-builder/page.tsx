import fs from "node:fs";
import path from "node:path";
import ContentSheetBuilder, {
  type ContentLesson,
  type ContentPracticeQuestion,
} from "./ContentSheetBuilder";

function parseLesson(
  lessonPath: string,
  id: string,
  options: { title?: string; questionTopic?: string; status?: "published" | "draft" } = {},
): ContentLesson {
  const markdown = fs.readFileSync(lessonPath, "utf8").replace(/\r\n/g, "\n");
  const title = options.title ?? markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? id;
  const sectionMatches = [...markdown.matchAll(/^##\s+(.+)$/gm)];
  const introStart = markdown.indexOf("\n") + 1;
  const introEnd = sectionMatches[0]?.index ?? markdown.length;
  const intro = markdown.slice(introStart, introEnd).trim().replace(/^>\s?/gm, "");
  const sections = sectionMatches.map((match, index) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = sectionMatches[index + 1]?.index ?? markdown.length;
    return {
      id: `${id}:${index + 1}`,
      title: match[1].trim(),
      body: markdown.slice(start, end).trim(),
    };
  });

  return {
    id,
    title,
    questionTopic: options.questionTopic ?? title,
    status: options.status ?? "published",
    intro,
    sections,
  };
}

function loadLessons(): ContentLesson[] {
  const publishedDirectory = path.join(process.cwd(), "content", "lessons");
  const published = fs
    .readdirSync(publishedDirectory)
    .filter((file) => /^\d{2}-.+\.md$/.test(file))
    .sort()
    .map((file) => parseLesson(path.join(publishedDirectory, file), file.replace(/\.md$/, "")));

  const intakeDirectory = path.join(process.cwd(), "content", "intake", "lessons");
  if (!fs.existsSync(intakeDirectory)) return published;

  const topicByUnit: Record<string, string> = {
    equilibrium: "สมดุลเคมี",
    "acid-base": "กรด–เบส",
    electrochemistry: "เคมีไฟฟ้า",
    "organic-chemistry": "เคมีอินทรีย์",
    polymers: "พอลิเมอร์",
  };
  const drafts = fs
    .readdirSync(intakeDirectory)
    .filter((file) => file.endsWith(".lesson.json"))
    .sort()
    .flatMap((file) => {
      const metadata = JSON.parse(fs.readFileSync(path.join(intakeDirectory, file), "utf8")) as Record<string, unknown>;
      const markdownFile = String(metadata.markdown_file ?? "");
      const lessonPath = path.join(intakeDirectory, markdownFile);
      if (!markdownFile || !fs.existsSync(lessonPath)) return [];
      const unitId = String(metadata.unit_id ?? "");
      return [parseLesson(lessonPath, String(metadata.lesson_id ?? file), {
        title: String(metadata.title ?? ""),
        questionTopic: topicByUnit[unitId] ?? String(metadata.title ?? ""),
        status: "draft",
      })];
    });

  return [...published, ...drafts];
}

function loadQuestions(): ContentPracticeQuestion[] {
  const seen = new Set<string>();
  const questions: ContentPracticeQuestion[] = [];

  function appendRows(file: string, rows: Array<Record<string, unknown>>) {
    for (const row of rows) {
      const stem = String(row.stem ?? "").trim();
      if (!stem || seen.has(stem)) continue;
      seen.add(stem);
      questions.push({
        id: `${file}:${questions.length + 1}`,
        topic: String(row.topic ?? ""),
        subtopic: String(row.subtopic ?? "ทั่วไป"),
        difficulty: Number(row.difficulty ?? 1),
        stem,
        choices: Array.isArray(row.choices) ? row.choices.map(String) : [],
        correctIndex: Number(row.correct_index ?? -1),
        explanation: String(row.explanation ?? ""),
        responseType: String(row.response_type ?? "multiple_choice"),
        answer: row.answer && typeof row.answer === "object"
          ? row.answer as ContentPracticeQuestion["answer"]
          : null,
      });
    }
  }

  const publishedDirectory = path.join(process.cwd(), "content", "questions");
  for (const file of fs.readdirSync(publishedDirectory).filter((name) => name.endsWith(".json"))) {
    const rows = JSON.parse(fs.readFileSync(path.join(publishedDirectory, file), "utf8")) as Array<Record<string, unknown>>;
    appendRows(file, rows);
  }

  const intakeDirectory = path.join(process.cwd(), "content", "intake");
  for (const file of fs.readdirSync(intakeDirectory).filter((name) => name.endsWith(".intake.json"))) {
    const payload = JSON.parse(fs.readFileSync(path.join(intakeDirectory, file), "utf8")) as { questions?: Array<Record<string, unknown>> };
    appendRows(file, payload.questions ?? []);
  }

  return questions;
}

export default function ContentBuilderPage() {
  return <ContentSheetBuilder lessons={loadLessons()} questions={loadQuestions()} />;
}
