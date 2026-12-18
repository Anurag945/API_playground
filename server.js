// ============================================================
//  API Playground server  (Node.js + Express)
//  - Serves the learning website from the /public folder
//  - Runs a REAL API under /api that the website talks to
//
//  Run locally:   npm start        then open http://localhost:5050
//  Dev mode:      npm run dev      (auto-restarts when you save)
// ============================================================

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5050; // hosting sites give us PORT

// Middleware: read JSON bodies into req.body
app.use(express.json());

// Middleware: serve the website (index.html, style.css, app.js)
app.use(express.static(path.join(__dirname, "public")));

// ---------------- Our "database" (in memory) ----------------
const START = [
  { id: 1, name: "Ravi", age: 20, course: "BCA" },
  { id: 2, name: "Priya", age: 21, course: "BTech" },
  { id: 3, name: "Arjun", age: 19, course: "BSc" },
];
let students = START.map((s) => ({ ...s }));
let nextId = 4;

function validateStudent(body) {
  const { name, age, course } = body || {};
  if (typeof name !== "string" || name.trim() === "") return "name is required (text)";
  if (typeof age !== "number") return "age is required (a number, no quotes)";
  if (typeof course !== "string" || course.trim() === "") return "course is required (text)";
  return null;
}

// ---------------- Simple routes ----------------

app.get("/api/hello/:name", (req, res) => {
  res.json({ greeting: `Hello, ${req.params.name}!` });
});

app.get("/api/add", (req, res) => {
  const a = Number(req.query.a);
  const b = Number(req.query.b);
  if (req.query.a === undefined || req.query.b === undefined || isNaN(a) || isNaN(b)) {
    return res.status(400).json({ error: "Send two numbers like /api/add?a=5&b=3" });
  }
  res.json({ a, b, result: a + b });
});

// ---------------- Students CRUD ----------------

app.get("/api/students", (req, res) => {
  res.json(students);
});

app.get("/api/students/:id", (req, res) => {
  const student = students.find((s) => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

app.post("/api/students", (req, res) => {
  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  const { name, age, course } = req.body;
  const student = { id: nextId++, name, age, course };
  students.push(student);
  res.status(201).json(student);
});

app.put("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = students.findIndex((s) => s.id === id);
  if (index === -1) return res.status(404).json({ error: "Student not found" });

  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  const { name, age, course } = req.body;
  students[index] = { id, name, age, course };
  res.json(students[index]);
});

app.delete("/api/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find((s) => s.id === id);
  if (!student) return res.status(404).json({ error: "Student not found" });

  students = students.filter((s) => s.id !== id);
  res.json({ message: "Deleted", student });
});

// Put the data back to how it started (used by the "Reset data" button)
app.post("/api/reset", (req, res) => {
  students = START.map((s) => ({ ...s }));
  nextId = 4;
  res.json({ message: "Data reset", students });
});

// Unknown /api route -> 404 in JSON (instead of an HTML page)
app.use("/api", (req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

// Broken JSON in the body -> 400 in JSON
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Your body is not valid JSON. Check quotes and commas." });
  }
  res.status(500).json({ error: "Something broke on the server" });
});

// Vercel imports the app and runs it for us, so we export it.
// When you run "npm start" locally, this file is the main one, so we listen.
module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API Playground running at http://localhost:${PORT}`);
  });
}
