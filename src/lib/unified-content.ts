import catalogData from "../../content/unified/catalog.json";
import blueprintData from "../../content/unified/past-exam-blueprint.json";

export type HistoricalYear = {
  year: number;
  buddhist_year: number;
  objective_questions: number;
  subjective_rows: number;
  topics: Record<string, number>;
};

export type HistoricalBlueprint = {
  schema_version: number;
  purpose: string;
  rights_status: "internal_analysis_only";
  copyright_policy: string;
  totals: {
    years: number;
    objective_questions: number;
    subjective_rows: number;
  };
  overall_topics: Record<string, number>;
  years: HistoricalYear[];
};

export type UnifiedCatalog = {
  schema_version: number;
  brand: string;
  counts: {
    lessons: number;
    original_questions: number;
    question_files: number;
    historical_years: number;
    historical_objective_questions_analyzed: number;
    historical_subjective_rows_analyzed: number;
  };
  topics: Record<string, number>;
  publication_gate: string[];
};

export const catalog = catalogData as unknown as UnifiedCatalog;
export const historicalBlueprint = blueprintData as unknown as HistoricalBlueprint;

export function topHistoricalTopics(limit = 5) {
  return Object.entries(historicalBlueprint.overall_topics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}
