// Shared helpers for the home page and the lesson pages.
window.MP = (function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // tiny syntax colouring for code blocks
  function colorJS(code) {
    const re = /(\/\/.*$|\{\/\*.*?\*\/\}|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|'(?:[^'\\\n]|\\.)*')|\b(const|let|var|return|if|else|await|async|function|require|new|for|of|try|catch|throw|export|default|import|from)\b|(<\/?[A-Za-z][\w.]*)/gm;
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? "cm" : m[2] ? "st" : m[3] ? "kw" : "tg";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  // ---------- progress: saved in the database, cached in this browser ----------
  // P = { c: { activityId: 1 }, q: { "chapterId-q0": 1 } }
  let P = { c: {}, q: {} };
  let cacheKey = "mern-progress:anon";
  const readLocal = (k) => {
    try { const p = JSON.parse(localStorage.getItem(k) || "{}"); return { c: p.c || {}, q: p.q || {} }; } catch { return { c: {}, q: {} }; }
  };
  const writeLocal = () => { try { localStorage.setItem(cacheKey, JSON.stringify(P)); } catch { /* storage blocked */ } };
  const toObj = (list) => Object.fromEntries((list || []).map((id) => [id, 1]));

  let initPromise = null;
  function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const user = await me();
      cacheKey = "mern-progress:" + (user ? user.username : "anon");
      const cached = readLocal(cacheKey);
      const legacy = readLocal("mern-progress"); // from before progress moved to the database
      P = { c: { ...legacy.c, ...cached.c }, q: { ...legacy.q, ...cached.q } };
      try {
        const r = await fetch("/api/progress");
        if (r.ok) {
          const d = await r.json();
          const onlyHere = { done: Object.keys(P.c).filter((k) => !d.done.includes(k)), quiz: Object.keys(P.q).filter((k) => !d.quiz.includes(k)) };
          P = { c: { ...P.c, ...toObj(d.done) }, q: { ...P.q, ...toObj(d.quiz) } };
          if (onlyHere.done.length || onlyHere.quiz.length) send(onlyHere); // upload anything done offline
          try { localStorage.removeItem("mern-progress"); } catch { /* ignore */ }
        }
      } catch { /* offline: use the cache */ }
      writeLocal();
      return P;
    })();
    return initPromise;
  }
  function load() { return P; }

  // send new items in small batches
  let queue = { done: [], quiz: [] }, timer = null;
  function send(items) {
    return fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(items) }).catch(() => {});
  }
  function mark(kind, id) {
    if (P[kind][id]) return false;
    P[kind][id] = 1;
    writeLocal();
    queue[kind === "c" ? "done" : "quiz"].push(id);
    clearTimeout(timer);
    timer = setTimeout(() => { const q = queue; queue = { done: [], quiz: [] }; send(q); }, 400);
    return true;
  }
  addEventListener("pagehide", () => {
    if (!queue.done.length && !queue.quiz.length) return;
    try { navigator.sendBeacon("/api/progress", new Blob([JSON.stringify(queue)], { type: "application/json" })); } catch { /* ignore */ }
  });

  // Required activities finish a lesson. Typed coding challenges are optional extras.
  function required(ch) {
    const ids = [];
    (ch.understand || []).forEach((x) => ids.push(x.id));
    (ch.tasks || []).forEach((x) => ids.push(x.id));
    return ids.length ? ids : ch.challenges.map((c) => c.id);
  }
  function chapterDone(ch, p = P) { return required(ch).every((id) => p.c[id]); }
  function stats(subject, p = P) {
    let total = 0, passed = 0;
    subject.chapters.forEach((ch) => required(ch).forEach((id) => { total++; if (p.c[id]) passed++; }));
    const next = subject.chapters.find((ch) => !chapterDone(ch, p)) || subject.chapters[0];
    return { total, passed, next, nextIndex: subject.chapters.indexOf(next) };
  }

  function topbar(active) {
    const tabs = window.SUBJECTS.map(
      (s) => `<a class="tab${active === s.id ? " on" : ""}" href="/learn.html#${s.id}" style="--c:${s.color};--k:${s.ink}">${esc(s.short)}</a>`
    ).join("");
    queueMicrotask(() => fillWho(active)); // the user menu fills in once we know who is logged in
    return `<a class="logo" href="/">MERN Practice</a>
      <nav class="tabs scroll" aria-label="Subjects">${tabs}<a class="tab plain${active === "play" ? " on" : ""}" href="/playground.html">Playground</a></nav>
      <div class="who" id="who"></div>`;
  }

  // ---------- who is logged in ----------
  let mePromise = null;
  function me() {
    if (!mePromise) {
      mePromise = fetch("/api/auth/me")
        .then((r) => {
          if (r.status === 401) location.href = "/login.html?next=" + encodeURIComponent(location.pathname + location.hash);
          return r.ok ? r.json() : null;
        })
        .then((d) => (d ? d.user : null))
        .catch(() => null);
    }
    return mePromise;
  }
  async function logout() {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch { /* still leave */ }
    location.href = "/login.html";
  }
  async function fillWho(active) {
    const box = document.getElementById("who");
    const user = await me();
    if (!box || !user) return;
    box.innerHTML = `
      ${user.role === "admin" ? `<a class="tab plain${active === "admin" ? " on" : ""}" href="/admin.html">Admin</a>` : ""}
      <a class="tab plain${active === "account" ? " on" : ""}" href="/account.html" title="My account">${esc(user.name)}</a>
      <button class="tab plain logout" id="logoutBtn" type="button">Log out</button>`;
    document.getElementById("logoutBtn").addEventListener("click", logout);
  }

  return { esc, colorJS, init, load, mark, required, chapterDone, stats, topbar, me, logout };
})();
