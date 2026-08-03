import fs from "node:fs";
import path from "node:path";
import UnifiedNav from "@/components/UnifiedNav";
import ReviewQueue, { type QueueData, type ReviewItem } from "./ReviewQueue";

export const dynamic = "force-dynamic";

function initialQueue(selectedTopic = ""): { data: QueueData; items: ReviewItem[] } {
  const unifiedDirectory = path.join(process.cwd(), "content", "unified");
  const report = JSON.parse(fs.readFileSync(path.join(unifiedDirectory, "quality-gate-report.json"), "utf8"));
  const register = JSON.parse(fs.readFileSync(path.join(unifiedDirectory, "review-register.json"), "utf8"));
  const reviewMap = register.question_reviews ?? {};
  const sourceItems = report.intake_review_queue.questions.map((item: Record<string, unknown>) => {
    const review = reviewMap[String(item.fingerprint)];
    return {
      ...item,
      review_status: review?.status ?? (item.chemistry_reviewed ? "approved" : "pending"),
      reviewer: review?.reviewer ?? "",
      review_notes: review?.notes ?? "",
      reviewed_at: review?.reviewed_at ?? "",
    };
  });
  const topics = Array.from(new Set<string>(sourceItems.map((item: Record<string, unknown>) => String(item.topic))))
    .sort((a, b) => a.localeCompare(b, "th"));
  const pendingItems = sourceItems.filter((item: { review_status: string; topic: string }) =>
    item.review_status === "pending" && (!selectedTopic || item.topic === selectedTopic));
  const data = {
    summary: {
      chemistry_reviewed: report.summary.intake_chemistry_reviewed,
      chemistry_pending: report.summary.intake_chemistry_pending,
    },
    topics,
    total: pendingItems.length,
    page: 1,
    page_count: Math.max(1, Math.ceil(pendingItems.length / 10)),
    items: pendingItems.slice(0, 10),
  } as QueueData;
  return { data, items: sourceItems as ReviewItem[] };
}

export default async function ReviewQueuePage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const selectedTopic = (await searchParams).topic ?? "";
  const initial = initialQueue(selectedTopic);
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <ReviewQueue initialData={initial.data} initialItems={initial.items} initialTopic={selectedTopic} />
    </main>
  );
}
