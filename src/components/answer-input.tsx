"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  XCircle,
} from "lucide-react";
import type { Answer, Question } from "../lib/types";
import { SqlCode } from "./sql-code";

export const typeLabels = {
  single: "Одна відповідь",
  multiple: "Кілька відповідей",
  numeric: "Числова відповідь",
  matching: "Відповідності",
  ordering: "Послідовність",
};
export function AnswerInput({
  question: q,
  answer,
  locked,
  onChange,
}: {
  question: Question;
  answer: Answer;
  locked: boolean;
  onChange: (answer: Answer) => void;
}) {
  const [dragged, setDragged] = useState<string | null>(null);
  if (q.type === "single" || q.type === "multiple") {
    const selected = Array.isArray(answer) ? answer : [answer as string];
    const correct = q.type === "single" ? [q.correct] : q.correct;
    return (
      <fieldset className="answer-options" disabled={locked}>
        <legend className="sr-only">{typeLabels[q.type]}</legend>
        {q.options.map((option, i) => {
          const chosen = selected.includes(option.id);
          const good = locked && correct.includes(option.id);
          const bad = locked && chosen && !good;
          return (
            <label
              key={option.id}
              className={`answer-option ${chosen ? "selected" : ""} ${good ? "good" : ""} ${bad ? "bad" : ""}`}
            >
              <input
                type={q.type === "single" ? "radio" : "checkbox"}
                name={q.id}
                value={option.id}
                checked={chosen}
                onChange={() =>
                  onChange(
                    q.type === "single"
                      ? option.id
                      : chosen
                        ? selected.filter((id) => id !== option.id)
                        : [...selected, option.id],
                  )
                }
              />
              <span
                className={`choice-control ${q.type === "multiple" ? "square" : ""}`}
                aria-hidden="true"
              >
                {chosen &&
                  (q.type === "multiple" ? <Check size={13} /> : <span />)}
              </span>
              <span className="option-body">
                {option.code ? (
                  <SqlCode code={option.text} />
                ) : (
                  <span>{option.text}</span>
                )}
              </span>
              {good ? (
                <CheckCircle2
                  className="option-status"
                  size={20}
                  aria-label="Правильний варіант"
                />
              ) : bad ? (
                <XCircle
                  className="option-status"
                  size={20}
                  aria-label="Помилково вибрано"
                />
              ) : (
                <span className="option-letter" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
              )}
            </label>
          );
        })}
      </fieldset>
    );
  }
  if (q.type === "numeric")
    return (
      <div className="numeric-answer">
        <label htmlFor={q.id}>Ваша відповідь</label>
        <div className="numeric-input-wrap">
          <input
            id={q.id}
            type="text"
            inputMode="decimal"
            placeholder="Введіть число"
            value={answer as string}
            onChange={(e) => onChange(e.target.value)}
            disabled={locked}
            autoComplete="off"
          />
          <span>рядків / значень</span>
        </div>
      </div>
    );
  if (q.type === "matching") {
    const values = answer as Record<string, string>;
    return (
      <div className="matching-list">
        {q.items.map((item) => (
          <div
            className={`matching-row ${locked ? (values[item.id] === q.correct[item.id] ? "good" : "bad") : ""}`}
            key={item.id}
          >
            <label htmlFor={`${q.id}-${item.id}`}>
              <code>{item.text}</code>
            </label>
            <div className="select-wrap">
              <select
                id={`${q.id}-${item.id}`}
                value={values[item.id] ?? ""}
                disabled={locked}
                onChange={(e) =>
                  onChange({ ...values, [item.id]: e.target.value })
                }
              >
                <option value="">Оберіть відповідність</option>
                {q.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.text}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
            {locked && values[item.id] !== q.correct[item.id] && (
              <p className="matching-correction">
                Правильно:{" "}
                {q.options.find((o) => o.id === q.correct[item.id])?.text}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  }
  const order = answer as string[];
  const move = (from: number, to: number) => {
    if (locked || to < 0 || to >= order.length) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="ordering-list">
      <p className="input-hint">
        Перетягуйте елементи або використовуйте кнопки переміщення.
      </p>
      {order.map((id, i) => {
        const item = q.items.find((item) => item.id === id);
        return (
          <div
            key={id}
            className={`ordering-row ${dragged === id ? "dragging" : ""} ${locked ? (q.correct[i] === id ? "good" : "bad") : ""}`}
            draggable={!locked}
            onDragStart={(e) => {
              setDragged(id);
              e.dataTransfer.setData("text/plain", id);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              if (!locked) {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              const from = order.indexOf(e.dataTransfer.getData("text/plain"));
              if (from >= 0) move(from, i);
              setDragged(null);
            }}
            onDragEnd={() => setDragged(null)}
          >
            <GripVertical
              size={18}
              className="drag-handle"
              aria-hidden="true"
            />
            <span className="order-position">{i + 1}</span>
            <code>{item?.text}</code>
            <div className="order-controls">
              <button
                type="button"
                className="icon-button"
                disabled={locked || i === 0}
                aria-label={`Перемістити ${item?.text} вгору`}
                onClick={() => move(i, i - 1)}
              >
                <ChevronUp size={19} />
              </button>
              <button
                type="button"
                className="icon-button"
                disabled={locked || i === order.length - 1}
                aria-label={`Перемістити ${item?.text} вниз`}
                onClick={() => move(i, i + 1)}
              >
                <ChevronDown size={19} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CorrectAnswer({ question: q }: { question: Question }) {
  if (q.type === "numeric")
    return (
      <p className="correct-answer">
        <strong>Правильна відповідь: {q.correct}</strong>
      </p>
    );
  if (q.type === "ordering")
    return (
      <div className="correct-answer">
        <strong>Правильна послідовність</strong>
        <ol>
          {q.correct.map((id) => (
            <li key={id}>
              <code>{q.items.find((item) => item.id === id)?.text}</code>
            </li>
          ))}
        </ol>
      </div>
    );
  return null;
}
