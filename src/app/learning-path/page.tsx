import UnifiedNav from "@/components/UnifiedNav";
import LearningPathClient from "./LearningPathClient";
import { learningUnits } from "@/lib/local-question-bank";
import pathData from "../../../content/unified/learning-path.json";

export default function LearningPathPage() {
  const detailById = new Map(pathData.units.map((row) => [row.id, row]));
  const units = learningUnits.map((unit) => ({ ...unit, prerequisites: detailById.get(unit.id)?.prerequisites ?? [], repair: detailById.get(unit.id)?.repair ?? "ทบทวนแกนสำคัญและฝึกไล่ระดับ" }));
  return <main className="min-h-screen bg-[#fffefa] text-[#202b33]"><UnifiedNav /><LearningPathClient units={units} threshold={pathData.mastery_threshold} minimumAttempts={pathData.minimum_attempts_for_mastery} /></main>;
}
