// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { tests } from "../data";
import { resetTest, testStats, updateTest } from "../lib/progress";
import { TestWorkspace } from "./test-workspace";
import { AnswerInput } from "./answer-input";
import { useState } from "react";
import type { Answer, Question } from "../lib/types";
import { initialAnswer } from "../lib/grading";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
});
afterEach(cleanup);

describe("Проходження тесту в інтерфейсі", () => {
  it("зберігає чернетку, перевіряє, блокує відповідь і відновлює стан після повторного відкриття", async () => {
    const user = userEvent.setup();
    const first = render(<TestWorkspace test={tests[0]} />);
    act(() => resetTest());
    await user.click(
      screen.getByRole("button", { name: "Запитання 2: не пройдено" }),
    );
    expect(
      (
        screen.getByRole("button", {
          name: "Перевірити відповідь",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    expect(screen.queryByRole("status")).toBeNull();
    await user.click(screen.getByRole("radio", { name: /DISTINCT/ }));
    await user.click(
      screen.getByRole("button", { name: "Запитання 3: не пройдено" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Запитання 2: не пройдено" }),
    );
    expect(
      (screen.getByRole("radio", { name: /DISTINCT/ }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    await user.click(
      screen.getByRole("button", { name: "Перевірити відповідь" }),
    );
    expect(screen.getByRole("status").textContent).toContain("Правильно!");
    expect((screen.getByRole("group") as HTMLFieldSetElement).disabled).toBe(
      true,
    );
    first.unmount();
    render(<TestWorkspace test={tests[0]} />);
    expect(
      screen.getByRole("heading", { name: tests[0].questions[1].prompt }),
    ).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Правильно!");
    const stored = JSON.parse(localStorage.getItem("sql-lab.progress.v1")!);
    expect(stored.progress[1].current).toBe(1);
    expect(stored.progress[1].answers["t1-q2"].outcome).toBe("correct");
  });

  it("не зараховує розкриття, відображає результати й дозволяє скинути один тест", async () => {
    const user = userEvent.setup();
    render(<TestWorkspace test={tests[0]} />);
    act(() => resetTest());
    await user.click(
      screen.getByRole("button", { name: "Показати правильну відповідь" }),
    );
    expect(screen.getByRole("status").textContent).toContain("не зараховано");
    const stored = JSON.parse(localStorage.getItem("sql-lab.progress.v1")!);
    expect(testStats(stored.progress[1])).toEqual({
      done: 1,
      correct: 0,
      incorrect: 0,
      revealed: 1,
    });
    act(() => {
      updateTest(2, (old) => ({ ...old, elapsed: 42 }));
      updateTest(1, (old) => ({
        ...old,
        current: 11,
        answers: Object.fromEntries(
          tests[0].questions.map((q) => [
            q.id,
            { answer: initialAnswer(q), outcome: "revealed" as const },
          ]),
        ),
      }));
    });
    await user.click(
      screen.getAllByRole("button", { name: "Переглянути результати" })[0],
    );
    expect(
      screen.getByRole("heading", { name: "Ще один крок до впевненості" }),
    ).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: "Переглянути помилки",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    await user.click(screen.getByRole("button", { name: "Повторити тест" }));
    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Скинути прогрес" }),
    );
    expect(
      screen.getByRole("heading", { name: tests[0].questions[0].prompt }),
    ).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    const after = JSON.parse(localStorage.getItem("sql-lab.progress.v1")!);
    expect(after.progress[1]).toBeUndefined();
    expect(after.progress[2].elapsed).toBe(42);
  });

  it("перевіряє числову відповідь і показує еталон для помилки", async () => {
    const user = userEvent.setup();
    render(<TestWorkspace test={tests[0]} />);
    act(() => resetTest());
    await user.click(
      screen.getByRole("button", { name: "Запитання 4: не пройдено" }),
    );
    await user.type(
      screen.getByRole("textbox", { name: "Ваша відповідь" }),
      "5",
    );
    await user.click(
      screen.getByRole("button", { name: "Перевірити відповідь" }),
    );
    expect(screen.getByRole("status").textContent).toContain("Неправильно");
    expect(screen.getByRole("status").textContent).toContain(
      "Правильна відповідь: 6",
    );
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(
      true,
    );
  });
});

function InteractiveInput({ question }: { question: Question }) {
  const [value, setValue] = useState<Answer>(initialAnswer(question));
  return (
    <>
      <AnswerInput
        question={question}
        answer={value}
        locked={false}
        onChange={setValue}
      />
      <output data-testid="answer">{JSON.stringify(value)}</output>
    </>
  );
}

describe("Інтерактивні типи відповідей", () => {
  it("переміщує елементи через події drag-and-drop", () => {
    render(<InteractiveInput question={tests[1].questions[5]} />);
    let payload = "";
    const dataTransfer = {
      setData: (_type: string, value: string) => { payload = value; },
      getData: () => payload,
      effectAllowed: "move",
      dropEffect: "move",
    };
    const source = screen.getByText("FROM").closest(".ordering-row")!;
    const target = screen.getByText("ORDER BY").closest(".ordering-row")!;
    fireEvent.dragStart(source, { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    expect(screen.getByTestId("answer").textContent).toBe('["1","4","3","2"]');
  });
  it("підтримує незалежний вибір кількох варіантів", async () => {
    const user = userEvent.setup();
    render(<InteractiveInput question={tests[0].questions[0]} />);
    await user.click(screen.getByRole("checkbox", { name: /^IF/ }));
    await user.click(screen.getByRole("checkbox", { name: /^CASE/ }));
    expect(screen.getByTestId("answer").textContent).toBe('["1","4"]');
    await user.click(screen.getByRole("checkbox", { name: /^IF/ }));
    expect(screen.getByTestId("answer").textContent).toBe('["4"]');
  });
  it("дозволяє встановити всі відповідності у списках", async () => {
    const user = userEvent.setup();
    render(<InteractiveInput question={tests[0].questions[11]} />);
    const choices = screen.getAllByRole("combobox");
    for (let i = 0; i < choices.length; i++)
      await user.selectOptions(choices[i], ["4", "3", "1", "2"][i]);
    expect(JSON.parse(screen.getByTestId("answer").textContent!)).toEqual({
      "1": "4",
      "2": "3",
      "3": "1",
      "4": "2",
    });
  });
  it("змінює порядок кнопками без drag-and-drop", async () => {
    const user = userEvent.setup();
    render(<InteractiveInput question={tests[1].questions[5]} />);
    expect(screen.getByTestId("answer").textContent).toBe('["4","3","2","1"]');
    await user.click(
      screen.getByRole("button", { name: "Перемістити FROM вгору" }),
    );
    expect(screen.getByTestId("answer").textContent).toBe('["4","3","1","2"]');
    await user.click(
      screen.getByRole("button", { name: "Перемістити FROM вниз" }),
    );
    expect(screen.getByTestId("answer").textContent).toBe('["4","3","2","1"]');
  });
});
