export type MasteryAttempt = {
  at: string;
  source: "diagnostic" | "practice" | "mock" | "review";
  unitId: string;
  questionId: string;
  subtopic: string;
  difficulty: number;
  correct: boolean;
};

export type MasteryStore = {
  schemaVersion: 1;
  attempts: MasteryAttempt[];
  lastDiagnosticAt?: string;
};

const STORAGE_KEY = "chem-pm:mastery:v1";

export function loadMastery(): MasteryStore {
  if (typeof window === "undefined") return { schemaVersion: 1, attempts: [] };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as MasteryStore | null;
    return parsed?.schemaVersion === 1 && Array.isArray(parsed.attempts) ? parsed : { schemaVersion: 1, attempts: [] };
  } catch {
    return { schemaVersion: 1, attempts: [] };
  }
}

export function appendAttempts(nextAttempts: MasteryAttempt[], diagnostic = false) {
  const current = loadMastery();
  const next: MasteryStore = {
    schemaVersion: 1,
    attempts: [...current.attempts, ...nextAttempts].slice(-2000),
    lastDiagnosticAt: diagnostic ? new Date().toISOString() : current.lastDiagnosticAt,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("chem-pm-mastery-updated"));
  return next;
}
