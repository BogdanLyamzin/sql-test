"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Info,
  LayoutGrid,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { Answer, Test } from "../lib/types";
import { gradeAnswer, initialAnswer, isComplete } from "../lib/grading";
import {
  emptyTest,
  formatTime,
  resetTest,
  testStats,
  updateTest,
  useProgress,
} from "../lib/progress";
import { AnswerInput, CorrectAnswer, typeLabels } from "./answer-input";
import { Results } from "./results";
import { ConfirmDialog, ProgressBar, Shell } from "./shell";
import { SqlCode } from "./sql-code";

export function TestWorkspace({ test }: { test: Test }) {
  const { progress: allProgress, loaded } = useProgress();
  const progress = allProgress[test.id] ?? emptyTest();
  const stats = testStats(progress);
  const allDone = stats.done === test.questions.length;
  const [mode, setMode] = useState<"auto" | "question" | "results">("auto");
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [reset, setReset] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const question = test.questions[progress.current];
  const saved = progress.answers[question.id];
  const answer = saved?.answer ?? initialAnswer(question);
  const locked = !!saved?.outcome;
  const showResults = mode === "results" || (mode === "auto" && allDone);
  const percent = Math.round((stats.done / test.questions.length) * 100);

  useEffect(() => {
    if (!loaded || allDone) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const seconds = Math.min((now - last) / 1000, 5);
      last = now;
      if (document.visibilityState === "visible")
        updateTest(test.id, (old) => ({
          ...old,
          elapsed: old.elapsed + seconds,
        }));
    }, 1000);
    return () => clearInterval(timer);
  }, [loaded, allDone, test.id]);

  function go(index: number) {
    updateTest(test.id, (old) => ({ ...old, current: index }));
    setMode("question");
    requestAnimationFrame(() => {
      questionHeading.current?.focus();
      if (window.innerWidth < 800)
        questionHeading.current?.scrollIntoView({
          block: "start",
          behavior: "smooth",
        });
    });
  }
  function change(value: Answer) {
    if (locked) return;
    updateTest(test.id, (old) => ({
      ...old,
      answers: { ...old.answers, [question.id]: { answer: value } },
    }));
  }
  function check(reveal = false) {
    if (locked || (!reveal && !isComplete(question, answer))) return;
    setMode("question");
    updateTest(test.id, (old) => ({
      ...old,
      answers: {
        ...old.answers,
        [question.id]: {
          answer,
          outcome: reveal
            ? "revealed"
            : gradeAnswer(question, answer)
              ? "correct"
              : "incorrect",
        },
      },
    }));
  }
  const visibleIndices = test.questions
    .map((_, i) => i)
    .filter(
      (i) =>
        !errorsOnly ||
        progress.answers[test.questions[i].id]?.outcome === "incorrect",
    );
  function next() {
    if (
      allDone &&
      !errorsOnly &&
      progress.current === test.questions.length - 1
    ) {
      setMode("results");
      return;
    }
    const nextIndex = visibleIndices.find((i) => i > progress.current);
    if (nextIndex !== undefined) go(nextIndex);
    else if (allDone) setMode("results");
    else {
      const unvisited = test.questions.findIndex(
        (q) => !progress.answers[q.id]?.outcome,
      );
      if (unvisited >= 0) go(unvisited);
    }
  }
  return (
    <Shell active="test">
      <div className="container workspace">
        <div className="breadcrumb">
          <Link href="/">
            <LayoutGrid size={15} />
            Усі тести
          </Link>
          <ChevronRight size={14} />
          <span>Тест {test.id}</span>
          {showResults && (
            <>
              <ChevronRight size={14} />
              <span>Результат</span>
            </>
          )}
        </div>
        {showResults ? (
          <Results
            test={test}
            progress={progress}
            onReview={(i) => {
              setErrorsOnly(false);
              go(i);
            }}
            onRetry={() => setReset(true)}
            onErrors={() => {
              setErrorsOnly(true);
              go(
                test.questions.findIndex(
                  (q) => progress.answers[q.id]?.outcome === "incorrect",
                ),
              );
            }}
          />
        ) : (
          <>
            <div className="workspace-heading">
              <div>
                <div className="section-kicker">
                  ТЕСТ {test.id} <span>/</span> {test.questions.length} ЗАПИТАНЬ
                </div>
                <h1>{test.title}</h1>
                <p>{test.description}</p>
              </div>
              <div className="test-time">
                <Clock3 size={17} />
                <span>{formatTime(progress.elapsed)}</span>
                <span className="time-label">час практики</span>
              </div>
            </div>
            <div className="workspace-grid">
              <aside className="question-sidebar">
                <div className="sidebar-heading">
                  <h2>Ваш прогрес</h2>
                  <span>{percent}%</span>
                </div>
                <ProgressBar value={percent} label="Прогрес тесту" />
                <p className="sidebar-summary">
                  Опрацьовано {stats.done} із {test.questions.length}
                </p>
                <div className="question-nav-heading">
                  <h3>Запитання</h3>
                  {errorsOnly && (
                    <button
                      className="text-button"
                      onClick={() => setErrorsOnly(false)}
                    >
                      Усі
                    </button>
                  )}
                </div>
                <nav
                  className="question-grid"
                  aria-label="Навігація запитаннями"
                >
                  {visibleIndices.map((i) => {
                    const q = test.questions[i];
                    const outcome = progress.answers[q.id]?.outcome;
                    const active = i === progress.current;
                    return (
                      <button
                        key={q.id}
                        className={`question-number ${outcome ?? ""} ${active ? "current" : ""}`}
                        onClick={() => go(i)}
                        disabled={!loaded}
                        aria-current={active ? "step" : undefined}
                        aria-label={`Запитання ${i + 1}: ${outcome === "correct" ? "правильно" : outcome === "incorrect" ? "неправильно" : outcome === "revealed" ? "розкрито" : "не пройдено"}`}
                      >
                        {i + 1}
                        {outcome && (
                          <span className="number-status">
                            {outcome === "correct"
                              ? "✓"
                              : outcome === "incorrect"
                                ? "×"
                                : "◉"}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
                <div className="nav-legend">
                  <span>
                    <i className="legend-dot current" />
                    Поточне
                  </span>
                  <span>
                    <i className="legend-dot" />
                    Не пройдено
                  </span>
                  <span>
                    <i className="legend-dot correct" />
                    Правильно
                  </span>
                  <span>
                    <i className="legend-dot incorrect" />
                    Неправильно
                  </span>
                  <span>
                    <i className="legend-dot revealed" />
                    Розкрито
                  </span>
                </div>
                <div className="sidebar-correct">
                  <CheckCircle2 size={18} />
                  <span>Правильних відповідей</span>
                  <strong>{stats.correct}</strong>
                </div>
                {allDone && (
                  <button
                    className="button secondary sidebar-results"
                    onClick={() => setMode("results")}
                  >
                    Переглянути результати
                  </button>
                )}
                <button
                  className="text-button sidebar-reset"
                  onClick={() => setReset(true)}
                >
                  <RotateCcw size={14} />
                  Скинути цей тест
                </button>
                <div className="sidebar-tip">
                  <Info size={17} />
                  <p>
                    Можна обирати запитання в будь-якому порядку. Ваш прогрес
                    зберігається автоматично.
                  </p>
                </div>
              </aside>
              <div className="question-column">
                <section
                  className="question-panel"
                  aria-labelledby="question-heading"
                >
                  <div className="question-meta">
                    <span>
                      ЗАПИТАННЯ {question.number}{" "}
                      <span>З {test.questions.length}</span>
                    </span>
                    <span className="question-type">
                      {typeLabels[question.type]}
                    </span>
                  </div>
                  <h2 id="question-heading" ref={questionHeading} tabIndex={-1}>
                    {question.prompt}
                  </h2>
                  {question.context && (
                    <div className="question-context">
                      <Info size={18} />
                      <p>{question.context}</p>
                    </div>
                  )}
                  {question.sql && <SqlCode code={question.sql} />}
                  <div className="answer-instruction">
                    {question.type === "multiple"
                      ? "Оберіть усі правильні варіанти"
                      : question.type === "single"
                        ? "Оберіть одну правильну відповідь"
                        : question.type === "numeric"
                          ? "Введіть результат обчислення"
                          : question.type === "matching"
                            ? "Оберіть відповідність для кожного елемента"
                            : "Установіть правильний порядок"}
                  </div>
                  <AnswerInput
                    key={question.id}
                    question={question}
                    answer={answer}
                    locked={locked}
                    onChange={change}
                  />
                  {locked && (
                    <div
                      className={`answer-feedback ${saved.outcome}`}
                      role="status"
                    >
                      <div className="feedback-title">
                        {saved.outcome === "correct" ? (
                          <CheckCircle2 size={23} />
                        ) : saved.outcome === "incorrect" ? (
                          <XCircle size={23} />
                        ) : (
                          <Eye size={23} />
                        )}
                        <h3>
                          {saved.outcome === "correct"
                            ? "Правильно!"
                            : saved.outcome === "incorrect"
                              ? "Неправильно"
                              : "Відповідь розкрито"}
                        </h3>
                      </div>
                      {saved.outcome === "revealed" && (
                        <p className="revealed-note">
                          Це запитання не зараховано як правильно розв’язане.
                        </p>
                      )}
                      <CorrectAnswer question={question} />
                      <p>{question.explanation}</p>
                    </div>
                  )}
                  <div className="question-actions">
                    {!locked ? (
                      <>
                        <button
                          className="button primary"
                          disabled={!loaded || !isComplete(question, answer)}
                          onClick={() => check()}
                        >
                          <ShieldCheck size={18} />
                          Перевірити відповідь
                        </button>
                        <button
                          className="text-button reveal-button"
                          disabled={!loaded}
                          onClick={() => check(true)}
                        >
                          <Eye size={17} />
                          Показати правильну відповідь
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="locked-label">
                          <Check size={16} />
                          Відповідь збережено
                        </div>
                        <button className="button primary" onClick={next}>
                          {allDone &&
                          progress.current ===
                            visibleIndices[visibleIndices.length - 1]
                            ? "Переглянути результати"
                            : "Наступне запитання"}
                        </button>
                      </>
                    )}
                  </div>
                </section>
                <div className="question-bottom-nav">
                  <button
                    className="text-button"
                    disabled={
                      !loaded ||
                      !visibleIndices.some((i) => i < progress.current)
                    }
                    onClick={() => {
                      const earlier = visibleIndices.filter(
                        (i) => i < progress.current,
                      );
                      if (earlier.length) go(earlier[earlier.length - 1]);
                    }}
                  >
                    <ChevronLeft size={17} />
                    Попереднє запитання
                  </button>
                  <span>
                    {question.number} / {test.questions.length}
                  </span>
                  <button
                    className="text-button"
                    disabled={
                      !loaded ||
                      (!visibleIndices.some((i) => i > progress.current) &&
                        !allDone &&
                        !test.questions.some(
                          (q) => !progress.answers[q.id]?.outcome,
                        ))
                    }
                    onClick={next}
                  >
                    Далі
                    <ChevronRight size={17} />
                  </button>
                </div>
                <div className="workspace-note">
                  <ShieldCheck size={15} />
                  Без таймера на відповідь. Зосередьтеся на розумінні.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      {reset && (
        <ConfirmDialog
          title={`Почати тест ${test.id} заново?`}
          description="Усі відповіді та час проходження цього тесту буде скинуто. Результати інших тестів збережуться."
          onClose={() => setReset(false)}
          onConfirm={() => {
            resetTest(test.id);
            setMode("question");
            setErrorsOnly(false);
          }}
        />
      )}
    </Shell>
  );
}
