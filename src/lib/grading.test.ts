import { describe, expect, it } from "vitest";
import { tests } from "../data";
import { gradeAnswer, initialAnswer, isComplete } from "./grading";
import type { Answer, Question } from "./types";

function find(type: Question["type"]) {
  return tests.flatMap((t) => t.questions).find((q) => q.type === type)!;
}
function correctAnswer(q: Question): Answer {
  return q.type === "numeric" ? String(q.correct) : q.correct;
}

describe("Оцінювання п’яти типів запитань", () => {
  it("single: приймає лише правильний варіант", () => {
    const q = find("single");
    expect(gradeAnswer(q, correctAnswer(q))).toBe(true);
    expect(gradeAnswer(q, "unknown")).toBe(false);
    expect(gradeAnswer(q, "")).toBe(false);
    expect(gradeAnswer(q, ["3"])).toBe(false);
  });
  it("multiple: перевіряє точну множину без зайвих, пропущених і повторних відповідей", () => {
    const q = find("multiple");
    expect(q.type).toBe("multiple");
    if (q.type !== "multiple") return;
    expect(gradeAnswer(q, [...q.correct].reverse())).toBe(true);
    expect(gradeAnswer(q, q.correct.slice(1))).toBe(false);
    expect(gradeAnswer(q, [...q.correct, "2"])).toBe(false);
    expect(gradeAnswer(q, [...q.correct, q.correct[0]])).toBe(false);
    expect(gradeAnswer(q, [])).toBe(false);
  });
  it("numeric: відхиляє порожнє поле, NaN, нескінченність, текст і шістнадцяткові значення", () => {
    const q = find("numeric");
    expect(gradeAnswer(q, "6")).toBe(true);
    expect(gradeAnswer(q, " 6,0 ")).toBe(true);
    expect(gradeAnswer(q, "6.00")).toBe(true);
    expect(gradeAnswer(q, "5")).toBe(false);
    for (const value of ["", " ", "NaN", "Infinity", "0x6", "6x", "6,1.0"])
      expect(gradeAnswer(q, value)).toBe(false);
    const zero = { ...q, type: "numeric" as const, correct: 0 } as Question;
    expect(gradeAnswer(zero, "")).toBe(false);
    expect(gradeAnswer(zero, "0")).toBe(true);
  });
  it("matching: вимагає кожну правильну пару", () => {
    const q = find("matching");
    if (q.type !== "matching") return;
    expect(gradeAnswer(q, q.correct)).toBe(true);
    expect(gradeAnswer(q, { ...q.correct, "1": "1" })).toBe(false);
    expect(gradeAnswer(q, { "1": "4" })).toBe(false);
    expect(gradeAnswer(q, { ...q.correct, extra: "1" })).toBe(false);
    expect(gradeAnswer(q, [])).toBe(false);
  });
  it("ordering: перевіряє порядок, довжину та унікальність", () => {
    const q = find("ordering");
    if (q.type !== "ordering") return;
    expect(gradeAnswer(q, q.correct)).toBe(true);
    expect(gradeAnswer(q, [...q.correct].reverse())).toBe(false);
    expect(gradeAnswer(q, q.correct.slice(1))).toBe(false);
    expect(gradeAnswer(q, ["1", "1", "1", "1"])).toBe(false);
  });
});

describe("Повнота банку запитань", () => {
  it("містить 47 оригінальних позицій у чотирьох тестах", () => {
    expect(tests.map((t) => t.questions.length)).toEqual([12, 16, 10, 9]);
    const ids = tests.flatMap((t) => t.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(47);
    tests.forEach((t) =>
      t.questions.forEach((q, i) => {
        expect(q.number).toBe(i + 1);
        expect(q.testId).toBe(t.id);
        expect(q.explanation.length).toBeGreaterThan(35);
      }),
    );
  });
  for (const test of tests)
    for (const q of test.questions) {
      it(`${q.id}: еталонна відповідь проходить перевірку`, () => {
        expect(gradeAnswer(q, correctAnswer(q))).toBe(true);
        expect(initialAnswer(q)).toBeDefined();
        expect(isComplete(q, initialAnswer(q))).toBe(q.type === "ordering");
      });
    }
});
