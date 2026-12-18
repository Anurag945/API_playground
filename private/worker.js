// Runs one challenge in the background: setup code + the learner's code + the tests.
// A fresh worker is made for every run, so nothing leaks between runs.
importScripts("shims/express.js", "shims/mongoose.js");

self.process = { env: { MONGODB_URI: "mongodb://practice-box", PORT: "4000" } };

const show = (v) => {
  if (typeof v === "string") return v;
  try {
    const s = JSON.stringify(v);
    return s === undefined ? String(v) : s;
  } catch {
    return String(v);
  }
};
const short = (v) => {
  const s = typeof v === "string" ? JSON.stringify(v) : show(v);
  return s.length > 160 ? s.slice(0, 160) + "…" : s;
};
console.log = console.info = console.warn = console.error = (...a) =>
  postMessage({ type: "log", text: a.map(show).join(" ") });

// ---------- helpers the tests use ----------
const sortKeys = (v) =>
  Array.isArray(v) ? v.map(sortKeys) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v;
self.eq = (actual, expected, msg) => {
  if (JSON.stringify(sortKeys(actual)) !== JSON.stringify(sortKeys(expected))) {
    throw new Error(`${msg ? msg + ". " : ""}Expected ${short(expected)} but got ${short(actual)}`);
  }
};
self.ok = (cond, msg) => {
  if (!cond) throw new Error(msg || "Check failed");
};
self.rejects = async (fn, text) => {
  try {
    await fn();
  } catch (e) {
    if (text && !String(e.message).includes(text)) throw new Error(`It failed, but the error should mention "${text}". Got: ${e.message}`);
    return;
  }
  throw new Error("Expected an error, but it worked");
};
self.names = (list) => (Array.isArray(list) ? list.map((s) => s && s.name).sort() : list);

self.onunhandledrejection = (e) => {
  console.log("Unhandled error: " + (e.reason && e.reason.message));
};

const AsyncFunction = (async () => {}).constructor;

onmessage = async (e) => {
  const { setup, code, tests } = e.data;

  // 1. Check the learner's code alone for syntax errors, so the message points at THEIR code
  try {
    new AsyncFunction(code);
  } catch (err) {
    postMessage({ type: "done", error: "Syntax error in your code: " + err.message, results: [] });
    return;
  }

  // 2. Run setup + code, and get back the test functions (they share the same scope)
  const body =
    (setup || "") + "\n" + code + "\n;return [" + tests.map((t) => "async () => {\n" + t[1] + "\n}").join(",\n") + "];";
  let fns;
  try {
    fns = await new AsyncFunction(body)();
  } catch (err) {
    const msg = err instanceof ReferenceError ? `${err.message}. Check the spelling, and that you wrote it before using it.` : err.message;
    postMessage({ type: "done", error: "Your code crashed: " + msg, results: [] });
    return;
  }

  // 3. Run each test
  const results = [];
  for (let i = 0; i < fns.length; i++) {
    if (typeof self.__reset === "function") self.__reset();
    try {
      await fns[i]();
      results.push({ name: tests[i][0], pass: true });
    } catch (err) {
      const msg = err instanceof ReferenceError ? `${err.message}. Did you create it with exactly this name?` : err.message;
      results.push({ name: tests[i][0], pass: false, msg });
    }
  }
  postMessage({ type: "done", results });
};
