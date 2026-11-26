import type { Option, Question } from "../lib/types";
export const options = (values: string[], code = false): Option[] =>
  values.map((text, i) => ({ id: String(i + 1), text, code }));
type QuestionInput<T = Question> = T extends Question
  ? Omit<T, "id" | "number" | "testId">
  : never;
export function questions(testId: number, data: QuestionInput[]): Question[] {
  return data.map(
    (q, i) =>
      ({ ...q, id: `t${testId}-q${i + 1}`, testId, number: i + 1 }) as Question,
  );
}
