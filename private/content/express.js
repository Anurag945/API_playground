// Node + Express: lessons, challenges and quizzes.
// Tests use: const r = await request("GET", "/path", { body, headers }) -> { status, body }
window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push({
  id: "express",
  name: "Node + Express",
  short: "Express",
  color: "#2f6bff",
  ink: "#ffffff",
  runner: "express",
  blurb: "Build the API: routes, parameters, status codes, request bodies, CRUD and middleware.",
  chapters: [
    // ------------------------------------------------------------ 1
    {
      id: "express-1",
      title: "Your first server",
      lesson: [
        ["What is a server?", "A server is a program that waits for requests and sends back responses. <b>Node.js</b> runs JavaScript outside the browser, and <b>Express</b> makes writing servers easy.",
`// in a real project: npm install express
const express = require("express"); // load Express
const app = express();               // create the app`],
        ["A route", "A route says: <i>when a request with this method and URL arrives, run this function</i>. <code>req</code> is what the client sent and <code>res</code> is how you reply.",
`app.get("/", (req, res) => {
  res.json({ message: "Hello!" }); // send JSON back
});`],
        ["Start listening", "<code>app.listen</code> starts the server on a port. Then you open <code>http://localhost:4000</code> in the browser.",
`app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
// run it with:  node server.js`],
        ["In this practice box", "You don't need a terminal here. The tests send requests to your routes directly and check the answers. Keep <code>app.listen</code> in anyway, because a real server needs it. Want to see a live server? Open the <a href=\"/playground.html\">API Playground</a>.", ""],
      ],
      challenges: [
        {
          id: "express-1-a",
          title: "Hello API",
          task: "Add a <code>GET /</code> route that replies with <code>{ \"message\": \"Hello API\" }</code>.",
          starter: `const express = require("express");
const app = express();

// add your route here


app.listen(4000, () => console.log("Server running"));`,
          solution: `const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.json({ message: "Hello API" });
});

app.listen(4000, () => console.log("Server running"));`,
          hint: 'app.get("/", (req, res) => { res.json({ message: "Hello API" }); });',
          tests: [
            ["GET / answers 200", 'const r = await request("GET", "/"); eq(r.status, 200)'],
            ['GET / sends { message: "Hello API" }', 'const r = await request("GET", "/"); eq(r.body, { message: "Hello API" })'],
          ],
        },
        {
          id: "express-1-b",
          title: "More pages",
          task: "Add two routes: <code>GET /about</code> replies <code>{ \"app\": \"MERN Practice\", \"version\": 1 }</code> and <code>GET /contact</code> replies <code>{ \"email\": \"team@example.com\" }</code>.",
          starter: `const express = require("express");
const app = express();

// GET /about


// GET /contact


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

app.get("/about", (req, res) => {
  res.json({ app: "MERN Practice", version: 1 });
});

app.get("/contact", (req, res) => {
  res.json({ email: "team@example.com" });
});

app.listen(4000);`,
          hint: "Copy the shape of the first challenge twice, changing the path and the object.",
          tests: [
            ["GET /about", 'const r = await request("GET", "/about"); eq(r.body, { app: "MERN Practice", version: 1 })'],
            ["GET /contact", 'const r = await request("GET", "/contact"); eq(r.body, { email: "team@example.com" })'],
            ["an unknown URL gives 404 by itself", 'const r = await request("GET", "/nothing-here"); eq(r.status, 404)'],
          ],
        },
      ],
      quiz: [
        { q: "What does res.json({ a: 1 }) do?", a: ["Reads JSON from the client", "Sends JSON back to the client", "Saves to a file"], c: 1, why: "res is the response. json() sends the object as JSON." },
        { q: "What does app.listen(4000) do?", a: ["Starts the server on port 4000", "Creates a route", "Installs Express"], c: 0, why: "listen starts the server so requests to port 4000 reach your app." },
        { q: "A request arrives for a URL with no route. What does Express send?", a: ["200", "404", "500"], c: 1, why: "If no route matches, Express replies 404 Not Found." },
      ],
    },
    // ------------------------------------------------------------ 2
    {
      id: "express-2",
      title: "Route and query parameters",
      lesson: [
        ["Route parameters", "A part of the path that starts with a colon is a variable. Express puts it in <code>req.params</code>.",
`app.get("/users/:name", (req, res) => {
  // GET /users/Riya  ->  req.params.name is "Riya"
  res.json({ hello: req.params.name });
});`],
        ["Query parameters", "Values after <code>?</code> in the URL go into <code>req.query</code>. They are optional, so check that they exist.",
`app.get("/search", (req, res) => {
  // GET /search?city=Delhi&page=2
  const city = req.query.city; // "Delhi"
  const page = req.query.page; // "2"  (text!)
  res.json({ city, page });
});`],
        ["Everything is text", "Params and query values are always strings. Convert with <code>Number()</code> before doing maths.",
`"5" + 1          // "51"  (text joined!)
Number("5") + 1  // 6
Number("abc")    // NaN  ("not a number")`],
      ],
      challenges: [
        {
          id: "express-2-a",
          title: "Square a number",
          task: "Add <code>GET /square/:n</code>. For <code>/square/4</code> reply <code>{ \"n\": 4, \"result\": 16 }</code>, with both as <b>numbers</b>.",
          starter: `const express = require("express");
const app = express();

// GET /square/:n


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

app.get("/square/:n", (req, res) => {
  const n = Number(req.params.n);
  res.json({ n, result: n * n });
});

app.listen(4000);`,
          hint: "const n = Number(req.params.n); then res.json({ n, result: n * n });",
          tests: [
            ["/square/4 gives { n: 4, result: 16 }", 'const r = await request("GET", "/square/4"); eq(r.body, { n: 4, result: 16 })'],
            ["/square/9 gives result 81", 'const r = await request("GET", "/square/9"); eq(r.body && r.body.result, 81)'],
            ["n is a number, not text", 'const r = await request("GET", "/square/3"); ok(r.body && typeof r.body.n === "number", "n should be a number. Use Number(req.params.n)")'],
          ],
        },
        {
          id: "express-2-b",
          title: "Greet with a query",
          task: "Add <code>GET /greet</code>. For <code>/greet?name=Riya</code> reply <code>{ \"greeting\": \"Hello, Riya!\" }</code>. If <code>name</code> is missing, reply with status <b>400</b> and <code>{ \"error\": \"name is required\" }</code>.",
          starter: `const express = require("express");
const app = express();

// GET /greet?name=...


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

app.get("/greet", (req, res) => {
  const name = req.query.name;
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  res.json({ greeting: \`Hello, \${name}!\` });
});

app.listen(4000);`,
          hint: "if (!req.query.name) return res.status(400).json({ error: \"name is required\" });",
          tests: [
            ["/greet?name=Riya", 'const r = await request("GET", "/greet?name=Riya"); eq(r.body, { greeting: "Hello, Riya!" })'],
            ["/greet?name=Kabir", 'const r = await request("GET", "/greet?name=Kabir"); eq(r.body, { greeting: "Hello, Kabir!" })'],
            ["no name gives 400", 'const r = await request("GET", "/greet"); eq(r.status, 400)'],
            ["no name sends the error message", 'const r = await request("GET", "/greet"); eq(r.body, { error: "name is required" })'],
          ],
        },
      ],
      quiz: [
        { q: "Route is /books/:id and the URL is /books/7. What is req.params.id?", a: ["7 (number)", "\"7\" (text)", "undefined"], c: 1, why: "Params are always text. Use Number() to get 7." },
        { q: "Where is page in /list?page=3 ?", a: ["req.params.page", "req.query.page", "req.body.page"], c: 1, why: "Everything after ? is a query parameter." },
        { q: "What is \"5\" + 1 in JavaScript?", a: ["6", "\"51\"", "NaN"], c: 1, why: "With text, + joins instead of adding. Convert first." },
      ],
    },
    // ------------------------------------------------------------ 3
    {
      id: "express-3",
      title: "Status codes and errors",
      lesson: [
        ["Set the status", "<code>res.status(code)</code> sets the status, then <code>.json()</code> sends the body. Without it, the status is 200.",
`res.status(404).json({ error: "Book not found" });
res.status(400).json({ error: "title is required" });
res.status(201).json(newBook); // created`],
        ["Always return after an error", "Once you send a response you must stop. Use <code>return</code>, or the code continues and tries to send a second response, which crashes.",
`app.get("/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) {
    return res.status(404).json({ error: "Book not found" }); // stop here
  }
  res.json(book);
});`],
        ["Which code when?", "<b>200</b> OK · <b>201</b> Created · <b>400</b> the client sent bad data · <b>401</b> not logged in · <b>404</b> doesn't exist · <b>500</b> the server crashed.", ""],
      ],
      challenges: [
        {
          id: "express-3-a",
          title: "Find a book or 404",
          task: "Add <code>GET /books</code> (all books) and <code>GET /books/:id</code> (one book). If no book has that id, reply <b>404</b> with <code>{ \"error\": \"Book not found\" }</code>.",
          starter: `const express = require("express");
const app = express();

const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

// GET /books


// GET /books/:id


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

app.get("/books", (req, res) => {
  res.json(books);
});

app.get("/books/:id", (req, res) => {
  const book = books.find((b) => b.id === Number(req.params.id));
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  res.json(book);
});

app.listen(4000);`,
          hint: "Use books.find((b) => b.id === Number(req.params.id)). If it's undefined, return the 404.",
          tests: [
            ["GET /books returns both books", 'const r = await request("GET", "/books"); eq(r.body && r.body.length, 2)'],
            ["GET /books/2 returns Godan", 'const r = await request("GET", "/books/2"); eq(r.body, { id: 2, title: "Godan" })'],
            ["GET /books/99 is 404", 'const r = await request("GET", "/books/99"); eq(r.status, 404)'],
            ["404 sends the error message", 'const r = await request("GET", "/books/99"); eq(r.body, { error: "Book not found" })'],
          ],
        },
        {
          id: "express-3-b",
          title: "Check the id first",
          task: "Improve <code>GET /books/:id</code>: if the id isn't a number (like <code>/books/abc</code>), reply <b>400</b> with <code>{ \"error\": \"id must be a number\" }</code>. Keep the 404 for numbers that don't exist.",
          starter: `const express = require("express");
const app = express();

const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

app.get("/books/:id", (req, res) => {
  const id = Number(req.params.id);
  // 1. if id is not a number -> 400

  const book = books.find((b) => b.id === id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  res.json(book);
});

app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

app.get("/books/:id", (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "id must be a number" });
  }

  const book = books.find((b) => b.id === id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }
  res.json(book);
});

app.listen(4000);`,
          hint: "Number(\"abc\") is NaN. Check it with isNaN(id).",
          tests: [
            ["/books/abc is 400", 'const r = await request("GET", "/books/abc"); eq(r.status, 400)'],
            ["/books/abc sends the message", 'const r = await request("GET", "/books/abc"); eq(r.body, { error: "id must be a number" })'],
            ["/books/1 still works", 'const r = await request("GET", "/books/1"); eq(r.status, 200)'],
            ["/books/50 is still 404", 'const r = await request("GET", "/books/50"); eq(r.status, 404)'],
          ],
        },
      ],
      quiz: [
        { q: "The client sent a form with the email missing. Which status?", a: ["400", "404", "500"], c: 0, why: "400 Bad Request: the client's data is wrong or incomplete." },
        { q: "Why write return before res.status(404).json(...)?", a: ["It's faster", "To stop the function so it doesn't send a second response", "Express requires it on every line"], c: 1, why: "Without return, the code keeps running and may try to respond twice." },
        { q: "Your route has a typo and crashes. What status does the client see?", a: ["400", "404", "500"], c: 2, why: "500 means the server itself failed." },
      ],
    },
    // ------------------------------------------------------------ 4
    {
      id: "express-4",
      title: "POST and the request body",
      lesson: [
        ["Reading the body", "POST and PUT requests carry data in the body. Add <code>express.json()</code> once, near the top, and Express fills <code>req.body</code>. Forget it and <code>req.body</code> is <code>undefined</code>!",
`const app = express();
app.use(express.json()); // read JSON bodies

app.post("/echo", (req, res) => {
  res.json({ youSent: req.body });
});`],
        ["Validate, then create", "Never trust the client. Check the data, reply 400 if it's wrong, otherwise save it and reply <b>201 Created</b>.",
`app.post("/books", (req, res) => {
  const { title } = req.body;
  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "title is required" });
  }
  const book = { id: books.length + 1, title };
  books.push(book);
  res.status(201).json(book);
});`],
        ["How the client sends it", "In React (or the browser console) you send a body like this:",
`fetch("/books", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Gitanjali" }),
});`],
      ],
      challenges: [
        {
          id: "express-4-a",
          title: "Add a book",
          task: "Add <code>POST /books</code>. If <code>title</code> is missing or empty, reply <b>400</b> <code>{ \"error\": \"title is required\" }</code>. Otherwise add <code>{ id, title }</code> with <code>id = books.length + 1</code> and reply <b>201</b> with the new book. Don't forget <code>express.json()</code>!",
          starter: `const express = require("express");
const app = express();
// 1. read JSON bodies


const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

app.get("/books", (req, res) => {
  res.json(books);
});

// 2. POST /books


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

const books = [
  { id: 1, title: "Wings of Fire" },
  { id: 2, title: "Godan" },
];

app.get("/books", (req, res) => {
  res.json(books);
});

app.post("/books", (req, res) => {
  const { title } = req.body;
  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "title is required" });
  }
  const book = { id: books.length + 1, title };
  books.push(book);
  res.status(201).json(book);
});

app.listen(4000);`,
          hint: "app.use(express.json()); at the top. Then read const { title } = req.body; inside app.post.",
          tests: [
            ["POST with no title is 400", 'const r = await request("POST", "/books", { body: {} }); eq(r.status, 400)'],
            ["sends the error message", 'const r = await request("POST", "/books", { body: { title: "" } }); eq(r.body, { error: "title is required" })'],
            ["POST a title is 201 with the new book", 'const r = await request("POST", "/books", { body: { title: "Gitanjali" } }); eq(r.status, 201); eq(r.body, { id: 3, title: "Gitanjali" })'],
            ["the new book shows up in GET /books", 'const r = await request("GET", "/books"); eq(r.body.map((b) => b.title), ["Wings of Fire", "Godan", "Gitanjali"])'],
          ],
        },
        {
          id: "express-4-b",
          title: "A login check",
          task: "Add <code>POST /login</code>. If the body has <code>username</code> <code>\"admin\"</code> and <code>password</code> <code>\"1234\"</code>, reply <code>{ \"message\": \"Welcome admin\" }</code>. Otherwise reply <b>401</b> with <code>{ \"error\": \"Wrong username or password\" }</code>. (Real apps never store passwords as plain text. This is only practice.)",
          starter: `const express = require("express");
const app = express();
app.use(express.json());

// POST /login


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "1234") {
    return res.json({ message: "Welcome admin" });
  }
  res.status(401).json({ error: "Wrong username or password" });
});

app.listen(4000);`,
          hint: "Destructure username and password from req.body, then compare both with ===.",
          tests: [
            ["correct login", 'const r = await request("POST", "/login", { body: { username: "admin", password: "1234" } }); eq(r.status, 200); eq(r.body, { message: "Welcome admin" })'],
            ["wrong password is 401", 'const r = await request("POST", "/login", { body: { username: "admin", password: "nope" } }); eq(r.status, 401)'],
            ["sends the error message", 'const r = await request("POST", "/login", { body: {} }); eq(r.body, { error: "Wrong username or password" })'],
          ],
        },
      ],
      quiz: [
        { q: "Your POST route says req.body is undefined. What's missing?", a: ["app.listen", "app.use(express.json())", "res.json"], c: 1, why: "express.json() is the middleware that reads JSON bodies into req.body." },
        { q: "Which status for a successful create?", a: ["200", "201", "204"], c: 1, why: "201 Created tells the client a new thing now exists." },
        { q: "In fetch, what turns your object into body text?", a: ["JSON.parse", "JSON.stringify", "res.json"], c: 1, why: "stringify makes JSON text. The server's express.json() turns it back into an object." },
      ],
    },
    // ------------------------------------------------------------ 5
    {
      id: "express-5",
      title: "Full CRUD: update and delete",
      lesson: [
        ["CRUD on one resource", "A full API for one thing (todos, books, students) usually has five routes:",
`GET    /todos       -> read all
GET    /todos/:id   -> read one
POST   /todos       -> create
PUT    /todos/:id   -> update
DELETE /todos/:id   -> delete`],
        ["Update with PUT", "Find the item's index, check the body, then replace it.",
`app.put("/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const i = todos.findIndex((t) => t.id === id);
  if (i === -1) return res.status(404).json({ error: "Todo not found" });

  todos[i] = { id, text: req.body.text, done: req.body.done };
  res.json(todos[i]);
});`],
        ["Delete", "Remove it from the array, for example with <code>filter</code> or <code>splice</code>.",
`app.delete("/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = todos.some((t) => t.id === id);
  if (!exists) return res.status(404).json({ error: "Todo not found" });

  todos = todos.filter((t) => t.id !== id);
  res.json({ message: "Deleted" });
});`],
      ],
      challenges: [
        {
          id: "express-5-a",
          title: "Update a todo",
          task: "Add <code>PUT /todos/:id</code>. Reply <b>404</b> <code>{ \"error\": \"Todo not found\" }</code> if it doesn't exist, <b>400</b> <code>{ \"error\": \"text is required\" }</code> if <code>text</code> is missing, otherwise save <code>{ id, text, done }</code> (done defaults to <code>false</code>) and reply with it.",
          starter: `const express = require("express");
const app = express();
app.use(express.json());

let todos = [
  { id: 1, text: "Learn Express", done: false },
  { id: 2, text: "Learn MongoDB", done: false },
];

app.get("/todos", (req, res) => res.json(todos));

// PUT /todos/:id


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

let todos = [
  { id: 1, text: "Learn Express", done: false },
  { id: 2, text: "Learn MongoDB", done: false },
];

app.get("/todos", (req, res) => res.json(todos));

app.put("/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const i = todos.findIndex((t) => t.id === id);
  if (i === -1) return res.status(404).json({ error: "Todo not found" });

  const { text, done = false } = req.body;
  if (!text) return res.status(400).json({ error: "text is required" });

  todos[i] = { id, text, done };
  res.json(todos[i]);
});

app.listen(4000);`,
          hint: "Use findIndex. A default in destructuring: const { text, done = false } = req.body;",
          tests: [
            ["PUT /todos/1 updates it", 'const r = await request("PUT", "/todos/1", { body: { text: "Learn Express well", done: true } }); eq(r.body, { id: 1, text: "Learn Express well", done: true })'],
            ["the change is saved", 'const r = await request("GET", "/todos"); eq(r.body[0], { id: 1, text: "Learn Express well", done: true })'],
            ["done defaults to false", 'const r = await request("PUT", "/todos/2", { body: { text: "Mongo" } }); eq(r.body, { id: 2, text: "Mongo", done: false })'],
            ["missing todo is 404", 'const r = await request("PUT", "/todos/9", { body: { text: "x" } }); eq(r.status, 404)'],
            ["missing text is 400", 'const r = await request("PUT", "/todos/1", { body: {} }); eq(r.status, 400); eq(r.body, { error: "text is required" })'],
          ],
        },
        {
          id: "express-5-b",
          title: "Delete a todo",
          task: "Add <code>DELETE /todos/:id</code>. Reply <b>404</b> <code>{ \"error\": \"Todo not found\" }</code> if it doesn't exist; otherwise remove it and reply <code>{ \"message\": \"Deleted\" }</code>.",
          starter: `const express = require("express");
const app = express();
app.use(express.json());

let todos = [
  { id: 1, text: "Learn Express", done: false },
  { id: 2, text: "Learn MongoDB", done: false },
];

app.get("/todos", (req, res) => res.json(todos));

// DELETE /todos/:id


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

let todos = [
  { id: 1, text: "Learn Express", done: false },
  { id: 2, text: "Learn MongoDB", done: false },
];

app.get("/todos", (req, res) => res.json(todos));

app.delete("/todos/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = todos.some((t) => t.id === id);
  if (!exists) return res.status(404).json({ error: "Todo not found" });

  todos = todos.filter((t) => t.id !== id);
  res.json({ message: "Deleted" });
});

app.listen(4000);`,
          hint: "Check with todos.some(...), then todos = todos.filter((t) => t.id !== id);",
          tests: [
            ["DELETE /todos/1 says Deleted", 'const r = await request("DELETE", "/todos/1"); eq(r.status, 200); eq(r.body, { message: "Deleted" })'],
            ["it's gone from GET /todos", 'const r = await request("GET", "/todos"); eq(r.body.map((t) => t.id), [2])'],
            ["deleting again is 404", 'const r = await request("DELETE", "/todos/1"); eq(r.status, 404); eq(r.body, { error: "Todo not found" })'],
          ],
        },
      ],
      quiz: [
        { q: "Which method and URL updates book 3?", a: ["POST /books", "PUT /books/3", "GET /books/3"], c: 1, why: "PUT with the id in the URL updates that item." },
        { q: "findIndex returns what when nothing matches?", a: ["0", "-1", "undefined"], c: 1, why: "-1 means not found, so check i === -1." },
        { q: "DELETE /books/3 for a book that doesn't exist should return…", a: ["200", "404", "201"], c: 1, why: "There's nothing to delete, so it's Not Found." },
      ],
    },
    // ------------------------------------------------------------ 6
    {
      id: "express-6",
      title: "Middleware",
      lesson: [
        ["Functions that run in the middle", "Middleware runs <b>before</b> your routes. It gets <code>(req, res, next)</code>: it can look at the request, reply early, or call <code>next()</code> to pass it on. <code>express.json()</code> is middleware!",
`app.use((req, res, next) => {
  console.log(req.method, req.url); // a simple logger
  next();                           // carry on to the routes
});`],
        ["Order matters", "Express runs <code>app.use</code> and routes from top to bottom. Put middleware above the routes it should affect.", ""],
        ["Protect one route", "Pass middleware as an extra argument to protect only some routes. This is how login checks work.",
`function requireLogin(req, res, next) {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: "Please log in" });
  }
  next();
}

app.get("/profile", requireLogin, (req, res) => {
  res.json({ name: "Ravi" });
});`],
      ],
      challenges: [
        {
          id: "express-6-a",
          title: "Count every request",
          task: "Write middleware with <code>app.use</code> that adds 1 to <code>requestCount</code> on <b>every</b> request. Then add <code>GET /stats</code> that replies <code>{ \"requests\": requestCount }</code>.",
          starter: `const express = require("express");
const app = express();

let requestCount = 0;

// 1. middleware that counts


// 2. GET /stats


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

let requestCount = 0;

app.use((req, res, next) => {
  requestCount++;
  next();
});

app.get("/stats", (req, res) => {
  res.json({ requests: requestCount });
});

app.listen(4000);`,
          hint: "app.use((req, res, next) => { requestCount++; next(); });  Don't forget next()!",
          tests: [
            ["counts 3 requests (2 others + /stats itself)", 'await request("GET", "/a"); await request("GET", "/b"); const r = await request("GET", "/stats"); eq(r.body, { requests: 3 })'],
            ["keeps counting", 'const r = await request("GET", "/stats"); eq(r.body, { requests: 4 })'],
          ],
        },
        {
          id: "express-6-b",
          title: "Secret with an API key",
          task: "Write middleware <code>requireKey</code>: if header <code>x-api-key</code> isn't <code>\"secret123\"</code>, reply <b>401</b> <code>{ \"error\": \"Missing or wrong API key\" }</code>. Use it <b>only</b> on <code>GET /secret</code>, which replies <code>{ \"data\": \"Top secret\" }</code>. <code>GET /public</code> stays open: <code>{ \"data\": \"Hello\" }</code>.",
          starter: `const express = require("express");
const app = express();

function requireKey(req, res, next) {
  // read req.headers["x-api-key"]
}

app.get("/public", (req, res) => {
  res.json({ data: "Hello" });
});

// GET /secret, protected by requireKey


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();

function requireKey(req, res, next) {
  if (req.headers["x-api-key"] !== "secret123") {
    return res.status(401).json({ error: "Missing or wrong API key" });
  }
  next();
}

app.get("/public", (req, res) => {
  res.json({ data: "Hello" });
});

app.get("/secret", requireKey, (req, res) => {
  res.json({ data: "Top secret" });
});

app.listen(4000);`,
          hint: 'app.get("/secret", requireKey, (req, res) => { ... }). Header names are lowercase in req.headers.',
          tests: [
            ["/public works without a key", 'const r = await request("GET", "/public"); eq(r.body, { data: "Hello" })'],
            ["/secret without a key is 401", 'const r = await request("GET", "/secret"); eq(r.status, 401); eq(r.body, { error: "Missing or wrong API key" })'],
            ["/secret with a wrong key is 401", 'const r = await request("GET", "/secret", { headers: { "x-api-key": "guess" } }); eq(r.status, 401)'],
            ["/secret with the right key works", 'const r = await request("GET", "/secret", { headers: { "x-api-key": "secret123" } }); eq(r.status, 200); eq(r.body, { data: "Top secret" })'],
          ],
        },
      ],
      quiz: [
        { q: "What happens if middleware forgets to call next() and doesn't respond?", a: ["The request hangs forever", "Express calls next for you", "It returns 404"], c: 0, why: "Nothing replies and nothing continues, so the client waits until it times out." },
        { q: "Which is the right middleware shape?", a: ["(req, res) => {}", "(req, res, next) => {}", "(next) => {}"], c: 1, why: "Middleware gets next so it can pass the request on." },
        { q: "How do you protect only /admin?", a: ["app.use(check)", "app.get(\"/admin\", check, handler)", "app.listen(check)"], c: 1, why: "Route-level middleware runs only for that route. app.use would run for all." },
      ],
    },
  ],
});
