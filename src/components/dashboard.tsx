"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  Check,
  CheckCheck,
  CircleHelp,
  Clock3,
  Code2,
  GraduationCap,
  Layers3,
  Lightbulb,
  Link2,
  ListFilter,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { tests } from "../data";
import { resetTest, testStats, useProgress } from "../lib/progress";
import { ConfirmDialog, ProgressBar, Shell } from "./shell";

const icons = [Code2, ListFilter, Link2, Layers3];
export function Dashboard() {
  const { progress, loaded } = useProgress();
  const [reset, setReset] = useState<number | "all" | null>(null);
  const stats = tests.map((test) => testStats(progress[test.id]));
  const done = stats.reduce((sum, s) => sum + s.done, 0);
  const correct = stats.reduce((sum, s) => sum + s.correct, 0);
  const completed = stats.filter(
    (s, i) => s.done === tests[i].questions.length,
  ).length;
  return (
    <Shell>
      <div className="dashboard container">
        <section className="hero">
          <div className="eyebrow">
            <span className="eyebrow-line" /> ВІД ТЕОРІЇ ДО ВПЕВНЕНИХ ЗАПИТІВ
          </div>
          <h1>
            SQL — <span>Перевірка знань</span>
          </h1>
          <p className="hero-subtitle">
            Повторення основних операторів та принципів роботи з базами даних
          </p>
          <div className="hero-meta">
            <span>
              <CheckCheck size={16} />
              Миттєва перевірка
            </span>
            <span>
              <Lightbulb size={16} />
              Зрозумілі пояснення
            </span>
            <span>
              <Clock3 size={16} />
              Без обмеження часу
            </span>
          </div>
        </section>
        <section className="overview" aria-label="Загальний прогрес">
          <div className="overview-item">
            <span className="stat-icon blue">
              <BookOpen size={21} />
            </span>
            <div>
              <div className="stat-value">
                {completed}
                <span> / 4</span>
              </div>
              <div className="stat-label">Тестів завершено</div>
            </div>
          </div>
          <div className="overview-item">
            <span className="stat-icon violet">
              <CircleHelp size={21} />
            </span>
            <div>
              <div className="stat-value">
                {done}
                <span> / 47</span>
              </div>
              <div className="stat-label">Запитань опрацьовано</div>
            </div>
          </div>
          <div className="overview-item">
            <span className="stat-icon green">
              <Target size={21} />
            </span>
            <div>
              <div className="stat-value">
                {correct}
                <span> правильних</span>
              </div>
              <div className="stat-label">Кожна відповідь — крок уперед</div>
            </div>
          </div>
          <div className="overall-progress">
            <div>
              <span>Ваш загальний прогрес</span>
              <strong>{Math.round((done / 47) * 100)}%</strong>
            </div>
            <ProgressBar
              value={Math.round((done / 47) * 100)}
              label="Загальний прогрес"
            />
          </div>
        </section>
        <section className="tests-section" aria-labelledby="tests-heading">
          <div className="section-heading">
            <div>
              <div className="section-kicker">ВАША НАВЧАЛЬНА ПРАКТИКА</div>
              <h2 id="tests-heading">Оберіть тест</h2>
              <p>
                Почніть з основ або перейдіть до теми, яку хочете повторити.
              </p>
            </div>
            <button
              className="text-button reset-all"
              disabled={!loaded || !Object.keys(progress).length}
              onClick={() => setReset("all")}
            >
              <RotateCcw size={15} />
              Скинути всі результати
            </button>
          </div>
          <div className="test-grid">
            {tests.map((test, i) => {
              const s = stats[i];
              const Icon = icons[i];
              const percentage = Math.round(
                (s.done / test.questions.length) * 100,
              );
              const started = !!progress[test.id];
              return (
                <article className={`test-card accent-${i + 1}`} key={test.id}>
                  <div className="card-top">
                    <span className="test-icon">
                      <Icon size={24} />
                    </span>
                    <span
                      className={`status-pill ${s.done === test.questions.length ? "completed" : started ? "started" : ""}`}
                    >
                      {s.done === test.questions.length ? (
                        <>
                          <Check size={13} />
                          Завершено
                        </>
                      ) : started ? (
                        "У процесі"
                      ) : (
                        "Не розпочато"
                      )}
                    </span>
                  </div>
                  <div className="test-number">
                    ТЕСТ {test.id} <span>/</span> {test.questions.length}{" "}
                    ЗАПИТАНЬ
                  </div>
                  <h3>{test.title}</h3>
                  <p className="card-description">{test.description}</p>
                  <div className="topic-tags">
                    {test.topics.map((topic) => (
                      <span key={topic}>{topic}</span>
                    ))}
                  </div>
                  <div className="card-progress">
                    <div>
                      <span>
                        Опрацьовано {s.done} з {test.questions.length}
                      </span>
                      <strong>{percentage}%</strong>
                    </div>
                    <ProgressBar
                      value={percentage}
                      label={`Прогрес тесту ${test.id}`}
                    />
                  </div>
                  <div className="card-score">
                    <span>
                      <Check size={15} />
                      Правильних відповідей
                    </span>
                    <strong>
                      {s.correct} <span>/ {test.questions.length}</span>
                    </strong>
                  </div>
                  <div className="card-actions">
                    <Link
                      className={`button ${i === 0 ? "primary" : "secondary"} start-button`}
                      href={`/test/${test.id}/`}
                    >
                      <Play size={15} />
                      {s.done === test.questions.length
                        ? "Переглянути результат"
                        : started
                          ? "Продовжити тест"
                          : "Почати тест"}
                    </Link>
                    {started && (
                      <button
                        className="icon-button"
                        onClick={() => setReset(test.id)}
                        aria-label={`Скинути тест ${test.id}`}
                      >
                        <RotateCcw size={17} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <aside className="practice-note">
          <span className="note-icon">
            <GraduationCap size={27} />
          </span>
          <div>
            <h3>Практикуйтеся. Помиляйтеся. Розумійте.</h3>
            <p>
              Після кожної відповіді ви отримаєте пояснення. Прогрес
              зберігається автоматично — повертайтеся, коли зручно.
            </p>
          </div>
          <span className="note-badge">
            <Sparkles size={16} />
            Навчання у вашому темпі
          </span>
        </aside>
        <div className="how-it-works">
          <span>
            <span className="step-dot">1</span>Оберіть тему
          </span>
          <span className="step-rule" />
          <span>
            <span className="step-dot">2</span>Перевірте себе
          </span>
          <span className="step-rule" />
          <span>
            <span className="step-dot">3</span>Розберіть відповіді
          </span>
        </div>
      </div>
      {reset !== null && (
        <ConfirmDialog
          title={
            reset === "all"
              ? "Скинути всі результати?"
              : `Скинути тест ${reset}?`
          }
          description="Вибрані відповіді, результати та час проходження буде видалено. Ви зможете розпочати заново."
          onClose={() => setReset(null)}
          onConfirm={() => resetTest(reset === "all" ? undefined : reset)}
        />
      )}
    </Shell>
  );
}
