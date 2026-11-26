"use client";

import { useSyncExternalStore } from "react";
import { tests } from "../data";
import { gradeAnswer, isComplete } from "./grading";
import type { Answer, Progress, Question, TestProgress } from "./types";

const KEY = "sql-lab.progress.v1";
type Snapshot = {
  progress: Progress;
  theme: "light" | "dark";
  loaded: boolean;
  storageWarning: boolean;
};
const empty: Snapshot = {
  progress: {},
  theme: "light",
  loaded: false,
  storageWarning: false,
};
let snapshot: Snapshot = empty;
const listeners = new Set<() => void>();
export const emptyTest = (): TestProgress => ({
  current: 0,
  answers: {},
  elapsed: 0,
});

export function sanitizeProgress(value: unknown): Progress {
  if (!value || typeof value !== "object") return {};
  const result: Progress = {};
  for (const test of tests) {
    const raw = (value as Record<string, Partial<TestProgress>>)[test.id];
    if (!raw || typeof raw !== "object") continue;
    const clean = emptyTest();
    clean.current =
      Number.isInteger(raw.current) &&
      Number(raw.current) >= 0 &&
      Number(raw.current) < test.questions.length
        ? Number(raw.current)
        : 0;
    clean.elapsed =
      typeof raw.elapsed === "number" &&
      Number.isFinite(raw.elapsed) &&
      raw.elapsed >= 0
        ? raw.elapsed
        : 0;
    for (const q of test.questions) {
      const saved = raw.answers?.[q.id];
      if (!saved || !validDraft(q, saved.answer)) continue;
      clean.answers[q.id] = { answer: saved.answer };
      if (saved.outcome === "revealed")
        clean.answers[q.id].outcome = "revealed";
      else if (
        (saved.outcome === "correct" || saved.outcome === "incorrect") &&
        isComplete(q, saved.answer)
      ) {
        clean.answers[q.id].outcome = gradeAnswer(q, saved.answer)
          ? "correct"
          : "incorrect";
      }
    }
    result[test.id] = clean;
  }
  return result;
}

function validDraft(q: Question, a: unknown): a is Answer {
  if (q.type === "numeric") return typeof a === "string";
  if (q.type === "single")
    return (
      typeof a === "string" && (a === "" || q.options.some((o) => o.id === a))
    );
  if (q.type === "matching")
    return (
      !!a &&
      typeof a === "object" &&
      !Array.isArray(a) &&
      Object.entries(a).every(
        ([key, value]) =>
          q.items.some((i) => i.id === key) &&
          (value === "" || q.options.some((o) => o.id === value)),
      )
    );
  if (q.type === "ordering") return Array.isArray(a) && isComplete(q, a);
  return (
    Array.isArray(a) &&
    new Set(a).size === a.length &&
    a.every((v) => typeof v === "string" && q.options.some((o) => o.id === v))
  );
}

function emit() {
  listeners.forEach((listener) => listener());
}
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    snapshot = {
      progress: sanitizeProgress(parsed.progress),
      theme: parsed.theme === "dark" ? "dark" : "light",
      loaded: true,
      storageWarning: false,
    };
  } catch {
    snapshot = { ...snapshot, loaded: true, storageWarning: true };
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!snapshot.loaded) {
    read();
    emit();
  }
  const sync = (event: StorageEvent) => {
    if (event.key === KEY) {
      read();
      emit();
    }
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", sync);
  };
}
function save(next: Snapshot) {
  snapshot = next;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ progress: next.progress, theme: next.theme }),
    );
  } catch {
    snapshot = { ...next, storageWarning: true };
  }
  emit();
}
export function useProgress() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => empty,
  );
}
export function updateTest(
  id: number,
  update: (old: TestProgress) => TestProgress,
) {
  if (!snapshot.loaded) return;
  save({
    ...snapshot,
    progress: {
      ...snapshot.progress,
      [id]: update(snapshot.progress[id] ?? emptyTest()),
    },
  });
}
export function resetTest(id?: number) {
  const progress = { ...snapshot.progress };
  if (id) delete progress[id];
  save({ ...snapshot, progress: id ? progress : {} });
}
export function toggleTheme() {
  save({ ...snapshot, theme: snapshot.theme === "dark" ? "light" : "dark" });
}
export function testStats(progress: TestProgress | undefined) {
  const values = Object.values(progress?.answers ?? {});
  const correct = values.filter((a) => a.outcome === "correct").length;
  const incorrect = values.filter((a) => a.outcome === "incorrect").length;
  const revealed = values.filter((a) => a.outcome === "revealed").length;
  return { correct, incorrect, revealed, done: correct + incorrect + revealed };
}
export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")}`;
}
