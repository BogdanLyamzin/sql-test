"use client";

import Link from "next/link";
import {
  Check,
  CircleHelp,
  Clock3,
  Eye,
  RotateCcw,
  Target,
  Trophy,
  X,
} from "lucide-react";
import type { Test, TestProgress } from "../lib/types";
import { formatTime, testStats } from "../lib/progress";

export function Results({
  test,
  progress,
  onReview,
  onRetry,
  onErrors,
}: {
  test: Test;
  progress: TestProgress;
  onReview: (index: number) => void;
  onRetry: () => void;
  onErrors: () => void;
}) {
  const stats = testStats(progress);
  const percent = Math.round((stats.correct / test.questions.length) * 100);
  return (
    <div className="results-view">
      <section className="result-hero">
        <span className="result-trophy">
          <Trophy size={32} />
        </span>
        <div className="section-kicker">ТЕСТ {test.id} ЗАВЕРШЕНО</div>
        <h1>Ще один крок до впевненості</h1>
        <p>
          Ви опрацювали всі {test.questions.length} запитань. Перегляньте
          пояснення, щоб закріпити знання.
        </p>
        <div className="result-score">
          <strong>
            {percent}
            <span>%</span>
          </strong>
          <span>
            {stats.correct} з {test.questions.length} правильних відповідей
          </span>
        </div>
      </section>
      <div className="result-stats">
        <div>
          <Check size={19} className="green-text" />
          <strong>{stats.correct}</strong>
          <span>Правильно</span>
        </div>
        <div>
          <X size={19} className="red-text" />
          <strong>{stats.incorrect}</strong>
          <span>Неправильно</span>
        </div>
        <div>
          <Eye size={19} />
          <strong>{stats.revealed}</strong>
          <span>Розкрито</span>
        </div>
        <div>
          <Clock3 size={19} />
          <strong>{formatTime(progress.elapsed)}</strong>
          <span>Час практики</span>
        </div>
      </div>
      <div className="results-actions">
        <button className="button primary" onClick={onRetry}>
          <RotateCcw size={17} />
          Повторити тест
        </button>
        <button
          className="button secondary"
          disabled={!stats.incorrect}
          onClick={onErrors}
        >
          <Target size={17} />
          Переглянути помилки
        </button>
        <Link className="button secondary" href="/">
          Повернутися до всіх тестів
        </Link>
      </div>
      <section className="result-list">
        <div className="result-list-heading">
          <h2>Розбір запитань</h2>
          <span>{test.questions.length} запитань</span>
        </div>
        {test.questions.map((q, i) => {
          const outcome = progress.answers[q.id]?.outcome;
          return (
            <button
              className="result-row"
              key={q.id}
              onClick={() => onReview(i)}
            >
              <span className={`result-state ${outcome}`}>
                {outcome === "correct" ? (
                  <Check size={17} />
                ) : outcome === "incorrect" ? (
                  <X size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </span>
              <span className="result-row-body">
                <span className="result-question-number">
                  ЗАПИТАННЯ {q.number}
                </span>
                <span>{q.prompt}</span>
              </span>
              <span className="result-row-label">
                {outcome === "correct"
                  ? "Правильно"
                  : outcome === "incorrect"
                    ? "Неправильно"
                    : "Розкрито"}
              </span>
              <CircleHelp size={18} className="review-icon" />
            </button>
          );
        })}
      </section>
    </div>
  );
}
