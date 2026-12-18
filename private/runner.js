// Runner: runs a challenge and returns { results, logs, error }.
//   runChallenge({ kind, setup, code, tests, preview, previewBox })
// kind "react" runs in an iframe (needs a real page + React); everything else in a Web Worker.
(function () {
  const TIME_LIMIT = 4000;

  function runInWorker({ setup, code, tests }) {
    return new Promise((resolve) => {
      const logs = [];
      const w = new Worker("/worker.js");
      const timer = setTimeout(() => {
        w.terminate();
        resolve({ logs, results: [], error: "Your code took too long (more than 4 seconds). Is there a loop that never ends?" });
      }, TIME_LIMIT);
      w.onmessage = (e) => {
        if (e.data.type === "log") logs.push(e.data.text);
        if (e.data.type === "done") {
          clearTimeout(timer);
          w.terminate();
          resolve({ logs, results: e.data.results, error: e.data.error });
        }
      };
      w.onerror = (e) => {
        e.preventDefault();
        clearTimeout(timer);
        w.terminate();
        resolve({ logs, results: [], error: "Your code crashed: " + e.message });
      };
      w.postMessage({ setup, code, tests });
    });
  }

  // ---------------- React ----------------
  // This script runs INSIDE the iframe.
  function frameMain(p) {
    const send = (m) => parent.postMessage(Object.assign({ __run: p.id }, m), "*");
    const show = (v) => {
      if (typeof v === "string") return v;
      try { return JSON.stringify(v); } catch { return String(v); }
    };
    console.log = console.info = (...a) => send({ type: "log", text: a.map(show).join(" ") });
    const origError = console.error;
    console.error = (...a) => {
      const t = a.map(show).join(" ");
      if (/Warning: Each child in a list should have a unique "key"/.test(t)) send({ type: "log", text: 'React warning: each item in a list needs a unique "key" prop.' });
      else if (!/^Warning:/.test(t)) send({ type: "log", text: t.slice(0, 300) });
      origError.apply(console, a);
    };
    window.onerror = (msg) => send({ type: "done", results: [], error: String(msg) });

    const rootEl = document.getElementById("root");
    let root = null;
    window.render = (el) => {
      if (root) root.unmount();
      root = ReactDOM.createRoot(rootEl);
      ReactDOM.flushSync(() => root.render(el));
      return rootEl;
    };
    window.$ = (s) => rootEl.querySelector(s);
    window.$$ = (s) => Array.from(rootEl.querySelectorAll(s));
    window.text = () => rootEl.textContent;
    window.tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
    window.btn = (label) => window.$$("button").find((b) => b.textContent.trim() === label);
    window.click = async (el) => {
      if (!el) throw new Error("Couldn't find the thing to click. Check the button text.");
      el.click();
      await window.tick(10);
    };
    window.type = async (el, value) => {
      if (!el) throw new Error("Couldn't find the input box");
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      await window.tick(10);
    };
    window.fetchCalls = [];
    window.mockFetch = (data, opts = {}) => {
      window.fetchCalls = [];
      window.fetch = async (url, o) => {
        window.fetchCalls.push(String(url));
        await window.tick(opts.delay || 0);
        const status = opts.status || 200;
        return { ok: status < 400, status, json: async () => JSON.parse(JSON.stringify(data)) };
      };
    };
    const short = (v) => { const s = typeof v === "string" ? JSON.stringify(v) : show(v); return s && s.length > 160 ? s.slice(0, 160) + "…" : s; };
    window.eq = (a, b, msg) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg ? msg + ". " : ""}Expected ${short(b)} but got ${short(a)}`);
    };
    window.ok = (c, msg) => { if (!c) throw new Error(msg || "Check failed"); };

    const compile = (src) => Babel.transform(src, { presets: ["react"], parserOpts: { allowReturnOutsideFunction: true } }).code;
    const AsyncFunction = (async () => {}).constructor;

    // Hooks are global, so learners can use them directly or write const { useState } = React;
    ["useState", "useEffect", "useRef", "useMemo"].forEach((h) => (window[h] = React[h]));
    // Allow "import ... from 'react'" and "export default" lines, like in a real project
    p.code = p.code
      .replace(/^\s*import\s[^;\n]*from\s*["'][^"']+["'];?[ \t]*$/gm, "")
      .replace(/^(\s*)export\s+default\s+(?=function|class)/gm, "$1")
      .replace(/^\s*export\s+default\s+\w+;?[ \t]*$/gm, "")
      .replace(/^(\s*)export\s+(?=function|const|let|class)/gm, "$1");

    (async () => {
      try {
        compile(p.code);
      } catch (e) {
        send({ type: "done", results: [], error: "Syntax error in your code: " + e.message.replace(/^unknown: /, "") });
        return;
      }
      let api;
      try {
        const src =
          (p.setup || "") + "\n" + p.code +
          "\n;return { tests: [" + p.tests.map((t) => "async () => {\n" + t[1] + "\n}").join(",\n") + "], preview: () => (" + (p.preview || "null") + ") };";
        api = await new AsyncFunction(compile(src))();
      } catch (e) {
        send({ type: "done", results: [], error: "Your code crashed: " + e.message });
        return;
      }
      const results = [];
      for (let i = 0; i < api.tests.length; i++) {
        try {
          await api.tests[i]();
          results.push({ name: p.tests[i][0], pass: true });
        } catch (e) {
          const msg = e instanceof ReferenceError ? `${e.message}. Did you create it with exactly this name?` : e.message;
          results.push({ name: p.tests[i][0], pass: false, msg });
        }
      }
      try {
        if (typeof window.__beforePreview === "function") window.__beforePreview();
        window.render(api.preview());
      } catch (e) {
        rootEl.textContent = "Preview error: " + e.message;
      }
      send({ type: "done", results });
    })();
  }

  let runCount = 0;
  function runInFrame({ setup, code, tests, preview, previewBox }) {
    return new Promise((resolve) => {
      const id = "run" + ++runCount + Date.now();
      const logs = [];
      const o = location.origin;
      const payload = JSON.stringify({ id, setup, code, tests, preview }).replace(/</g, "\\u003c");
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        body{font:15px/1.5 system-ui,sans-serif;margin:14px;color:#17171f;background:#fff}
        button{font:inherit;padding:6px 14px;margin:2px;border-radius:8px;border:1px solid #c9c9d6;background:#f4f4f8;cursor:pointer}
        input{font:inherit;padding:6px 10px;border:1px solid #b9b9c8;border-radius:8px}
        .card{border:2px solid #e3e3ea;border-radius:12px;padding:10px 14px}.pass{color:#00875a;font-weight:600}.fail{color:#d92d4b;font-weight:600}
        .secret{background:#fff3c4;padding:6px 10px;border-radius:8px}
      </style></head><body><div id="root"></div>
      <script src="${o}/vendor/react.development.js"><\/script>
      <script src="${o}/vendor/react-dom.development.js"><\/script>
      <script src="${o}/vendor/babel.min.js"><\/script>
      <script>(${frameMain.toString()})(${payload});<\/script></body></html>`;

      const frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "allow-scripts");
      frame.title = "Preview of your component";
      frame.className = "preview-frame";
      const timer = setTimeout(() => {
        finish({ logs, results: [], error: "Your component took too long. Is something updating state forever?" });
      }, 12000);
      function onMsg(e) {
        if (!e.data || e.data.__run !== id) return;
        if (e.data.type === "log") logs.push(e.data.text);
        if (e.data.type === "done") finish({ logs, results: e.data.results, error: e.data.error });
      }
      function finish(r) {
        clearTimeout(timer);
        removeEventListener("message", onMsg);
        resolve(r);
      }
      addEventListener("message", onMsg);
      previewBox.replaceChildren(frame);
      frame.srcdoc = html;
    });
  }

  window.runChallenge = (opts) => (opts.kind === "react" ? runInFrame(opts) : runInWorker(opts));
})();
