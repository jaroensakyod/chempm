import { createClient } from "@/lib/supabase/client";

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
const MAX_ATTEMPTS = 2000;
let syncQueue: Promise<void> = Promise.resolve();

export type MasterySyncStatus = "local" | "syncing" | "synced" | "error";

export type MasterySyncResult = {
  store: MasteryStore;
  status: Exclude<MasterySyncStatus, "syncing">;
  message: string;
};

type CloudMasteryAttempt = {
  attempt_key: string;
  attempted_at: string;
  source: MasteryAttempt["source"];
  unit_id: string;
  question_id: string;
  subtopic: string;
  difficulty: number;
  correct: boolean;
};

function attemptKey(attempt: MasteryAttempt) {
  return [attempt.at, attempt.source, attempt.unitId, attempt.questionId].join("|");
}

function saveMastery(store: MasteryStore) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event("chem-pm-mastery-updated"));
}

function dispatchSyncStatus(status: MasterySyncStatus) {
  window.dispatchEvent(new CustomEvent("chem-pm-mastery-sync", { detail: status }));
}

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
    attempts: [...current.attempts, ...nextAttempts].slice(-MAX_ATTEMPTS),
    lastDiagnosticAt: diagnostic ? new Date().toISOString() : current.lastDiagnosticAt,
  };
  saveMastery(next);
  void syncMastery();
  return next;
}

export function syncMastery(): Promise<MasterySyncResult> {
  const result = syncQueue.then(() => performMasterySync());
  syncQueue = result.then(() => undefined, () => undefined);
  return result;
}

async function performMasterySync(): Promise<MasterySyncResult> {
  const local = loadMastery();
  if (typeof window === "undefined") return { store: local, status: "local", message: "ใช้ข้อมูลในเครื่อง" };

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    dispatchSyncStatus("local");
    return { store: local, status: "local", message: "ยังไม่ได้เชื่อมบัญชี จึงเก็บในเครื่องนี้" };
  }

  dispatchSyncStatus("syncing");
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) {
      dispatchSyncStatus("local");
      return { store: local, status: "local", message: "เข้าสู่ระบบเพื่อซิงก์ข้ามอุปกรณ์" };
    }

    const rows = local.attempts.map((attempt) => ({
      user_id: user.id,
      attempt_key: attemptKey(attempt),
      attempted_at: attempt.at,
      source: attempt.source,
      unit_id: attempt.unitId,
      question_id: attempt.questionId,
      subtopic: attempt.subtopic,
      difficulty: attempt.difficulty,
      correct: attempt.correct,
    }));
    for (let index = 0; index < rows.length; index += 250) {
      const { error } = await supabase
        .from("mastery_attempts")
        .upsert(rows.slice(index, index + 250), { onConflict: "user_id,attempt_key" });
      if (error) throw error;
    }

    const { data, error } = await supabase
      .from("mastery_attempts")
      .select("attempt_key,attempted_at,source,unit_id,question_id,subtopic,difficulty,correct")
      .order("attempted_at", { ascending: false })
      .limit(MAX_ATTEMPTS);
    if (error) throw error;

    const merged = new Map(local.attempts.map((attempt) => [attemptKey(attempt), attempt]));
    for (const row of (data ?? []) as CloudMasteryAttempt[]) {
      merged.set(row.attempt_key, {
        at: row.attempted_at,
        source: row.source,
        unitId: row.unit_id,
        questionId: row.question_id,
        subtopic: row.subtopic,
        difficulty: row.difficulty,
        correct: row.correct,
      });
    }
    const attempts = [...merged.values()]
      .sort((left, right) => Date.parse(left.at) - Date.parse(right.at))
      .slice(-MAX_ATTEMPTS);
    const diagnosticTimes = attempts.filter((attempt) => attempt.source === "diagnostic").map((attempt) => attempt.at);
    const next: MasteryStore = {
      schemaVersion: 1,
      attempts,
      lastDiagnosticAt: diagnosticTimes.at(-1) ?? local.lastDiagnosticAt,
    };
    saveMastery(next);
    dispatchSyncStatus("synced");
    return { store: next, status: "synced", message: `ซิงก์กับบัญชีแล้ว ${next.attempts.length.toLocaleString()} ครั้งตอบ` };
  } catch (error) {
    dispatchSyncStatus("error");
    return {
      store: local,
      status: "error",
      message: error instanceof Error ? `ซิงก์ไม่สำเร็จ แต่ข้อมูลในเครื่องยังอยู่: ${error.message}` : "ซิงก์ไม่สำเร็จ แต่ข้อมูลในเครื่องยังอยู่",
    };
  }
}
