import type { Answer, Question } from "./types";

export function initialAnswer(q: Question): Answer {
  if (q.type === "multiple") return [];
  if (q.type === "matching") return {};
  if (q.type === "ordering") return q.items.map((item) => item.id).reverse();
  return "";
}

export function isComplete(q: Question, answer: Answer): boolean {
  switch (q.type) {
    case "single":
      return (
        typeof answer === "string" && q.options.some((o) => o.id === answer)
      );
    case "multiple":
      return (
        Array.isArray(answer) &&
        answer.length > 0 &&
        answer.every((id) => q.options.some((o) => o.id === id))
      );
    case "numeric":
      return (
        typeof answer === "string" &&
        /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(answer.trim()) &&
        Number.isFinite(Number(answer.trim().replace(",", ".")))
      );
    case "matching":
      return (
        typeof answer === "object" &&
        !Array.isArray(answer) &&
        q.items.every((item) => q.options.some((o) => o.id === answer[item.id]))
      );
    case "ordering":
      return (
        Array.isArray(answer) &&
        answer.length === q.items.length &&
        new Set(answer).size === answer.length &&
        answer.every((id) => q.items.some((item) => item.id === id))
      );
  }
}

export function gradeAnswer(q: Question, answer: Answer): boolean {
  if (!isComplete(q, answer)) return false;
  switch (q.type) {
    case "single":
      return answer === q.correct;
    case "numeric":
      return Number((answer as string).trim().replace(",", ".")) === q.correct;
    case "multiple":
      return (
        Array.isArray(answer) &&
        answer.length === q.correct.length &&
        new Set(answer).size === answer.length &&
        q.correct.every((id) => answer.includes(id))
      );
    case "matching":
      return (
        typeof answer === "object" &&
        !Array.isArray(answer) &&
        Object.keys(answer).length === q.items.length &&
        Object.entries(q.correct).every(([key, value]) => answer[key] === value)
      );
    case "ordering":
      return (
        Array.isArray(answer) && q.correct.every((id, i) => answer[i] === id)
      );
  }
}
