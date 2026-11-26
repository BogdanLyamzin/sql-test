"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { BookOpen, Database, Moon, Sun, X } from "lucide-react";
import { toggleTheme, useProgress } from "../lib/progress";

export function Shell({
  children,
  active = "tests",
}: {
  children: React.ReactNode;
  active?: string;
}) {
  const { theme, storageWarning } = useProgress();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти до вмісту
      </a>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="SQL Lab — головна">
            <span className="brand-mark">
              <Database size={21} />
            </span>
            <span>
              sql<span className="brand-light">lab</span>
              <span className="brand-dot">.</span>
            </span>
          </Link>
          <nav aria-label="Основна навігація">
            <Link
              href="/"
              className={active === "tests" ? "nav-link active" : "nav-link"}
            >
              <BookOpen size={17} />
              Усі тести
            </Link>
          </nav>
          <div className="header-right">
            <span className="course-label">ПРАКТИКУМ З SQL</span>
            <span className="language-label">UA</span>
            <button
              className="icon-button theme-button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Увімкнути темну тему"
                  : "Увімкнути світлу тему"
              }
            >
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
        </div>
      </header>
      {storageWarning && (
        <div className="storage-warning" role="status">
          Браузер не дозволив прочитати або зберегти прогрес. Поточні відповіді
          доступні до закриття сторінки.
        </div>
      )}
      <main id="main">{children}</main>
      <footer className="footer">
        <Link href="/" className="footer-logo">
          <Database size={16} /> SQL Lab
        </Link>
        <span>Знання починаються з практики.</span>
        <span>
          MySQL 8.x <span className="footer-separator">/</span> Навчайтеся у
          власному темпі
        </span>
      </footer>
    </>
  );
}

export function ConfirmDialog({
  title,
  description,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <button
        className="icon-button dialog-close"
        onClick={onClose}
        aria-label="Закрити"
      >
        <X size={20} />
      </button>
      <h2 id="dialog-title">{title}</h2>
      <p id="dialog-description">{description}</p>
      <div className="dialog-actions">
        <button className="button secondary" autoFocus onClick={onClose}>
          Скасувати
        </button>
        <button
          className="button danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          Скинути прогрес
        </button>
      </div>
    </dialog>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
