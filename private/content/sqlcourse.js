// SQL: SELECT, GROUP BY, JOINs, changing data, interview classics. Practice runs on real SQLite in the browser.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });

  const SETUP = `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL, location TEXT);
INSERT INTO departments VALUES (1,'Engineering','Bengaluru'),(2,'Sales','Delhi'),(3,'Support','Pune'),(4,'HR','Mumbai');
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, dept_id INTEGER REFERENCES departments(id), manager_id INTEGER REFERENCES employees(id), salary INTEGER, city TEXT, joined_on TEXT);
INSERT INTO employees VALUES
 (1,'Meera',1,NULL,180000,'Bengaluru','2019-04-01'),
 (2,'Ravi',1,1,95000,'Delhi','2021-07-15'),
 (3,'Priya',1,1,120000,'Bengaluru','2020-02-10'),
 (4,'Arjun',2,NULL,150000,'Delhi','2018-11-05'),
 (5,'Sneha',2,4,70000,'Delhi','2022-01-20'),
 (6,'Kabir',2,4,82000,'Mumbai','2021-09-01'),
 (7,'Isha',3,NULL,90000,'Pune','2020-06-30'),
 (8,'Dev',3,7,45000,'Pune','2023-03-12'),
 (9,'Ananya',3,7,95000,'Pune','2022-08-08'),
 (10,'Rohan',NULL,NULL,60000,'Mumbai','2024-01-02');
CREATE TABLE tickets (id INTEGER PRIMARY KEY, title TEXT, priority TEXT, status TEXT, assignee_id INTEGER REFERENCES employees(id), opened_on TEXT);
INSERT INTO tickets VALUES
 (1,'Projector not working','High','open',8,'2026-12-01'),
 (2,'Wi-Fi slow in lab 3','Medium','closed',9,'2026-11-20'),
 (3,'Email login fails','High','open',9,'2026-12-10'),
 (4,'Printer jam','Low','closed',8,'2026-11-28'),
 (5,'New laptop setup','Medium','open',8,'2026-12-12'),
 (6,'VPN access request','Low','open',NULL,'2026-12-15'),
 (7,'Server disk full','High','closed',7,'2026-12-03');`;

  const EMP = [["1", "Meera", "Eng · 180000 · Bengaluru"], ["2", "Ravi", "Eng · 95000 · Delhi"], ["3", "Priya", "Eng · 120000 · Bengaluru"], ["4", "Arjun", "Sales · 150000 · Delhi"], ["5", "Sneha", "Sales · 70000 · Delhi"], ["6", "Kabir", "Sales · 82000 · Mumbai"]];
  const rows = (hits, dims) => EMP.map(([id, n, s]) => B("e" + id, n, s, hits.includes(id) ? "hit" : dims === "rest" ? "dim" : ""));

  window.SUBJECTS.push({
    id: "sql",
    name: "SQL",
    short: "SQL",
    color: "#8b5cf6",
    ink: "#ffffff",
    runner: "none",
    blurb: "Query relational databases like MySQL, MariaDB and PostgreSQL: SELECT, GROUP BY, JOINs, updates, and the classic interview questions.",
    data: SETUP.trim(),
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "sql-1",
        title: "SELECT, WHERE and ORDER BY",
        tldr: "SELECT picks columns, FROM picks the table, WHERE filters rows, ORDER BY sorts, LIMIT keeps the first few.",
        lesson: [
          ["Tables, rows, columns", "A relational database (MySQL, MariaDB, PostgreSQL) stores data in <b>tables</b>. Each <b>row</b> is one record, and each <b>column</b> is one field. Your helpdesk used MariaDB; the CRM's identities live in MySQL.", ""],
          ["The shape of a query", "",
`SELECT name, salary          -- which columns
FROM employees               -- which table
WHERE city = 'Delhi'         -- which rows
ORDER BY salary DESC         -- sort (DESC = high to low)
LIMIT 3;                     -- only the first 3`],
          ["Handy filters", "",
`WHERE salary > 100000
WHERE city IN ('Pune', 'Mumbai')
WHERE salary BETWEEN 50000 AND 90000
WHERE name LIKE 'A%'          -- starts with A ( % = anything )
WHERE dept_id IS NULL         -- never "= NULL"
WHERE city = 'Delhi' AND salary > 80000`],
          ["Your practice database", "Three tables: <b>departments</b>, <b>employees</b> (with dept_id and manager_id) and <b>tickets</b> (like your helpdesk). Tap a table name in the practice box to peek at it.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "SELECT * FROM employees;", rows: [{ label: "employees", items: rows([], "") }], note: "Every row and every column (first 6 rows shown)." },
            { code: "SELECT * FROM employees WHERE city = 'Delhi';", rows: [{ label: "employees", items: rows(["2", "4", "5"], "rest") }], result: "Ravi, Arjun, Sneha", note: "<b>WHERE</b> keeps only the rows where the condition is true." },
            { code: "... WHERE salary > 100000", rows: [{ label: "employees", items: rows(["1", "3", "4"], "rest") }], result: "Meera, Priya, Arjun", note: "Numbers compare as you'd expect." },
            { code: "... ORDER BY salary DESC", rows: [{ label: "employees", items: [B("e1", "Meera", "180000"), B("e4", "Arjun", "150000"), B("e3", "Priya", "120000"), B("e2", "Ravi", "95000"), B("e6", "Kabir", "82000"), B("e5", "Sneha", "70000")] }], note: "<b>ORDER BY … DESC</b> sorts from high to low. (ASC, the default, is low to high.)" },
            { code: "... ORDER BY salary DESC LIMIT 3", rows: [{ label: "employees", items: [B("e1", "Meera", "180000", "hit"), B("e4", "Arjun", "150000", "hit"), B("e3", "Priya", "120000", "hit"), B("e2", "Ravi", "95000", "dim"), B("e6", "Kabir", "82000", "dim"), B("e5", "Sneha", "70000", "dim")] }], result: "top 3 earners", note: "<b>LIMIT</b> keeps only the first rows: a top-3 list." },
          ],
        },
        understand: [
          { id: "sql-1-p1", kind: "bug", code: "SELECT name\nFROM employees\nWHERE dept_id = NULL;", line: 3, why: "Nothing equals NULL, not even NULL, so this returns no rows. Use IS NULL.", fix: "WHERE dept_id IS NULL;" },
          { id: "sql-1-p2", kind: "blank", code: "-- names starting with A, highest salary first\nSELECT name, salary FROM employees\nWHERE name [[0]] 'A%'\nORDER BY salary [[1]];", blanks: [{ options: ["LIKE", "=", "IN"], answer: "LIKE" }, { options: ["DESC", "ASC", "UP"], answer: "DESC" }], why: "LIKE with % matches patterns; DESC sorts high to low." },
          { id: "sql-1-p3", kind: "predict", q: "In which order does the database run these clauses?", code: "SELECT name FROM employees WHERE city = 'Pune' ORDER BY name LIMIT 2;", options: ["SELECT → FROM → WHERE → ORDER BY → LIMIT", "FROM → WHERE → SELECT → ORDER BY → LIMIT", "WHERE → FROM → SELECT → LIMIT → ORDER BY", "Top to bottom, as written"], answer: 1, why: "It finds the table, filters rows, picks columns, sorts, then limits. That's why you can't use a SELECT alias inside WHERE." },
        ],
        console: "sql",
        sqlSetup: SETUP,
        tasks: [
          { id: "sql-1-t1", text: "Show <b>every column</b> of every employee.", hint: "SELECT * FROM table", solution: "SELECT * FROM employees;" },
          { id: "sql-1-t2", text: "Show only the <code>name</code> and <code>salary</code> of employees.", hint: "List the columns after SELECT, separated by a comma.", solution: "SELECT name, salary FROM employees;" },
          { id: "sql-1-t3", text: "All employees who live in <code>Delhi</code>.", hint: "WHERE city = '…' (text goes in single quotes)", solution: "SELECT * FROM employees WHERE city = 'Delhi';" },
          { id: "sql-1-t4", text: "<code>name</code> and <code>salary</code> of people earning <b>more than 100000</b>, highest first.", hint: "WHERE salary > … ORDER BY salary DESC", solution: "SELECT name, salary FROM employees WHERE salary > 100000 ORDER BY salary DESC;", ordered: true },
          { id: "sql-1-t5", text: "All employees in <code>Pune</code> or <code>Mumbai</code>. Use <code>IN</code>.", hint: "WHERE city IN ('…', '…')", solution: "SELECT * FROM employees WHERE city IN ('Pune', 'Mumbai');" },
          { id: "sql-1-t6", text: "All employees whose name starts with <code>A</code>.", hint: "LIKE 'A%'", solution: "SELECT * FROM employees WHERE name LIKE 'A%';" },
          { id: "sql-1-t7", text: "All employees with <b>no department</b>.", hint: "IS NULL, not = NULL", solution: "SELECT * FROM employees WHERE dept_id IS NULL;" },
          { id: "sql-1-t8", text: "<code>name</code> and <code>joined_on</code> of the <b>3 most recent</b> joiners.", hint: "ORDER BY joined_on DESC LIMIT 3", solution: "SELECT name, joined_on FROM employees ORDER BY joined_on DESC LIMIT 3;", ordered: true },
        ],
        cards: [
          { q: "In what order does SQL execute a SELECT?", a: "\"FROM and JOIN, then WHERE, GROUP BY, HAVING, SELECT, ORDER BY, and finally LIMIT. That's why a column alias from SELECT can be used in ORDER BY but not in WHERE.\"" },
          { q: "Why IS NULL instead of = NULL?", a: "\"NULL means unknown, so any comparison with it is unknown, not true. Even NULL = NULL isn't true. IS NULL and IS NOT NULL are the correct tests.\"" },
          { q: "What's the difference between DELETE, TRUNCATE and DROP?", a: "\"DELETE removes chosen rows (with WHERE) and can be rolled back. TRUNCATE quickly removes all rows but keeps the table. DROP removes the whole table, structure included.\"" },
        ],
        quiz: [
          { q: "Which keyword filters rows?", a: ["ORDER BY", "WHERE", "SELECT"], c: 1, why: "WHERE keeps the rows where the condition is true." },
          { q: "ORDER BY salary DESC sorts…", a: ["low to high", "high to low", "alphabetically"], c: 1, why: "DESC means descending." },
          { q: "LIKE 'A%' matches…", a: ["exactly 'A%'", "anything starting with A", "anything ending with A"], c: 1, why: "% means any characters." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "sql-2",
        title: "Counting and grouping",
        tldr: "COUNT, SUM, AVG, MIN and MAX squash rows into numbers. GROUP BY does it per group. HAVING filters groups; WHERE filters rows.",
        lesson: [
          ["Aggregate functions", "",
`SELECT COUNT(*) FROM employees;            -- how many rows
SELECT AVG(salary) FROM employees;         -- average
SELECT MIN(salary), MAX(salary) FROM employees;
SELECT SUM(salary) AS payroll FROM employees;   -- AS gives a name`],
          ["GROUP BY: one answer per group", "GROUP BY splits the rows into piles and runs the aggregate once per pile.",
`SELECT dept_id, COUNT(*) AS people, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id;`],
          ["WHERE vs HAVING", "<b>WHERE</b> filters rows <i>before</i> grouping. <b>HAVING</b> filters groups <i>after</i> grouping, so it can use COUNT or AVG.",
`SELECT dept_id, AVG(salary)
FROM employees
WHERE city <> 'Mumbai'            -- drop rows first
GROUP BY dept_id
HAVING AVG(salary) > 100000;      -- then drop groups`],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "SELECT dept_id, COUNT(*) FROM employees GROUP BY dept_id;", rows: [{ label: "employees", items: [B("1", "Meera", "dept 1"), B("4", "Arjun", "dept 2"), B("2", "Ravi", "dept 1"), B("7", "Isha", "dept 3"), B("5", "Sneha", "dept 2"), B("3", "Priya", "dept 1"), B("8", "Dev", "dept 3")] }], note: "Rows arrive in no particular order." },
            { code: "GROUP BY dept_id", rows: [{ label: "dept 1", items: [B("1", "Meera", "", "hit"), B("2", "Ravi", "", "hit"), B("3", "Priya", "", "hit")] }, { label: "dept 2", items: [B("4", "Arjun"), B("5", "Sneha")] }, { label: "dept 3", items: [B("7", "Isha"), B("8", "Dev")] }], note: "GROUP BY puts the rows into one pile per department." },
            { code: "COUNT(*) per pile", rows: [{ label: "result", items: [B("g1", "dept 1", "3 people", "new"), B("g2", "dept 2", "2 people", "new"), B("g3", "dept 3", "2 people", "new")] }], result: "one row per group", note: "The aggregate runs once per pile, so you get one result row per group." },
            { code: "... HAVING COUNT(*) > 2", rows: [{ label: "result", items: [B("g1", "dept 1", "3 people", "hit"), B("g2", "dept 2", "2 people", "dim"), B("g3", "dept 3", "2 people", "dim")] }], result: "dept 1", note: "<b>HAVING</b> filters the groups after counting. WHERE couldn't do this, because it runs before grouping." },
          ],
        },
        understand: [
          { id: "sql-2-p1", kind: "bug", code: "SELECT dept_id, AVG(salary)\nFROM employees\nWHERE AVG(salary) > 100000\nGROUP BY dept_id;", line: 3, why: "WHERE runs before grouping, so it can't use AVG. Filter groups with HAVING after GROUP BY.", fix: "-- remove the WHERE line and add after GROUP BY:\nHAVING AVG(salary) > 100000;" },
          { id: "sql-2-p2", kind: "predict", q: "employees has 10 rows, and 1 of them has salary NULL. What do the two counts return?", code: "SELECT COUNT(*), COUNT(salary) FROM employees;", options: ["10 and 10", "10 and 9", "9 and 9", "9 and 10"], answer: 1, why: "COUNT(*) counts rows; COUNT(column) skips NULLs." },
          { id: "sql-2-p3", kind: "match", q: "Match each function to its result.", pairs: [["COUNT(*)", "How many rows"], ["SUM(salary)", "Total of all salaries"], ["AVG(salary)", "Average salary"], ["MAX(salary)", "Highest salary"], ["HAVING", "Filter groups after grouping"]] },
        ],
        console: "sql",
        sqlSetup: SETUP,
        tasks: [
          { id: "sql-2-t1", text: "How many employees are there? (one number)", hint: "COUNT(*)", solution: "SELECT COUNT(*) FROM employees;" },
          { id: "sql-2-t2", text: "The <b>average salary</b> of all employees.", hint: "AVG(salary)", solution: "SELECT AVG(salary) FROM employees;" },
          { id: "sql-2-t3", text: "Number of employees in each department: <code>dept_id</code> and the count.", hint: "SELECT dept_id, COUNT(*) … GROUP BY dept_id", solution: "SELECT dept_id, COUNT(*) FROM employees GROUP BY dept_id;" },
          { id: "sql-2-t4", text: "The <b>highest salary</b> in each department: <code>dept_id</code> and the max.", hint: "MAX(salary) with GROUP BY", solution: "SELECT dept_id, MAX(salary) FROM employees GROUP BY dept_id;" },
          { id: "sql-2-t5", text: "Departments whose <b>average salary is above 100000</b>: <code>dept_id</code> and the average.", hint: "GROUP BY … HAVING AVG(salary) > 100000", solution: "SELECT dept_id, AVG(salary) FROM employees GROUP BY dept_id HAVING AVG(salary) > 100000;" },
          { id: "sql-2-t6", text: "Count <b>open</b> tickets per <code>priority</code>: priority and count.", hint: "WHERE status = 'open' GROUP BY priority", solution: "SELECT priority, COUNT(*) FROM tickets WHERE status = 'open' GROUP BY priority;" },
        ],
        cards: [
          { q: "WHERE vs HAVING?", a: "\"WHERE filters individual rows before grouping, so it can't use aggregates. HAVING filters groups after GROUP BY, so it can use COUNT, SUM or AVG.\"" },
          { q: "COUNT(*) vs COUNT(column)?", a: "\"COUNT(*) counts every row. COUNT(column) counts only rows where that column isn't NULL. COUNT(DISTINCT column) counts unique values.\"" },
          { q: "Can you SELECT a column that isn't in GROUP BY?", a: "\"Only inside an aggregate, like MAX(name). Strict databases (PostgreSQL, MySQL with ONLY_FULL_GROUP_BY) reject it otherwise, because there's no single value per group.\"" },
        ],
        quiz: [
          { q: "Which filters groups?", a: ["WHERE", "HAVING", "ORDER BY"], c: 1, why: "HAVING runs after GROUP BY." },
          { q: "GROUP BY dept_id with 3 departments returns…", a: ["one row per employee", "one row per department", "one row in total"], c: 1, why: "One result row per group." },
          { q: "AS in SELECT AVG(salary) AS avg_salary…", a: ["renames the result column", "filters rows", "creates a table"], c: 0, why: "It's an alias." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "sql-3",
        title: "JOINs: combining tables",
        tldr: "JOIN glues rows from two tables where a column matches. INNER keeps only matches; LEFT keeps every left row, filling NULLs where there's no match.",
        lesson: [
          ["Why JOIN?", "Data is split across tables so nothing is repeated: an employee stores only <code>dept_id</code>, and the department's name lives in <b>departments</b>. A JOIN puts them back together.", ""],
          ["INNER JOIN", "Keeps only rows that have a match on both sides.",
`SELECT e.name, d.name AS department
FROM employees e                      -- e and d are short aliases
JOIN departments d ON e.dept_id = d.id;`],
          ["LEFT JOIN", "Keeps <b>every</b> row from the left table. Where there's no match, the right side's columns are NULL. It's great for finding things that are missing.",
`-- departments with nobody in them
SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.id IS NULL;`],
          ["Self join", "A table joined to itself: employees and their managers, who are also employees.",
`SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m ON e.manager_id = m.id;`],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "employees  +  departments", rows: [{ label: "employees", items: [B("e1", "Meera", "dept 1"), B("e4", "Arjun", "dept 2"), B("e7", "Isha", "dept 3"), B("e10", "Rohan", "dept NULL")] }, { label: "departments", items: [B("d1", "Engineering", "id 1"), B("d2", "Sales", "id 2"), B("d3", "Support", "id 3"), B("d4", "HR", "id 4")] }], note: "Two tables. Rohan has no department, and nobody works in HR." },
            { code: "FROM employees e JOIN departments d ON e.dept_id = d.id", rows: [{ label: "INNER JOIN result", items: [B("j1", "Meera · Engineering", "", "new"), B("j4", "Arjun · Sales", "", "new"), B("j7", "Isha · Support", "", "new")] }], note: "<b>INNER JOIN</b> pairs rows whose dept_id equals the department's id. Rohan and HR have no partner, so they're left out." },
            { code: "FROM employees e LEFT JOIN departments d ON ...", rows: [{ label: "LEFT JOIN result", items: [B("j1", "Meera · Engineering"), B("j4", "Arjun · Sales"), B("j7", "Isha · Support"), B("j10", "Rohan · NULL", "kept!", "new")] }], note: "<b>LEFT JOIN</b> keeps every employee. Rohan stays, with NULL for the department." },
            { code: "FROM departments d LEFT JOIN employees e ... WHERE e.id IS NULL", rows: [{ label: "result", items: [B("d4", "HR", "no employees", "hit")] }], result: "HR", note: "Flip it: keep every department, then keep only those with no match. That's how you find what's missing." },
          ],
        },
        understand: [
          { id: "sql-3-p1", kind: "predict", q: "employees has 10 rows, and 1 (Rohan) has no department. How many rows come back?", code: "SELECT e.name, d.name\nFROM employees e\nLEFT JOIN departments d ON e.dept_id = d.id;", options: ["9", "10", "4", "40"], answer: 1, why: "LEFT JOIN keeps every employee, Rohan with NULL. An INNER JOIN would give 9." },
          { id: "sql-3-p2", kind: "blank", code: "-- each employee with their manager's name\nSELECT e.name, m.name\nFROM employees e\n[[0]] employees m ON e.[[1]] = m.id;", blanks: [{ options: ["JOIN", "UNION", "GROUP BY"], answer: "JOIN" }, { options: ["manager_id", "dept_id", "id"], answer: "manager_id" }], why: "A self join: match each employee's manager_id to another employee's id." },
          { id: "sql-3-p3", kind: "match", q: "Match each JOIN to what it keeps.", pairs: [["INNER JOIN", "Only rows that match on both sides"], ["LEFT JOIN", "All left rows, NULL where there's no match"], ["RIGHT JOIN", "All right rows, NULL where there's no match"], ["FULL OUTER JOIN", "All rows from both sides"], ["Self join", "A table joined to itself"]] },
        ],
        console: "sql",
        sqlSetup: SETUP,
        tasks: [
          { id: "sql-3-t1", text: "Each employee's <code>name</code> with their <b>department name</b> (only employees that have one).", hint: "FROM employees e JOIN departments d ON e.dept_id = d.id", solution: "SELECT e.name, d.name FROM employees e JOIN departments d ON e.dept_id = d.id;" },
          { id: "sql-3-t2", text: "<b>All</b> employees with their department name, including Rohan who has none.", hint: "LEFT JOIN", solution: "SELECT e.name, d.name FROM employees e LEFT JOIN departments d ON e.dept_id = d.id;" },
          { id: "sql-3-t3", text: "The <b>names of departments that have no employees</b>.", hint: "departments LEFT JOIN employees … WHERE e.id IS NULL", solution: "SELECT d.name FROM departments d LEFT JOIN employees e ON e.dept_id = d.id WHERE e.id IS NULL;" },
          { id: "sql-3-t4", text: "Each employee's name next to their <b>manager's name</b> (only people who have a manager).", hint: "Self join: employees e JOIN employees m ON e.manager_id = m.id", solution: "SELECT e.name, m.name FROM employees e JOIN employees m ON e.manager_id = m.id;" },
          { id: "sql-3-t5", text: "<b>Open</b> tickets with the assignee's name: ticket <code>title</code> and employee <code>name</code> (skip unassigned).", hint: "tickets t JOIN employees e ON t.assignee_id = e.id WHERE t.status = 'open'", solution: "SELECT t.title, e.name FROM tickets t JOIN employees e ON t.assignee_id = e.id WHERE t.status = 'open';" },
          { id: "sql-3-t6", text: "Number of employees per <b>department name</b>, including departments with zero.", hint: "departments LEFT JOIN employees, GROUP BY department, COUNT(e.id)", solution: "SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.dept_id = d.id GROUP BY d.id, d.name;" },
        ],
        cards: [
          { q: "INNER vs LEFT JOIN?", a: "\"INNER JOIN returns only rows with a match in both tables. LEFT JOIN returns every row from the left table, with NULLs where the right table has no match. That's useful for 'customers with no orders'.\"" },
          { q: "What is a self join? Give an example.", a: "\"Joining a table to itself with two aliases, like employees e JOIN employees m ON e.manager_id = m.id, to list each employee with their manager.\"" },
          { q: "What are a primary key and a foreign key?", a: "\"A primary key uniquely identifies each row (employees.id). A foreign key is a column that points at another table's primary key (employees.dept_id → departments.id), and the database can enforce that it exists.\"" },
        ],
        quiz: [
          { q: "To find departments with no employees you'd use…", a: ["INNER JOIN", "LEFT JOIN + IS NULL", "GROUP BY only"], c: 1, why: "Keep all departments, then keep the unmatched ones." },
          { q: "ON e.dept_id = d.id is the…", a: ["join condition", "filter", "sort"], c: 0, why: "It says which rows pair up." },
          { q: "COUNT(e.id) vs COUNT(*) after a LEFT JOIN, for a department with 0 people:", a: ["both 1", "COUNT(e.id) = 0, COUNT(*) = 1", "both 0"], c: 1, why: "The NULL row still counts for COUNT(*)." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "sql-4",
        title: "INSERT, UPDATE, DELETE and transactions",
        tldr: "INSERT adds rows, UPDATE changes them, DELETE removes them, and you always use WHERE. Transactions make several changes all-or-nothing.",
        lesson: [
          ["Changing data", "",
`INSERT INTO employees (id, name, dept_id, salary) VALUES (11, 'Zara', 1, 88000);
UPDATE employees SET salary = salary * 1.1 WHERE dept_id = 3;
DELETE FROM tickets WHERE status = 'closed';`],
          ["Always check your WHERE", "<code>UPDATE employees SET salary = 0;</code> with no WHERE changes <b>every row</b>. Run it as a SELECT with the same WHERE first, to see which rows you'll hit.", ""],
          ["Constraints keep data clean", "<b>PRIMARY KEY</b>: unique id. <b>NOT NULL</b>: must have a value. <b>UNIQUE</b>: no duplicates (e.g. email). <b>FOREIGN KEY</b>: must point at a real row. <b>CHECK</b>: custom rules like salary > 0.", ""],
          ["Transactions: all or nothing", "Group changes so they either all succeed or all roll back. That's essential for money.",
`BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;     -- or ROLLBACK; if anything failed`],
          ["ACID", "<b>Atomic</b> (all or nothing), <b>Consistent</b> (rules always hold), <b>Isolated</b> (transactions don't trip over each other), <b>Durable</b> (once committed, it survives crashes).", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "-- accounts before the transfer", rows: [{ label: "accounts", items: [B("a1", "Ravi", "₹2,000"), B("a2", "Priya", "₹1,000")] }], note: "Ravi sends ₹500 to Priya. That's two updates that must happen together." },
            { code: "BEGIN; UPDATE … SET balance = balance - 500 WHERE id = 1;", rows: [{ label: "accounts (inside the transaction)", items: [B("a1", "Ravi", "₹1,500", "hit"), B("a2", "Priya", "₹1,000")] }], note: "Step one, inside a transaction: the change isn't permanent yet." },
            { code: "-- the server crashes before the second UPDATE!", rows: [{ label: "accounts", items: [B("a1", "Ravi", "₹1,500 ?", "dim"), B("a2", "Priya", "₹1,000")] }], note: "Without a transaction, ₹500 would simply vanish." },
            { code: "ROLLBACK (automatic after the crash)", rows: [{ label: "accounts", items: [B("a1", "Ravi", "₹2,000", "new"), B("a2", "Priya", "₹1,000")] }], result: "nothing lost", note: "The unfinished transaction is rolled back: all or nothing (<b>atomic</b>)." },
            { code: "BEGIN; … both UPDATEs …; COMMIT;", rows: [{ label: "accounts", items: [B("a1", "Ravi", "₹1,500", "hit"), B("a2", "Priya", "₹1,500", "hit")] }], result: "committed ✓", note: "Retry, and this time both updates run, then COMMIT makes them permanent (<b>durable</b>)." },
          ],
        },
        understand: [
          { id: "sql-4-p1", kind: "bug", code: "-- give Dev a raise\nUPDATE employees\nSET salary = 50000;", line: 3, why: "There's no WHERE, so EVERY employee now earns 50000. Always add a WHERE.", fix: "SET salary = 50000\nWHERE id = 8;" },
          { id: "sql-4-p2", kind: "match", q: "Match each constraint to what it ensures.", pairs: [["PRIMARY KEY", "Every row has a unique id"], ["NOT NULL", "A value must be present"], ["UNIQUE", "No two rows share it (e.g. email)"], ["FOREIGN KEY", "It points at a row that exists"], ["CHECK", "A custom rule like salary > 0"]] },
          { id: "sql-4-p3", kind: "predict", q: "What is Ravi's balance at the end?", code: "-- Ravi has 2000\nBEGIN;\nUPDATE accounts SET balance = balance - 500 WHERE name = 'Ravi';\nROLLBACK;\nSELECT balance FROM accounts WHERE name = 'Ravi';", options: ["1500", "2000", "500", "an error"], answer: 1, why: "ROLLBACK undoes everything since BEGIN." },
        ],
        console: "sql",
        sqlSetup: SETUP,
        tasks: [
          { id: "sql-4-t1", text: "Add an employee: id <code>11</code>, name <code>'Zara'</code>, dept_id <code>1</code>, manager_id <code>1</code>, salary <code>88000</code>, city <code>'Pune'</code>, joined_on <code>'2026-12-18'</code>.", hint: "INSERT INTO employees (id, name, dept_id, manager_id, salary, city, joined_on) VALUES (…);", solution: "INSERT INTO employees (id, name, dept_id, manager_id, salary, city, joined_on) VALUES (11, 'Zara', 1, 1, 88000, 'Pune', '2026-12-18');", verify: "SELECT * FROM employees ORDER BY id;" },
          { id: "sql-4-t2", text: "Give everyone in the Support department (<code>dept_id = 3</code>) a <b>10% raise</b>.", hint: "UPDATE employees SET salary = salary * 1.1 WHERE …", solution: "UPDATE employees SET salary = salary * 1.1 WHERE dept_id = 3;", verify: "SELECT id, salary FROM employees ORDER BY id;" },
          { id: "sql-4-t3", text: "Close ticket <code>3</code> (set its status to <code>'closed'</code>).", hint: "UPDATE tickets SET status = '…' WHERE id = …", solution: "UPDATE tickets SET status = 'closed' WHERE id = 3;", verify: "SELECT id, status FROM tickets ORDER BY id;" },
          { id: "sql-4-t4", text: "Delete all <b>closed</b> tickets with priority <code>'Low'</code>.", hint: "DELETE FROM tickets WHERE status = … AND priority = …", solution: "DELETE FROM tickets WHERE status = 'closed' AND priority = 'Low';", verify: "SELECT id FROM tickets ORDER BY id;" },
        ],
        cards: [
          { q: "What is a transaction, and what is ACID?", a: "\"A group of statements that succeed or fail together. ACID: Atomic (all or nothing), Consistent (constraints always hold), Isolated (concurrent transactions don't interfere), Durable (committed data survives crashes).\"" },
          { q: "How do you safely run an UPDATE in production?", a: "\"Run a SELECT with the same WHERE first to see the affected rows, do it inside a transaction, check the row count, then COMMIT. Have a backup, and use migrations for schema changes.\"" },
          { q: "What is normalization?", a: "\"Organising tables so each fact is stored once, e.g. department names in their own table referenced by id. It avoids update errors and duplication. Sometimes we denormalize on purpose for read speed.\"" },
        ],
        quiz: [
          { q: "UPDATE without WHERE…", a: ["changes nothing", "changes every row", "errors"], c: 1, why: "Always add WHERE." },
          { q: "Which keyword makes a transaction's changes permanent?", a: ["COMMIT", "ROLLBACK", "BEGIN"], c: 0, why: "ROLLBACK undoes them." },
          { q: "A FOREIGN KEY ensures…", a: ["values are unique", "the referenced row exists", "the value isn't NULL"], c: 1, why: "Referential integrity." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "sql-5",
        title: "Interview classics",
        tldr: "The second-highest salary, the top earner per group, duplicates, ranking, and the index questions interviewers love.",
        lesson: [
          ["Subqueries", "A query inside a query.",
`-- second highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- or: skip the first, take one
SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;`],
          ["Window functions", "These compute across related rows <b>without</b> collapsing them, which makes them perfect for rankings and per-group top-N.",
`SELECT name, dept_id, salary,
       ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,       -- 1, 2, 2, 4
       DENSE_RANK() OVER (ORDER BY salary DESC) AS drnk       -- 1, 2, 2, 3
FROM employees;`],
          ["Indexes", "An index is a sorted lookup structure on a column, like the index at the back of a book. It makes WHERE, JOIN and ORDER BY on that column fast, but every index slows INSERT and UPDATE a little and uses space. Use <code>EXPLAIN</code> to see whether a query uses an index.",
`CREATE INDEX idx_tickets_status ON tickets(status);
EXPLAIN SELECT * FROM tickets WHERE status = 'open';`],
          ["SQL or NoSQL?", "SQL suits structured, related data that needs JOINs and transactions (orders, payments, identities). NoSQL suits flexible or nested data and massive scale (activity feeds, catalogs). Your CRM uses both, which you can explain!", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "ORDER BY salary DESC", rows: [{ label: "salaries", items: [B("a", "Meera", "180000"), B("b", "Arjun", "150000"), B("c", "Priya", "120000"), B("d", "Ravi", "95000"), B("e", "Ananya", "95000"), B("f", "Isha", "90000")] }], note: "Ravi and Ananya are tied on salary. Watch how each ranking function treats the tie." },
            { code: "ROW_NUMBER() OVER (ORDER BY salary DESC)", rows: [{ label: "salaries", items: [B("a", "Meera", "1"), B("b", "Arjun", "2"), B("c", "Priya", "3"), B("d", "Ravi", "4", "hit"), B("e", "Ananya", "5", "hit"), B("f", "Isha", "6")] }], note: "<b>ROW_NUMBER</b>: every row gets a different number, even when tied." },
            { code: "RANK() OVER (ORDER BY salary DESC)", rows: [{ label: "salaries", items: [B("a", "Meera", "1"), B("b", "Arjun", "2"), B("c", "Priya", "3"), B("d", "Ravi", "4", "hit"), B("e", "Ananya", "4", "hit"), B("f", "Isha", "6", "new")] }], note: "<b>RANK</b>: ties share a number, then it skips (4, 4, 6)." },
            { code: "DENSE_RANK() OVER (ORDER BY salary DESC)", rows: [{ label: "salaries", items: [B("a", "Meera", "1"), B("b", "Arjun", "2"), B("c", "Priya", "3"), B("d", "Ravi", "4", "hit"), B("e", "Ananya", "4", "hit"), B("f", "Isha", "5", "new")] }], note: "<b>DENSE_RANK</b>: ties share a number, with no gap (4, 4, 5). Use it for \"Nth highest salary\"." },
          ],
        },
        understand: [
          { id: "sql-5-p1", kind: "predict", q: "Salaries are 300, 200, 200, 100. What does this return?", code: "SELECT DISTINCT salary FROM pay ORDER BY salary DESC LIMIT 1 OFFSET 1;", options: ["300", "200", "100", "nothing"], answer: 1, why: "DISTINCT gives 300, 200, 100. OFFSET 1 skips 300, and LIMIT 1 takes 200." },
          { id: "sql-5-p2", kind: "match", q: "Match each tool to its classic use.", pairs: [["Subquery", "Second-highest salary"], ["GROUP BY … HAVING COUNT(*) > 1", "Find duplicates"], ["ROW_NUMBER() OVER (PARTITION BY …)", "Top earner per department"], ["DENSE_RANK()", "Nth highest without gaps"], ["Index", "Make WHERE on a column fast"]] },
          { id: "sql-5-p3", kind: "predict", q: "Which statement about indexes is TRUE?", code: "CREATE INDEX idx_email ON users(email);", options: ["They make every query faster", "They speed up lookups on email but slightly slow inserts and updates", "They replace the primary key", "They store a second copy of the whole table"], answer: 1, why: "Indexes are a trade-off: faster reads on that column, a little slower writes, and some extra storage." },
        ],
        console: "sql",
        sqlSetup: SETUP,
        tasks: [
          { id: "sql-5-t1", text: "The <b>second highest</b> salary (one number).", hint: "MAX(salary) WHERE salary < (SELECT MAX(salary) …)", solution: "SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);" },
          { id: "sql-5-t2", text: "The <b>highest-paid employee in each department</b>: <code>dept_id</code>, <code>name</code>, <code>salary</code> (skip people with no department).", hint: "ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC), then keep rn = 1", solution: "SELECT dept_id, name, salary FROM (SELECT dept_id, name, salary, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn FROM employees WHERE dept_id IS NOT NULL) WHERE rn = 1;" },
          { id: "sql-5-t3", text: "Names of employees who earn <b>more than their manager</b>.", hint: "Self join e → m on manager_id, WHERE e.salary > m.salary", solution: "SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;" },
          { id: "sql-5-t4", text: "Salaries that appear <b>more than once</b>: <code>salary</code> and how many.", hint: "GROUP BY salary HAVING COUNT(*) > 1", solution: "SELECT salary, COUNT(*) FROM employees GROUP BY salary HAVING COUNT(*) > 1;" },
          { id: "sql-5-t5", text: "Every employee's <code>name</code>, <code>salary</code> and their <b>DENSE_RANK</b> by salary (highest = 1).", hint: "DENSE_RANK() OVER (ORDER BY salary DESC)", solution: "SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) FROM employees;" },
        ],
        cards: [
          { q: "How do you find the Nth highest salary?", a: "\"With DENSE_RANK() OVER (ORDER BY salary DESC) in a subquery, keeping rank = N, which handles ties correctly. Or SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET N-1.\"" },
          { q: "RANK vs DENSE_RANK vs ROW_NUMBER?", a: "\"ROW_NUMBER numbers every row uniquely. RANK gives ties the same number and then skips (1, 2, 2, 4). DENSE_RANK gives ties the same number with no gaps (1, 2, 2, 3).\"" },
          { q: "How do you speed up a slow query?", a: "\"Check it with EXPLAIN, add indexes on the columns used in WHERE, JOIN and ORDER BY, select only the columns you need, avoid functions on indexed columns in WHERE, paginate, and cache results that are read a lot.\"" },
        ],
        quiz: [
          { q: "Which gives 1, 2, 2, 3 for tied values?", a: ["ROW_NUMBER", "RANK", "DENSE_RANK"], c: 2, why: "No gaps after ties." },
          { q: "PARTITION BY dept_id in a window function means…", a: ["number rows separately within each department", "delete departments", "group and collapse rows"], c: 0, why: "Windows don't collapse rows." },
          { q: "EXPLAIN is used to…", a: ["see how the database will run a query", "explain SQL in English", "encrypt a query"], c: 0, why: "It shows the query plan and index use." },
        ],
        challenges: [],
      },
    ],
  });
})();
