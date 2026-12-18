// JS Interview Traps: the "what does this print?" questions interviewers love.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });

  window.SUBJECTS.push({
    id: "traps",
    name: "JS Interview Traps",
    short: "Traps",
    color: "#ef4444",
    ink: "#ffffff",
    runner: "none",
    blurb: "Hoisting, closures, this, the event loop, coercion, references and async gotchas: the output questions interviewers love.",
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "traps-1",
        title: "Hoisting and the TDZ",
        tldr: "Before code runs, JS sets up declarations: var becomes undefined, function declarations are ready to call, and let/const exist but are locked until their line (the TDZ).",
        lesson: [
          ["Two phases", "JavaScript first <b>creates</b> the variables and functions in a scope, then <b>runs</b> the code line by line. That's why some things work \"before\" they're written. This is called hoisting.", ""],
          ["What gets hoisted, and how", "",
`var x        → created as undefined          (reading early gives undefined)
let / const  → created but LOCKED (the TDZ)  (reading early throws ReferenceError)
function f() {}         → fully ready        (you can call it early)
var g = function () {}  → g is undefined     (calling early: TypeError)`],
          ["Temporal Dead Zone", "The <b>TDZ</b> is the stretch between the start of the scope and the <code>let</code>/<code>const</code> line. Touching the variable there throws <code>ReferenceError: Cannot access 'b' before initialization</code>. That's a good thing: it catches bugs that var hides.", ""],
          ["Shadowing trap", "A <code>var</code> inside a function is hoisted to the top of <i>that</i> function, hiding an outer variable with the same name, even on lines before it.", ""],
        ],
        visual: {
          type: "trace",
          code: `console.log(a);
console.log(greet());
var a = 5;
let b = 10;
function greet() { return "hi"; }`,
          steps: [
            { line: [], vars: { a: undefined, b: "⟨locked: TDZ⟩", greet: "ƒ greet" }, note: "<b>Creation phase</b>, before any line runs: var a is created as undefined, let b exists but is locked, and the whole greet function is ready." },
            { line: 1, vars: { a: undefined, b: "⟨locked: TDZ⟩", greet: "ƒ greet" }, out: "undefined", note: "So reading a early gives <b>undefined</b>, not an error." },
            { line: 2, vars: { a: undefined, b: "⟨locked: TDZ⟩", greet: "ƒ greet" }, out: "hi", note: "Function declarations are hoisted completely, so they can be called before their line." },
            { line: 3, vars: { a: 5, b: "⟨locked: TDZ⟩", greet: "ƒ greet" }, note: "Now a gets its real value." },
            { line: 4, vars: { a: 5, b: 10, greet: "ƒ greet" }, note: "The TDZ for b ends here. Reading b on line 1 would have thrown a ReferenceError." },
          ],
        },
        understand: [
          { id: "traps-1-p1", kind: "predict", code: "console.log(a);\nvar a = 5;", options: ["5", "undefined", "ReferenceError", "null"], answer: 1, why: "var is hoisted and set to undefined; the value 5 is assigned later." },
          { id: "traps-1-p2", kind: "predict", code: "console.log(b);\nlet b = 5;", options: ["5", "undefined", "ReferenceError: Cannot access 'b' before initialization", "null"], answer: 2, why: "let is hoisted, but it's in the Temporal Dead Zone until its line." },
          { id: "traps-1-p3", kind: "predict", code: 'sayHi();\nfunction sayHi() { console.log("hi"); }\n\nsayBye();\nvar sayBye = function () { console.log("bye"); };', options: ["hi, then bye", "hi, then TypeError: sayBye is not a function", "ReferenceError straight away", "bye, then hi"], answer: 1, why: "The function declaration is fully hoisted. sayBye is a var holding a function expression, so it's still undefined when called." },
          { id: "traps-1-p4", kind: "predict", code: "var x = 1;\nfunction f() {\n  console.log(x);\n  var x = 2;\n}\nf();", options: ["1", "2", "undefined", "ReferenceError"], answer: 2, why: "The inner var x is hoisted to the top of f, shadowing the outer x, and it's undefined at the log." },
        ],
        cards: [
          { q: "What is hoisting?", a: "\"Before running a scope, JavaScript sets up its declarations. var variables start as undefined, function declarations are fully available, and let/const are created but stay in the Temporal Dead Zone until their line, so reading them early throws.\"" },
          { q: "What is the Temporal Dead Zone?", a: "\"The time between entering a scope and the let/const declaration line. Accessing the variable there throws a ReferenceError. It prevents using variables before they're initialised.\"" },
          { q: "Function declaration vs function expression?", a: "\"A declaration (function f() {}) is hoisted completely, so it can be called before its line. An expression (const f = function () {}) follows the variable's rules: TDZ for let/const, undefined for var.\"" },
        ],
        quiz: [
          { q: "Reading a let variable before its line gives…", a: ["undefined", "ReferenceError", "null"], c: 1, why: "TDZ." },
          { q: "Which can be called before its line?", a: ["function f() {}", "const f = () => {}", "var f = function () {}"], c: 0, why: "Only declarations are fully hoisted." },
          { q: "Why prefer let/const over var?", a: ["Block scope and TDZ catch bugs", "They're faster", "var is removed"], c: 0, why: "var's function scope and silent undefined cause bugs." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "traps-2",
        title: "Scope and closures",
        tldr: "A function remembers the variables from where it was created (a closure). var is shared per function; let gets a new copy for each loop round.",
        lesson: [
          ["Lexical scope", "A function sees the variables of the place where it was <b>written</b>, not where it's called from.", ""],
          ["Closures", "When a function is created inside another one, it keeps a \"backpack\" of the outer variables, and they stay alive after the outer function has returned. That's how private state works.",
`function makeCounter() {
  let count = 0;                 // private: only the inner function can reach it
  return () => ++count;
}
const next = makeCounter();
next(); next();                  // 1, 2 … count lives on in the closure`],
          ["The classic loop trap", "With <code>var</code> there is ONE i for the whole loop, and the callbacks run after the loop ends, so they all see the final value. <code>let</code> creates a fresh i for each round.",
`for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 0 1 2`],
        ],
        visual: {
          type: "trace",
          code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
next();
console.log(next());`,
          steps: [
            { line: 5, vars: { next: "⟨not yet⟩" }, panels: { "Closure backpack": [] }, note: "makeCounter runs." },
            { line: 2, vars: { count: 0 }, panels: { "Closure backpack": ["count = 0"] }, note: "Inside it, count = 0. The arrow function created on line 3 packs a reference to count into its <b>backpack</b>." },
            { line: 5, vars: { next: "ƒ arrow" }, panels: { "Closure backpack": ["count = 0"] }, note: "makeCounter has returned, but count is NOT gone: the returned function still holds it." },
            { line: 6, vars: { next: "ƒ arrow" }, panels: { "Closure backpack": ["count = 1"] }, note: "Calling next() runs ++count on the variable in the backpack." },
            { line: 7, vars: { next: "ƒ arrow" }, panels: { "Closure backpack": ["count = 2"] }, out: "2", note: "Again: 2. Nothing outside can touch count. That's private state built with a closure." },
          ],
        },
        understand: [
          { id: "traps-2-p1", kind: "predict", code: "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}", options: ["0 1 2", "3 3 3", "0 0 0", "undefined ×3"], answer: 1, why: "One shared var i. By the time the callbacks run, the loop has finished and i is 3." },
          { id: "traps-2-p2", kind: "predict", code: "for (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}", options: ["0 1 2", "3 3 3", "2 2 2", "ReferenceError"], answer: 0, why: "let makes a new i for each round, and each callback closes over its own copy." },
          { id: "traps-2-p3", kind: "predict", code: "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst c1 = makeCounter();\nconst c2 = makeCounter();\nc1(); c1();\nconsole.log(c1(), c2());", options: ["3 1", "3 3", "1 1", "4 2"], answer: 0, why: "Each makeCounter call creates its own count. c1 is at 3; c2 has just started at 1." },
          { id: "traps-2-p4", kind: "predict", code: "let x = 10;\nfunction show() { console.log(x); }\nfunction run() {\n  let x = 20;\n  show();\n}\nrun();", options: ["10", "20", "undefined", "ReferenceError"], answer: 0, why: "Lexical scope: show sees the x where it was written (the outer one), not where it was called." },
        ],
        cards: [
          { q: "What is a closure? Give a real use.", a: "\"A function that keeps access to variables from the scope where it was created, even after that scope has finished. Uses: private state (counters, caches), function factories, event handlers that remember data, and React hooks rely on it too.\"" },
          { q: "Why does the var-in-a-loop setTimeout print the last value?", a: "\"var is function-scoped, so all callbacks share one i, and they run after the loop finishes. Fix it with let (a new binding each round) or by passing i into an IIFE.\"" },
          { q: "What is a stale closure in React?", a: "\"A callback or effect that captured an old state value from an earlier render, e.g. a setInterval that always sees count = 0. Fix it with the functional updater setCount(c => c + 1) or the right dependency array.\"" },
        ],
        quiz: [
          { q: "Lexical scope means a function sees variables from…", a: ["where it's called", "where it's written", "the global scope only"], c: 1, why: "Where it was written." },
          { q: "Which loop variable fixes the setTimeout trap?", a: ["var", "let", "const can't be used in loops"], c: 1, why: "A fresh binding per iteration." },
          { q: "Closures can create…", a: ["private variables", "new data types", "faster loops"], c: 0, why: "Variables reachable only through the returned function." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "traps-3",
        title: "What is \"this\"?",
        tldr: "For normal functions, this is decided by HOW the function is called. Arrow functions don't have their own this: they use the surrounding one.",
        lesson: [
          ["The call-site rules", "",
`user.hi()             → this = user              (the object before the dot)
const f = user.hi; f()→ this = undefined         (strict mode / classes)
f.call(admin)         → this = admin             (call / apply / bind set it)
new User()            → this = the new object
() => this            → this = whatever it is OUTSIDE the arrow`],
          ["Losing this", "Taking a method off its object loses <code>this</code>. It happens with callbacks, too: <code>setTimeout(user.hi, 100)</code> or <code>onClick={this.save}</code> in old class components.", ""],
          ["Fixes", "Use an arrow function wrapper (<code>() => user.hi()</code>), <code>.bind(user)</code>, or define the method as an arrow class field. Inside methods, use arrows for callbacks so they keep the method's this.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "user.hi()", rows: [{ label: "this is…", items: [B("u", "user", "the object before the dot", "hit")] }], note: "Called as <code>user.hi()</code>, so <b>this</b> is user." },
            { code: "const f = user.hi;  f()", rows: [{ label: "this is…", items: [B("x", "undefined", "no object before the dot", "dim")] }], note: "Same function, called on its own: there's no object, so this is undefined (in classes and strict mode). <code>this.name</code> throws." },
            { code: "f.call(admin)   /   f.bind(admin)()", rows: [{ label: "this is…", items: [B("a", "admin", "set explicitly", "new")] }], note: "call, apply and bind let you choose this." },
            { code: "new User()", rows: [{ label: "this is…", items: [B("n", "{ } new object", "created by new", "new")] }], note: "With new, this is the brand-new object being built." },
            { code: "list() { return this.items.map((x) => this.name) }", rows: [{ label: "this is…", items: [B("m", "same as list()'s this", "arrow borrows it", "hit")] }], note: "An <b>arrow</b> has no this of its own; it uses the one from the surrounding method. That's why arrows are great for callbacks." },
          ],
        },
        understand: [
          { id: "traps-3-p1", kind: "predict", code: 'class User {\n  constructor() { this.name = "Riya"; }\n  hi() { return this.name; }\n}\nconst u = new User();\nconst fn = u.hi;\nconsole.log(u.hi());\nconsole.log(fn());', options: ["Riya, then Riya", "Riya, then TypeError (reading 'name' of undefined)", "Riya, then undefined", "TypeError, then Riya"], answer: 1, why: "fn() has no object before the dot. Classes run in strict mode, so this is undefined and this.name throws." },
          { id: "traps-3-p2", kind: "predict", code: 'const team = {\n  name: "Core",\n  members: ["Ravi", "Priya"],\n  list() {\n    return this.members.map((m) => m + " of " + this.name);\n  },\n};\nconsole.log(team.list());', options: ['["Ravi of Core", "Priya of Core"]', '["Ravi of undefined", "Priya of undefined"]', "TypeError", '["Ravi of ", "Priya of "]'], answer: 0, why: "The arrow callback borrows list()'s this, which is team." },
          { id: "traps-3-p3", kind: "predict", code: 'class Team {\n  constructor() { this.name = "Core"; this.members = ["Ravi"]; }\n  list() {\n    return this.members.map(function (m) { return m + " of " + this.name; });\n  }\n}\nconsole.log(new Team().list());', options: ['["Ravi of Core"]', '["Ravi of undefined"]', "TypeError: Cannot read properties of undefined (reading 'name')", '["Ravi of "]'], answer: 2, why: "A regular function callback gets its own this. In a class (strict mode) that's undefined. Use an arrow." },
          { id: "traps-3-p4", kind: "predict", code: 'function greet(greeting) {\n  return greeting + ", " + this.name;\n}\nconst riya = { name: "Riya" };\nconst hello = greet.bind(riya, "Hello");\nconsole.log(hello(), "|", greet.call({ name: "Dev" }, "Hi"));', options: ["Hello, Riya | Hi, Dev", "Hello, undefined | Hi, Dev", "Hello, Riya | Hi, Riya", "TypeError"], answer: 0, why: "bind fixes this to riya (and pre-fills \"Hello\"); call sets this just for that one call." },
        ],
        cards: [
          { q: "How is `this` decided in JavaScript?", a: "\"By the call site for normal functions: obj.method() → obj; a plain call → undefined in strict mode; call/apply/bind → whatever you pass; new → the new object. Arrow functions have no this of their own and use the enclosing one.\"" },
          { q: "call vs apply vs bind?", a: "\"call and apply invoke the function immediately with a chosen this: call takes arguments one by one, apply takes an array. bind returns a new function with this (and optionally some arguments) fixed, to call later.\"" },
          { q: "Why do arrow functions help in callbacks?", a: "\"They don't create their own this, so inside a method a callback like items.map(x => this.name) still sees the method's this. With a regular function it would be lost.\"" },
        ],
        quiz: [
          { q: "In user.hi(), this is…", a: ["window", "user", "hi"], c: 1, why: "The object before the dot." },
          { q: "Arrow functions get this from…", a: ["how they're called", "the surrounding scope", "always window"], c: 1, why: "Lexical this." },
          { q: "Which returns a new function instead of calling it?", a: ["call", "apply", "bind"], c: 2, why: "bind." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "traps-4",
        title: "Event loop: microtasks vs macrotasks",
        tldr: "Synchronous code runs first, then ALL microtasks (promises, await), then one macrotask (setTimeout), then microtasks again, and so on.",
        lesson: [
          ["Three lines to wait in", "<b>Call stack</b>: what's running now. <b>Microtask queue</b>: promise callbacks (.then, the code after await, queueMicrotask). <b>Macrotask queue</b>: setTimeout, setInterval, I/O, UI events.", ""],
          ["The rule", "Run all the synchronous code → empty the <b>whole</b> microtask queue → run <b>one</b> macrotask → empty the microtasks again → repeat. So a resolved promise always beats setTimeout(…, 0).", ""],
          ["await splits a function", "Everything before the first <code>await</code> runs synchronously. The rest is scheduled as a microtask, even <code>await null</code>.",
`async function f() {
  console.log("A");     // runs now
  await null;
  console.log("B");     // later (microtask)
}
f(); console.log("C");  // A C B`],
          ["The promise executor is synchronous", "<code>new Promise((resolve) => { … })</code> runs its function immediately. Only the <code>.then</code> callbacks wait.", ""],
        ],
        visual: {
          type: "trace",
          code: `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");`,
          steps: [
            { line: 1, out: "1", panels: { "Call stack": ["log 1"], Microtasks: [], "Macrotasks (timers)": [] }, note: "Synchronous code runs first: prints 1." },
            { line: 2, panels: { "Call stack": ["setTimeout"], Microtasks: [], "Macrotasks (timers)": ["log 2"] }, note: "setTimeout puts its callback in the <b>macrotask</b> queue, even with a 0 delay." },
            { line: 3, panels: { "Call stack": ["then"], Microtasks: ["log 3"], "Macrotasks (timers)": ["log 2"] }, note: "The .then callback goes in the <b>microtask</b> queue." },
            { line: 4, out: "4", panels: { "Call stack": ["log 4"], Microtasks: ["log 3"], "Macrotasks (timers)": ["log 2"] }, note: "Still synchronous: prints 4." },
            { line: 3, out: "3", panels: { "Call stack": ["log 3"], Microtasks: [], "Macrotasks (timers)": ["log 2"] }, note: "The stack is empty, so <b>all microtasks</b> run first: prints 3." },
            { line: 2, out: "2", panels: { "Call stack": ["log 2"], Microtasks: [], "Macrotasks (timers)": [] }, note: "Only then one macrotask: prints 2. Final order: 1, 4, 3, 2." },
          ],
        },
        understand: [
          { id: "traps-4-p1", kind: "predict", code: 'console.log("1");\nsetTimeout(() => console.log("2"), 0);\nPromise.resolve().then(() => console.log("3"));\nconsole.log("4");', options: ["1 2 3 4", "1 4 3 2", "1 4 2 3", "1 3 4 2"], answer: 1, why: "Sync first (1, 4), then microtasks (3), then the timer (2)." },
          { id: "traps-4-p2", kind: "predict", code: 'async function f() {\n  console.log("A");\n  await null;\n  console.log("B");\n}\nf();\nconsole.log("C");', options: ["A B C", "A C B", "C A B", "B A C"], answer: 1, why: "Code before await runs immediately; the rest continues as a microtask after the current sync code." },
          { id: "traps-4-p3", kind: "predict", code: 'setTimeout(() => console.log("timeout"), 0);\nPromise.resolve()\n  .then(() => console.log("p1"))\n  .then(() => console.log("p2"));\nqueueMicrotask(() => console.log("micro"));', options: ["p1 p2 micro timeout", "p1 micro p2 timeout", "micro p1 p2 timeout", "timeout p1 micro p2"], answer: 1, why: "The queue starts as [p1, micro]. Running p1 queues p2 behind micro. All microtasks finish before the timeout." },
          { id: "traps-4-p4", kind: "predict", code: 'new Promise((resolve) => {\n  console.log("executor");\n  resolve();\n}).then(() => console.log("then"));\nconsole.log("sync");', options: ["executor sync then", "sync executor then", "executor then sync", "then executor sync"], answer: 0, why: "The executor runs synchronously, straight away. Only .then waits for the microtask queue." },
        ],
        cards: [
          { q: "Microtasks vs macrotasks?", a: "\"Microtasks are promise callbacks, code after await and queueMicrotask. Macrotasks are setTimeout, setInterval, I/O and events. After the current script, the engine drains ALL microtasks, then takes ONE macrotask, then drains the microtasks again. That's why promises run before setTimeout(0).\"" },
          { q: "Does await block the thread?", a: "\"No. It pauses only that async function; the rest of it is scheduled as a microtask when the promise settles, while other code keeps running.\"" },
          { q: "Can too many microtasks cause problems?", a: "\"Yes. If microtasks keep scheduling more microtasks, the queue never empties, so timers, rendering and events starve and the page freezes.\"" },
        ],
        quiz: [
          { q: "Which runs first after synchronous code?", a: ["setTimeout(…, 0)", "Promise .then", "They're random"], c: 1, why: "Microtasks first." },
          { q: "Code BEFORE the first await in an async function runs…", a: ["synchronously", "as a macrotask", "never"], c: 0, why: "Immediately." },
          { q: "The function passed to new Promise runs…", a: ["immediately", "after setTimeout", "only when .then is added"], c: 0, why: "The executor is synchronous." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "traps-5",
        title: "Types and coercion",
        tldr: "+ with a string joins text; other maths operators convert to numbers. == converts types first, so use ===. Know the 6 falsy values.",
        lesson: [
          ["+ is special", "If either side of <code>+</code> is a string, it <b>joins</b> text. <code>-</code>, <code>*</code> and <code>/</code> always convert to numbers.",
`"5" + 2    // "52"
"5" - 2    // 3
"5" * "2"  // 10
1 + "1" - 1  // "11" - 1 = 10`],
          ["Falsy values (memorise them)", "Only these are falsy: <code>false</code>, <code>0</code> (and -0, 0n), <code>\"\"</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Everything else is truthy, including <code>\"0\"</code>, <code>\"false\"</code>, <code>[]</code> and <code>{}</code>.", ""],
          ["typeof oddities", "",
`typeof null       // "object"   (a historic bug)
typeof NaN        // "number"   (NaN is a number that failed)
typeof []         // "object"   (use Array.isArray)
typeof function(){} // "function"`],
          ["Equality and other gotchas", "<code>NaN === NaN</code> is false (use <code>Number.isNaN</code>). <code>0.1 + 0.2 !== 0.3</code>. <code>[10, 1, 5].sort()</code> sorts as <b>strings</b> unless you pass <code>(a, b) => a - b</code>.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "if (value) { … }", rows: [{ label: "values", items: [B("f", "false"), B("z", "0"), B("e", '""'), B("n", "null"), B("u", "undefined"), B("nan", "NaN"), B("s0", '"0"'), B("arr", "[]"), B("obj", "{}"), B("sf", '"false"')] }], note: "Which of these count as false in an if?" },
            { code: "falsy", rows: [{ label: "values", items: [B("f", "false", "falsy", "hit"), B("z", "0", "falsy", "hit"), B("e", '""', "falsy", "hit"), B("n", "null", "falsy", "hit"), B("u", "undefined", "falsy", "hit"), B("nan", "NaN", "falsy", "hit"), B("s0", '"0"', "", "dim"), B("arr", "[]", "", "dim"), B("obj", "{}", "", "dim"), B("sf", '"false"', "", "dim")] }], note: "Exactly <b>six</b> falsy values (plus -0 and 0n)." },
            { code: "truthy", rows: [{ label: "values", items: [B("s0", '"0"', "truthy!", "new"), B("arr", "[]", "truthy!", "new"), B("obj", "{}", "truthy!", "new"), B("sf", '"false"', "truthy!", "new")] }], note: "Surprise: a non-empty string (even \"0\"), and an empty array or object, are all <b>truthy</b>. Check <code>arr.length</code> instead." },
            { code: '"5" + 2   vs   "5" - 2', rows: [{ label: "results", items: [B("p", '"52"', "+ joins text", "hit"), B("m", "3", "- converts to numbers", "hit")] }], note: "+ with a string joins; every other maths operator converts to numbers." },
          ],
        },
        understand: [
          { id: "traps-5-p1", kind: "predict", code: 'console.log("5" + 2, "5" - 2, "5" * "2");', options: ['"52" 3 10', "7 3 10", '"52" "3" "10"', "7 3 25"], answer: 0, why: "+ with a string joins; - and * convert to numbers." },
          { id: "traps-5-p2", kind: "predict", code: "console.log(typeof null, typeof NaN, typeof []);", options: ["null number array", "object number object", "object NaN array", "undefined number object"], answer: 1, why: "typeof null is \"object\" (a historic bug), NaN is a number, and arrays are objects." },
          { id: "traps-5-p3", kind: "predict", code: "console.log(0.1 + 0.2 === 0.3, NaN === NaN, Object.is(NaN, NaN));", options: ["true false true", "false false true", "false true true", "false false false"], answer: 1, why: "Floating point isn't exact; NaN never equals itself with ===, but Object.is treats it as equal." },
          { id: "traps-5-p4", kind: "predict", code: "console.log([10, 1, 5, 100].sort());", options: ["[1, 5, 10, 100]", "[1, 10, 100, 5]", "[100, 10, 5, 1]", "[10, 1, 5, 100]"], answer: 1, why: "By default sort compares as strings: \"1\" < \"10\" < \"100\" < \"5\". Use sort((a, b) => a - b)." },
          { id: "traps-5-p5", kind: "predict", code: 'console.log(Boolean("0"), Boolean([]), [] == false, null == undefined);', options: ["false false false false", "true true true true", "true true false true", "false true true false"], answer: 1, why: "\"0\" and [] are truthy objects/strings, but [] == false coerces both to 0, and null == undefined is a special rule." },
        ],
        cards: [
          { q: "== vs ===?", a: "\"=== compares type and value with no conversion. == converts types first, which gives surprises like [] == false being true or \"\" == 0 being true. I always use ===. The only common == use is x == null, to check null or undefined together.\"" },
          { q: "List the falsy values.", a: "\"false, 0 (and -0 and 0n), the empty string, null, undefined and NaN. Everything else is truthy, including \"0\", \"false\", [] and {}.\"" },
          { q: "How do you check for NaN and for arrays?", a: "\"Number.isNaN(x), because NaN !== NaN. And Array.isArray(x), because typeof [] is \"object\".\"" },
        ],
        quiz: [
          { q: "1 + \"1\" is…", a: ["2", "\"11\"", "NaN"], c: 1, why: "+ with a string joins." },
          { q: "Which is truthy?", a: ['""', "0", '"0"'], c: 2, why: "Non-empty strings are truthy." },
          { q: "How do you sort numbers correctly?", a: [".sort()", ".sort((a, b) => a - b)", ".reverse()"], c: 1, why: "The default sort is by string." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 6
      {
        id: "traps-6",
        title: "References and copies",
        tldr: "Objects and arrays are shared by reference: assigning doesn't copy. Spread makes only a shallow copy, so nested objects are still shared.",
        lesson: [
          ["Values vs references", "Primitives (numbers, strings, booleans) are copied. Objects and arrays are <b>shared</b>: a variable holds a reference (an address), so two variables can point at the same object.",
`let a = 5;  let b = a;  b++;        // a is still 5
const x = [1];  const y = x;  y.push(2);   // x is [1, 2] too!`],
          ["Shallow vs deep copy", "<code>{ ...obj }</code> and <code>[...arr]</code> copy only the <b>top level</b>. Nested objects are still shared. For a deep copy, use <code>structuredClone(obj)</code>.", ""],
          ["const isn't freeze", "<code>const</code> stops <b>re-assigning</b> the variable, not changing the object inside it. <code>list.push(3)</code> is fine; <code>list = []</code> throws.", ""],
          ["Comparing objects", "<code>===</code> on objects compares <b>references</b>, not contents: <code>{} === {}</code> is false. That's also why React needs a new object or array to notice a state change.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: 'const user = { name: "Ravi", address: { city: "Delhi" } };', rows: [{ label: "variables", items: [B("v1", "user", "→ object #1")] }, { label: "memory", items: [B("o1", "#1 { name, address → #2 }"), B("o2", "#2 { city: Delhi }")] }], note: "The variable holds an <b>arrow</b> to the object, and the nested address is a second object." },
            { code: "const copy = { ...user };", rows: [{ label: "variables", items: [B("v1", "user", "→ #1"), B("v2", "copy", "→ #3", "new")] }, { label: "memory", items: [B("o1", "#1 { name, address → #2 }"), B("o3", "#3 { name, address → #2 }", "shallow copy", "new"), B("o2", "#2 { city: Delhi }", "SHARED", "hit")] }], note: "Spread makes a new top-level object (#3), but address still points to the <b>same</b> #2." },
            { code: 'copy.name = "Priya";', rows: [{ label: "memory", items: [B("o1", "#1 name: Ravi"), B("o3", "#3 name: Priya", "", "hit"), B("o2", "#2 { city: Delhi }")] }], note: "Changing a top-level field only changes the copy. user.name is still Ravi." },
            { code: 'copy.address.city = "Pune";', rows: [{ label: "memory", items: [B("o1", "#1 name: Ravi"), B("o3", "#3 name: Priya"), B("o2", "#2 { city: Pune }", "changed for BOTH", "hit")] }], result: "user.address.city → \"Pune\" (!)", note: "But the nested object is shared, so the original changes too. Use <code>structuredClone</code> for a deep copy." },
          ],
        },
        understand: [
          { id: "traps-6-p1", kind: "predict", code: "const a = [1, 2];\nconst b = a;\nb.push(3);\nconsole.log(a.length, a === b);", options: ["2 false", "3 true", "3 false", "2 true"], answer: 1, why: "b = a copies the reference, so it's the same array." },
          { id: "traps-6-p2", kind: "predict", code: 'const user = { name: "Ravi", address: { city: "Delhi" } };\nconst copy = { ...user };\ncopy.name = "Priya";\ncopy.address.city = "Pune";\nconsole.log(user.name, user.address.city);', options: ["Ravi Delhi", "Ravi Pune", "Priya Pune", "Priya Delhi"], answer: 1, why: "Spread is shallow: the top level is copied, but the nested address is shared." },
          { id: "traps-6-p3", kind: "predict", code: 'console.log({} === {}, [1] == [1], "a" === "a");', options: ["true true true", "false false true", "false true true", "true false true"], answer: 1, why: "Objects compare by reference, and two literals are two different objects. Strings are primitives and compare by value." },
          { id: "traps-6-p4", kind: "predict", code: "const list = [1, 2];\nlist.push(3);\nconsole.log(list);\nlist = [9];", options: ["[1, 2, 3], then TypeError: Assignment to constant variable", "TypeError straight away", "[9]", "[1, 2, 3], then [9]"], answer: 0, why: "const allows changing the array's contents, but not pointing the variable at a new one." },
          { id: "traps-6-p5", kind: "predict", code: "function update(obj, num) {\n  obj.count++;\n  num++;\n}\nconst o = { count: 1 };\nlet n = 1;\nupdate(o, n);\nconsole.log(o.count, n);", options: ["1 1", "2 2", "2 1", "1 2"], answer: 2, why: "The function gets a copy of the reference (so the same object) but a copy of the number." },
        ],
        cards: [
          { q: "Shallow copy vs deep copy?", a: "\"A shallow copy ({ ...obj }, [...arr], Object.assign) duplicates only the top level, so nested objects stay shared. A deep copy duplicates everything; structuredClone(obj) is the modern built-in way.\"" },
          { q: "Is JavaScript pass-by-value or pass-by-reference?", a: "\"Always pass-by-value, but for objects the value IS a reference. So a function can change an object's contents, but re-assigning the parameter doesn't affect the caller.\"" },
          { q: "Why does React need a new array or object to update?", a: "\"React compares state by reference (Object.is). Mutating the same array keeps the same reference, so React may skip the re-render. Creating a copy with spread gives a new reference.\"" },
        ],
        quiz: [
          { q: "const arr = []; arr.push(1); is…", a: ["allowed", "a TypeError"], c: 0, why: "const blocks re-assignment, not mutation." },
          { q: "{ ...obj } copies nested objects…", a: ["deeply", "only by reference (shallow)"], c: 1, why: "Use structuredClone for deep." },
          { q: "[1] === [1] is…", a: ["true", "false"], c: 1, why: "Two different arrays." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 7
      {
        id: "traps-7",
        title: "Async gotchas",
        tldr: "forEach doesn't wait for await, return values must be returned in .then chains, try/catch only catches what you await, and Promise.all fails fast.",
        lesson: [
          ["forEach ignores await", "<code>forEach</code> fires every callback and moves on without waiting. Use <code>for...of</code> to go one by one, or <code>Promise.all(arr.map(...))</code> to run in parallel and wait for all.",
`for (const id of ids) await save(id);           // one by one, in order
await Promise.all(ids.map((id) => save(id)));   // all at once, wait for all`],
          ["Sequential vs parallel", "Two independent awaits one after another take the <b>sum</b> of their times. Start them together with Promise.all to take only the <b>longest</b>.", ""],
          ["Return in .then", "A <code>.then</code> callback with curly braces must <code>return</code> its value, or the next .then receives undefined.", ""],
          ["try/catch needs await", "In an async function, <code>return fetchData()</code> without await hands back the promise, so a rejection skips your catch. Write <code>return await fetchData()</code> inside try.", ""],
          ["Promise.all vs allSettled", "<code>Promise.all</code> rejects as soon as ONE promise fails. <code>Promise.allSettled</code> waits for all and reports each result, which is better when partial results are fine.", ""],
        ],
        visual: {
          type: "boxes",
          title: "Each fetchUser takes 1 second",
          steps: [
            { code: "const a = await fetchUser(1);\nconst b = await fetchUser(2);", rows: [{ label: "timeline", items: [B("s1", "user 1", "0s → 1s", "hit"), B("s2", "user 2", "1s → 2s", "hit")] }], result: "≈ 2 seconds", note: "Awaiting one after the other: the second starts only after the first finishes." },
            { code: "const [a, b] = await Promise.all([fetchUser(1), fetchUser(2)]);", rows: [{ label: "timeline", items: [B("p1", "user 1", "0s → 1s", "new"), B("p2", "user 2", "0s → 1s", "new")] }], result: "≈ 1 second", note: "Promise.all starts both at once and waits for both: twice as fast, as long as they don't depend on each other." },
            { code: "ids.forEach(async (id) => { await save(id); });  console.log(\"done\")", rows: [{ label: "what happens", items: [B("d", '"done"', "printed FIRST", "dim"), B("x1", "save 1", "still running"), B("x2", "save 2", "still running")] }], note: "forEach doesn't wait, so \"done\" prints before any save finishes. A classic bug." },
            { code: "for (const id of ids) await save(id);  console.log(\"done\")", rows: [{ label: "what happens", items: [B("x1", "save 1", "✓"), B("x2", "save 2", "✓"), B("d", '"done"', "printed LAST", "hit")] }], note: "for...of with await really waits for each one." },
          ],
        },
        understand: [
          { id: "traps-7-p1", kind: "predict", code: 'const ids = [1, 2, 3];\nids.forEach(async (id) => {\n  await sleep(100);\n  console.log(id);\n});\nconsole.log("done");', options: ["1 2 3 done", "done 1 2 3", "done", "1 done 2 done 3 done"], answer: 1, why: "forEach doesn't await the async callbacks, so \"done\" prints immediately and the ids follow later." },
          { id: "traps-7-p2", kind: "bug", code: 'fetch("/api/user")\n  .then((res) => { res.json(); })\n  .then((data) => console.log(data.name));', line: 2, why: "With curly braces nothing is returned, so data is undefined and data.name throws.", fix: "  .then((res) => res.json())" },
          { id: "traps-7-p3", kind: "bug", code: 'async function load() {\n  try {\n    return fetchData();\n  } catch (e) {\n    return "fallback";\n  }\n}', line: 3, why: "Without await, the promise is returned before it settles, so its rejection escapes the try/catch and the fallback never runs.", fix: "    return await fetchData();" },
          { id: "traps-7-p4", kind: "predict", q: "One of the three calls fails. What does this give you?", code: "const results = await Promise.all([ok(1), fail(), ok(3)]);", options: ["[1, undefined, 3]", "It rejects with fail()'s error, so results is never set", "[1, 3]", "It waits forever"], answer: 1, why: "Promise.all fails fast. Use Promise.allSettled to get every result, success or failure." },
        ],
        cards: [
          { q: "How do you run async work for every item in an array?", a: "\"In parallel: await Promise.all(items.map(fn)). One at a time, in order: a for...of loop with await. Never forEach with async, because it doesn't wait. For huge lists, limit concurrency (process in batches).\"" },
          { q: "Promise.all vs allSettled vs race vs any?", a: "\"all: waits for all, rejects on the first failure. allSettled: waits for all and reports each outcome. race: settles with the first to finish, success or failure. any: resolves with the first success.\"" },
          { q: "Why `return await` inside try/catch?", a: "\"Without await the function returns the pending promise, so a later rejection isn't caught by the surrounding try/catch. Awaiting inside try makes the error land in catch.\"" },
        ],
        quiz: [
          { q: "Which loop waits for each await?", a: ["forEach", "for...of", "map without Promise.all"], c: 1, why: "for...of." },
          { q: "Two independent 1-second calls with Promise.all take about…", a: ["1 second", "2 seconds", "0 seconds"], c: 0, why: "They run in parallel." },
          { q: "To get every result even if some fail, use…", a: ["Promise.all", "Promise.allSettled", "Promise.race"], c: 1, why: "allSettled." },
        ],
        challenges: [],
      },
    ],
  });
})();
