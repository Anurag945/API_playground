// MongoDB + Mongoose: lessons, challenges and quizzes.
// The practice database is reset before every test. names(list) gives the sorted names of a list of students.
window.SUBJECTS = window.SUBJECTS || [];
window.SUBJECTS.push({
  id: "mongo",
  name: "MongoDB",
  short: "MongoDB",
  color: "#00b37a",
  ink: "#ffffff",
  runner: "mongo",
  blurb: "Store data for real: documents, queries, sorting, updates, schemas, and connecting it to Express.",
  setup: `const Student = self.mongoose.model("Student", new self.mongoose.Schema({
  name: { type: String, required: true },
  age: Number,
  course: String,
  marks: Number,
  city: String,
}));
const SEED = [
  { name: "Ravi", age: 20, course: "BCA", marks: 78, city: "Delhi" },
  { name: "Priya", age: 21, course: "BTech", marks: 91, city: "Mumbai" },
  { name: "Arjun", age: 17, course: "BSc", marks: 65, city: "Delhi" },
  { name: "Sneha", age: 19, course: "BCA", marks: 88, city: "Pune" },
  { name: "Kabir", age: 16, course: "BSc", marks: 42, city: "Jaipur" },
  { name: "Meera", age: 22, course: "MCA", marks: 95, city: "Chennai" },
];
self.__reset = () => { self.mongoose._clear(); Student.insertMany(SEED); };
self.__reset();`,
  data: `// The practice "students" collection (reset before every test):
{ name: "Ravi",  age: 20, course: "BCA",   marks: 78, city: "Delhi" }
{ name: "Priya", age: 21, course: "BTech", marks: 91, city: "Mumbai" }
{ name: "Arjun", age: 17, course: "BSc",   marks: 65, city: "Delhi" }
{ name: "Sneha", age: 19, course: "BCA",   marks: 88, city: "Pune" }
{ name: "Kabir", age: 16, course: "BSc",   marks: 42, city: "Jaipur" }
{ name: "Meera", age: 22, course: "MCA",   marks: 95, city: "Chennai" }`,
  chapters: [
    // ------------------------------------------------------------ 1
    {
      id: "mongo-1",
      title: "Documents and find",
      lesson: [
        ["Documents and collections", "MongoDB stores <b>documents</b>, which look just like JavaScript objects. Similar documents live together in a <b>collection</b> (like <code>students</code>). Every document gets a unique <code>_id</code>.",
`// one document in the "students" collection
{
  _id: "65f1c2a9e4b0a1b2c3d4e5f6",
  name: "Ravi",
  age: 20,
  course: "BCA"
}`],
        ["Mongoose models", "In MERN we talk to MongoDB through <b>Mongoose</b>. A <b>model</b> such as <code>Student</code> represents one collection. In the practice box the <code>Student</code> model is ready for you.",
`const Student = mongoose.model("Student", studentSchema);
// (you'll write schemas yourself in Lesson 5)`],
        ["Reading with find", "Database calls take time, so they return Promises. Use <code>await</code> inside an <code>async</code> function.",
`const all = await Student.find();                  // every student (an array)
const delhi = await Student.find({ city: "Delhi" }); // matching ones
const one = await Student.findOne({ name: "Ravi" }); // first match, or null`],
      ],
      challenges: [
        {
          id: "mongo-1-a",
          title: "Get everyone",
          task: "Write <code>async function getAllStudents()</code> that returns every student.",
          starter: `// The Student model is ready to use.

async function getAllStudents() {
  // your code here
}`,
          solution: `async function getAllStudents() {
  return await Student.find();
}`,
          hint: "return await Student.find();",
          tests: [
            ["returns all 6 students", "const list = await getAllStudents(); eq(Array.isArray(list) && list.length, 6)"],
            ["they have names", 'const list = await getAllStudents(); eq(names(list), ["Arjun", "Kabir", "Meera", "Priya", "Ravi", "Sneha"])'],
          ],
        },
        {
          id: "mongo-1-b",
          title: "Find one by name",
          task: "Write <code>async function getStudent(name)</code> that returns the one student with that name, or <code>null</code> if there isn't one.",
          starter: `async function getStudent(name) {
  // your code here
}`,
          solution: `async function getStudent(name) {
  return await Student.findOne({ name: name });
}`,
          hint: "return await Student.findOne({ name: name });",
          tests: [
            ["Priya has 91 marks", 'const s = await getStudent("Priya"); eq(s && s.marks, 91)'],
            ["unknown name gives null", 'eq(await getStudent("Nobody"), null)'],
          ],
        },
        {
          id: "mongo-1-c",
          title: "Everyone from a city",
          task: "Write <code>async function fromCity(city)</code> that returns all students from that city.",
          starter: `async function fromCity(city) {
  // your code here
}`,
          solution: `async function fromCity(city) {
  return await Student.find({ city });
}`,
          hint: "Student.find({ city: city }) or the shorthand Student.find({ city })",
          tests: [
            ["Delhi has Ravi and Arjun", 'eq(names(await fromCity("Delhi")), ["Arjun", "Ravi"])'],
            ["a city with nobody gives []", 'eq(await fromCity("Goa"), [])'],
          ],
        },
      ],
      quiz: [
        { q: "In MongoDB, a single record is called a…", a: ["row", "document", "table"], c: 1, why: "Documents are stored in collections, like objects in an array." },
        { q: "What does Student.findOne({ name: \"Zed\" }) give if nobody matches?", a: ["[]", "null", "an error"], c: 1, why: "findOne returns null when nothing matches. find would return []." },
        { q: "Why do we write await before Student.find()?", a: ["It makes it faster", "The database answer arrives later (a Promise)", "Mongoose requires capital letters"], c: 1, why: "Database calls are async; await waits for the result." },
      ],
    },
    // ------------------------------------------------------------ 2
    {
      id: "mongo-2",
      title: "Query operators",
      lesson: [
        ["Comparisons", "Operators start with <code>$</code> and go inside the filter: <code>$gt</code> greater than, <code>$gte</code> greater or equal, <code>$lt</code>, <code>$lte</code>, <code>$ne</code> not equal.",
`await Student.find({ age: { $gte: 18 } });           // 18 or older
await Student.find({ marks: { $gt: 50, $lt: 80 } }); // between 50 and 80`],
        ["One of a list", "<code>$in</code> matches any value in an array.",
`await Student.find({ course: { $in: ["BCA", "MCA"] } });`],
        ["AND and OR", "Several keys in one filter all have to match (AND). For OR, use <code>$or</code> with an array of filters.",
`// AND: from Delhi AND in BCA
await Student.find({ city: "Delhi", course: "BCA" });

// OR: under 18 OR marks above 90
await Student.find({ $or: [{ age: { $lt: 18 } }, { marks: { $gt: 90 } }] });`],
      ],
      challenges: [
        {
          id: "mongo-2-a",
          title: "Adults only",
          task: "Write <code>getAdults()</code> that returns students whose age is <b>18 or more</b>.",
          starter: `async function getAdults() {
  // your code here
}`,
          solution: `async function getAdults() {
  return await Student.find({ age: { $gte: 18 } });
}`,
          hint: "{ age: { $gte: 18 } }",
          tests: [["Ravi, Priya, Sneha and Meera", 'eq(names(await getAdults()), ["Meera", "Priya", "Ravi", "Sneha"])']],
        },
        {
          id: "mongo-2-b",
          title: "Toppers",
          task: "Write <code>getToppers()</code> that returns students with marks <b>above 85</b>.",
          starter: `async function getToppers() {
  // your code here
}`,
          solution: `async function getToppers() {
  return await Student.find({ marks: { $gt: 85 } });
}`,
          hint: "{ marks: { $gt: 85 } }",
          tests: [["Priya, Sneha and Meera", 'eq(names(await getToppers()), ["Meera", "Priya", "Sneha"])']],
        },
        {
          id: "mongo-2-c",
          title: "Any of these courses",
          task: "Write <code>getByCourses(courses)</code>. It gets an array like <code>[\"BCA\", \"MCA\"]</code> and returns students in any of them.",
          starter: `async function getByCourses(courses) {
  // your code here
}`,
          solution: `async function getByCourses(courses) {
  return await Student.find({ course: { $in: courses } });
}`,
          hint: "{ course: { $in: courses } }",
          tests: [
            ['["BCA", "MCA"] gives Ravi, Sneha, Meera', 'eq(names(await getByCourses(["BCA", "MCA"])), ["Meera", "Ravi", "Sneha"])'],
            ['["BSc"] gives Arjun and Kabir', 'eq(names(await getByCourses(["BSc"])), ["Arjun", "Kabir"])'],
          ],
        },
        {
          id: "mongo-2-d",
          title: "Young or brilliant",
          task: "Write <code>youngOrTop()</code> that returns students who are <b>under 18</b> OR have marks of <b>90 or more</b>.",
          starter: `async function youngOrTop() {
  // your code here
}`,
          solution: `async function youngOrTop() {
  return await Student.find({ $or: [{ age: { $lt: 18 } }, { marks: { $gte: 90 } }] });
}`,
          hint: "{ $or: [ { age: { $lt: 18 } }, { marks: { $gte: 90 } } ] }",
          tests: [["Arjun, Kabir, Priya, Meera", 'eq(names(await youngOrTop()), ["Arjun", "Kabir", "Meera", "Priya"])']],
        },
      ],
      quiz: [
        { q: "Which filter finds marks of 40 or more?", a: ["{ marks: { $gt: 40 } }", "{ marks: { $gte: 40 } }", "{ marks: 40 }"], c: 1, why: "$gte includes 40. $gt would skip exactly 40." },
        { q: "{ city: \"Delhi\", course: \"BCA\" } means…", a: ["Delhi OR BCA", "Delhi AND BCA", "an error"], c: 1, why: "Several keys in one filter must all match." },
        { q: "Which operator matches any value from an array?", a: ["$or", "$in", "$all"], c: 1, why: "$in: [\"a\", \"b\"] matches a or b for that one field." },
      ],
    },
    // ------------------------------------------------------------ 3
    {
      id: "mongo-3",
      title: "Sort, limit, select and count",
      lesson: [
        ["Sorting", "Chain <code>.sort()</code> after find. <code>1</code> is ascending (A→Z, small→big) and <code>-1</code> is descending.",
`await Student.find().sort({ marks: -1 }); // highest marks first
await Student.find().sort({ name: 1 });   // A to Z`],
        ["Limit and skip", "<code>.limit(n)</code> keeps only n results. <code>.skip(n)</code> jumps over n, which is how pages (pagination) work.",
`await Student.find().sort({ marks: -1 }).limit(3); // top 3
await Student.find().skip(10).limit(10);           // page 2`],
        ["Choosing fields", "<code>.select()</code> picks which fields come back. Put <code>-</code> in front to hide one.",
`await Student.find().select("name marks");  // only name, marks (+ _id)
await Student.find().select("name -_id");   // only name`],
        ["Counting", "<code>countDocuments</code> returns a number instead of the documents.",
`const n = await Student.countDocuments({ course: "BCA" }); // 2`],
      ],
      challenges: [
        {
          id: "mongo-3-a",
          title: "Leaderboard",
          task: "Write <code>topStudents(n)</code> that returns the <code>n</code> students with the <b>highest marks</b>, best first.",
          starter: `async function topStudents(n) {
  // your code here
}`,
          solution: `async function topStudents(n) {
  return await Student.find().sort({ marks: -1 }).limit(n);
}`,
          hint: "Student.find().sort({ marks: -1 }).limit(n)",
          tests: [
            ["top 2 is Meera then Priya", 'const l = await topStudents(2); eq(l.map((s) => s.name), ["Meera", "Priya"])'],
            ["top 3 adds Sneha", 'const l = await topStudents(3); eq(l.map((s) => s.name), ["Meera", "Priya", "Sneha"])'],
          ],
        },
        {
          id: "mongo-3-b",
          title: "Names only",
          task: "Write <code>namesOnly()</code> that returns all students with <b>only</b> the <code>name</code> field (no <code>_id</code>), sorted A to Z.",
          starter: `async function namesOnly() {
  // your code here
}`,
          solution: `async function namesOnly() {
  return await Student.find().select("name -_id").sort({ name: 1 });
}`,
          hint: 'Use .select("name -_id") and .sort({ name: 1 })',
          tests: [
            ["first is { name: \"Arjun\" } and nothing else", "const l = await namesOnly(); eq(l[0], { name: \"Arjun\" })"],
            ["all six, A to Z", 'const l = await namesOnly(); eq(l.map((s) => s.name), ["Arjun", "Kabir", "Meera", "Priya", "Ravi", "Sneha"])'],
          ],
        },
        {
          id: "mongo-3-c",
          title: "How many?",
          task: "Write <code>countInCourse(course)</code> that returns the <b>number</b> of students in that course.",
          starter: `async function countInCourse(course) {
  // your code here
}`,
          solution: `async function countInCourse(course) {
  return await Student.countDocuments({ course });
}`,
          hint: "Student.countDocuments({ course })",
          tests: [
            ["BCA has 2", 'eq(await countInCourse("BCA"), 2)'],
            ["MBA has 0", 'eq(await countInCourse("MBA"), 0)'],
          ],
        },
      ],
      quiz: [
        { q: "How do you get the lowest marks first?", a: ["sort({ marks: 1 })", "sort({ marks: -1 })", "limit(1)"], c: 0, why: "1 means ascending: small numbers first." },
        { q: "Page 3, 10 per page. What do you skip?", a: ["3", "20", "30"], c: 1, why: "Pages 1 and 2 hold 20 items, so skip(20).limit(10)." },
        { q: "select(\"-age\") means…", a: ["only age", "everything except age", "sort by age"], c: 1, why: "A minus sign hides that field." },
      ],
    },
    // ------------------------------------------------------------ 4
    {
      id: "mongo-4",
      title: "Create, update and delete",
      lesson: [
        ["Create", "<code>create</code> saves a new document and gives it back with its new <code>_id</code>.",
`const s = await Student.create({ name: "Isha", age: 19, course: "BCA" });
console.log(s._id); // a new unique id`],
        ["Update", "<code>updateOne</code> changes the first match. Use <code>$set</code> to change fields and <code>$inc</code> to add to a number.",
`await Student.updateOne({ name: "Ravi" }, { $set: { city: "Pune" } });
await Student.updateOne({ name: "Ravi" }, { $inc: { marks: 5 } }); // +5

// want the updated document back?
const ravi = await Student.findOneAndUpdate(
  { name: "Ravi" }, { $inc: { marks: 5 } }, { new: true }
);`],
        ["Delete", "<code>deleteOne</code> removes the first match and tells you how many were deleted.",
`const result = await Student.deleteOne({ name: "Kabir" });
result.deletedCount; // 1 (or 0 if nobody matched)`],
      ],
      challenges: [
        {
          id: "mongo-4-a",
          title: "Add a student",
          task: "Write <code>addStudent(data)</code> that saves a new student and returns the saved document.",
          starter: `async function addStudent(data) {
  // your code here
}`,
          solution: `async function addStudent(data) {
  return await Student.create(data);
}`,
          hint: "return await Student.create(data);",
          tests: [
            ["returns the new student with an _id", 'const s = await addStudent({ name: "Isha", age: 19, course: "BCA", marks: 80, city: "Goa" }); eq(s && s.name, "Isha"); ok(s._id, "The saved student should have an _id")'],
            ["now there are 7 students", 'await addStudent({ name: "Isha", age: 19 }); eq(await Student.countDocuments(), 7)'],
          ],
        },
        {
          id: "mongo-4-b",
          title: "Bonus marks",
          task: "Write <code>addMarks(name, points)</code> that adds <code>points</code> to that student's marks using <code>$inc</code>.",
          starter: `async function addMarks(name, points) {
  // your code here
}`,
          solution: `async function addMarks(name, points) {
  await Student.updateOne({ name }, { $inc: { marks: points } });
}`,
          hint: "Student.updateOne({ name }, { $inc: { marks: points } })",
          tests: [
            ["Ravi goes from 78 to 83", 'await addMarks("Ravi", 5); const r = await Student.findOne({ name: "Ravi" }); eq(r.marks, 83)'],
            ["others are not changed", 'await addMarks("Ravi", 5); const p = await Student.findOne({ name: "Priya" }); eq(p.marks, 91)'],
          ],
        },
        {
          id: "mongo-4-c",
          title: "Remove a student",
          task: "Write <code>removeStudent(name)</code> that deletes that student and returns how many were deleted (<code>1</code> or <code>0</code>).",
          starter: `async function removeStudent(name) {
  // your code here
}`,
          solution: `async function removeStudent(name) {
  const result = await Student.deleteOne({ name });
  return result.deletedCount;
}`,
          hint: "const result = await Student.deleteOne({ name }); return result.deletedCount;",
          tests: [
            ["deleting Kabir returns 1", 'eq(await removeStudent("Kabir"), 1)'],
            ["Kabir is really gone", 'await removeStudent("Kabir"); eq(await Student.findOne({ name: "Kabir" }), null); eq(await Student.countDocuments(), 5)'],
            ["a missing name returns 0", 'eq(await removeStudent("Nobody"), 0)'],
          ],
        },
      ],
      quiz: [
        { q: "Which update adds 10 to marks?", a: ["{ $set: { marks: 10 } }", "{ $inc: { marks: 10 } }", "{ marks: +10 }"], c: 1, why: "$inc adds to the current value. $set would replace it with 10." },
        { q: "What does findOneAndUpdate return without { new: true }?", a: ["the document before the change", "the updated document", "the count"], c: 0, why: "By default you get the old version. Pass { new: true } for the updated one." },
        { q: "deleteOne matched nothing. What is deletedCount?", a: ["0", "null", "it throws"], c: 0, why: "It reports 0. Check it to decide if you should send 404." },
      ],
    },
    // ------------------------------------------------------------ 5
    {
      id: "mongo-5",
      title: "Schemas and models",
      lesson: [
        ["A schema is the shape", "MongoDB lets you store anything, so Mongoose adds a <b>schema</b>: which fields exist, their types and rules. Then you make a <b>model</b> from it.",
`const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  pages: Number,
});

const Book = mongoose.model("Book", bookSchema); // collection "books"`],
        ["Rules (validation)", "Rules are checked when you save. If one fails, <code>create</code> throws a <code>ValidationError</code>, and your API should send 400.",
`price:    { type: Number, min: 0 },
level:    { type: String, enum: ["beginner", "advanced"] },
inStock:  { type: Boolean, default: true },  // used when missing
name:     { type: String, required: true, trim: true },`],
        ["Catching validation errors", "",
`try {
  await Book.create({ pages: 100 }); // no title!
} catch (err) {
  console.log(err.name);    // "ValidationError"
  console.log(err.message); // "Book validation failed: Path \`title\` is required."
}`],
      ],
      challenges: [
        {
          id: "mongo-5-a",
          title: "Design a Book schema",
          task: "Create <code>bookSchema</code> with: <code>title</code> (String, required), <code>author</code> (String, required), <code>year</code> (Number, min <code>1450</code>), <code>available</code> (Boolean, default <code>true</code>). Then make the model <code>Book</code>.",
          starter: `const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  // your fields here
});

// const Book = ...`,
          solution: `const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  year: { type: Number, min: 1450 },
  available: { type: Boolean, default: true },
});

const Book = mongoose.model("Book", bookSchema);`,
          hint: 'title: { type: String, required: true }, … then const Book = mongoose.model("Book", bookSchema);',
          tests: [
            ["a valid book saves, available is true by default", 'const b = await Book.create({ title: "Godan", author: "Premchand", year: 1936 }); eq(b.title, "Godan"); eq(b.available, true)'],
            ["a book without a title is rejected", 'await rejects(() => Book.create({ author: "Someone" }), "title")'],
            ["a book without an author is rejected", 'await rejects(() => Book.create({ title: "No author" }), "author")'],
            ["year 1200 is rejected (min 1450)", 'await rejects(() => Book.create({ title: "Old", author: "A", year: 1200 }), "year")'],
          ],
        },
        {
          id: "mongo-5-b",
          title: "Use your model",
          task: "Using the <code>Book</code> model, write <code>addBook(title, author, year)</code> that saves and returns a book, and <code>availableBooks()</code> that returns only books with <code>available: true</code>.",
          starter: `const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  year: { type: Number, min: 1450 },
  available: { type: Boolean, default: true },
});
const Book = mongoose.model("Book", bookSchema);

async function addBook(title, author, year) {
  // your code here
}

async function availableBooks() {
  // your code here
}`,
          solution: `const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  year: { type: Number, min: 1450 },
  available: { type: Boolean, default: true },
});
const Book = mongoose.model("Book", bookSchema);

async function addBook(title, author, year) {
  return await Book.create({ title, author, year });
}

async function availableBooks() {
  return await Book.find({ available: true });
}`,
          hint: "Book.create({ title, author, year }) and Book.find({ available: true })",
          tests: [
            ["addBook saves and returns the book", 'const b = await addBook("Gitanjali", "Tagore", 1910); eq(b && b.author, "Tagore"); eq(await Book.countDocuments(), 1)'],
            ["availableBooks skips borrowed ones", 'await addBook("Godan", "Premchand", 1936); await Book.create({ title: "Gaban", author: "Premchand", available: false }); const l = await availableBooks(); eq(l.map((b) => b.title), ["Godan"])'],
          ],
        },
      ],
      quiz: [
        { q: "What happens when you create a document that breaks a schema rule?", a: ["It saves anyway", "It throws a ValidationError", "MongoDB deletes the collection"], c: 1, why: "Mongoose checks rules before saving and throws if one fails." },
        { q: "mongoose.model(\"Book\", bookSchema) stores documents in which collection?", a: ["Book", "books", "bookSchema"], c: 1, why: "Mongoose lowercases and pluralises the model name." },
        { q: "A field has default: true and you don't send it. What's saved?", a: ["nothing", "true", "null"], c: 1, why: "Defaults fill in missing fields." },
      ],
    },
    // ------------------------------------------------------------ 6
    {
      id: "mongo-6",
      title: "Express + MongoDB together",
      lesson: [
        ["Connect once", "In a real server you connect when it starts. Keep the connection string in a <code>.env</code> file, never in your code or on GitHub.",
`// .env  ->  MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/school
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("Connection failed:", err.message));`],
        ["Async routes", "Route functions become <code>async</code> so they can <code>await</code> the database. Everything else is the Express you already know.",
`app.get("/api/students", async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

app.post("/api/students", async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json(student);
});`],
        ["This website does exactly this", "Open <code>server.js</code> in this project: the <a href=\"/playground.html\">API Playground</a> runs on these same routes, saved in MongoDB when you've set <code>MONGODB_URI</code>.", ""],
      ],
      challenges: [
        {
          id: "mongo-6-a",
          title: "Read students through the API",
          task: "Add <code>GET /api/students</code> (all students from the database) and <code>GET /api/students/:name</code> (one student, or <b>404</b> <code>{ \"error\": \"Student not found\" }</code>).",
          starter: `const express = require("express");
const app = express();
app.use(express.json());
// The Student model is ready and connected.

// GET /api/students


// GET /api/students/:name


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

app.get("/api/students", async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

app.get("/api/students/:name", async (req, res) => {
  const student = await Student.findOne({ name: req.params.name });
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

app.listen(4000);`,
          hint: "Make the route async: app.get(\"/api/students\", async (req, res) => { const students = await Student.find(); ... })",
          tests: [
            ["GET /api/students returns 6 students", 'const r = await request("GET", "/api/students"); eq(r.status, 200); eq(names(r.body), ["Arjun", "Kabir", "Meera", "Priya", "Ravi", "Sneha"])'],
            ["GET /api/students/Priya", 'const r = await request("GET", "/api/students/Priya"); eq(r.body && r.body.marks, 91)'],
            ["unknown name is 404", 'const r = await request("GET", "/api/students/Nobody"); eq(r.status, 404); eq(r.body, { error: "Student not found" })'],
          ],
        },
        {
          id: "mongo-6-b",
          title: "Create and delete through the API",
          task: "Add <code>POST /api/students</code>: <b>400</b> <code>{ \"error\": \"name is required\" }</code> without a name, otherwise save and reply <b>201</b> with the student. Add <code>DELETE /api/students/:name</code>: <b>404</b> <code>{ \"error\": \"Student not found\" }</code>, otherwise <code>{ \"message\": \"Deleted\" }</code>.",
          starter: `const express = require("express");
const app = express();
app.use(express.json());
// The Student model is ready and connected.

// POST /api/students


// DELETE /api/students/:name


app.listen(4000);`,
          solution: `const express = require("express");
const app = express();
app.use(express.json());

app.post("/api/students", async (req, res) => {
  if (!req.body.name) return res.status(400).json({ error: "name is required" });
  const student = await Student.create(req.body);
  res.status(201).json(student);
});

app.delete("/api/students/:name", async (req, res) => {
  const student = await Student.findOneAndDelete({ name: req.params.name });
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json({ message: "Deleted" });
});

app.listen(4000);`,
          hint: "Use Student.create(req.body) and Student.findOneAndDelete({ name: req.params.name }).",
          tests: [
            ["POST without a name is 400", 'const r = await request("POST", "/api/students", { body: { age: 20 } }); eq(r.status, 400); eq(r.body, { error: "name is required" })'],
            ["POST saves to the database (201)", 'const r = await request("POST", "/api/students", { body: { name: "Isha", age: 19, course: "BCA" } }); eq(r.status, 201); eq(r.body && r.body.name, "Isha"); eq(await Student.countDocuments(), 7)'],
            ["DELETE removes from the database", 'const r = await request("DELETE", "/api/students/Kabir"); eq(r.body, { message: "Deleted" }); eq(await Student.findOne({ name: "Kabir" }), null)'],
            ["DELETE an unknown name is 404", 'const r = await request("DELETE", "/api/students/Nobody"); eq(r.status, 404)'],
          ],
        },
      ],
      quiz: [
        { q: "Where should the MongoDB connection string live?", a: ["In server.js", "In a .env file that's not on GitHub", "In the React app"], c: 1, why: "It contains your password. .env keeps it out of your code and out of GitHub." },
        { q: "Why is the route function marked async?", a: ["So it can await the database", "Express needs it for GET", "To make it run twice"], c: 0, why: "await only works inside async functions." },
        { q: "In MERN, which part talks to MongoDB?", a: ["React", "Express (Node)", "The browser"], c: 1, why: "Only the server talks to the database. React calls the Express API." },
      ],
    },
  ],
});
