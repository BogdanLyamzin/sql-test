import type { Test } from "../lib/types";
import { test1 } from "./test1";
import { test2 } from "./test2";
import { test3 } from "./test3";
import { test4 } from "./test4";

export const tests: Test[] = [
  {
    id: 1,
    title: "Основи вибірки",
    description: "Умови, обчислювані стовпці та перші впевнені запити.",
    topics: ["SELECT", "CASE", "DISTINCT"],
    questions: test1,
  },
  {
    id: 2,
    title: "Від запиту до даних",
    description: "Фільтрація, логіка запитів і керування структурою даних.",
    topics: ["WHERE", "DDL", "INSERT"],
    questions: test2,
  },
  {
    id: 3,
    title: "Зв’язки між таблицями",
    description: "Поєднуйте дані та розумійте, як працюють різні JOIN.",
    topics: ["JOIN", "ON", "USING"],
    questions: test3,
  },
  {
    id: 4,
    title: "Групування й аналітика",
    description: "Знаходьте закономірності за допомогою агрегатних функцій.",
    topics: ["GROUP BY", "HAVING", "COUNT"],
    questions: test4,
  },
];
