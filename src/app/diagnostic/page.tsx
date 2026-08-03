import MasteryRunner from "@/components/MasteryRunner";
import { buildDiagnosticQuestions } from "@/lib/local-question-bank";

export const dynamic = "force-dynamic";

export default function DiagnosticPage() {
  return <MasteryRunner questions={buildDiagnosticQuestions(2)} source="diagnostic" title="วัดพื้นฐานเคมีครบ 17 บท" />;
}
