// JavaScript basics: lessons, challenges and quizzes.
// Lesson sections are [heading, text (HTML), code]. Tests are [name, code] and use eq(actual, expected) / ok(condition, message).
window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push({
  id: "js",
  name: "JavaScript",
  short: "JS",
  color: "#ffd23f",
  ink: "#17171f",
  runner: "js",
  blurb: "The language under all of MERN. Variables, functions, arrays, objects and async code.",
  chapters: [
    // ------------------------------------------------------------ 1
    {
      id: "js-1",
      title: "Variables and types",
      lesson: [
        ["Storing values", "Use <code>const</code> for values that never change and <code>let</code> for values that do. Don't use the old <code>var</code>.",
`const name = "Ravi";    // text (a string)
let age = 20;           // a number
const isStudent = true; // a boolean (true / false)

age = 21;               // OK: let can change
// name = "Priya";      // Error: const can't change`],
        ["Types", "Every value has a type. <code>typeof</code> tells you which one.",
`typeof "hello"    // "string"
typeof 42         // "number"
typeof true       // "boolean"
typeof undefined  // "undefined" (no value yet)
typeof null       // "object"  (an old JavaScript bug!)`],
        ["Template literals", "Backticks let you put values inside text with <code>${ }</code>. You'll use this all the time in APIs.",
`const city = "Delhi";
const msg = \`Ravi lives in \${city}\`;
console.log(msg); // Ravi lives in Delhi`],
        ["Compare with ===", "Always compare with <code>===</code>. It checks the value <em>and</em> the type. <code>==</code> converts types first and causes surprises.",
`5 === 5     // true
"5" === 5   // false (text vs number)
"5" == 5    // true  (surprise! avoid ==)
age >= 18   // true or false`],
      ],
      challenges: [
        {
          id: "js-1-a",
          title: "Say hello",
          task: "Write a function <code>greet(name)</code> that <b>returns</b> the text <code>\"Hello, NAME!\"</code>. Use a template literal.",
          starter: `function greet(name) {
  // return a greeting here
}

console.log(greet("Riya"));`,
          solution: `function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("Riya"));`,
          hint: "Inside the function write: return `Hello, ${name}!`; (with backticks, not quotes).",
          tests: [
            ['greet("Riya") returns "Hello, Riya!"', 'eq(greet("Riya"), "Hello, Riya!")'],
            ['works for any name', 'eq(greet("Kabir"), "Hello, Kabir!")'],
          ],
        },
        {
          id: "js-1-b",
          title: "Old enough?",
          task: "Write <code>isAdult(age)</code> that returns <code>true</code> if age is 18 or more, otherwise <code>false</code>.",
          starter: `function isAdult(age) {
  // your code here
}`,
          solution: `function isAdult(age) {
  return age >= 18;
}`,
          hint: "A comparison like age >= 18 is already true or false, so you can return it directly.",
          tests: [
            ["isAdult(20) is true", "eq(isAdult(20), true)"],
            ["isAdult(18) is true (18 counts)", "eq(isAdult(18), true)"],
            ["isAdult(15) is false", "eq(isAdult(15), false)"],
          ],
        },
        {
          id: "js-1-c",
          title: "Name the type",
          task: "Write <code>kindOf(value)</code> that returns <code>\"text\"</code> for strings, <code>\"number\"</code> for numbers, <code>\"yes/no\"</code> for booleans and <code>\"other\"</code> for anything else.",
          starter: `function kindOf(value) {
  // use typeof value
}`,
          solution: `function kindOf(value) {
  if (typeof value === "string") return "text";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "yes/no";
  return "other";
}`,
          hint: 'Use if (typeof value === "string") return "text"; and so on, with "other" at the end.',
          tests: [
            ['kindOf("hi") is "text"', 'eq(kindOf("hi"), "text")'],
            ['kindOf(7) is "number"', 'eq(kindOf(7), "number")'],
            ['kindOf(false) is "yes/no"', 'eq(kindOf(false), "yes/no")'],
            ['kindOf(null) is "other"', 'eq(kindOf(null), "other")'],
          ],
        },
      ],
      quiz: [
        { q: "Which keyword should you use for a value that will change later?", a: ["const", "let", "var"], c: 1, why: "let can be reassigned. const can't, and var is the old way." },
        { q: 'What is "5" === 5 ?', a: ["true", "false", "an error"], c: 1, why: "=== checks the type too: a string is not a number." },
        { q: "Which line puts a variable inside text?", a: ['"Hi ${name}"', "`Hi ${name}`", "'Hi ' name"], c: 1, why: "Only backticks (template literals) understand ${ }." },
      ],
    },
    // ------------------------------------------------------------ 2
    {
      id: "js-2",
      title: "Functions",
      lesson: [
        ["A function is a reusable recipe", "It takes inputs (parameters) and <code>return</code>s a result. <code>console.log</code> only prints; <code>return</code> hands the value back so other code can use it.",
`function add(a, b) {
  return a + b;
}

const total = add(2, 3); // total is 5`],
        ["Arrow functions", "A shorter way to write functions. You'll see these everywhere in Express and React.",
`const add = (a, b) => {
  return a + b;
};

// one-line version: the value after => is returned automatically
const double = (n) => n * 2;`],
        ["Default values", "Give a parameter a default for when it's left out.",
`const welcome = (name = "friend") => \`Welcome, \${name}\`;

welcome("Ravi"); // "Welcome, Ravi"
welcome();       // "Welcome, friend"`],
        ["Functions are values", "You can pass a function into another function. That's a <b>callback</b>. Express routes are callbacks: <code>app.get(\"/\", (req, res) => { ... })</code>.",
`function runTwice(fn) {
  fn();
  fn();
}

runTwice(() => console.log("Hi!")); // prints Hi! two times`],
      ],
      challenges: [
        {
          id: "js-2-a",
          title: "Arrow square",
          task: "Create an <b>arrow function</b> <code>square</code> that returns a number times itself.",
          starter: `// const square = ...
`,
          solution: `const square = (n) => n * n;`,
          hint: "const square = (n) => n * n;",
          tests: [
            ["square(4) is 16", "eq(square(4), 16)"],
            ["square(9) is 81", "eq(square(9), 81)"],
            ["square is an arrow function", 'ok(typeof square === "function" && !square.prototype, "Write it as const square = (n) => ...")'],
          ],
        },
        {
          id: "js-2-b",
          title: "Price with discount",
          task: "Write <code>price(amount, discount)</code> that returns the amount after a percent discount. If no discount is given it should be <code>0</code>. Example: <code>price(200, 10)</code> is <code>180</code>.",
          starter: `function price(amount, discount) {
  // your code here
}`,
          solution: `function price(amount, discount = 0) {
  return amount - (amount * discount) / 100;
}`,
          hint: "Use a default value: discount = 0. The discount money is amount * discount / 100.",
          tests: [
            ["price(200, 10) is 180", "eq(price(200, 10), 180)"],
            ["price(500, 50) is 250", "eq(price(500, 50), 250)"],
            ["price(200) with no discount is 200", "eq(price(200), 200)"],
          ],
        },
        {
          id: "js-2-c",
          title: "Do it twice",
          task: "Write <code>applyTwice(fn, x)</code> that calls <code>fn</code> on <code>x</code>, then calls <code>fn</code> again on that result, and returns it.",
          starter: `function applyTwice(fn, x) {
  // your code here
}

console.log(applyTwice((n) => n + 3, 1)); // should print 7`,
          solution: `function applyTwice(fn, x) {
  return fn(fn(x));
}

console.log(applyTwice((n) => n + 3, 1)); // should print 7`,
          hint: "return fn(fn(x));",
          tests: [
            ["applyTwice(add 3, 1) is 7", "eq(applyTwice((n) => n + 3, 1), 7)"],
            ["applyTwice(double, 5) is 20", "eq(applyTwice((n) => n * 2, 5), 20)"],
          ],
        },
      ],
      quiz: [
        { q: "What does const f = (x) => x + 1; return for f(4)?", a: ["4", "5", "undefined"], c: 1, why: "One-line arrow functions return the value after =>." },
        { q: "A function only does console.log(result). What do you get from const y = fn()?", a: ["the result", "undefined", "an error"], c: 1, why: "console.log prints but does not return. Without return, a function gives back undefined." },
        { q: "In app.get(\"/\", (req, res) => {...}), the arrow function is a…", a: ["callback", "variable type", "loop"], c: 0, why: "It's a function you give to Express, and Express calls it later when a request arrives." },
      ],
    },
    // ------------------------------------------------------------ 3
    {
      id: "js-3",
      title: "Arrays",
      lesson: [
        ["Lists of values", "An array keeps values in order. Positions (indexes) start at 0.",
`const marks = [78, 91, 65];

marks[0];        // 78
marks.length;    // 3
marks.push(88);  // add to the end -> [78, 91, 65, 88]`],
        ["map: change every item", "<code>map</code> makes a <b>new</b> array by running a function on each item. React uses it to draw lists.",
`const doubled = [1, 2, 3].map((n) => n * 2); // [2, 4, 6]`],
        ["filter and find", "<code>filter</code> keeps items that pass a test. <code>find</code> returns the first one that does (or <code>undefined</code>).",
`const marks = [78, 91, 35, 65];
marks.filter((m) => m >= 40);  // [78, 91, 65]
marks.find((m) => m > 80);     // 91`],
        ["reduce: boil down to one value", "<code>reduce</code> walks through the array carrying a running total.",
`const sum = [10, 20, 30].reduce((total, n) => total + n, 0); // 60
//                                                       ^ starting value`],
        ["Looping", "When you just want to do something for each item, use <code>for...of</code>.",
`for (const m of [78, 91]) {
  console.log(m);
}`],
      ],
      challenges: [
        {
          id: "js-3-a",
          title: "Double everything",
          task: "Write <code>doubleAll(nums)</code> that returns a <b>new</b> array with every number doubled. Use <code>map</code>.",
          starter: `function doubleAll(nums) {
  // your code here
}`,
          solution: `function doubleAll(nums) {
  return nums.map((n) => n * 2);
}`,
          hint: "return nums.map((n) => n * 2);",
          tests: [
            ["[1, 2, 3] becomes [2, 4, 6]", "eq(doubleAll([1, 2, 3]), [2, 4, 6])"],
            ["an empty array stays empty", "eq(doubleAll([]), [])"],
            ["the original array is not changed", "const a = [5, 6]; doubleAll(a); eq(a, [5, 6])"],
          ],
        },
        {
          id: "js-3-b",
          title: "Who passed?",
          task: "Write <code>passed(marks)</code> that returns only the marks that are 40 or more. Use <code>filter</code>.",
          starter: `function passed(marks) {
  // your code here
}`,
          solution: `function passed(marks) {
  return marks.filter((m) => m >= 40);
}`,
          hint: "return marks.filter((m) => m >= 40);",
          tests: [
            ["keeps 78, 91, 40 from [78, 12, 91, 39, 40]", "eq(passed([78, 12, 91, 39, 40]), [78, 91, 40])"],
            ["nobody passed gives []", "eq(passed([10, 20]), [])"],
          ],
        },
        {
          id: "js-3-c",
          title: "Add them up",
          task: "Write <code>total(nums)</code> that returns the sum of all numbers. Use <code>reduce</code>. An empty array should give <code>0</code>.",
          starter: `function total(nums) {
  // your code here
}`,
          solution: `function total(nums) {
  return nums.reduce((sum, n) => sum + n, 0);
}`,
          hint: "return nums.reduce((sum, n) => sum + n, 0); The 0 is the starting value.",
          tests: [
            ["total([10, 20, 30]) is 60", "eq(total([10, 20, 30]), 60)"],
            ["total([]) is 0", "eq(total([]), 0)"],
          ],
        },
      ],
      quiz: [
        { q: "What is [4, 5, 6][1] ?", a: ["4", "5", "6"], c: 1, why: "Indexes start at 0, so [1] is the second item." },
        { q: "Which method makes a new array of the same length with each item changed?", a: ["filter", "map", "find"], c: 1, why: "map transforms every item. filter may return fewer items." },
        { q: "What does [3, 8, 1].find((n) => n > 5) return?", a: ["[8]", "8", "true"], c: 1, why: "find returns the first matching item itself, not an array." },
      ],
    },
    // ------------------------------------------------------------ 4
    {
      id: "js-4",
      title: "Objects",
      lesson: [
        ["Things with named properties", "An object groups related values under names (keys). API data is almost always objects.",
`const student = { name: "Ravi", age: 20, course: "BCA" };

student.name;          // "Ravi"
student["age"];        // 20
student.city = "Delhi"; // add a new key`],
        ["Arrays of objects", "This is exactly what an API sends back, and what MongoDB stores.",
`const students = [
  { name: "Ravi", marks: 78 },
  { name: "Priya", marks: 91 },
];
students.map((s) => s.name); // ["Ravi", "Priya"]`],
        ["Shorthand and destructuring", "If the key and variable have the same name you can write it once. Destructuring pulls keys out into variables: you'll see <code>const { name } = req.body</code> in Express.",
`const name = "Ravi", age = 20;
const s = { name, age };     // same as { name: name, age: age }

const { course } = { course: "BCA", age: 20 };
console.log(course);         // "BCA"`],
        ["Spread: copy and change", "<code>...</code> copies keys into a new object. React state must be updated this way, without changing the original.",
`const old = { name: "Ravi", age: 20 };
const updated = { ...old, age: 21 };
// old is still age 20, updated is age 21`],
      ],
      challenges: [
        {
          id: "js-4-a",
          title: "Make a student",
          task: "Write <code>makeStudent(name, age)</code> that returns an object <code>{ name, age }</code>.",
          starter: `function makeStudent(name, age) {
  // your code here
}`,
          solution: `function makeStudent(name, age) {
  return { name, age };
}`,
          hint: "return { name, age };",
          tests: [
            ['makeStudent("Ravi", 20) gives { name: "Ravi", age: 20 }', 'eq(makeStudent("Ravi", 20), { name: "Ravi", age: 20 })'],
          ],
        },
        {
          id: "js-4-b",
          title: "Just the names",
          task: "Write <code>getNames(students)</code> that takes an array of student objects and returns an array of their names.",
          starter: `function getNames(students) {
  // your code here
}

console.log(getNames([{ name: "Ravi" }, { name: "Priya" }]));`,
          solution: `function getNames(students) {
  return students.map((s) => s.name);
}

console.log(getNames([{ name: "Ravi" }, { name: "Priya" }]));`,
          hint: "Use map and return s.name for each student.",
          tests: [
            ["returns the names in order", 'eq(getNames([{ name: "Ravi", age: 20 }, { name: "Priya", age: 21 }]), ["Ravi", "Priya"])'],
            ["empty list gives []", "eq(getNames([]), [])"],
          ],
        },
        {
          id: "js-4-c",
          title: "Happy birthday",
          task: "Write <code>birthday(student)</code> that returns a <b>new</b> object with <code>age</code> one bigger. Don't change the original. Use spread <code>...</code>.",
          starter: `function birthday(student) {
  // your code here
}`,
          solution: `function birthday(student) {
  return { ...student, age: student.age + 1 };
}`,
          hint: "return { ...student, age: student.age + 1 };",
          tests: [
            ["age goes up by one, other keys stay", 'eq(birthday({ name: "Ravi", age: 20 }), { name: "Ravi", age: 21 })'],
            ["the original is not changed", 'const s = { name: "Priya", age: 21 }; birthday(s); eq(s.age, 21, "The original student changed")'],
          ],
        },
        {
          id: "js-4-d",
          title: "Describe with destructuring",
          task: "Write <code>describe(student)</code> that returns <code>\"NAME studies COURSE\"</code>. Pull <code>name</code> and <code>course</code> out with destructuring.",
          starter: `function describe(student) {
  // const { ... } = student;
}`,
          solution: `function describe(student) {
  const { name, course } = student;
  return \`\${name} studies \${course}\`;
}`,
          hint: "const { name, course } = student; then return a template literal.",
          tests: [
            ['describe Ravi -> "Ravi studies BCA"', 'eq(describe({ name: "Ravi", course: "BCA", age: 20 }), "Ravi studies BCA")'],
          ],
        },
      ],
      quiz: [
        { q: "const s = { name: \"Ravi\" }; What is s.age ?", a: ["0", "undefined", "an error"], c: 1, why: "Reading a key that doesn't exist gives undefined, not an error." },
        { q: "What does const { age } = { name: \"A\", age: 30 } do?", a: ["creates a variable age = 30", "creates an object", "deletes age"], c: 0, why: "Destructuring copies a key out into a variable with the same name." },
        { q: "Which creates a copy of user with a new email, leaving user unchanged?", a: ["user.email = e", "{ ...user, email: e }", "[...user, e]"], c: 1, why: "Spread copies all keys into a new object, then email is replaced." },
      ],
    },
    // ------------------------------------------------------------ 5
    {
      id: "js-5",
      title: "Async code and JSON",
      lesson: [
        ["Why async?", "Asking a server or database takes time. JavaScript doesn't freeze while waiting; it gets a <b>Promise</b>, a box that will hold the answer later.",
`const promise = fetch("/api/students"); // returns immediately
// the data arrives a little later`],
        ["async and await", "Inside an <code>async</code> function, <code>await</code> pauses until the Promise has its value. This is how you'll call APIs and MongoDB.",
`async function loadStudents() {
  const res = await fetch("/api/students");
  const data = await res.json();
  return data;
}`],
        ["Handling errors", "If the Promise fails (rejects), <code>await</code> throws. Catch it with <code>try / catch</code>.",
`async function load() {
  try {
    const res = await fetch("/api/students");
    return await res.json();
  } catch (err) {
    console.log("Something went wrong:", err.message);
    return [];
  }
}`],
        ["JSON", "APIs send text in JSON format. <code>JSON.stringify</code> turns an object into text, and <code>JSON.parse</code> turns text back into an object.",
`const text = JSON.stringify({ name: "Ravi", age: 20 });
// '{"name":"Ravi","age":20}'

const obj = JSON.parse(text);
obj.age; // 20`],
      ],
      challenges: [
        {
          id: "js-5-a",
          title: "Wait for the user",
          task: "A function <code>getUser(id)</code> is ready for you. It returns a <b>Promise</b> of a user like <code>{ id: 1, name: \"Ravi\" }</code>. Write <code>async function getUserName(id)</code> that returns just the name.",
          setup: `const USERS = { 1: { id: 1, name: "Ravi" }, 2: { id: 2, name: "Priya" } };
function getUser(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() => (USERS[id] ? resolve({ ...USERS[id] }) : reject(new Error("User not found"))), 20)
  );
}`,
          starter: `// getUser(id) is already written for you. It returns a Promise.

async function getUserName(id) {
  // your code here
}`,
          solution: `async function getUserName(id) {
  const user = await getUser(id);
  return user.name;
}`,
          hint: "const user = await getUser(id); then return user.name;",
          tests: [
            ['getUserName(1) gives "Ravi"', 'eq(await getUserName(1), "Ravi")'],
            ['getUserName(2) gives "Priya"', 'eq(await getUserName(2), "Priya")'],
          ],
        },
        {
          id: "js-5-b",
          title: "Don't crash",
          task: "Same <code>getUser(id)</code>, but it <b>rejects</b> when the user doesn't exist. Write <code>async function safeName(id)</code> that returns the name, or <code>\"Unknown\"</code> if anything goes wrong.",
          setup: `const USERS = { 1: { id: 1, name: "Ravi" }, 2: { id: 2, name: "Priya" } };
function getUser(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() => (USERS[id] ? resolve({ ...USERS[id] }) : reject(new Error("User not found"))), 20)
  );
}`,
          starter: `async function safeName(id) {
  // use try / catch
}`,
          solution: `async function safeName(id) {
  try {
    const user = await getUser(id);
    return user.name;
  } catch (err) {
    return "Unknown";
  }
}`,
          hint: "Put the await inside try { } and return \"Unknown\" inside catch (err) { }.",
          tests: [
            ['safeName(1) gives "Ravi"', 'eq(await safeName(1), "Ravi")'],
            ['safeName(99) gives "Unknown"', 'eq(await safeName(99), "Unknown")'],
          ],
        },
        {
          id: "js-5-c",
          title: "Read JSON",
          task: "Write <code>ageFromJSON(text)</code>. It gets JSON text like <code>'{\"name\":\"Ravi\",\"age\":20}'</code> and returns the age as a number.",
          starter: `function ageFromJSON(text) {
  // your code here
}`,
          solution: `function ageFromJSON(text) {
  const student = JSON.parse(text);
  return student.age;
}`,
          hint: "const student = JSON.parse(text); return student.age;",
          tests: [
            ["reads age 20", `eq(ageFromJSON('{"name":"Ravi","age":20}'), 20)`],
            ["reads age 35", `eq(ageFromJSON('{"age":35}'), 35)`],
          ],
        },
      ],
      quiz: [
        { q: "What do you need before await can be used inside a function?", a: ["the async keyword", "a return", "a loop"], c: 0, why: "await only works inside a function marked async." },
        { q: "What does JSON.parse('{\"a\":1}') give you?", a: ["the text {\"a\":1}", "an object with a = 1", "an error"], c: 1, why: "parse turns JSON text into a real JavaScript object." },
        { q: "How do you handle an await that might fail?", a: ["if / else", "try / catch", "for loop"], c: 1, why: "A rejected Promise throws at await, and catch receives the error." },
      ],
    },
  ],
});
