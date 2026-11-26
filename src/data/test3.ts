import { options, questions } from "./helpers";

const join = (kind: string, left = "table1", right = "table2") =>
  `SELECT * FROM ${left} ${kind} ${right}\nON table1.common_col = table2.common_col`;
export const test3 = questions(3, [
  {
    type: "single",
    prompt: "Що таке JOIN?",
    options: options([
      "Спосіб горизонтально поєднати таблиці: сформувати вибірку зі стовпців різних таблиць",
      "Я не зрозумів / не зрозуміла",
      "Спосіб створити нову таблицю з назвами стовпців першої таблиці та значеннями другої",
      "Спосіб вертикально поєднати таблиці: додати рядки однієї таблиці до іншої",
    ]),
    correct: "1",
    explanation:
      "JOIN поєднує рядки таблиць за умовою та дозволяє вибирати стовпці з обох таблиць. Вертикально результати поєднують UNION або UNION ALL. Звичайний JOIN не створює постійну таблицю.",
  },
  {
    type: "multiple",
    prompt:
      "Що необхідно знати, щоб поєднати таблиці за рівністю спільного стовпця через JOIN ... ON?",
    options: options([
      "Назви таблиць, які поєднуємо",
      "Кількість стовпців у кожній таблиці",
      "За яким спільним стовпцем поєднуємо таблиці",
      "Кількість рядків у кожній таблиці",
    ]),
    correct: ["1", "3"],
    explanation:
      "Для такого запиту потрібні таблиці-джерела та умова зв’язку між їхніми стовпцями. Кількість рядків і стовпців не потрібна для запису JOIN. Інші види з’єднань можуть використовувати інші умови або взагалі не мати ON.",
  },
  {
    type: "single",
    prompt:
      "Чи можна у CROSS JOIN не зазначати спільний стовпець для поєднання таблиць?",
    options: options([
      "Ні, у CROSS JOIN завжди треба записати ON table1.common_col = table2.common_col",
      "Так, без умови кожному рядку першої таблиці відповідають усі рядки другої",
    ]),
    correct: "2",
    explanation:
      "CROSS JOIN без умови дає декартів добуток: для m та n рядків утворюється m × n комбінацій. У MySQL CROSS JOIN також синтаксично допускає ON, як INNER JOIN, але ON не є обов’язковим.",
  },
  {
    type: "single",
    prompt: "Якому виду відповідає JOIN без уточнення типу?",
    options: options([
      "INNER JOIN",
      "FULL OUTER JOIN",
      "RIGHT JOIN",
      "LEFT JOIN",
    ]),
    correct: "1",
    explanation:
      "У MySQL JOIN та INNER JOIN є синтаксичними еквівалентами. З умовою ON вони повертають лише комбінації рядків, що задовольняють цю умову.",
  },
  {
    type: "numeric",
    prompt: "Скільки рядків поверне запит?",
    sql: join("INNER JOIN"),
    context:
      "table1.common_col: (5, 12, 14, 27, 1, 88). table2.common_col: (3, 5, 89, 2, 16, 10). Кожне наведене значення відповідає одному рядку.",
    correct: 1,
    explanation:
      "Єдине спільне значення — 5. Воно трапляється один раз у кожній таблиці, тому INNER JOIN утворює один рядок.",
  },
  {
    type: "numeric",
    prompt: "Скільки рядків поверне запит?",
    sql: join("LEFT JOIN"),
    context:
      "table1.common_col: (5, 12, 14, 27, 1, 88). table2.common_col: (3, 5, 89). Кожне наведене значення відповідає одному рядку.",
    correct: 6,
    explanation:
      "LEFT JOIN зберігає всі шість рядків лівої таблиці. Для 5 є один збіг, для решти праві стовпці заповнюються NULL. Додаткових збігів, які могли б розмножити рядки, немає.",
  },
  {
    type: "single",
    prompt: "Як інакше записати це зовнішнє з’єднання?",
    sql: join("LEFT JOIN"),
    context:
      "Порівнюємо ті самі поєднання рядків і значення за назвами стовпців. Порядок стовпців у SELECT * та порядок рядків не враховуємо. Потрібна еквівалентність для довільних даних.",
    options: options(
      [
        join("RIGHT JOIN"),
        join("RIGHT JOIN", "table2", "table1"),
        join("CROSS JOIN"),
        join("FULL OUTER JOIN"),
      ],
      true,
    ),
    correct: "2",
    explanation:
      "A LEFT JOIN B відповідає B RIGHT JOIN A з тією самою умовою ON: зберігаються всі рядки A. Через перестановку таблиць порядок стовпців SELECT * може змінитися. CROSS JOIN з ON у MySQL є внутрішнім з’єднанням і не зберігає рядки без збігів.",
  },
  {
    type: "single",
    prompt:
      "Як називається вид з’єднання, який зберігає всі рядки обох таблиць, а для відсутніх збігів заповнює стовпці іншої таблиці значенням NULL?",
    context:
      "Питання про загальне поняття SQL. У MySQL 8.x прямого синтаксису цього виду з’єднання немає.",
    options: options([
      "RIGHT JOIN",
      "LEFT JOIN",
      "CROSS JOIN",
      "FULL OUTER JOIN",
    ]),
    correct: "4",
    explanation:
      "Це FULL OUTER JOIN. MySQL 8.x не підтримує його безпосередньо. Еквівалент можна побудувати через LEFT JOIN та рядки іншої сторони без збігів, поєднавши результати UNION ALL. UNION прибирає повні дублікати рядків, UNION ALL зберігає їх.",
  },
  {
    type: "single",
    prompt: "Виберіть правильний синтаксис JOIN.",
    options: options(
      [
        "SELECT table1, table2 JOIN ON table1.common_col = table2.common_col",
        "SELECT table1 JOIN table2 ON table1.common_col = table2.common_col",
        "SELECT * FROM table1 JOIN table2 ON table1.common_col = table2.common_col",
        "FROM table1 JOIN table2 ON table1.common_col = table2.common_col SELECT *",
      ],
      true,
    ),
    correct: "3",
    explanation:
      "Після SELECT записують стовпці, після FROM — першу таблицю, потім JOIN з другою таблицею та ON з умовою зв’язку.",
  },
  {
    type: "multiple",
    prompt: "Які запити коректні для цих двох таблиць?",
    context:
      "Customers (id, name, product) та Products (product, price). Інших стовпців у таблицях немає.",
    options: options(
      [
        "SELECT * FROM Customers\nLEFT JOIN Products\nON Customers.product = Products.product",
        "SELECT * FROM Customers\nLEFT JOIN Products\nON c.product = p.product",
        "SELECT * FROM Customers c\nLEFT JOIN Products p\nON c.id = p.id",
        "SELECT * FROM Customers\nLEFT JOIN Products\nUSING (product)",
      ],
      true,
    ),
    correct: ["1", "4"],
    explanation:
      "Перший запит використовує повні назви таблиць, четвертий — спільний стовпець product через USING. У другому не оголошено c і p. У третьому p.id не існує в Products. USING повертає спільний стовпець один раз, тому форма результату відрізняється від ON, але обидва запити коректні.",
  },
]);
