import { notFound } from "next/navigation";
import MockExamRunner from "@/components/MockExamRunner";
import { buildMockExam, type MockExamId } from "@/lib/mock-exam";

export const dynamic = "force-dynamic";

export default async function MockExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params;
  if (examId !== "alevel" && examId !== "nine_subject_chem") notFound();
  return <MockExamRunner exam={buildMockExam(examId as MockExamId)} />;
}
