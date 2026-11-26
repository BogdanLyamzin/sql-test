import { options, questions } from "./helpers";

const tableContext =
  "Таблиця `table`: id (integer), price (integer), product_name (varchar). У таблиці 10 записів.";
const caseOptions = [
  'SELECT *,\n    CASE\n        WHEN age < 40 and hobby = "fishing" THEN "you are lazy coala"\n        WHEN age < 40 and hobby = "fishing" THEN "you are brave"\n    END\nFROM `table`',
  'SELECT *,\n    CASE\n        WHEN age < 40 and hobby = "fishing" THEN "you are lazy coala"\n        WHEN age BETWEEN 40 AND 70 and hobby = "alpinism" THEN "you are brave"\n    END\nFROM `table`',
  'SELECT *,\n    CASE\n        WHEN age < 40 and hobby = "fishing" THEN "you are lazy coala"\n        WHEN age < 40 and hobby = "fishing" THEN "you are brave"\n        ELSE hobby\n    END\nFROM `table`',
  'SELECT\n    CASE\n        WHEN age < 40 and hobby = "fishing" THEN "you are lazy coala"\n        WHEN age BETWEEN 40 AND 70 and hobby = "alpinism" THEN "you are brave"\n    END\nFROM `table`',
];
export const test2 = questions(2, [
  {
    type: "multiple",
    prompt: "Якими запитами можна вибрати всі стовпці таблиці?",
    context: "Таблиця `table` має лише стовпці col1, col2, col3.",
    options: options(
      [
        "SELECT columns FROM `table`",
        "SELECT * FROM `table`",
        "SELECT `table` FROM `table`",
        "SELECT col1, col2, col3 FROM `table`",
      ],
      true,
    ),
    correct: ["2", "4"],
    explanation:
      "Зірочка * вибирає всі стовпці. Явне перерахування col1, col2, col3 також вибирає всі три стовпці цієї таблиці.",
  },
  {
    type: "single",
    prompt:
      "Який запит виведе один рядок зі стовпцями name, salary та максимальною зарплатою?",
    context:
      "Таблиця `table` має стовпці name, salary, містить записи; salary — NOT NULL. Якщо максимумів кілька, підходить будь-який один із них.",
    options: options(
      [
        "SELECT salary FROM `table` WHERE salary = MAX(salary)",
        "SELECT * FROM `table` ORDER BY salary DESC",
        "SELECT MAX(salary) FROM `table`",
        "SELECT name, salary FROM `table` ORDER BY salary DESC LIMIT 1",
      ],
      true,
    ),
    correct: "4",
    explanation:
      "ORDER BY salary DESC ставить найбільші зарплати першими, а LIMIT 1 залишає один рядок. MAX(salary) сам по собі не повертає ім’я працівника.",
  },
  {
    type: "single",
    prompt: "Скільки рядків виведе цей запит?",
    context: tableContext,
    sql: "SELECT * FROM `table`\nWHERE (price < 10 AND price > 10) AND price = 10",
    options: options(["0", "1", "10", "Залежить від вмісту таблиці"]),
    correct: "1",
    explanation:
      "Значення не може одночасно бути меншим і більшим за 10. Для NULL умова також не стане TRUE. WHERE не пропустить жодного рядка.",
  },
  {
    type: "single",
    prompt: "Скільки рядків виведе цей запит?",
    context: tableContext + " Стовпець price має обмеження NOT NULL.",
    sql: "SELECT * FROM `table`\nWHERE (price < 10 OR price >= 10) OR (price = 10 AND price = 5)",
    options: options(["0", "5", "10", "Залежить від вмісту таблиці"]),
    correct: "3",
    explanation:
      "Для кожного ненульового числа істинне price < 10 або price >= 10. Тому повернуться всі 10 рядків. Рядки з NULL не пройшли б цю умову, саме тому зазначено NOT NULL.",
  },
  {
    type: "single",
    prompt: "Який синтаксис виразу CASE правильний?",
    options: options(
      [
        "CASE THEN .... WHEN ... ELSE ... END",
        "END CASE .... WHEN.... THEN",
        "WHEN CASE .... THEN CASE .... END",
        "CASE WHEN ... THEN .... ELSE ... END",
      ],
      true,
    ),
    correct: "4",
    explanation:
      "Після CASE записують WHEN з умовою, THEN із результатом, необов’язковий ELSE і завершальне END.",
  },
  {
    type: "ordering",
    prompt: "Установіть логічну послідовність обробки частин запиту.",
    context:
      "Йдеться про логічну модель простого SELECT без групування та віконних функцій. Фізичний план оптимізатора може відрізнятися.",
    items: options(["FROM", "WHERE", "SELECT", "ORDER BY"]),
    correct: ["1", "2", "3", "4"],
    explanation:
      "Спочатку визначають джерело FROM, потім WHERE відбирає рядки, SELECT формує результат, а ORDER BY його сортує. Це логічна модель, а не гарантований фізичний порядок операцій.",
  },
  {
    type: "single",
    prompt: "Як залишити лише записи, де col1 більше за суму col2 та col3?",
    context: "Таблиця `table`: col1 (integer), col2 (integer), col3 (integer).",
    options: options(
      [
        "SELECT * FROM `table` ORDER BY col1 > col2 + col3",
        'SELECT *, CASE WHEN col1 > col2 + col3 THEN "1" ELSE 0 END FROM `table`',
        "SELECT * FROM `table` WHERE col1 > col2 + col3",
        "SELECT col1 > col2 + col3 FROM `table`",
      ],
      true,
    ),
    correct: "3",
    explanation:
      "Саме WHERE відбирає рядки за умовою col1 > col2 + col3. Решта запитів сортують або обчислюють значення без відбору рядків.",
  },
  {
    type: "single",
    prompt: "Виберіть усі записи, де у стовпці name є пропуски (NULL).",
    context:
      'Таблиця `table`: name (varchar), city (varchar). Пропуск означає SQL NULL, а не порожній рядок чи текст "NULL".',
    options: options(
      [
        'SELECT * FROM name WHERE city = "NULL"',
        "SELECT * FROM `table` WHERE name IS NOT NULL",
        'SELECT * FROM `table` WHERE name LIKE "NULL"',
        "SELECT * FROM `table` WHERE name IS NULL",
      ],
      true,
    ),
    correct: "4",
    explanation:
      'Для перевірки відсутнього значення використовують IS NULL. Рядок "NULL" є звичайним текстом і не тотожний SQL NULL.',
  },
  {
    type: "single",
    prompt: "Який запит виведе унікальні повні записи з таблиці?",
    context:
      "Таблиця `table` має лише стовпці name (varchar), city (varchar) і містить повні дублікати рядків.",
    options: options(
      [
        "SELECT * FROM `table`",
        "SELECT DISTINCT name FROM `table`",
        "SELECT DISTINCT city FROM `table`",
        "SELECT DISTINCT name, city FROM `table`",
      ],
      true,
    ),
    correct: "4",
    explanation:
      "DISTINCT name, city видаляє дублікати саме пар значень. DISTINCT лише одного стовпця не повертає повний запис таблиці.",
  },
  {
    type: "single",
    prompt:
      'Виведіть name, age, hobby та додатковий стовпець: для age < 40 і hobby = "fishing" — "you are lazy coala"; для віку від 40 до 70 включно і hobby = "alpinism" — "you are brave"; в інших випадках — NULL.',
    context:
      "Таблиця `table` має лише стовпці name (varchar), age (integer), hobby (varchar).",
    options: options(caseOptions, true),
    correct: "2",
    explanation:
      "Другий запит повертає всі початкові стовпці та CASE з двома різними умовами. BETWEEN включає обидві межі. Без ELSE для решти рядків повертається NULL.",
  },
  {
    type: "single",
    prompt:
      "Як називається мова визначення даних для створення, зміни й видалення структури бази даних: таблиць, індексів і представлень?",
    options: options(["DML", "DDL", "SQL", "XYZ"]),
    correct: "2",
    explanation:
      "DDL (Data Definition Language) — частина SQL для визначення структури. Приклади команд: CREATE, ALTER, DROP. DML працює з даними.",
  },
  {
    type: "matching",
    prompt: "Установіть відповідність між операторами та їхніми діями.",
    items: options([
      "FROM",
      "WHERE",
      "INSERT INTO",
      "CREATE VIEW",
      "IF",
      "ORDER BY",
      "DISTINCT",
    ]),
    options: options([
      "Виведення унікальних значень",
      "Обчислення значення за умовою",
      "Фільтрація даних",
      "Сортування даних",
      "Створення представлення",
      "Додавання записів до таблиці",
      "Вибір таблиці-джерела",
    ]),
    correct: {
      "1": "7",
      "2": "3",
      "3": "6",
      "4": "5",
      "5": "2",
      "6": "4",
      "7": "1",
    },
    explanation:
      "FROM задає джерело, WHERE фільтрує, INSERT INTO додає записи, CREATE VIEW створює представлення, IF() обчислює значення за умовою, ORDER BY сортує, DISTINCT прибирає дублікати.",
  },
  {
    type: "single",
    prompt:
      "Яку команду треба виконати, щоб надалі не зазначати назву бази перед назвою таблиці?",
    options: options(
      [
        "GO database_name",
        "WORK WITH database_name",
        "USE database_name",
        "PLEASE database_name",
      ],
      true,
    ),
    correct: "3",
    explanation:
      "USE database_name обирає поточну базу даних для сеансу. Після цього до її таблиць можна звертатися без префікса бази.",
  },
  {
    type: "multiple",
    prompt: "Які запити вставки рядків завершаться помилкою?",
    context:
      "MySQL 8.x зі STRICT_TRANS_TABLES. Порожня таблиця InnoDB `table`: id INTEGER PRIMARY KEY NOT NULL AUTO_INCREMENT, name VARCHAR(10) NOT NULL, address VARCHAR(100) NOT NULL. Для address немає DEFAULT. Кожен запит перевіряється незалежно.",
    options: options(
      [
        "INSERT INTO `table` ('ddsdsd',  'qddqdqdq')",
        'INSERT INTO `table` (name, address) VALUES ("sdsdsdsddsd", "qsq")',
        'INSERT INTO `table` (id, name, address) VALUES(5, "sdsd", "sdqds")',
        'INSERT INTO `table` (name) VALUES ("sddsds")',
      ],
      true,
    ),
    correct: ["1", "2", "4"],
    explanation:
      "У першому запиті немає VALUES і коректного списку стовпців. У другому name має 11 символів замість дозволених 10, що спричиняє помилку в strict mode. У четвертому пропущено обов’язковий address без DEFAULT. Явне вільне значення id = 5 дозволене.",
  },
  {
    type: "single",
    prompt:
      "Який із варіантів створення таблиці health найкраще відповідає заданій точності?",
    context:
      "П’ять стовпців: ім’я, температура, нижній тиск, верхній тиск, пульс. Температуру потрібно зберігати точно до 0,1 °C, тиск і пульс — як цілі числа. Виберіть найменшу достатню точність DECIMAL серед наведених варіантів.",
    options: options(
      [
        "CREATE TABLE health\n(\n    name varchar(30),\n    temperature decimal(4,1),\n    low_pression integer(3),\n    hight_pression integer(3),\n    puls text\n)",
        "CREATE TABLE health\n(\n    name varchar(30),\n    temperature tinyint,\n    low_pression integer,\n    hight_pression integer,\n    puls integer,\n)",
        "CREATE TABLE health\n(\n    name varchar(30),\n    temperature decimal(8,2),\n    low_pression integer,\n    hight_pression integer,\n    puls integer\n)",
        "CREATE TABLE health\n(\n    name varchar(30),\n    temperature decimal(4,1),\n    low_pression integer,\n    hight_pression integer,\n    puls integer\n)",
      ],
      true,
    ),
    correct: "4",
    explanation:
      "Четвертий варіант має DECIMAL(4,1) для десятих часток і цілочислові поля для тиску та пульсу. DECIMAL(8,2) теж допустимий, але його точність зайва для цієї умови. INTEGER(3) не обмежує значення трьома цифрами. У другому варіанті також є зайва кома перед закривною дужкою.",
  },
  {
    type: "single",
    prompt:
      "Чи можна однією командою повністю видалити базу даних з усіма її таблицями?",
    options: options(["Так", "Ні"]),
    correct: "1",
    explanation:
      "За наявності відповідних прав DROP DATABASE database_name видаляє базу з усіма її таблицями. У цьому застосунку SQL не виконується.",
  },
]);
