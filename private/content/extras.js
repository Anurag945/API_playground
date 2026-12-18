// Extras for the JavaScript, Express, MongoDB and React lessons:
//   tldr (one line), visual (animation), understand (no-typing practice), cards (interview questions).
// They are merged into the chapters by id at the bottom of this file.
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });

  const EXTRAS = {
    // =================================================================== JavaScript
    "js-1": {
      tldr: "A variable is a labelled box. <code>const</code> boxes are sealed; <code>let</code> boxes can be refilled.",
      visual: {
        type: "trace",
        code: `let age = 20;
const name = "Ravi";
age = age + 1;
const msg = \`\${name} is \${age}\`;
console.log(msg);
console.log(typeof age);`,
        steps: [
          { line: 1, vars: { age: 20 }, note: "A box called <b>age</b> is made and gets 20. <code>let</code> means we're allowed to change it later." },
          { line: 2, vars: { age: 20, name: "Ravi" }, note: "A <code>const</code> box called <b>name</b> gets the text \"Ravi\". It can never get a new value." },
          { line: 3, vars: { age: 21, name: "Ravi" }, note: "JavaScript works out the right side first (20 + 1 = 21), then puts 21 back into the box." },
          { line: 4, vars: { age: 21, name: "Ravi", msg: "Ravi is 21" }, note: "Backticks with <code>${ }</code> drop the values into the text." },
          { line: 5, vars: { age: 21, name: "Ravi", msg: "Ravi is 21" }, out: "Ravi is 21", note: "console.log prints the value to the console." },
          { line: 6, vars: { age: 21, name: "Ravi", msg: "Ravi is 21" }, out: "number", note: "<code>typeof</code> tells you what kind of value is in the box." },
        ],
      },
      understand: [
        { id: "js-1-p1", kind: "predict", code: "let x = 5;\nx = x + 2;\nconsole.log(x);", options: ["5", "7", "x + 2", "an error"], answer: 1, why: "x starts at 5, then gets 5 + 2 = 7." },
        { id: "js-1-p2", kind: "bug", code: `const city = "Delhi";\nlet score = 10;\nscore = score + 5;\ncity = "Mumbai";\nconsole.log(city, score);`, line: 4, why: "city was made with const, so it can't get a new value. Make it with let if it needs to change.", fix: `let city = "Delhi";   // line 1: now it can change` },
        { id: "js-1-p3", kind: "predict", code: `console.log("5" === 5, "5" == 5);`, options: ["true true", "false true", "false false", "true false"], answer: 1, why: "=== checks the type too (text vs number), so false. == converts first, so true. Always use ===." },
      ],
      cards: [
        { q: "What's the difference between let, const and var?", a: "let and const live only inside their { } block. const can't be reassigned (though an object inside it can still change). var belongs to the whole function and is hoisted, which causes bugs, so modern code uses let and const." },
        { q: "What's the difference between == and ===?", a: "=== compares value and type with no conversion. == converts types first, so \"5\" == 5 is true. I always use ===." },
        { q: "What are the primitive types in JavaScript?", a: "string, number, boolean, undefined, null, bigint and symbol. Everything else (arrays, functions, objects) is an object." },
      ],
    },
    "js-2": {
      tldr: "A function is a recipe: inputs go in, <code>return</code> sends the result back to whoever called it.",
      visual: {
        type: "trace",
        code: `function add(a, b) {
  return a + b;
}
const double = (n) => n * 2;
const total = add(2, 3);
console.log(double(total));`,
        steps: [
          { line: [1, 2, 3], vars: { add: "ƒ add" }, panels: { "Call stack": [] }, note: "This only <b>saves</b> the recipe called add. Nothing runs yet." },
          { line: 4, vars: { add: "ƒ add", double: "ƒ double" }, panels: { "Call stack": [] }, note: "An arrow function, stored in a const. It's the same idea, just shorter." },
          { line: 5, vars: { a: 2, b: 3 }, panels: { "Call stack": ["add(2, 3)"] }, note: "Calling <code>add(2, 3)</code> jumps into the function. a becomes 2 and b becomes 3." },
          { line: 2, vars: { a: 2, b: 3 }, panels: { "Call stack": ["add(2, 3)"] }, note: "<code>return a + b</code> sends 5 back to the line that called it." },
          { line: 5, vars: { add: "ƒ add", double: "ƒ double", total: 5 }, panels: { "Call stack": [] }, note: "add is finished, so it leaves the call stack. total gets 5." },
          { line: 6, vars: { n: 5 }, panels: { "Call stack": ["double(5)"] }, note: "double(5) runs: 5 * 2 = 10, which is returned." },
          { line: 6, vars: { add: "ƒ add", double: "ƒ double", total: 5 }, panels: { "Call stack": [] }, out: "10", note: "console.log prints 10." },
        ],
      },
      understand: [
        { id: "js-2-p1", kind: "predict", code: `function greet(name) {\n  console.log("Hi " + name);\n}\nconst result = greet("Riya");\nconsole.log(result);`, options: ["Hi Riya, then Hi Riya", "Hi Riya, then undefined", "undefined, then Hi Riya", "only Hi Riya"], answer: 1, why: "greet prints but never returns anything, so result is undefined." },
        { id: "js-2-p2", kind: "arrange", q: "Put this function that adds up an array in order.", lines: ["const sumAll = (nums) => {", "  let total = 0;", "  for (const n of nums) {", "    total = total + n;", "  }", "  return total;", "};"], why: "Start the total at 0, loop and add, then return after the loop ends." },
        { id: "js-2-p3", kind: "blank", code: "const square = ([[0]]) [[1]] n * n;\nconsole.log(square(4)); // 16", blanks: [{ options: ["n", "4", "square"], answer: "n" }, { options: ["=>", "->", "=", "{"], answer: "=>" }], why: "An arrow function: (parameter) => value." },
      ],
      cards: [
        { q: "Arrow function vs regular function?", a: "Arrow functions are shorter and don't have their own `this` (they use the surrounding one). Regular functions get their own `this` and can be used with new. In React and Express callbacks I mostly use arrows." },
        { q: "What is a callback?", a: "A function passed into another function to be called later, like the (req, res) => {} I give to app.get, or the function I pass to map." },
        { q: "What is a closure?", a: "A function that remembers variables from where it was created, even after the outer function has finished. Example: a makeCounter function that returns a function which keeps its own count." },
      ],
    },
    "js-3": {
      tldr: "Arrays hold lists. <code>map</code> changes every item, <code>filter</code> keeps some, <code>reduce</code> boils them down to one value.",
      visual: {
        type: "boxes",
        steps: [
          { code: "const marks = [78, 35, 91, 52];", rows: [{ label: "marks", items: [B("m1", "78", "[0]"), B("m2", "35", "[1]"), B("m3", "91", "[2]"), B("m4", "52", "[3]")] }], note: "Four marks in order. Positions start at 0, so <code>marks[0]</code> is 78." },
          { code: "marks.filter((m) => m >= 40)", rows: [{ label: "marks", items: [B("m1", "78", "78 >= 40 ✓", "hit"), B("m2", "35", "35 >= 40 ✗", "dim"), B("m3", "91", "✓", "hit"), B("m4", "52", "✓", "hit")] }], note: "filter tests every item. 35 fails the test." },
          { code: "marks.filter((m) => m >= 40)", rows: [{ label: "marks", items: [B("m1", "78"), B("m2", "35"), B("m3", "91"), B("m4", "52")] }, { label: "new array", items: [B("f1", "78", "", "new"), B("f3", "91", "", "new"), B("f4", "52", "", "new")] }], result: "[78, 91, 52]", note: "filter returns a <b>new</b> array with the survivors. <code>marks</code> itself is unchanged." },
          { code: "marks.map((m) => m + 5)", rows: [{ label: "marks", items: [B("m1", "78"), B("m2", "35"), B("m3", "91"), B("m4", "52")] }, { label: "new array", items: [B("p1", "83", "78 + 5", "new"), B("p2", "40", "35 + 5", "new"), B("p3", "96", "91 + 5", "new"), B("p4", "57", "52 + 5", "new")] }], result: "[83, 40, 96, 57]", note: "map runs the function on <b>every</b> item and returns a new array of the same length." },
          { code: "marks.reduce((sum, m) => sum + m, 0)", rows: [{ label: "marks", items: [B("m1", "78", "0 + 78 = 78", "hit"), B("m2", "35", "78 + 35 = 113", "hit"), B("m3", "91", "113 + 91 = 204", "hit"), B("m4", "52", "204 + 52 = 256", "hit")] }], result: "256", note: "reduce carries a running total. It starts at 0 and adds each mark." },
          { code: "marks.find((m) => m > 80)", rows: [{ label: "marks", items: [B("m1", "78", "no"), B("m2", "35", "no"), B("m3", "91", "first match!", "hit"), B("m4", "52", "not checked", "dim")] }], result: "91", note: "find stops at the first match and returns that item, not an array." },
        ],
      },
      understand: [
        { id: "js-3-p1", kind: "predict", code: "const nums = [1, 2, 3, 4];\nconst out = nums.filter((n) => n % 2 === 0).map((n) => n * 10);\nconsole.log(out);", options: ["[10, 20, 30, 40]", "[20, 40]", "[2, 4]", "[10, 30]"], answer: 1, why: "filter keeps the even numbers [2, 4], then map multiplies each by 10." },
        { id: "js-3-p2", kind: "bug", code: "const prices = [100, 250, 80];\nconst withTax = prices.map((p) => {\n  p * 1.18;\n});\nconsole.log(withTax);", line: 3, why: "With { } an arrow function needs return. This map gives [undefined, undefined, undefined].", fix: "  return p * 1.18;" },
        { id: "js-3-p3", kind: "predict", code: `const names = ["Ravi", "Priya"];\nnames.push("Arjun");\nconsole.log(names.length, names[2]);`, options: ["2 Arjun", "3 Arjun", "3 Priya", "3 undefined"], answer: 1, why: "push adds to the end, so there are 3 items and index 2 is the third one." },
      ],
      cards: [
        { q: "map vs forEach?", a: "map returns a new array built from what the callback returns. forEach just runs code for each item and returns undefined. Use map when you want a new list, as React does when it renders lists." },
        { q: "How do you remove duplicates from an array?", a: "[...new Set(arr)]. A Set keeps only unique values, and spread turns it back into an array." },
        { q: "Which array methods change the original array?", a: "push, pop, shift, unshift, splice, sort and reverse change it in place. map, filter, reduce, slice and concat return new values and leave the original alone." },
      ],
    },
    "js-4": {
      tldr: "Objects group data under names. Destructuring pulls values out; spread <code>...</code> copies them into a new object.",
      visual: {
        type: "trace",
        code: `const user = { name: "Ravi", age: 20 };
const { name } = user;
const older = { ...user, age: 21 };
user.city = "Delhi";
console.log(older.city);`,
        steps: [
          { line: 1, vars: { user: { name: "Ravi", age: 20 } }, note: "An object: keys (name, age) with values." },
          { line: 2, vars: { user: { name: "Ravi", age: 20 }, name: "Ravi" }, note: "Destructuring copies <code>user.name</code> into a new variable called name." },
          { line: 3, vars: { user: { name: "Ravi", age: 20 }, name: "Ravi", older: { name: "Ravi", age: 21 } }, note: "Spread copies every key of user into a <b>new</b> object, then age is replaced with 21." },
          { line: 4, vars: { user: { name: "Ravi", age: 20, city: "Delhi" }, name: "Ravi", older: { name: "Ravi", age: 21 } }, note: "Adding a key to user changes only user. older is a separate copy." },
          { line: 5, vars: { user: { name: "Ravi", age: 20, city: "Delhi" }, name: "Ravi", older: { name: "Ravi", age: 21 } }, out: "undefined", note: "older was copied before city existed, so <code>older.city</code> is undefined." },
        ],
      },
      understand: [
        { id: "js-4-p1", kind: "predict", code: "const a = { score: 1 };\nconst b = a;\nb.score = 99;\nconsole.log(a.score);", options: ["1", "99", "undefined", "an error"], answer: 1, why: "b = a doesn't copy anything. Both names point to the same object, so changing b changes a. Use { ...a } to make a copy." },
        { id: "js-4-p2", kind: "blank", code: `const student = { name: "Priya", course: "BTech", year: 2 };\nconst { [[0]], course } = student;\nconst promoted = { [[1]]student, year: 3 };\nconsole.log(name, promoted.year); // Priya 3`, blanks: [{ options: ["name", "student", "Priya"], answer: "name" }, { options: ["...", "&&", "=>"], answer: "..." }], why: "Destructure name out of student, then spread student into a new object with a new year." },
        { id: "js-4-p3", kind: "bug", code: `const students = [\n  { name: "Ravi", marks: 78 },\n  { name: "Priya", marks: 91 },\n];\nconst names = students.map((s) => s.Name);\nconsole.log(names);`, line: 5, why: "Keys are case-sensitive. The key is name, not Name, so this gives [undefined, undefined].", fix: "const names = students.map((s) => s.name);" },
      ],
      cards: [
        { q: "How do you copy an object?", a: "{ ...obj } or Object.assign({}, obj) makes a shallow copy. structuredClone(obj) makes a deep copy. A shallow copy still shares nested objects." },
        { q: "What is destructuring?", a: "Pulling values out of an object or array into variables in one line: const { name, age } = user. It's everywhere in React props and in Express's req.body." },
        { q: "What is JSON, and how is it different from a JS object?", a: "JSON is a text format for sending data. Keys must be in double quotes, and it can't hold functions or undefined. JSON.stringify turns an object into JSON text, and JSON.parse turns it back." },
      ],
    },
    "js-5": {
      tldr: "Slow work (servers, databases) gives you a Promise. <code>await</code> waits for it without freezing the page.",
      visual: {
        type: "trace",
        code: `console.log("1. order food");
setTimeout(() => {
  console.log("3. food is ready");
}, 1000);
console.log("2. play on phone");`,
        steps: [
          { line: 1, out: "1. order food", panels: { "Call stack": ["console.log"], "Waiting (timers, network)": [], "Ready queue": [] }, note: "Line 1 runs straight away." },
          { line: 2, panels: { "Call stack": ["setTimeout"], "Waiting (timers, network)": ["1s timer → callback"], "Ready queue": [] }, note: "setTimeout hands the callback to the browser's timer and moves on. It does <b>not</b> wait." },
          { line: 5, out: "2. play on phone", panels: { "Call stack": ["console.log"], "Waiting (timers, network)": ["1s timer → callback"], "Ready queue": [] }, note: "So line 5 runs before the food is ready." },
          { line: 4, panels: { "Call stack": [], "Waiting (timers, network)": [], "Ready queue": ["callback"] }, note: "One second later the timer finishes. The callback joins the ready queue." },
          { line: 3, out: "3. food is ready", panels: { "Call stack": ["callback"], "Waiting (timers, network)": [], "Ready queue": [] }, note: "When the call stack is empty, the <b>event loop</b> moves the callback onto it and it runs. fetch and database calls work the same way." },
        ],
      },
      understand: [
        { id: "js-5-p1", kind: "predict", code: `console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");`, options: ["A B C", "A C B", "B A C", "C A B"], answer: 1, why: "Even a 0 ms timer waits in the queue until the current code has finished." },
        { id: "js-5-p2", kind: "bug", code: `async function getUser() {\n  const res = fetch("/api/user");\n  const data = await res.json();\n  return data;\n}`, line: 2, why: "fetch returns a Promise. Without await, res is the Promise, not the response, so res.json is not a function.", fix: `  const res = await fetch("/api/user");` },
        { id: "js-5-p3", kind: "arrange", q: "Build a safe loading function. Tap the lines in order.", lines: ["async function loadStudents() {", "  try {", `    const res = await fetch("/api/students");`, "    return await res.json();", "  } catch (err) {", "    return [];", "  }", "}"], why: "try the awaits, and if anything throws, catch it and return a safe default." },
      ],
      cards: [
        { q: "What is the event loop?", a: "JavaScript runs one thing at a time on the call stack. Slow work like timers and network calls is handed off. When it finishes, its callback waits in a queue, and the event loop runs it once the stack is empty. That's how JS stays responsive on one thread." },
        { q: "Promise vs async/await?", a: "They're the same thing underneath. async/await is nicer syntax for .then() chains: it reads top to bottom, and errors are caught with try/catch." },
        { q: "How do you run several requests at the same time?", a: "Promise.all([fetchA(), fetchB()]) starts them together and waits for all of them. Promise.allSettled is for when some may fail and you still want the rest." },
      ],
    },

    // =================================================================== Express
    "express-1": {
      tldr: "Express waits for requests and runs the function you attached to that method + URL.",
      visual: {
        type: "flow",
        nodes: [
          { id: "browser", label: "Browser", sub: "you", icon: "browser", x: 12, y: 50, color: "#ffd23f" },
          { id: "app", label: "Express app", sub: "port 4000", icon: "server", x: 46, y: 50, color: "#2f6bff" },
          { id: "r1", label: 'app.get("/")', icon: "code", x: 84, y: 18, color: "#5b5b6b" },
          { id: "r2", label: 'app.get("/about")', icon: "code", x: 84, y: 50, color: "#00b37a" },
          { id: "r3", label: "no match", sub: "404", icon: "code", x: 84, y: 82, color: "#ff3b5c" },
        ],
        edges: [["browser", "app"], ["app", "r1"], ["app", "r2"], ["app", "r3"]],
        steps: [
          { glow: ["browser"], note: "You open <code>localhost:4000/about</code>. The browser sends a GET request." },
          { from: "browser", to: "app", label: "GET /about", note: "The request reaches the port your app is listening on (<code>app.listen(4000)</code>)." },
          { from: "app", to: "r1", label: "check", color: "#5b5b6b", note: "Express checks routes from top to bottom. GET / doesn't match /about, so it skips it." },
          { from: "app", to: "r2", label: "match!", color: "#00b37a", note: "GET /about matches! Express calls your function with req and res." },
          { from: "r2", to: "app", label: "res.json({...})", color: "#00b37a", note: "Your function calls <code>res.json(...)</code>, which builds the response." },
          { from: "app", to: "browser", label: "200 + JSON", color: "#00b37a", note: "The JSON goes back to the browser. One request, one response." },
          { glow: ["r3"], note: "If no route had matched, Express would have sent 404 Not Found for you." },
        ],
      },
      understand: [
        { id: "express-1-p1", kind: "arrange", q: "Build a tiny server. Tap the lines in order.", lines: [`const express = require("express");`, "const app = express();", `app.get("/", (req, res) => {`, `  res.json({ message: "Hello" });`, "});", "app.listen(4000);"], why: "Load Express, create the app, add routes, then start listening." },
        { id: "express-1-p2", kind: "predict", q: "A browser visits /contact. What does it get?", code: `app.get("/", (req, res) => res.json({ page: "home" }));\napp.get("/about", (req, res) => res.json({ page: "about" }));\napp.listen(4000);`, options: [`{ page: "home" }`, `{ page: "about" }`, "404 Not Found", "The server crashes"], answer: 2, why: "No route matches /contact, so Express replies 404 by itself." },
        { id: "express-1-p3", kind: "bug", code: `const express = require("express");\nconst app = express();\napp.get("/hello", (req, res) => {\n  req.json({ message: "Hi" });\n});\napp.listen(4000);`, line: 4, why: "req is what came in. You reply with res.", fix: `  res.json({ message: "Hi" });` },
      ],
      cards: [
        { q: "What is Express and why use it?", a: "A small framework on top of Node's http module. It gives me routing, middleware and helpers like res.json, so I don't hand-write request parsing." },
        { q: "What is Node.js?", a: "A JavaScript runtime built on Chrome's V8 engine that runs JS outside the browser. It's single-threaded with an event loop, so it handles many I/O-heavy requests efficiently." },
        { q: "What happens when a request hits an Express server?", a: "It goes through the middleware in order (logging, body parsing, auth), then Express finds the first route that matches the method and path, runs it, and the route sends one response." },
      ],
    },
    "express-2": {
      tldr: "<code>/users/:id</code> puts part of the path in <code>req.params</code>; anything after <code>?</code> goes into <code>req.query</code>. Both are text.",
      visual: {
        type: "boxes",
        steps: [
          { code: "GET /products/42?sort=price&page=2", rows: [{ label: "URL parts", items: [B("p", "/products", "path"), B("id", "42", "id"), B("s", "sort=price", "query"), B("pg", "page=2", "query")] }], note: "One URL, four parts. The route is <code>app.get(\"/products/:id\", ...)</code>." },
          { code: 'app.get("/products/:id", ...)', rows: [{ label: "URL parts", items: [B("p", "/products", "matches the path"), B("id", "42", ":id", "hit"), B("s", "sort=price"), B("pg", "page=2")] }], result: 'req.params = { id: "42" }', note: "The <code>:id</code> part of the route catches 42 and puts it in <b>req.params</b>." },
          { code: "req.query", rows: [{ label: "URL parts", items: [B("p", "/products"), B("id", "42"), B("s", "sort=price", "", "hit"), B("pg", "page=2", "", "hit")] }], result: 'req.query = { sort: "price", page: "2" }', note: "Everything after <code>?</code> becomes <b>req.query</b>. Query values are optional, so check them." },
          { code: "Number(req.params.id) + 1", rows: [{ label: "values", items: [B("id", '"42"', "text", "dim"), B("n", "42", "number", "new")] }], result: "43", note: "Every URL value is <b>text</b>. <code>\"42\" + 1</code> would be \"421\", so convert with Number() first." },
        ],
      },
      understand: [
        { id: "express-2-p1", kind: "predict", q: "The request is GET /users/7?active=true. What comes back?", code: `app.get("/users/:id", (req, res) => {\n  res.json({ id: req.params.id, active: req.query.active });\n});`, options: [`{ "id": 7, "active": true }`, `{ "id": "7", "active": "true" }`, `{ "id": "7" }`, "404"], answer: 1, why: "Params and query values are always strings." },
        { id: "express-2-p2", kind: "bug", code: `// GET /double/5 should give 10\napp.get("/double/:n", (req, res) => {\n  const n = req.params.n;\n  res.json({ result: n + n });\n});`, line: 3, why: `"5" + "5" is "55". Convert to a number first.`, fix: "  const n = Number(req.params.n);" },
        { id: "express-2-p3", kind: "blank", code: `// GET /search?city=Delhi\napp.get("/search", (req, res) => {\n  const city = req.[[0]].city;\n  res.json({ city });\n});\n// GET /posts/9\napp.get("/posts/[[1]]", (req, res) => {\n  res.json({ id: req.params.postId });\n});`, blanks: [{ options: ["query", "params", "body"], answer: "query" }, { options: [":postId", "postId", "{postId}"], answer: ":postId" }], why: "After ? goes to req.query. A :name in the route path goes to req.params." },
      ],
      cards: [
        { q: "Route params vs query params?", a: "Params identify a specific resource and are part of the path (/users/7). Query params are optional filters or options (?sort=price&page=2)." },
        { q: "Why convert params with Number()?", a: "Everything in a URL is text. \"5\" + 1 is \"51\", so I convert before doing maths or comparing with ===." },
        { q: "How would you design a URL for one user's orders?", a: "GET /users/:userId/orders: nouns in the path, the HTTP method says the action, and filters like ?status=paid go in the query string." },
      ],
    },
    "express-3": {
      tldr: "Status codes tell the client what happened. Use <code>res.status(code).json(...)</code>, and <code>return</code> after an error.",
      visual: {
        type: "flow",
        nodes: [
          { id: "client", label: "Client", icon: "browser", x: 10, y: 50, color: "#ffd23f" },
          { id: "route", label: "GET /books/:id", icon: "code", x: 42, y: 50, color: "#2f6bff" },
          { id: "bad", label: "400 Bad Request", sub: "your input is wrong", icon: "shield", x: 82, y: 16, color: "#ff8a00" },
          { id: "nf", label: "404 Not Found", sub: "doesn't exist", icon: "file", x: 82, y: 50, color: "#ff3b5c" },
          { id: "ok", label: "200 OK", sub: "here's the book", icon: "file", x: 82, y: 84, color: "#00b37a" },
        ],
        edges: [["client", "route"], ["route", "bad"], ["route", "nf"], ["route", "ok"]],
        steps: [
          { from: "client", to: "route", label: "/books/abc", note: "A request arrives with id \"abc\"." },
          { from: "route", to: "bad", label: "not a number", color: "#ff8a00", note: "First check: is the id a number? No, so 400 Bad Request (the client sent something wrong). <code>return</code> stops here." },
          { from: "client", to: "route", label: "/books/99", note: "Next request: id 99." },
          { from: "route", to: "nf", label: "no book 99", color: "#ff3b5c", note: "It's a number, but no book has id 99, so 404 Not Found." },
          { from: "client", to: "route", label: "/books/2", note: "Next request: id 2." },
          { from: "route", to: "ok", label: "found it", color: "#00b37a", note: "Book 2 exists: 200 OK with the book as JSON." },
          { glow: ["route"], note: "If our own code crashed, the client would get 500: the server's fault, not theirs." },
        ],
      },
      understand: [
        { id: "express-3-p1", kind: "match", q: "Match each status code to its meaning.", pairs: [["200", "It worked"], ["201", "Something new was created"], ["400", "Client sent bad data"], ["401", "Not logged in"], ["403", "Logged in, but not allowed"], ["404", "Doesn't exist"], ["500", "The server crashed"]] },
        { id: "express-3-p2", kind: "bug", code: `app.get("/books/:id", (req, res) => {\n  const book = books.find((b) => b.id === Number(req.params.id));\n  if (!book) {\n    res.status(404).json({ error: "Not found" });\n  }\n  res.json(book);\n});`, line: 4, why: "Without return, the code carries on to res.json(book), and Express crashes with \"Cannot set headers after they are sent\".", fix: `    return res.status(404).json({ error: "Not found" });` },
        { id: "express-3-p3", kind: "blank", code: `if (!req.body.email) {\n  return res.status([[0]]).json({ error: "email is required" });\n}\nconst user = await User.create(req.body);\nres.status([[1]]).json(user);`, blanks: [{ options: ["400", "404", "500"], answer: "400" }, { options: ["200", "201", "204"], answer: "201" }], why: "Missing input is the client's mistake (400). Creating something successfully is 201." },
      ],
      cards: [
        { q: "401 vs 403?", a: "401 Unauthorized means we don't know who you are (not logged in, or a bad token). 403 Forbidden means we know who you are, but you're not allowed to do this." },
        { q: "What does \"Cannot set headers after they are sent\" mean?", a: "The route tried to send two responses. Usually it's a missing return after an error response, or res.json called inside a loop." },
        { q: "How do you handle errors in Express?", a: "Validate input and return 4xx early. For unexpected errors, an error-handling middleware with four arguments (err, req, res, next) logs the error and sends a 500 JSON response, without leaking internals." },
      ],
    },
    "express-4": {
      tldr: "POST sends data in the body. <code>express.json()</code> reads it into <code>req.body</code>; then validate, save, and reply 201.",
      visual: {
        type: "flow",
        nodes: [
          { id: "form", label: "React form", icon: "browser", x: 10, y: 50, color: "#22c3e6" },
          { id: "mw", label: "express.json()", sub: "middleware", icon: "gear", x: 36, y: 50, color: "#ff8a00" },
          { id: "route", label: 'POST /books', icon: "code", x: 62, y: 50, color: "#2f6bff" },
          { id: "db", label: "books", sub: "array / MongoDB", icon: "db", x: 88, y: 50, color: "#00b37a" },
        ],
        edges: [["form", "mw"], ["mw", "route"], ["route", "db"], ["route", "form"]],
        steps: [
          { glow: ["form"], note: "The user fills in a form: title \"Gitanjali\"." },
          { from: "form", to: "mw", label: '{"title":"Gitanjali"}', note: "fetch sends the data as JSON <b>text</b> in the request body." },
          { from: "mw", to: "route", label: "req.body = { title }", note: "express.json() turns that text into an object: <code>req.body</code>." },
          { glow: ["route"], status: { route: "title ok? ✓" }, note: "The route validates. A missing title would get a 400. This one is fine." },
          { from: "route", to: "db", label: "save", note: "Save it (an array for now, MongoDB later)." },
          { from: "route", to: "form", label: "201 Created", color: "#00b37a", note: "Reply 201 with the new book, including its new id." },
        ],
      },
      understand: [
        { id: "express-4-p1", kind: "arrange", q: "Build the POST route. Tap the lines in order.", lines: [`app.post("/books", (req, res) => {`, "  const { title } = req.body;", "  if (!title) {", `    return res.status(400).json({ error: "title is required" });`, "  }", "  const book = { id: books.length + 1, title };", "  books.push(book);", "  res.status(201).json(book);", "});"], why: "Read the body, reject bad input early, save, then reply 201." },
        { id: "express-4-p2", kind: "bug", code: `fetch("/books", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: { title: "Godan" },\n});`, line: 4, why: "The body must be text. Turn the object into JSON first.", fix: `  body: JSON.stringify({ title: "Godan" }),` },
        { id: "express-4-p3", kind: "predict", q: "The client sends {\"a\": 1}. What comes back?", code: `const app = express();\n// forgot: app.use(express.json());\napp.post("/echo", (req, res) => {\n  res.json({ got: req.body });\n});`, options: [`{ "got": { "a": 1 } }`, "{ } (got is undefined, so it disappears)", "400 Bad Request", `{ "got": "{\\"a\\":1}" }`], answer: 1, why: "Without express.json(), req.body is undefined, and JSON leaves undefined keys out." },
      ],
      cards: [
        { q: "What does express.json() do?", a: "It's middleware that reads the request body, parses the JSON and puts it on req.body. Without it, req.body is undefined." },
        { q: "Why validate on the server if the form already validates?", a: "Anyone can call the API directly with Postman or curl and skip the form. The server is the only place I can trust." },
        { q: "PUT vs PATCH?", a: "PUT replaces the whole resource with what you send. PATCH changes only the fields you send." },
      ],
    },
    "express-5": {
      tldr: "Five routes cover one resource: list, read one, create, update, delete.",
      visual: {
        type: "boxes",
        steps: [
          { code: "GET /todos", rows: [{ label: "todos", items: [B("t1", "Learn Express", "id 1"), B("t2", "Learn MongoDB", "id 2")] }], result: "200 · 2 todos", note: "<b>Read all</b>: send the whole list." },
          { code: 'POST /todos  { text: "Learn React" }', rows: [{ label: "todos", items: [B("t1", "Learn Express", "id 1"), B("t2", "Learn MongoDB", "id 2"), B("t3", "Learn React", "id 3", "new")] }], result: "201 Created", note: "<b>Create</b>: add a new item, then reply 201 with it." },
          { code: 'PUT /todos/1  { text: "Master Express", done: true }', rows: [{ label: "todos", items: [B("t1", "Master Express", "done ✓", "hit"), B("t2", "Learn MongoDB", "id 2"), B("t3", "Learn React", "id 3")] }], result: "200 · updated todo 1", note: "<b>Update</b>: find it by id and replace it." },
          { code: "DELETE /todos/2", rows: [{ label: "todos", items: [B("t1", "Master Express", "done ✓"), B("t2", "Learn MongoDB", "removing…", "dim"), B("t3", "Learn React", "id 3")] }], note: "<b>Delete</b>: find it by id and remove it." },
          { code: "GET /todos", rows: [{ label: "todos", items: [B("t1", "Master Express", "done ✓"), B("t3", "Learn React", "id 3")] }], result: "200 · 2 todos", note: "Read again: only what's left." },
          { code: "DELETE /todos/2", rows: [{ label: "todos", items: [B("t1", "Master Express", "done ✓"), B("t3", "Learn React", "id 3")] }], result: "404 Todo not found", note: "Delete it again? It's gone, so 404." },
        ],
      },
      understand: [
        { id: "express-5-p1", kind: "match", q: "Match each request to what it does.", pairs: [["GET /todos", "List all todos"], ["GET /todos/3", "Read todo 3"], ["POST /todos", "Create a todo"], ["PUT /todos/3", "Replace todo 3"], ["DELETE /todos/3", "Delete todo 3"]] },
        { id: "express-5-p2", kind: "bug", code: `app.delete("/todos/:id", (req, res) => {\n  const id = Number(req.params.id);\n  const i = todos.findIndex((t) => t.id === id);\n  if (i === 0) return res.status(404).json({ error: "Not found" });\n  todos.splice(i, 1);\n  res.json({ message: "Deleted" });\n});`, line: 4, why: "findIndex gives -1 when nothing matches. 0 means the first item, so this wrongly 404s for the first todo.", fix: `  if (i === -1) return res.status(404).json({ error: "Not found" });` },
        { id: "express-5-p3", kind: "predict", code: "let todos = [{ id: 1 }, { id: 2 }, { id: 3 }];\ntodos = todos.filter((t) => t.id !== 2);\nconsole.log(todos.map((t) => t.id));", options: ["[1, 2, 3]", "[2]", "[1, 3]", "[3]"], answer: 2, why: "filter keeps every todo whose id is not 2." },
      ],
      cards: [
        { q: "What is REST?", a: "A style for APIs: resources are nouns in URLs (/todos/3), HTTP methods are the verbs, responses use status codes, and each request is stateless, carrying everything it needs, such as the auth token." },
        { q: "What does stateless mean?", a: "The server doesn't remember earlier requests. Each request brings its own token and data, which makes the API easy to scale across many servers." },
        { q: "How would you add pagination?", a: "GET /todos?page=2&limit=20, then skip((page-1)*limit).limit(limit) in the database, and return the total count so the client can show page numbers." },
      ],
    },
    "express-6": {
      tldr: "Middleware are functions that run in a line before your route. Each one passes the request on with <code>next()</code>, or stops it.",
      visual: {
        type: "flow",
        nodes: [
          { id: "req", label: "Request", icon: "browser", x: 7, y: 40, color: "#ffd23f" },
          { id: "log", label: "logger", icon: "file", x: 29, y: 40, color: "#5b5b6b" },
          { id: "json", label: "express.json()", icon: "gear", x: 51, y: 40, color: "#ff8a00" },
          { id: "auth", label: "requireLogin", icon: "lock", x: 73, y: 40, color: "#ff5d8f" },
          { id: "route", label: "GET /profile", icon: "code", x: 93, y: 40, color: "#00b37a" },
          { id: "deny", label: "401", sub: "stopped", icon: "shield", x: 73, y: 86, color: "#ff3b5c" },
        ],
        edges: [["req", "log"], ["log", "json"], ["json", "auth"], ["auth", "route"], ["auth", "deny"]],
        steps: [
          { from: "req", to: "log", label: "GET /profile", note: "Every request walks through the middleware in the order you added it." },
          { from: "log", to: "json", label: "next()", status: { log: "logged" }, note: "logger prints the method and URL, then calls <code>next()</code>." },
          { from: "json", to: "auth", label: "next()", note: "express.json() reads the body (there's none here) and calls next()." },
          { from: "auth", to: "deny", label: "no token", color: "#ff3b5c", note: "requireLogin finds no token, so it replies 401 and does <b>not</b> call next(). The route never runs." },
          { from: "req", to: "log", label: "with token", note: "A second request, this time with a token." },
          { from: "auth", to: "route", label: "next()", color: "#00b37a", note: "The token is valid, so next() lets it reach the route, which sends the profile." },
        ],
      },
      understand: [
        { id: "express-6-p1", kind: "arrange", q: "Build a login check middleware.", lines: ["function requireLogin(req, res, next) {", "  if (!req.headers.authorization) {", `    return res.status(401).json({ error: "Please log in" });`, "  }", "  next();", "}"], why: "Stop with 401 if there's no token; otherwise pass the request on with next()." },
        { id: "express-6-p2", kind: "predict", q: "A request for GET / arrives. What gets logged?", code: `app.use((req, res, next) => {\n  console.log("A");\n  next();\n});\napp.get("/", (req, res) => {\n  console.log("B");\n  res.send("ok");\n});\napp.use((req, res, next) => {\n  console.log("C");\n  next();\n});`, options: ["A B C", "A B", "B A", "A C B"], answer: 1, why: "Express runs things from top to bottom. The route responds and doesn't call next, so the last middleware never runs." },
        { id: "express-6-p3", kind: "bug", code: "app.use((req, res, next) => {\n  req.startTime = Date.now();\n  next;\n});", line: 3, why: "next without () only names the function. It never calls it, so every request hangs.", fix: "  next();" },
      ],
      cards: [
        { q: "What is middleware in Express?", a: "A function (req, res, next) that runs before the route. It's used for logging, parsing bodies, auth checks, CORS and rate limiting. It either responds or calls next()." },
        { q: "How do you protect routes with JWT?", a: "Middleware reads the Authorization: Bearer token, verifies it with the secret, puts the user on req.user and calls next(), or returns 401." },
        { q: "What is CORS?", a: "A browser rule that blocks a page from calling an API on a different origin unless the API sends Access-Control-Allow-Origin headers. In Express I use the cors middleware with a list of allowed origins." },
      ],
    },

    // =================================================================== MongoDB
    "mongo-1": {
      tldr: "MongoDB keeps JSON-like documents in collections. <code>find()</code> gets a list; <code>findOne()</code> gets one.",
      visual: {
        type: "boxes",
        steps: [
          { code: "// collection: students", rows: [{ label: "students", items: [B("r", "Ravi", "Delhi"), B("p", "Priya", "Mumbai"), B("a", "Arjun", "Delhi"), B("s", "Sneha", "Pune")] }], note: "A <b>collection</b> is like a folder of <b>documents</b>. Each document is an object with its own <code>_id</code>." },
          { code: "await Student.find()", rows: [{ label: "students", items: [B("r", "Ravi", "Delhi", "hit"), B("p", "Priya", "Mumbai", "hit"), B("a", "Arjun", "Delhi", "hit"), B("s", "Sneha", "Pune", "hit")] }], result: "[ 4 documents ]", note: "No filter means every document, returned as an array." },
          { code: 'await Student.find({ city: "Delhi" })', rows: [{ label: "students", items: [B("r", "Ravi", "Delhi", "hit"), B("p", "Priya", "Mumbai", "dim"), B("a", "Arjun", "Delhi", "hit"), B("s", "Sneha", "Pune", "dim")] }], result: "[ Ravi, Arjun ]", note: "A filter object keeps only documents whose city equals \"Delhi\"." },
          { code: 'await Student.findOne({ city: "Delhi" })', rows: [{ label: "students", items: [B("r", "Ravi", "first match", "hit"), B("p", "Priya", "Mumbai", "dim"), B("a", "Arjun", "not checked", "dim"), B("s", "Sneha", "Pune", "dim")] }], result: '{ name: "Ravi", city: "Delhi", ... }', note: "findOne stops at the first match and returns <b>one object</b>, not an array." },
          { code: 'await Student.findOne({ city: "Goa" })', rows: [{ label: "students", items: [B("r", "Ravi", "", "dim"), B("p", "Priya", "", "dim"), B("a", "Arjun", "", "dim"), B("s", "Sneha", "", "dim")] }], result: "null", note: "Nothing matched, so findOne gives <code>null</code>. find would give <code>[]</code>." },
        ],
      },
      understand: [
        { id: "mongo-1-p1", kind: "predict", code: `// students: Ravi (Delhi), Priya (Mumbai), Arjun (Delhi)\nconst list = await Student.find({ city: "Delhi" });\nconsole.log(list.length);`, options: ["1", "2", "3", "0"], answer: 1, why: "Ravi and Arjun are from Delhi." },
        { id: "mongo-1-p2", kind: "predict", code: `const s = await Student.findOne({ name: "Zara" });\nconsole.log(s);`, options: ["[]", "null", "undefined", "an error"], answer: 1, why: "findOne returns null when nothing matches." },
        { id: "mongo-1-p3", kind: "match", q: "Match SQL words to MongoDB words.", pairs: [["table", "collection"], ["row", "document"], ["column", "field"], ["SELECT * FROM students", "Student.find()"], ["WHERE city = 'Delhi'", '{ city: "Delhi" }']] },
      ],
      cards: [
        { q: "SQL vs NoSQL (MongoDB)?", a: "SQL uses tables with a fixed schema and joins, which suits strongly related data and transactions. MongoDB stores flexible JSON documents, which suits changing shapes and nested data, and it scales out easily." },
        { q: "What is _id in MongoDB?", a: "Every document's unique primary key. By default it's an ObjectId, which includes a timestamp, so it's unique without a central counter." },
        { q: "When would you embed vs reference?", a: "Embed data that's read together and owned by one parent, like an order's items. Reference data that's shared or grows without limit, like users referenced by many posts." },
      ],
    },
    "mongo-2": {
      tldr: "Operators like <code>$gt</code>, <code>$in</code> and <code>$or</code> go inside the filter to ask sharper questions.",
      visual: {
        type: "boxes",
        steps: [
          { code: "{ marks: { $gt: 85 } }", rows: [{ label: "students", items: [B("r", "Ravi", "20y · BCA · 78", "dim"), B("p", "Priya", "21y · BTech · 91", "hit"), B("a", "Arjun", "17y · BSc · 65", "dim"), B("s", "Sneha", "19y · BCA · 88", "hit"), B("k", "Kabir", "16y · BSc · 42", "dim")] }], result: "Priya, Sneha", note: "<b>$gt</b> means greater than: marks above 85." },
          { code: "{ age: { $gte: 18 } }", rows: [{ label: "students", items: [B("r", "Ravi", "20y · BCA · 78", "hit"), B("p", "Priya", "21y · BTech · 91", "hit"), B("a", "Arjun", "17y · BSc · 65", "dim"), B("s", "Sneha", "19y · BCA · 88", "hit"), B("k", "Kabir", "16y · BSc · 42", "dim")] }], result: "Ravi, Priya, Sneha", note: "<b>$gte</b> means greater than <i>or equal</i> to: 18 and older." },
          { code: '{ course: { $in: ["BCA", "MCA"] } }', rows: [{ label: "students", items: [B("r", "Ravi", "20y · BCA · 78", "hit"), B("p", "Priya", "21y · BTech · 91", "dim"), B("a", "Arjun", "17y · BSc · 65", "dim"), B("s", "Sneha", "19y · BCA · 88", "hit"), B("k", "Kabir", "16y · BSc · 42", "dim")] }], result: "Ravi, Sneha", note: "<b>$in</b> matches any value in the list." },
          { code: "{ $or: [{ age: { $lt: 18 } }, { marks: { $gte: 90 } }] }", rows: [{ label: "students", items: [B("r", "Ravi", "20y · BCA · 78", "dim"), B("p", "Priya", "21y · BTech · 91", "hit"), B("a", "Arjun", "17y · BSc · 65", "hit"), B("s", "Sneha", "19y · BCA · 88", "dim"), B("k", "Kabir", "16y · BSc · 42", "hit")] }], result: "Priya, Arjun, Kabir", note: "<b>$or</b>: under 18 <i>or</i> 90+ marks. Either one is enough." },
          { code: '{ city: "Delhi", course: "BCA" }', rows: [{ label: "students", items: [B("r", "Ravi", "Delhi · BCA", "hit"), B("p", "Priya", "Mumbai · BTech", "dim"), B("a", "Arjun", "Delhi · BSc", "dim"), B("s", "Sneha", "Pune · BCA", "dim"), B("k", "Kabir", "Jaipur · BSc", "dim")] }], result: "Ravi", note: "Two keys in one filter both have to match (AND). Arjun is from Delhi but not BCA." },
        ],
      },
      understand: [
        { id: "mongo-2-p1", kind: "blank", code: "// students with marks from 50 to 80\nStudent.find({ marks: { [[0]]: 50, [[1]]: 80 } });", blanks: [{ options: ["$gte", "$lte", "$in", "$or"], answer: "$gte" }, { options: ["$gte", "$lte", "$in", "$or"], answer: "$lte" }], why: "50 or more AND 80 or less, both inside the same field." },
        { id: "mongo-2-p2", kind: "predict", q: "Who matches?", code: "// Ravi 78, Priya 91, Arjun 65\nStudent.find({ marks: { $gt: 78 } });", options: ["Ravi and Priya", "Priya", "Ravi, Priya and Arjun", "nobody"], answer: 1, why: "$gt is strictly greater. 78 is not greater than 78." },
        { id: "mongo-2-p3", kind: "bug", code: `async function getStudents() {\n  const filter = { course: { $in: "BCA", "MCA" } };\n  const list = await Student.find(filter);\n  return list;\n}`, line: 2, why: "$in needs an array.", fix: `  const filter = { course: { $in: ["BCA", "MCA"] } };` },
      ],
      cards: [
        { q: "How do you find documents where a field is in a list?", a: "{ field: { $in: [a, b] } }. Use $nin for 'not in'." },
        { q: "What is an index and why use one?", a: "A sorted lookup structure on a field, like the index at the back of a book. Queries on that field go from scanning every document to a quick lookup. Add indexes for fields you often filter or sort on; each index slows writes a little." },
        { q: "How do you search for text containing a word?", a: "A regex such as { name: { $regex: \"ra\", $options: \"i\" } }, or a text index with $text for real full-text search." },
      ],
    },
    "mongo-3": {
      tldr: "Chain <code>sort</code>, <code>skip</code>, <code>limit</code> and <code>select</code> after find to order, page and trim results.",
      visual: {
        type: "boxes",
        steps: [
          { code: "Student.find()", rows: [{ label: "results", items: [B("r", "Ravi", "78"), B("p", "Priya", "91"), B("a", "Arjun", "65"), B("s", "Sneha", "88"), B("k", "Kabir", "42")] }], note: "Results come back in the order they were saved." },
          { code: ".sort({ marks: -1 })", rows: [{ label: "results", items: [B("p", "Priya", "91"), B("s", "Sneha", "88"), B("r", "Ravi", "78"), B("a", "Arjun", "65"), B("k", "Kabir", "42")] }], note: "<code>-1</code> means descending: highest marks first. (1 would be lowest first.)" },
          { code: ".sort({ marks: -1 }).limit(3)", rows: [{ label: "results", items: [B("p", "Priya", "91", "hit"), B("s", "Sneha", "88", "hit"), B("r", "Ravi", "78", "hit"), B("a", "Arjun", "65", "dim"), B("k", "Kabir", "42", "dim")] }], result: "top 3", note: "limit(3) keeps only the first three: a leaderboard." },
          { code: ".sort({ marks: -1 }).skip(3).limit(3)", rows: [{ label: "results", items: [B("p", "Priya", "91", "dim"), B("s", "Sneha", "88", "dim"), B("r", "Ravi", "78", "dim"), B("a", "Arjun", "65", "hit"), B("k", "Kabir", "42", "hit")] }], result: "page 2", note: "skip(3) jumps over page 1. That's how pagination works." },
          { code: '.select("name -_id")', rows: [{ label: "results", items: [B("p", "Priya"), B("s", "Sneha"), B("r", "Ravi"), B("a", "Arjun"), B("k", "Kabir")] }], result: '[{ name: "Priya" }, { name: "Sneha" }, ...]', note: "select picks which fields come back. Smaller responses, and you can hide secret fields." },
          { code: "Student.countDocuments({ marks: { $gt: 80 } })", rows: [{ label: "students", items: [B("p", "Priya", "91", "hit"), B("s", "Sneha", "88", "hit"), B("r", "Ravi", "78", "dim"), B("a", "Arjun", "65", "dim"), B("k", "Kabir", "42", "dim")] }], result: "2", note: "countDocuments returns just a number." },
        ],
      },
      understand: [
        { id: "mongo-3-p1", kind: "blank", code: "// top 3 students, highest marks first\nStudent.find().sort({ marks: [[0]] }).[[1]](3);", blanks: [{ options: ["1", "-1", "0"], answer: "-1" }, { options: ["limit", "skip", "select"], answer: "limit" }], why: "-1 sorts high to low, and limit keeps the first 3." },
        { id: "mongo-3-p2", kind: "predict", q: "45 students, 10 per page. Which students come back?", code: "Student.find().skip(20).limit(10);", options: ["#1 to #10", "#11 to #20", "#21 to #30", "#20 to #30"], answer: 2, why: "Skip the first 20 (pages 1 and 2), then take 10: page 3." },
        { id: "mongo-3-p3", kind: "predict", code: `const n = await Student.countDocuments({ course: "BCA" });\nconsole.log(typeof n);`, options: ['"object"', '"number"', '"array"', '"string"'], answer: 1, why: "countDocuments gives a plain number." },
      ],
      cards: [
        { q: "How do you implement pagination in MongoDB?", a: "skip((page - 1) * limit).limit(limit), plus countDocuments for the total. For very large collections, cursor-based paging (find({ _id: { $gt: lastId } }).limit(n)) is faster than big skips." },
        { q: "What is a projection?", a: "Choosing which fields come back, with select or the second argument of find. It sends less data, and it's the place to hide fields like passwordHash." },
        { q: "What is the aggregation pipeline?", a: "A list of stages ($match, $group, $sort, $lookup, $project) that transform documents step by step, used for reports like 'average marks per course'. $lookup works like a join." },
      ],
    },
    "mongo-4": {
      tldr: "<code>create</code> adds, <code>updateOne</code> changes (with $set or $inc), <code>deleteOne</code> removes. Always check what matched.",
      visual: {
        type: "boxes",
        steps: [
          { code: 'await Student.create({ name: "Isha", marks: 80 })', rows: [{ label: "students", items: [B("r", "Ravi", "78"), B("p", "Priya", "91"), B("i", "Isha", "80", "new")] }], result: '{ _id: "65f2…", name: "Isha", marks: 80 }', note: "create saves a new document and gives it back with its new _id." },
          { code: 'updateOne({ name: "Ravi" }, { $inc: { marks: 5 } })', rows: [{ label: "students", items: [B("r", "Ravi", "78 → 83", "hit"), B("p", "Priya", "91"), B("i", "Isha", "80")] }], result: "{ matchedCount: 1, modifiedCount: 1 }", note: "<b>$inc</b> adds to a number." },
          { code: 'updateOne({ name: "Priya" }, { $set: { city: "Pune" } })', rows: [{ label: "students", items: [B("r", "Ravi", "83"), B("p", "Priya", "91 · city: Pune", "hit"), B("i", "Isha", "80")] }], result: "{ matchedCount: 1, modifiedCount: 1 }", note: "<b>$set</b> sets a field (and adds it if it didn't exist)." },
          { code: 'deleteOne({ name: "Isha" })', rows: [{ label: "students", items: [B("r", "Ravi", "83"), B("p", "Priya", "91"), B("i", "Isha", "deleting…", "dim")] }], result: "{ deletedCount: 1 }", note: "deleteOne removes the first match." },
          { code: "Student.find()", rows: [{ label: "students", items: [B("r", "Ravi", "83"), B("p", "Priya", "91")] }], note: "Isha is gone." },
          { code: 'deleteOne({ name: "Zed" })', rows: [{ label: "students", items: [B("r", "Ravi", "83"), B("p", "Priya", "91")] }], result: "{ deletedCount: 0 }", note: "Nothing matched, so deletedCount is 0. In an API, that's your cue to reply 404." },
        ],
      },
      understand: [
        { id: "mongo-4-p1", kind: "match", q: "Match each update operator to what it does.", pairs: [["$set", "Set a field's value"], ["$inc", "Add to a number"], ["$push", "Add an item to an array"], ["$pull", "Remove an item from an array"], ["$unset", "Remove a field"]] },
        { id: "mongo-4-p2", kind: "bug", code: `// give Ravi 5 bonus marks\nawait Student.updateOne(\n  { name: "Ravi" },\n  { marks: 5 }\n);`, line: 4, why: "A plain object acts like $set, so marks becomes 5. To add, use $inc.", fix: "  { $inc: { marks: 5 } }" },
        { id: "mongo-4-p3", kind: "predict", q: "Ravi had 78 marks. What prints?", code: `const r = await Student.findOneAndUpdate(\n  { name: "Ravi" },\n  { $inc: { marks: 5 } }\n);\nconsole.log(r.marks);`, options: ["83", "78", "5", "undefined"], answer: 1, why: "Without { new: true } you get the document as it was BEFORE the update." },
      ],
      cards: [
        { q: "updateOne vs findOneAndUpdate?", a: "updateOne returns counts (matched, modified). findOneAndUpdate returns the document itself: the old one by default, or the updated one with { new: true }." },
        { q: "What is an upsert?", a: "Update if it exists, insert if it doesn't: { upsert: true }. It's handy for saving settings or progress, which is how this site saves yours." },
        { q: "How do transactions work in MongoDB?", a: "With a replica set (Atlas has one), you start a session and run several writes so that either all succeed or all roll back. Use them for things like moving money between two accounts." },
      ],
    },
    "mongo-5": {
      tldr: "A Mongoose schema sets the shape and the rules. Break a rule and <code>create()</code> throws a ValidationError.",
      visual: {
        type: "flow",
        nodes: [
          { id: "data", label: "req.body", icon: "file", x: 10, y: 50, color: "#ffd23f" },
          { id: "schema", label: "bookSchema", sub: "the rules", icon: "shield", x: 44, y: 50, color: "#2f6bff" },
          { id: "db", label: "books", sub: "collection", icon: "db", x: 86, y: 20, color: "#00b37a" },
          { id: "err", label: "ValidationError", sub: "reply 400", icon: "lock", x: 86, y: 80, color: "#ff3b5c" },
        ],
        edges: [["data", "schema"], ["schema", "db"], ["schema", "err"]],
        steps: [
          { from: "data", to: "schema", label: '{ title: "Godan" }', note: "Book.create() hands the data to the schema to check first." },
          { glow: ["schema"], status: { schema: "title ✓  author ✗" }, note: "title is there, but author is <b>required</b> and missing." },
          { from: "schema", to: "err", label: "rejected", color: "#ff3b5c", note: "Mongoose throws a ValidationError. Your route catches it and replies 400." },
          { from: "data", to: "schema", label: "{ title, author }", note: "The fixed data comes back in." },
          { glow: ["schema"], status: { schema: "all ✓ + available: true" }, note: "Every rule passes, and <b>defaults</b> fill in the missing optional fields." },
          { from: "schema", to: "db", label: "saved", color: "#00b37a", note: "Only valid data reaches the database." },
        ],
      },
      understand: [
        { id: "mongo-5-p1", kind: "blank", code: `const bookSchema = new mongoose.Schema({\n  title:     { type: String, [[0]]: true },\n  price:     { type: Number, [[1]]: 0 },\n  available: { type: Boolean, [[2]]: true },\n});\nconst Book = mongoose.[[3]]("Book", bookSchema);`, blanks: [{ options: ["required", "default", "min"], answer: "required" }, { options: ["min", "max", "enum"], answer: "min" }, { options: ["default", "required", "unique"], answer: "default" }, { options: ["model", "Schema", "connect"], answer: "model" }], why: "required must be present, min sets the lowest allowed number, default fills it in, and model makes the class you query with." },
        { id: "mongo-5-p2", kind: "predict", q: 'The schema says level: { type: String, enum: ["beginner", "advanced"] }. What happens?', code: `await Course.create({ title: "React", level: "expert" });`, options: ['Saves with level "expert"', "Throws a ValidationError", 'Saves with level "beginner"', "Saves with no level"], answer: 1, why: "\"expert\" isn't in the enum list, so validation fails." },
        { id: "mongo-5-p3", kind: "predict", q: "Which collection holds the documents?", code: `mongoose.model("Student", studentSchema);`, options: ["Student", "students", "student", "studentList"], answer: 1, why: "Mongoose lowercases and pluralises the model name." },
      ],
      cards: [
        { q: "Why use Mongoose if MongoDB is schemaless?", a: "Mongoose adds schemas, validation, defaults, middleware hooks and easy relations (populate). The database stays flexible, but the app's data stays consistent." },
        { q: "What is populate()?", a: "It replaces a stored ObjectId reference with the actual document from another collection, like a simple join: Post.find().populate(\"author\")." },
        { q: "How should passwords be stored?", a: "Never as plain text. Hash them with bcrypt or scrypt plus a salt, store only the hash, and compare hashes at login. This site does exactly that." },
      ],
    },
    "mongo-6": {
      tldr: "Routes become <code>async</code> and <code>await</code> the model. The connection string lives in <code>.env</code>.",
      visual: {
        type: "flow",
        nodes: [
          { id: "react", label: "React", icon: "react", x: 9, y: 50, color: "#22c3e6" },
          { id: "api", label: "Express API", icon: "server", x: 36, y: 50, color: "#2f6bff" },
          { id: "mg", label: "Mongoose", icon: "gear", x: 63, y: 50, color: "#ff8a00" },
          { id: "atlas", label: "MongoDB Atlas", icon: "db", x: 90, y: 50, color: "#00b37a" },
        ],
        edges: [["react", "api"], ["api", "mg"], ["mg", "atlas"]],
        steps: [
          { glow: ["api"], status: { api: "starting" }, note: "When the server starts, it calls <code>mongoose.connect(process.env.MONGODB_URI)</code>." },
          { from: "mg", to: "atlas", label: "connect", note: "Mongoose opens a pool of connections to Atlas and keeps them open." },
          { from: "react", to: "api", label: "GET /api/students", note: "React asks the API for students." },
          { from: "api", to: "mg", label: "await Student.find()", note: "The async route awaits the model." },
          { from: "mg", to: "atlas", label: "query", note: "Mongoose turns that into a MongoDB query." },
          { from: "atlas", to: "mg", label: "documents", color: "#00b37a", note: "Atlas sends the documents back." },
          { from: "api", to: "react", label: "200 JSON", color: "#00b37a", note: "Express replies with JSON, and React shows the list. That's MERN end to end." },
        ],
      },
      understand: [
        { id: "mongo-6-p1", kind: "arrange", q: "Build the read-one route. Tap the lines in order.", lines: [`app.get("/api/students/:name", async (req, res) => {`, "  const student = await Student.findOne({ name: req.params.name });", "  if (!student) {", `    return res.status(404).json({ error: "Not found" });`, "  }", "  res.json(student);", "});"], why: "async route → await the query → 404 if missing → send it." },
        { id: "mongo-6-p2", kind: "bug", code: `app.get("/api/students", async (req, res) => {\n  const students = Student.find();\n  res.json(students);\n});`, line: 2, why: "Without await you send a pending query object, not the documents.", fix: "  const students = await Student.find();" },
        { id: "mongo-6-p3", kind: "predict", q: "Where should this line live?", code: "MONGODB_URI=mongodb+srv://user:pass@cluster0.example.mongodb.net/shop", options: ["In server.js", "In a .env file listed in .gitignore", "In the React code", "In README.md"], answer: 1, why: "It holds your password. Keep it in .env locally and in the host's environment settings in production." },
      ],
      cards: [
        { q: "Explain the MERN flow end to end.", a: "React renders the UI and calls the Express API with fetch. Express validates the request and uses Mongoose to read or write MongoDB, then returns JSON. React updates its state and re-renders. Node runs Express." },
        { q: "How do you keep secrets out of code?", a: "Environment variables: a .env file locally (in .gitignore), and the host's settings in production, such as Vercel env vars, AWS Secrets Manager or Azure Key Vault." },
        { q: "How would you structure a bigger Express app?", a: "Folders for routes, controllers (request handling), services (business logic), models (Mongoose) and middleware (auth, errors). Keep routes thin." },
      ],
    },

    // =================================================================== React
    "react-1": {
      tldr: "A component is a function that returns JSX. React turns that JSX into real elements on the page.",
      visual: {
        type: "flow",
        nodes: [
          { id: "app", label: "<App />", icon: "react", x: 50, y: 12, color: "#22c3e6" },
          { id: "header", label: "<Header />", icon: "react", x: 15, y: 50, color: "#22c3e6" },
          { id: "list", label: "<StudentList />", icon: "react", x: 50, y: 50, color: "#22c3e6" },
          { id: "footer", label: "<Footer />", icon: "react", x: 85, y: 50, color: "#22c3e6" },
          { id: "c1", label: "<StudentCard />", sub: "Ravi", icon: "react", x: 32, y: 88, color: "#00b37a" },
          { id: "c2", label: "<StudentCard />", sub: "Priya", icon: "react", x: 68, y: 88, color: "#00b37a" },
        ],
        edges: [["app", "header"], ["app", "list"], ["app", "footer"], ["list", "c1"], ["list", "c2"]],
        steps: [
          { glow: ["app"], note: "Your app is a <b>tree</b> of components. App sits at the top." },
          { glow: ["header", "list", "footer"], note: "App returns JSX that uses other components like tags: <code>&lt;Header /&gt;</code>, <code>&lt;StudentList /&gt;</code>." },
          { glow: ["c1", "c2"], note: "Components can be reused. StudentCard appears twice with different data." },
          { from: "app", to: "list", label: "renders", note: "React calls each component function and collects the JSX it returns…" },
          { from: "list", to: "c1", label: "JSX → <div>", note: "…then turns the JSX into real HTML elements on the page." },
        ],
      },
      understand: [
        { id: "react-1-p1", kind: "bug", code: `function Card() {\n  return (\n    <div class="card">\n      <h2>Ravi</h2>\n    </div>\n  );\n}`, line: 3, why: "In JSX it's className, because class is a reserved word in JavaScript.", fix: `    <div className="card">` },
        { id: "react-1-p2", kind: "predict", q: "What shows on the screen?", code: "function Price() {\n  const amount = 499;\n  return <p>Total: {amount * 2}</p>;\n}", options: ["Total: {amount * 2}", "Total: 998", "Total: amount * 2", "Total: 499"], answer: 1, why: "Curly braces run JavaScript inside JSX." },
        { id: "react-1-p3", kind: "predict", q: "What happens?", code: "function Profile() {\n  return (\n    <h1>Riya</h1>\n    <p>BCA student</p>\n  );\n}", options: ["Shows both lines", "Error: JSX needs one parent element", "Shows only Riya", "Shows only BCA student"], answer: 1, why: "A component must return one element. Wrap them in a <div> or a fragment <>…</>." },
      ],
      cards: [
        { q: "What is JSX?", a: "A syntax that looks like HTML inside JavaScript. A build tool (Babel) turns it into React.createElement calls, which describe the UI." },
        { q: "What is the virtual DOM?", a: "React keeps a lightweight copy of the UI in memory. When state changes, it builds a new copy, compares it with the old one (diffing) and updates only the parts of the real DOM that changed." },
        { q: "Functional vs class components?", a: "Modern React uses function components with hooks such as useState and useEffect. Class components are the older style, with this.state and lifecycle methods." },
      ],
    },
    "react-2": {
      tldr: "Props pass data from parent to child, like function arguments. A child can't change them.",
      visual: {
        type: "flow",
        nodes: [
          { id: "app", label: "<App />", sub: "has the data", icon: "react", x: 50, y: 15, color: "#22c3e6" },
          { id: "c1", label: "<StudentCard />", sub: "Priya", icon: "react", x: 16, y: 80, color: "#22c3e6" },
          { id: "c2", label: "<StudentCard />", sub: "Kabir", icon: "react", x: 50, y: 80, color: "#22c3e6" },
          { id: "c3", label: "<StudentCard />", sub: "Ravi", icon: "react", x: 84, y: 80, color: "#22c3e6" },
        ],
        edges: [["app", "c1"], ["app", "c2"], ["app", "c3"]],
        steps: [
          { glow: ["app"], note: "App holds a list of students." },
          { from: "app", to: "c1", label: 'name="Priya" marks={91}', note: "Props travel <b>down</b> to the child, like function arguments." },
          { glow: ["c1"], status: { c1: "Pass" }, note: "StudentCard reads <code>marks</code> and decides Pass or Fail." },
          { from: "app", to: "c2", label: "marks={32}", status: { c1: "Pass", c2: "Fail" }, note: "Same component, different props, different result." },
          { from: "app", to: "c3", label: "marks={78}", status: { c1: "Pass", c2: "Fail", c3: "Pass" }, note: "That's why components are reusable." },
          { bad: ["c2"], status: { c1: "Pass", c2: "can't edit props", c3: "Pass" }, note: "A child can't change its props. To change data, the parent keeps it in <b>state</b> and passes down a function (next lesson)." },
        ],
      },
      understand: [
        { id: "react-2-p1", kind: "predict", code: `function Hello({ name }) {\n  return <p>Hi {name}</p>;\n}\n\n<Hello name="Kabir" />`, options: ["Hi name", "Hi Kabir", "Hi {name}", "Hi undefined"], answer: 1, why: "The name prop is destructured and shown with { }." },
        { id: "react-2-p2", kind: "bug", code: `function Greeting(name) {\n  return <p>Hello, {name}!</p>;\n}\n\n<Greeting name="Riya" />`, line: 1, why: "Props arrive as ONE object. Destructure it with ({ name }), or use props.name.", fix: "function Greeting({ name }) {" },
        { id: "react-2-p3", kind: "blank", code: `function StudentCard({ name, marks }) {\n  return (\n    <div>\n      <h3>{name}</h3>\n      {marks >= 40 [[0]] <b>Pass</b> [[1]] <b>Fail</b>}\n    </div>\n  );\n}\n<StudentCard name="Priya" marks=[[2]] />`, blanks: [{ options: ["?", "&&", "=>"], answer: "?" }, { options: [":", "||", ";"], answer: ":" }, { options: ["{91}", '"91"', "(91)"], answer: "{91}" }], why: "condition ? a : b picks one. Numbers go in { } so they stay numbers." },
      ],
      cards: [
        { q: "Props vs state?", a: "Props come from the parent and are read-only inside the child. State is data a component owns and changes with its setter, which re-renders the component." },
        { q: "What is prop drilling and how do you avoid it?", a: "Passing props through many layers that don't need them. You avoid it with Context (useContext), or a state library like Redux or Zustand for app-wide data." },
        { q: "What is the children prop?", a: "Whatever you put between a component's tags, e.g. <Card><p>Hi</p></Card>. Card receives it as props.children, which is useful for layouts and wrappers." },
      ],
    },
    "react-3": {
      tldr: "<code>useState</code> gives a value and a setter. Calling the setter makes React draw the component again with the new value.",
      visual: {
        type: "trace",
        code: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,
        steps: [
          { line: 2, vars: { count: 0 }, panels: { Screen: ["[ Clicked 0 times ]"] }, note: "First render: useState(0) gives count = 0." },
          { line: 4, vars: { count: 0 }, panels: { Screen: ["[ Clicked 0 times ]"], React: ["click! setCount(1)"] }, note: "The user clicks. onClick calls <code>setCount(0 + 1)</code>." },
          { line: 1, vars: { count: 0 }, panels: { Screen: ["[ Clicked 0 times ]"], React: ["state changed → run Counter again"] }, note: "React saves the 1 and runs the Counter function again. That's a <b>re-render</b>." },
          { line: 2, vars: { count: 1 }, panels: { Screen: ["[ Clicked 1 times ]"], React: [] }, note: "This time useState returns the saved 1, and the screen updates." },
          { line: 4, vars: { count: 1 }, panels: { Screen: ["[ Clicked 1 times ]"], React: [] }, note: "Changing a normal variable would do nothing. Only the setter tells React to redraw." },
        ],
      },
      understand: [
        { id: "react-3-p1", kind: "predict", q: "The user clicks 3 times. What does the button show?", code: "function Counter() {\n  let count = 0;\n  return (\n    <button onClick={() => { count = count + 1; }}>\n      {count}\n    </button>\n  );\n}", options: ["3", "0", "1", "It crashes"], answer: 1, why: "A plain variable changes, but React never re-renders, so the screen stays at 0. Use useState." },
        { id: "react-3-p2", kind: "bug", code: `function TodoList() {\n  const [todos, setTodos] = useState([]);\n  function add(text) {\n    todos.push(text);\n    setTodos(todos);\n  }\n  return <button onClick={() => add("New")}>Add</button>;\n}`, line: 4, why: "push changes the same array, and React compares by reference, so it may not re-render. Make a new array instead.", fix: "    setTodos([...todos, text]);   // replaces lines 4 and 5" },
        { id: "react-3-p3", kind: "blank", code: "const [open, [[0]]] = useState(false);\n<button onClick={() => setOpen([[1]])}>Toggle</button>\n{open [[2]] <p>Menu</p>}", blanks: [{ options: ["setOpen", "useOpen", "open"], answer: "setOpen" }, { options: ["!open", "open", "true"], answer: "!open" }, { options: ["&&", "||", "?"], answer: "&&" }], why: "The setter flips true/false, and && shows the menu only when open is true." },
      ],
      cards: [
        { q: "Why shouldn't you change state directly?", a: "React only re-renders when you call the setter with a new value. Changing the old array or object keeps the same reference, so React may skip the update. Make copies with spread." },
        { q: "Why might calling setCount(count + 1) twice only add 1?", a: "Both calls read the same count from this render. Use the function form, setCount(c => c + 1), so each update builds on the latest value." },
        { q: "What causes a re-render?", a: "A state change, the parent re-rendering (passing new props), or a context value changing." },
      ],
    },
    "react-4": {
      tldr: "Draw lists with <code>map</code> and a unique <code>key</code>. Control inputs with <code>value</code> + <code>onChange</code>.",
      visual: {
        type: "boxes",
        steps: [
          { code: "students.map((s) => <li key={s.id}>{s.name}</li>)", rows: [{ label: "on screen", items: [B("1", "Ravi", "key 1"), B("2", "Priya", "key 2"), B("3", "Arjun", "key 3")] }], note: "map turns each student into an <code>&lt;li&gt;</code>. The key is each item's name tag." },
          { code: "setStudents([isha, ...students])", rows: [{ label: "on screen", items: [B("4", "Isha", "key 4", "new"), B("1", "Ravi", "key 1"), B("2", "Priya", "key 2"), B("3", "Arjun", "key 3")] }], note: "Isha is added at the top. Thanks to the keys, React knows the others just <b>moved</b>, so it doesn't rebuild them." },
          { code: "// with key={index} instead", rows: [{ label: "on screen", items: [B("i0", "Isha", "key 0 (was Ravi!)", "dim"), B("i1", "Ravi", "key 1 (was Priya!)", "dim"), B("i2", "Priya", "key 2"), B("i3", "Arjun", "key 3")] }], note: "With index keys, positions shift and React may attach the wrong state or input text to the wrong item. Use real ids." },
          { code: "<input value={name} onChange={(e) => setName(e.target.value)} />", rows: [{ label: "typing", items: [B("k1", "R"), B("k2", "Ri"), B("k3", "Riy"), B("k4", "Riya", "state: name", "hit")] }], result: "Hello, Riya!", note: "A <b>controlled</b> input: every keystroke updates state, and state decides what the input shows." },
        ],
      },
      understand: [
        { id: "react-4-p1", kind: "arrange", q: "Build the list component. Tap the lines in order.", lines: ["function StudentList({ students }) {", "  return (", "    <ul>", "      {students.map((s) => (", "        <li key={s.id}>{s.name}</li>", "      ))}", "    </ul>", "  );", "}"], why: "Return a <ul> and map each student to an <li> with a key." },
        { id: "react-4-p2", kind: "bug", code: `function NameForm() {\n  const [name, setName] = useState("");\n  return (\n    <input value={name} onChange={(e) => setName(e.value)} />\n  );\n}`, line: 4, why: "The typed text is e.target.value. e.value is undefined.", fix: "    <input value={name} onChange={(e) => setName(e.target.value)} />" },
        { id: "react-4-p3", kind: "predict", q: "The todos come from your API. Which key is best?", code: `// todos = [{ _id: "a1", text: "Learn" }, ...]\ntodos.map((t, i) => <li key={???}>{t.text}</li>)`, options: ["i (the index)", "t._id", "t.text", "Math.random()"], answer: 1, why: "A stable, unique id from the database. Index breaks when items move, text can repeat, and random changes on every render." },
      ],
      cards: [
        { q: "Why are keys important in lists?", a: "Keys let React match items between renders, so it updates only what changed and keeps each item's state attached to the right one. Use a stable id, not the index, when items can move." },
        { q: "Controlled vs uncontrolled inputs?", a: "Controlled: React state holds the value (value + onChange), so it's easy to validate and reset. Uncontrolled: the DOM holds it, and you read it with a ref when you need it." },
        { q: "How do you handle a form submit in React?", a: "Put onSubmit on the form, call e.preventDefault() to stop the page reloading, validate, then POST to the API with fetch and show success or errors." },
      ],
    },
    "react-5": {
      tldr: "<code>useEffect</code> runs after render. With <code>[]</code> it runs once, which is where you fetch from your API.",
      visual: {
        type: "trace",
        code: `function Students() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/students")
      .then((res) => res.json())
      .then((data) => { setList(data); setLoading(false); });
  }, []);
  if (loading) return <p>Loading...</p>;
  return <ul>{list.map((s) => <li key={s.id}>{s.name}</li>)}</ul>;
}`,
        steps: [
          { line: [2, 3], vars: { list: [], loading: true }, panels: { Screen: [], Network: [] }, note: "First render: an empty list, and loading is true." },
          { line: 9, vars: { list: [], loading: true }, panels: { Screen: ["Loading..."], Network: [] }, note: "loading is true, so the user sees Loading..." },
          { line: [4, 5], vars: { list: [], loading: true }, panels: { Screen: ["Loading..."], Network: ["GET /api/students …"] }, note: "<b>After</b> the screen is painted, useEffect runs and starts the fetch." },
          { line: 7, vars: { list: [{ name: "Ravi" }, { name: "Priya" }], loading: false }, panels: { Screen: ["Loading..."], Network: ["200 OK ✓"] }, note: "The JSON arrives. setList and setLoading update the state…" },
          { line: 10, vars: { list: [{ name: "Ravi" }, { name: "Priya" }], loading: false }, panels: { Screen: ["• Ravi", "• Priya"], Network: [] }, note: "…which re-renders the component, and now the list shows." },
          { line: 8, vars: { list: [{ name: "Ravi" }, { name: "Priya" }], loading: false }, panels: { Screen: ["• Ravi", "• Priya"], Network: [] }, note: "The <code>[]</code> means \"only after the first render\". Without it, every render would fetch, set state and render again, forever." },
        ],
      },
      understand: [
        { id: "react-5-p1", kind: "predict", q: "The component renders 3 times. How often is \"effect\" logged?", code: `useEffect(() => {\n  console.log("effect");\n}, []);`, options: ["3 times", "once", "never", "only on the 3rd render"], answer: 1, why: "An empty dependency array means: run once, after the first render." },
        { id: "react-5-p2", kind: "bug", code: `function Users() {\n  const [users, setUsers] = useState([]);\n  useEffect(() => {\n    fetch("/api/users").then((r) => r.json()).then(setUsers);\n  });\n  return <p>{users.length} users</p>;\n}`, line: 5, why: "There's no dependency array, so the effect runs after every render. setUsers causes a render, which fetches again: an endless loop.", fix: "  }, []);" },
        { id: "react-5-p3", kind: "arrange", q: "Build a fetch-on-load effect. Tap the lines in order.", lines: ["useEffect(() => {", "  async function load() {", `    const res = await fetch("/api/students");`, "    const data = await res.json();", "    setStudents(data);", "  }", "  load();", "}, []);"], why: "The effect itself can't be async, so define an async function inside and call it." },
      ],
      cards: [
        { q: "What is useEffect for?", a: "Side effects that happen outside rendering: fetching data, timers, subscriptions, touching the DOM. The dependency array controls when it runs, and returning a function cleans up." },
        { q: "What does the dependency array do?", a: "[] runs once after mount. [userId] runs again whenever userId changes. No array at all runs after every render." },
        { q: "How do you avoid updating state after a component unmounts?", a: "Return a cleanup function that cancels: an AbortController for fetch, or clearInterval for timers. Libraries like React Query handle this, plus caching, for you." },
      ],
    },
  };

  // merge into the subjects that are already loaded
  (window.SUBJECTS || []).forEach((s) =>
    s.chapters.forEach((ch) => {
      const x = EXTRAS[ch.id];
      if (x) Object.assign(ch, x);
    })
  );
})();
