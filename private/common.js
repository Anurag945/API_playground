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

  // progress: { c: { challengeId: 1 }, q: { "chapterId-q0": 1 } }
  function load() {
    try {
      const p = JSON.parse(localStorage.getItem("mern-progress") || "{}");
      return { c: p.c || {}, q: p.q || {} };
    } catch {
      return { c: {}, q: {} };
    }
  }
  function save(p) {
    try { localStorage.setItem("mern-progress", JSON.stringify(p)); } catch { /* storage blocked */ }
  }
  function chapterDone(ch, p) {
    return ch.challenges.every((c) => p.c[c.id]);
  }
  function stats(subject, p) {
    let total = 0, passed = 0;
    subject.chapters.forEach((ch) => ch.challenges.forEach((c) => { total++; if (p.c[c.id]) passed++; }));
    const next = subject.chapters.find((ch) => !chapterDone(ch, p)) || subject.chapters[0];
    return { total, passed, next, nextIndex: subject.chapters.indexOf(next) };
  }

  function topbar(active) {
    const tabs = window.SUBJECTS.map(
      (s) => `<a class="tab${active === s.id ? " on" : ""}" href="/learn.html#${s.id}" style="--c:${s.color};--k:${s.ink}">${esc(s.short)}</a>`
    ).join("");
    queueMicrotask(() => fillWho(active)); // the user menu fills in once we know who is logged in
    return `<a class="logo" href="/">MERN Practice</a>
      <nav class="tabs scroll" aria-label="Subjects">${tabs}<a class="tab plain${active === "play" ? " on" : ""}" href="/playground.html">API Playground</a></nav>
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

  return { esc, colorJS, load, save, chapterDone, stats, topbar, me, logout };
})();
