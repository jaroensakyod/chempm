import { notFound } from "next/navigation";
import MasteryRunner from "@/components/MasteryRunner";
import { buildPracticeQuestions, learningUnits } from "@/lib/local-question-bank";

export const dynamic = "force-dynamic";

export default async function PracticePage({ params }: { params: Promise<{ unitId: string }> }) {
  const { unitId } = await params;
  const unit = learningUnits.find((row) => row.id === unitId);
  if (!unit) notFound();
  return <MasteryRunner questions={buildPracticeQuestions(unitId, 20)} source="practice" title={`ฝึกซ่อม: ${unit.title}`} />;
}
