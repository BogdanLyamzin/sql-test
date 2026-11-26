export type Option = { id: string; text: string; code?: boolean };
type BaseQuestion = {
  id: string;
  testId: number;
  number: number;
  prompt: string;
  context?: string;
  sql?: string;
  explanation: string;
};
export type Question = BaseQuestion &
  (
    | { type: "single"; options: Option[]; correct: string }
    | { type: "multiple"; options: Option[]; correct: string[] }
    | { type: "numeric"; correct: number }
    | {
        type: "matching";
        items: Option[];
        options: Option[];
        correct: Record<string, string>;
      }
    | { type: "ordering"; items: Option[]; correct: string[] }
  );
export type Answer = string | string[] | Record<string, string>;
export type Outcome = "correct" | "incorrect" | "revealed";
export type QuestionProgress = { answer: Answer; outcome?: Outcome };
export type TestProgress = {
  current: number;
  answers: Record<string, QuestionProgress>;
  elapsed: number;
};
export type Progress = Record<string, TestProgress>;
export type Test = {
  id: number;
  title: string;
  description: string;
  topics: string[];
  questions: Question[];
};
