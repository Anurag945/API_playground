// ============================================================
//  MERN Practice server  (Node.js + Express + MongoDB)
//  - The whole site is private: you must log in (see lib/auth.js)
//  - public/  = the login page and files anyone may load (CSS, React library)
//  - private/ = the learning site, only sent to logged-in users
//  - Runs a REAL API under /api that the website talks to
//  - Saves data in MongoDB (MONGODB_URI in .env, see .env.example)
//
//  Run locally:   npm start        then open http://localhost:5050
//  Dev mode:      npm run dev      (auto-restarts when you save)
//  First admin:   npm run create-admin
// ============================================================

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const User = require("./models/User");
const Progress = require("./models/Progress");
const auth = require("./lib/auth");
const { hashPassword, checkPassword, validatePassword, validateUsername } = require("./lib/passwords");

const app = express();
app.set("trust proxy", true); // behind Vercel's proxy: get the real IP and https
const PORT = process.env.PORT || 5050; // hosting sites give us PORT
const MONGODB_URI = process.env.MONGODB_URI;

// Pick the real MongoDB model, or the in-memory fake with the same methods
const Student = MONGODB_URI ? require("./models/Student") : require("./models/memoryStudent");

const START = [
  { id: 1, name: "Ravi", age: 20, course: "BCA" },
  { id: 2, name: "Priya", age: 21, course: "BTech" },
  { id: 3, name: "Arjun", age: 19, course: "BSc" },
];

// ---------------- Database connection ----------------
// Connect once and reuse it (important on Vercel, where the file is reused between requests)
let ready = null;
function connectOnce() {
  if (!MONGODB_URI) {
    const err = new Error("No database: add MONGODB_URI to .env. Logins are stored in MongoDB.");
    err.name = "NoDatabase";
    return Promise.reject(err);
  }
  if (!ready) {
    ready = (async () => {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
      if ((await Student.countDocuments()) === 0) await Student.insertMany(START); // first run: add sample data
    })().catch((err) => {
      ready = null; // try again on the next request
      throw err;
    });
  }
  return ready;
}

// ---------------- Middleware ----------------
app.use(express.json()); // read JSON bodies into req.body
app.use(auth.sameOrigin); // block changes sent from other websites
app.use(express.static(path.join(__dirname, "public"), { index: false })); // login page, CSS, React library

// ---------------- Login (open to everyone) ----------------
app.post("/api/auth/login", async (req, res) => {
  await connectOnce();
  const username = String((req.body || {}).username || "").trim().toLowerCase();
  const password = String((req.body || {}).password || "");
  if (!username || !password) return res.status(400).json({ error: "Enter your username and password" });

  const result = await auth.login(req, username, password);
  if (result.error) return res.status(result.status).json({ error: result.error });

  const user = result.user;
  user.lastLoginAt = new Date();
  user.loginCount = (user.loginCount || 0) + 1;
  await user.save();
  auth.setSession(req, res, user);
  res.json({ user: auth.publicUser(user) });
});

app.post("/api/auth/logout", (req, res) => {
  auth.clearSession(req, res);
  res.json({ message: "Logged out" });
});

// ---------------- Everything below needs a login ----------------
app.use(auth.requireAuth(connectOnce));
app.get(["/admin.html", "/admin.js", "/selftest.html"], auth.requireAdmin); // admins only

// Private subjects: only the site owner(s) get them. OWNER_USERNAMES=anurag in .env (comma-separated).
// If it isn't set, admins count as owners.
const OWNERS = (process.env.OWNER_USERNAMES || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const isOwner = (u) => (OWNERS.length ? OWNERS.includes(u.username) : u.role === "admin");
app.get(["/content/projects.js"], (req, res, next) => {
  if (isOwner(req.user)) return next();
  res.type("application/javascript").send("// This subject is private.\n"); // friends simply don't get it
});
app.use(express.static(path.join(__dirname, "private"))); // the learning site

app.get("/api/auth/me", (req, res) => {
  res.json({ user: auth.publicUser(req.user) });
});

// Change your own password
app.post("/api/auth/password", async (req, res) => {
  const { current, next } = req.body || {};
  if (!checkPassword(String(current || ""), req.user.passwordHash)) {
    return res.status(400).json({ error: "Your current password is wrong" });
  }
  const error = validatePassword(next);
  if (error) return res.status(400).json({ error });
  req.user.passwordHash = hashPassword(next);
  req.user.tokenVersion = (req.user.tokenVersion || 0) + 1; // log out other devices
  await req.user.save();
  auth.setSession(req, res, req.user); // stay logged in here
  res.json({ message: "Password changed" });
});

// ---------------- Learning progress (saved per person) ----------------
const ID_RE = /^[a-z0-9-]{1,60}$/;
const cleanIds = (list) => (Array.isArray(list) ? list.filter((x) => typeof x === "string" && ID_RE.test(x)).slice(0, 500) : []);

app.get("/api/progress", async (req, res) => {
  const p = await Progress.findOne({ user: req.user._id });
  res.json({ done: p ? p.done : [], quiz: p ? p.quiz : [] });
});

// Add finished items: { done: ["js-1-a", ...], quiz: ["js-1-q0", ...] }
app.post("/api/progress", async (req, res) => {
  const done = cleanIds((req.body || {}).done);
  const quiz = cleanIds((req.body || {}).quiz);
  const p = await Progress.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { done: { $each: done }, quiz: { $each: quiz } } },
    { upsert: true, returnDocument: "after" }
  );
  res.json({ done: p.done, quiz: p.quiz });
});

// Start a subject again: { prefix: "js" } removes that subject's items
app.post("/api/progress/reset", async (req, res) => {
  const prefix = String((req.body || {}).prefix || "");
  if (!/^[a-z]{1,20}$/.test(prefix)) return res.status(400).json({ error: "Unknown subject" });
  const re = new RegExp(`^${prefix}-`);
  const p = await Progress.findOne({ user: req.user._id });
  if (p) {
    p.done = p.done.filter((x) => !re.test(x));
    p.quiz = p.quiz.filter((x) => !re.test(x));
    await p.save();
  }
  res.json({ done: p ? p.done : [], quiz: p ? p.quiz : [] });
});

// ---------------- Admin: manage who can log in ----------------
const adminUser = (u) => ({
  id: String(u._id),
  username: u.username,
  name: u.name,
  role: u.role,
  disabled: u.disabled,
  lastLoginAt: u.lastLoginAt,
  loginCount: u.loginCount || 0,
  createdAt: u.createdAt,
});

app.use("/api/admin", auth.requireAdmin);

app.get("/api/admin/users", async (req, res) => {
  const users = await User.find({}).sort({ role: 1, name: 1 });
  res.json(users.map(adminUser));
});

app.post("/api/admin/users", async (req, res) => {
  const body = req.body || {};
  const username = String(body.username || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  const role = body.role === "admin" ? "admin" : "student";
  const error = validateUsername(username) || (!name || name.length > 60 ? "Name is required (up to 60 characters)" : null) || validatePassword(body.password);
  if (error) return res.status(400).json({ error });
  if (await User.findOne({ username })) return res.status(409).json({ error: `The username "${username}" is already taken` });

  const user = await User.create({ username, name, role, passwordHash: hashPassword(body.password) });
  res.status(201).json(adminUser(user));
});

app.patch("/api/admin/users/:id", async (req, res) => {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(404).json({ error: "User not found" });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  const body = req.body || {};
  const isMe = String(user._id) === String(req.user._id);

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name || name.length > 60) return res.status(400).json({ error: "Name is required (up to 60 characters)" });
    user.name = name;
  }
  if (body.role !== undefined) {
    if (!["admin", "student"].includes(body.role)) return res.status(400).json({ error: "Role must be admin or student" });
    if (isMe && body.role !== "admin") return res.status(400).json({ error: "You can't remove your own admin role" });
    user.role = body.role;
  }
  if (body.disabled !== undefined) {
    if (isMe && body.disabled) return res.status(400).json({ error: "You can't turn off your own account" });
    user.disabled = !!body.disabled;
    user.tokenVersion = (user.tokenVersion || 0) + 1; // log them out now
  }
  if (body.password !== undefined) {
    const error = validatePassword(body.password);
    if (error) return res.status(400).json({ error });
    user.passwordHash = hashPassword(body.password);
    user.tokenVersion = (user.tokenVersion || 0) + 1; // log them out everywhere
  }
  await user.save();
  if (isMe) auth.setSession(req, res, user); // keep the admin logged in
  res.json(adminUser(user));
});

app.delete("/api/admin/users/:id", async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ error: "You can't delete your own account" });
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(404).json({ error: "User not found" });
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  await Progress.deleteOne({ user: user._id }); // their progress goes too
  res.json({ message: `Deleted ${user.username}` });
});

// Before any other /api route, make sure the database is connected
app.use("/api", async (req, res, next) => {
  await connectOnce();
  next();
});

function validateStudent(body) {
  const { name, age, course } = body || {};
  if (typeof name !== "string" || name.trim() === "") return "name is required (text)";
  if (typeof age !== "number") return "age is required (a number, no quotes)";
  if (typeof course !== "string" || course.trim() === "") return "course is required (text)";
  return null;
}

// ---------------- Simple routes ----------------

app.get("/api/info", (req, res) => {
  res.json({ database: MONGODB_URI ? "MongoDB" : "in-memory array" });
});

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

// ---------------- Students CRUD (MongoDB) ----------------

app.get("/api/students", async (req, res) => {
  const students = await Student.find({}).sort({ id: 1 });
  res.json(students);
});

app.get("/api/students/:id", async (req, res) => {
  const student = await Student.findOne({ id: Number(req.params.id) });
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

app.post("/api/students", async (req, res) => {
  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  const last = await Student.findOne({}).sort({ id: -1 }); // highest id so far
  const { name, age, course } = req.body;
  const student = await Student.create({ id: last ? last.id + 1 : 1, name, age, course });
  res.status(201).json(student);
});

app.put("/api/students/:id", async (req, res) => {
  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });

  const { name, age, course } = req.body;
  const student = await Student.findOneAndUpdate(
    { id: Number(req.params.id) },
    { $set: { name, age, course } },
    { returnDocument: "after" } // give back the UPDATED student
  );
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

app.delete("/api/students/:id", async (req, res) => {
  const student = await Student.findOneAndDelete({ id: Number(req.params.id) });
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json({ message: "Deleted", student });
});

// Put the data back to how it started (used by the "Reset data" button)
app.post("/api/reset", async (req, res) => {
  await Student.deleteMany({});
  await Student.insertMany(START);
  res.json({ message: "Data reset", students: START });
});

// Unknown /api route -> 404 in JSON (instead of an HTML page)
app.use("/api", (req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

// Errors -> JSON with a helpful message
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Your body is not valid JSON. Check quotes and commas." });
  }
  if (err.name === "NoDatabase") {
    return res.status(503).json({ error: err.message });
  }
  if (err.name && err.name.startsWith("Mongo")) {
    console.error(err);
    return res.status(500).json({ error: "Database problem: " + err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Something broke on the server" });
});

// Vercel imports the app and runs it for us, so we export it.
// When you run "npm start" locally, this file is the main one, so we listen.
module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`MERN Practice running at http://localhost:${PORT}`);
    console.log(`Database: ${MONGODB_URI ? "MongoDB" : "NONE. Set MONGODB_URI in .env, or nobody can log in"}`);
  });
}
