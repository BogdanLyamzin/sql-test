import { describe, expect, it } from "vitest";
import { sanitizeProgress, testStats, formatTime } from "./progress";

describe("Відновлення прогресу", () => {
  it("безпечне для пошкодженого та невідомого стану", () => {
    expect(sanitizeProgress(null)).toEqual({});
    expect(sanitizeProgress("broken")).toEqual({});
    expect(sanitizeProgress({ 999: {} })).toEqual({});
    expect(
      sanitizeProgress({
        1: {
          current: -5,
          elapsed: -20,
          answers: { "t1-q2": { answer: ["3"], outcome: "correct" } },
        },
      }),
    ).toEqual({ 1: { current: 0, elapsed: 0, answers: {} } });
  });
  it("зберігає чернетки, поточне запитання, час і розкриття; повторно перевіряє оцінки", () => {
    const state = sanitizeProgress({
      1: {
        current: 4,
        elapsed: 72,
        answers: {
          "t1-q1": { answer: ["1"], outcome: "correct" },
          "t1-q2": { answer: "3" },
          "t1-q3": { answer: [], outcome: "revealed" },
        },
      },
    });
    expect(state[1].current).toBe(4);
    expect(state[1].elapsed).toBe(72);
    expect(state[1].answers["t1-q1"].outcome).toBe("incorrect");
    expect(state[1].answers["t1-q2"]).toEqual({ answer: "3" });
    expect(testStats(state[1])).toEqual({
      done: 2,
      correct: 0,
      incorrect: 1,
      revealed: 1,
    });
  });
  it("форматує активний час без втрати годин", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(65.7)).toBe("01:05");
    expect(formatTime(3661)).toBe("61:01");
  });
});
