import { options, questions } from "./helpers";

const customers =
  "Customers: customer_first_name VARCHAR(10) NOT NULL, order_price DECIMAL(8,2) NOT NULL, order_id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL.";
const select =
  "SELECT customer_first_name, COUNT(order_id), SUM(order_price)\nFROM Customers\n";
export const test4 = questions(4, [
  {
    type: "single",
    prompt: "Який оператор дозволяє згрупувати дані?",
    options: options(["HAVING", "GROUP BY", "WHERE", "GROUP_CONCAT"]),
    correct: "2",
    explanation:
      "GROUP BY формує групи рядків за однаковими значеннями вказаних виразів. HAVING фільтрує результат групування, а GROUP_CONCAT є агрегатною функцією.",
  },
  {
    type: "multiple",
    prompt:
      'Які запити правильно знаходять кількість покупок і загальну ціну за кожним іменем, що містить "George", залишаючи лише групи з більш ніж трьома покупками?',
    context:
      customers +
      " Покупців групуємо саме за customer_first_name: окремого ідентифікатора покупця немає. Пошук підрядка, а не точного імені, є частиною умови.",
    options: options(
      [
        select +
          'GROUP BY customer_first_name\nHAVING customer_first_name LIKE "%George%" OR COUNT(order_id)>3',
        select +
          'WHERE customer_first_name LIKE "%George%"\nGROUP BY customer_first_name\nHAVING COUNT(order_id)>3',
        select +
          'WHERE customer_first_name LIKE "%George%" AND COUNT(order_id) > 3',
        select +
          'GROUP BY customer_first_name\nHAVING customer_first_name LIKE "%George%" AND COUNT(order_id)>3',
      ],
      true,
    ),
    correct: ["2", "4"],
    explanation:
      "Другий запит фільтрує імена в WHERE, а кількість — у HAVING. Четвертий перевіряє обидві умови після групування. У першому OR допускає зайві групи. У третьому агрегатну функцію COUNT не можна використати у WHERE цього ж рівня.",
  },
  {
    type: "numeric",
    prompt: "Скільки рядків поверне запит?",
    context: customers + " У таблиці 158 рядків.",
    sql: "SELECT order_id, MAX(order_price)\nFROM Customers\nGROUP BY 1",
    correct: 158,
    explanation:
      "GROUP BY 1 посилається на перший вираз SELECT — order_id. Це первинний ключ, тому кожен із 158 рядків утворює окрему групу. MAX(order_price) в кожній групі дорівнює ціні цього рядка.",
  },
  {
    type: "ordering",
    prompt: "Установіть порядок написання наведених частин SQL-запиту.",
    context:
      "Розташуйте лише наведені частини відносно одна одної. У повному запиті FROM записують між SELECT та WHERE.",
    items: options(["SELECT", "ORDER BY", "GROUP BY", "HAVING", "WHERE"]),
    correct: ["1", "5", "3", "4", "2"],
    explanation:
      "Правильний відносний порядок: SELECT → WHERE → GROUP BY → HAVING → ORDER BY. Повна форма з джерелом: SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY ...",
  },
  {
    type: "single",
    prompt:
      "Чи коректний цей запит у MySQL 8.x з увімкненим ONLY_FULL_GROUP_BY?",
    context:
      "Countries: Country_Code INTEGER NOT NULL, Country_Name VARCHAR(20) NOT NULL, city_id INTEGER. Первинних або унікальних ключів немає. Функціональна залежність Country_Name від Country_Code не задана.",
    sql: "SELECT Country_Name, COUNT(distinct city_id)\nFROM Countries\nGROUP BY Country_Code",
    options: options([
      "Запит повністю коректний і працюватиме в усіх СУБД",
      "Запит некоректний, бо немає HAVING",
      "Запит відхиляється: Country_Name не входить до GROUP BY, не агрегований і не має доведеної функціональної залежності від Country_Code",
      "Запит некоректний, бо GROUP BY тут не потрібен",
    ]),
    correct: "3",
    explanation:
      "ONLY_FULL_GROUP_BY не дозволяє довільно вибирати Country_Name з групи. Додайте Country_Name до GROUP BY або задайте схему, що доводить функціональну залежність. Наприклад, UNIQUE NOT NULL для Country_Code може змінити допустимість запиту. COUNT(DISTINCT city_id) не рахує NULL.",
  },
  {
    type: "single",
    prompt: "Для чого використовують HAVING?",
    options: options([
      "Для фільтрації рядків у початковій таблиці",
      "Для групування",
      "Для фільтрації вже агрегованих даних",
      "Для сортування",
    ]),
    correct: "3",
    explanation:
      "HAVING перевіряє умови для груп та агрегованих результатів, наприклад HAVING COUNT(*) > 3. Для попереднього відбору рядків використовують WHERE.",
  },
  {
    type: "single",
    prompt:
      "1. Чи можна використовувати HAVING без GROUP BY?\n2. Чи можна використовувати GROUP BY без HAVING?",
    options: options([
      "1 — Так; 2 — Так",
      "1 — Так; 2 — Ні",
      "1 — Ні; 2 — Так",
      "1 — Ні; 2 — Ні",
    ]),
    correct: "1",
    explanation:
      "Обидва варіанти дозволені. Наприклад, SELECT COUNT(*) FROM Customers HAVING COUNT(*) > 3 використовує одну неявну групу без GROUP BY. GROUP BY не вимагає подальшого фільтрування через HAVING.",
  },
  {
    type: "multiple",
    prompt: "Які з наведених функцій є агрегатними в MySQL?",
    options: options([
      "DATE()",
      "MIN()",
      "LENGTH()",
      "GROUP_CONCAT()",
      "GROUP BY",
      "COUNT()",
      "DISTINCT()",
      "LEFT()",
      "TRIM()",
      "SUM()",
    ]),
    correct: ["2", "4", "6", "10"],
    explanation:
      "MIN, GROUP_CONCAT, COUNT і SUM обчислюють результат для групи рядків. DATE, LENGTH, LEFT і TRIM працюють з окремими значеннями. GROUP BY та DISTINCT — синтаксичні конструкції, а не агрегатні функції.",
  },
  {
    type: "single",
    prompt: "Чи можна використовувати агрегатну функцію без GROUP BY?",
    options: options(["Так", "Ні"]),
    correct: "1",
    explanation:
      "Так. Наприклад, SELECT SUM(order_price) FROM Customers агрегує всю вибірку як одну групу. З ONLY_FULL_GROUP_BY не можна довільно додавати неагреговані стовпці. Для порожньої вибірки COUNT повертає 0, а SUM і MAX — NULL.",
  },
]);
