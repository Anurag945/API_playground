// ============================================================
//  API Playground: front-end code
//  Everything here talks to server.js using fetch()
// ============================================================
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, calm ? 50 : ms));

  // ---------- tiny syntax colouring ----------
  function colorJSON(value) {
    const text = JSON.stringify(value, null, 2);
    if (text === undefined) return "";
    return esc(text).replace(
      /(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
      (m, str, colon, bool, num) => {
        if (str) return colon ? `<span class="j-key">${str}</span>${colon}` : `<span class="j-str">${str}</span>`;
        if (bool) return `<span class="j-bool">${bool}</span>`;
        return `<span class="j-num">${num}</span>`;
      }
    );
  }
  function colorJS(code) {
    const re = /(\/\/.*$)|("[^"\n]*"|`[^`\n]*`|'[^'\n]*')|\b(const|let|return|if|await|async|function|require)\b/gm;
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? "cm" : m[2] ? "st" : "kw";
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  // ============================================================
  //  LEARN SECTION
  // ============================================================
  const METHODS = [
    { m: "GET", word: "Read", say: "Give me data", ex: "Show all students on the page" },
    { m: "POST", word: "Create", say: "Here is something new, save it", ex: "Sign-up form adds a new user" },
    { m: "PUT", word: "Update", say: "Replace this thing with my version", ex: "Edit your profile and press Save" },
    { m: "DELETE", word: "Delete", say: "Remove this thing", ex: "Click the bin icon on a post" },
  ];
  $("methods").innerHTML = METHODS.map((x) => `
    <div class="method-row">
      <span class="tag ${x.m}">${x.m}</span>
      <div><b>${x.word}</b><br><span>"${x.say}"</span></div>
      <span>Example: ${x.ex}</span>
    </div>`).join("");

  const CODES = [
    { c: 200, cls: "c2", name: "OK", text: "It worked. Here is your data.", when: "A successful GET, PUT or DELETE." },
    { c: 201, cls: "c2", name: "Created", text: "It worked, and something new was saved.", when: "A successful POST." },
    { c: 400, cls: "c4", name: "Bad Request", text: "You sent wrong or missing data. Read the error message to see what to fix.", when: "Sending a student without an age." },
    { c: 404, cls: "c4", name: "Not Found", text: "The thing you asked for does not exist, or the URL is wrong.", when: "Asking for student 99 when there are only 3." },
    { c: 500, cls: "c5", name: "Server Error", text: "The server's own code crashed. Not your fault as the client: the back-end has a bug.", when: "A typo in server.js that only runs on this route." },
  ];
  function showCode(i) {
    const x = CODES[i];
    document.querySelectorAll(".code-chip").forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    $("codeExplain").innerHTML = `<strong>${x.c} ${x.name}</strong>${x.text}<br><span style="color:var(--soft)">You'll see it after: ${x.when}</span>`;
  }
  $("codes").innerHTML = CODES.map((x, i) => `<button class="code-chip ${x.cls}" data-i="${i}" aria-pressed="false">${x.c}</button>`).join("");
  $("codes").addEventListener("click", (e) => {
    const b = e.target.closest(".code-chip");
    if (b) showCode(Number(b.dataset.i));
  });
  showCode(0);

  // URL anatomy: split a URL into coloured parts
  function drawAnatomy() {
    let u;
    try { u = new URL($("urlInput").value.trim(), location.origin); }
    catch { $("anatomy").innerHTML = `<span class="a-host">That doesn't look like a URL yet…</span>`; $("anatLegend").innerHTML = ""; return; }

    const segs = u.pathname.split("/").filter(Boolean);
    const params = {};
    let html = `<span class="a-host">${esc(u.origin)}</span>`;
    const routeParts = [];
    segs.forEach((s, i) => {
      const isParam = /^\d+$/.test(s) || (i > 0 && segs[i - 1] === "hello");
      if (isParam) {
        const name = segs[i - 1] === "hello" ? "name" : "id";
        params[name] = decodeURIComponent(s);
        routeParts.push(":" + name);
        html += `<span class="a-param">/${esc(s)}</span>`;
      } else {
        routeParts.push(s);
        html += `<span class="a-path">/${esc(s)}</span>`;
      }
    });
    const query = Object.fromEntries(u.searchParams);
    if (u.search) html += `<span class="a-query">${esc(u.search)}</span>`;
    $("anatomy").innerHTML = html;

    const route = "/" + routeParts.join("/");
    const legend = [
      { cls: "a-host", t: "Which server", d: `The address of the computer running Express.` },
      { cls: "a-path", t: "Which route", d: `Express matches this to <code>app.get("${esc(route)}", ...)</code>` },
    ];
    if (Object.keys(params).length) legend.push({ cls: "a-param", t: "Route parameter", d: Object.entries(params).map(([k, v]) => `<code>req.params.${esc(k)}</code> = "${esc(v)}"`).join("<br>") });
    if (Object.keys(query).length) legend.push({ cls: "a-query", t: "Query parameters", d: Object.entries(query).map(([k, v]) => `<code>req.query.${esc(k)}</code> = "${esc(v)}"`).join("<br>") + `<br>Always text: use Number() for maths.` });
    $("anatLegend").innerHTML = legend.map((x) => `<div class="${x.cls}"><b>${x.t}</b>${x.d}</div>`).join("");
  }
  $("urlInput").addEventListener("input", drawAnatomy);
  drawAnatomy();

  // ============================================================
  //  HERO ANIMATION (sends a real request)
  // ============================================================
  const packet = $("packet");
  const flowLog = $("flowLog");
  const NAMES = ["Aman", "Sneha", "Kabir", "Meera", "Rohan", "Isha", "Dev", "Ananya"];
  let flowBusy = false;

  async function move(pos, label, color) {
    packet.textContent = label;
    packet.style.background = color;
    packet.style.left = pos + "%";
    await sleep(1000);
  }
  function log(line) { flowLog.textContent += line + "\n"; }

  async function runFlow(method) {
    if (flowBusy) return;
    flowBusy = true;
    $("flowGet").disabled = $("flowPost").disabled = true;
    flowLog.textContent = "";
    const color = method === "GET" ? "var(--get)" : "var(--post)";
    const body = method === "POST" ? { name: NAMES[Math.floor(Math.random() * NAMES.length)], age: 18 + Math.floor(Math.random() * 6), course: "BCA" } : null;

    packet.style.transition = "none"; packet.style.left = "10%"; packet.offsetWidth; packet.style.transition = "";
    log(`1. Your app sends:  ${method} /api/students` + (body ? `\n   body: ${JSON.stringify(body)}` : ""));
    const reqPromise = fetch("/api/students", body ? { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {})
      .then(async (r) => ({ status: r.status, data: await r.json() }))
      .catch(() => null);

    await move(50, `${method} /api/students`, color);
    log(`2. Express finds app.${method.toLowerCase()}("/api/students") and runs it`);
    await move(90, method === "GET" ? "find all" : "save new", "#1aa86a");
    const res = await reqPromise;
    if (!res) {
      log("\nCould not reach the server. Is it running? (npm start)");
      await move(10, "no answer", "var(--del)");
    } else {
      log(method === "GET" ? `3. Database hands back ${res.data.length} students` : `3. Database saves ${body.name} with id ${res.data.id}`);
      await move(50, "data", "#1aa86a");
      const word = res.status === 201 ? "Created" : "OK";
      log(`4. Express replies:  ${res.status} ${word} + JSON`);
      await move(10, `${res.status} ${word}`, color);
      log(`5. Your app shows it:\n${JSON.stringify(res.data, null, 0).slice(0, 220)}${JSON.stringify(res.data).length > 220 ? " …" : ""}`);
    }
    flowBusy = false;
    $("flowGet").disabled = $("flowPost").disabled = false;
  }
  // who is logged in: add Admin / account / Log out to the menu
  fetch("/api/auth/me").then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return;
    const links = document.querySelector(".nav .links");
    const add = (html) => links.insertAdjacentHTML("beforeend", html);
    if (d.user.role === "admin") add(`<a href="/admin.html">Admin</a>`);
    add(`<a href="/account.html">${esc(d.user.name)}</a>`);
    add(`<a href="#" id="logoutLink">Log out</a>`);
    $("logoutLink").addEventListener("click", async (e) => {
      e.preventDefault();
      try { await fetch("/api/auth/logout", { method: "POST" }); } catch { /* leave anyway */ }
      location.href = "/login.html";
    });
  }).catch(() => {});

  fetch("/api/info").then((r) => r.json()).then((d) => {
    $("dbLabel").textContent = d.database === "MongoDB" ? "MongoDB (connected)" : "in-memory array (no MongoDB yet)";
  }).catch(() => {});

  $("flowGet").addEventListener("click", () => runFlow("GET"));
  $("flowPost").addEventListener("click", () => runFlow("POST"));
  packet.style.left = "10%";

  // ============================================================
  //  PLAYGROUND
  // ============================================================
  const PRESETS = [
    { label: "Get all students", m: "GET", url: "/api/students" },
    { label: "Get student 2", m: "GET", url: "/api/students/2" },
    { label: "Get missing student", m: "GET", url: "/api/students/99" },
    { label: "Create a student", m: "POST", url: "/api/students", body: { name: "Aman", age: 19, course: "BSc" } },
    { label: "Create with missing data", m: "POST", url: "/api/students", body: { name: "Aman" } },
    { label: "Update student 1", m: "PUT", url: "/api/students/1", body: { name: "Ravi Kumar", age: 21, course: "MCA" } },
    { label: "Delete student 3", m: "DELETE", url: "/api/students/3" },
    { label: "Say hello", m: "GET", url: "/api/hello/Riya" },
    { label: "Add two numbers", m: "GET", url: "/api/add?a=5&b=3" },
  ];

  // The Express code for each route, shown after a request
  const ROUTES = [
    { m: "GET", re: /^\/api\/students\/?$/, code: `app.get("/api/students", async (req, res) => {\n  // ask MongoDB for every student, lowest id first\n  const students = await Student.find({}).sort({ id: 1 });\n  res.json(students);\n});` },
    { m: "GET", re: /^\/api\/students\/[^/]+$/, code: `app.get("/api/students/:id", async (req, res) => {\n  // "2" -> 2, then find the matching document\n  const student = await Student.findOne({ id: Number(req.params.id) });\n\n  if (!student) {\n    return res.status(404).json({ error: "Student not found" });\n  }\n  res.json(student);\n});` },
    { m: "POST", re: /^\/api\/students\/?$/, code: `app.post("/api/students", async (req, res) => {\n  const error = validateStudent(req.body); // check the body\n  if (error) return res.status(400).json({ error });\n\n  const last = await Student.findOne({}).sort({ id: -1 }); // highest id so far\n  const { name, age, course } = req.body;\n  const student = await Student.create({ id: last ? last.id + 1 : 1, name, age, course });\n  res.status(201).json(student); // 201 = Created\n});` },
    { m: "PUT", re: /^\/api\/students\/[^/]+$/, code: `app.put("/api/students/:id", async (req, res) => {\n  const error = validateStudent(req.body);\n  if (error) return res.status(400).json({ error });\n\n  const { name, age, course } = req.body;\n  const student = await Student.findOneAndUpdate(\n    { id: Number(req.params.id) },\n    { $set: { name, age, course } },\n    { returnDocument: "after" } // give back the UPDATED student\n  );\n  if (!student) return res.status(404).json({ error: "Student not found" });\n  res.json(student);\n});` },
    { m: "DELETE", re: /^\/api\/students\/[^/]+$/, code: `app.delete("/api/students/:id", async (req, res) => {\n  const student = await Student.findOneAndDelete({ id: Number(req.params.id) });\n  if (!student) return res.status(404).json({ error: "Student not found" });\n  res.json({ message: "Deleted", student });\n});` },
    { m: "GET", re: /^\/api\/hello\/[^/]+$/, code: `app.get("/api/hello/:name", (req, res) => {\n  // /api/hello/Riya  ->  req.params.name = "Riya"\n  res.json({ greeting: \`Hello, \${req.params.name}!\` });\n});` },
    { m: "GET", re: /^\/api\/add$/, code: `app.get("/api/add", (req, res) => {\n  // /api/add?a=5&b=3  ->  req.query = { a: "5", b: "3" }\n  const a = Number(req.query.a); // text -> number\n  const b = Number(req.query.b);\n  if (isNaN(a) || isNaN(b)) {\n    return res.status(400).json({ error: "Send two numbers" });\n  }\n  res.json({ a, b, result: a + b });\n});` },
    { m: "POST", re: /^\/api\/reset$/, code: `app.post("/api/reset", async (req, res) => {\n  await Student.deleteMany({});    // empty the collection\n  await Student.insertMany(START); // put the 3 starting students back\n  res.json({ message: "Data reset", students: START });\n});` },
    { m: "GET", re: /^\/api\/info$/, code: `app.get("/api/info", (req, res) => {\n  res.json({ database: MONGODB_URI ? "MongoDB" : "in-memory array" });\n});` },
  ];
  const NO_ROUTE = `// No route matched this method + URL,\n// so Express reached the "catch-all" at the bottom:\napp.use("/api", (req, res) => {\n  res.status(404).json({ error: \`No route for \${req.method} \${req.originalUrl}\` });\n});`;

  const STATUS_TEXT = {
    200: "200 OK: it worked.",
    201: "201 Created: a new student was saved.",
    400: "400 Bad Request: the server didn't like what you sent. Read the error.",
    404: "404 Not Found: that student or URL doesn't exist.",
    500: "500 Server Error: the server's code crashed.",
  };

  let method = "GET";
  const history = [];

  $("presets").innerHTML = PRESETS.map((p, i) => `<button class="preset" data-i="${i}"><span class="tag ${p.m}">${p.m}</span>${p.label}</button>`).join("");
  $("methodPick").innerHTML = ["GET", "POST", "PUT", "DELETE"].map((m) => `<button class="mbtn ${m}" role="radio" data-m="${m}" aria-checked="false">${m}</button>`).join("");

  function setMethod(m) {
    method = m;
    document.querySelectorAll(".mbtn").forEach((b) => b.setAttribute("aria-checked", b.dataset.m === m));
    $("bodyWrap").hidden = !(m === "POST" || m === "PUT");
    updateFetchCode();
  }
  function load(p) {
    $("pgUrl").value = p.url;
    $("pgBody").value = p.body ? JSON.stringify(p.body, null, 2) : "";
    setMethod(p.m);
  }

  function updateFetchCode() {
    const url = $("pgUrl").value.trim() || "/";
    const hasBody = method === "POST" || method === "PUT";
    let opts = "";
    if (method !== "GET") {
      opts = `, {\n  method: "${method}",`;
      if (hasBody) {
        let bodyText = $("pgBody").value.trim() || "{}";
        try { bodyText = JSON.stringify(JSON.parse(bodyText)); } catch { /* keep their text */ }
        opts += `\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${bodyText}),`;
      }
      opts += `\n}`;
    }
    const code = `const res = await fetch("${url}"${opts});\nconst data = await res.json(); // turn JSON text into an object\nconsole.log(res.status, data);`;
    $("fetchCode").innerHTML = colorJS(code);
    $("fetchCode").dataset.raw = code;
  }

  async function send() {
    const url = $("pgUrl").value.trim();
    if (!url.startsWith("/api")) {
      $("statusText").textContent = "Tip: this playground's API routes all start with /api";
    }
    const opts = { method };
    let sentBody = null;
    if ((method === "POST" || method === "PUT") && $("pgBody").value.trim()) {
      opts.headers = { "Content-Type": "application/json" };
      opts.body = $("pgBody").value;
      try { sentBody = JSON.parse(opts.body); } catch { sentBody = null; }
    }

    $("send").disabled = true;
    const t0 = performance.now();
    let status = 0, data;
    try {
      const res = await fetch(url, opts);
      status = res.status;
      const text = await res.text();
      try { data = JSON.parse(text); } catch { data = text.slice(0, 400); }
    } catch {
      data = { error: "Could not reach the server. Is it running? (npm start)" };
    }
    const ms = Math.round(performance.now() - t0);
    $("send").disabled = false;

    const kind = status >= 200 && status < 300 ? "ok" : status >= 500 || status === 0 ? "bad" : "warn";
    $("status").className = "status " + kind;
    $("status").textContent = status || "no reply";
    $("time").textContent = `${ms} ms`;
    $("statusText").textContent = STATUS_TEXT[status] || (status ? `Status ${status}` : "The request never reached the server.");
    $("resBody").innerHTML = typeof data === "string" ? esc(data) : colorJSON(data);

    const path = url.split("?")[0];
    const route = status && ROUTES.find((r) => r.m === method && r.re.test(path));
    $("serverCode").innerHTML = colorJS(route ? route.code : status ? NO_ROUTE : "// Nothing ran: the server is not reachable.");

    history.unshift({ m: method, url, status, kind, body: $("pgBody").value });
    if (history.length > 8) history.pop();
    drawHistory();
    checkMissions({ m: method, path, url, status, body: sentBody });
  }

  function drawHistory() {
    $("history").innerHTML = history.length
      ? history.map((h, i) => `<li><button class="preset" data-h="${i}"><span class="tag ${h.m}">${h.m}</span>${esc(h.url)}</button><span class="mini ${h.kind}">${h.status || "—"}</span></li>`).join("")
      : `<li><span class="empty">Your requests will appear here. Click one to load it again.</span></li>`;
  }

  $("presets").addEventListener("click", (e) => {
    const b = e.target.closest(".preset");
    if (b) load(PRESETS[b.dataset.i]);
  });
  $("history").addEventListener("click", (e) => {
    const b = e.target.closest("[data-h]");
    if (!b) return;
    const h = history[b.dataset.h];
    $("pgUrl").value = h.url;
    $("pgBody").value = h.body;
    setMethod(h.m);
  });
  $("methodPick").addEventListener("click", (e) => {
    const b = e.target.closest(".mbtn");
    if (b) setMethod(b.dataset.m);
  });
  $("pgUrl").addEventListener("input", updateFetchCode);
  $("pgBody").addEventListener("input", updateFetchCode);
  $("pgUrl").addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
  $("send").addEventListener("click", send);
  $("reset").addEventListener("click", async () => {
    $("pgUrl").value = "/api/reset"; $("pgBody").value = ""; setMethod("POST");
    await send();
  });
  $("clearHist").addEventListener("click", () => { history.length = 0; drawHistory(); });

  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".copy");
    if (!b) return;
    const el = $(b.dataset.copy);
    try {
      await navigator.clipboard.writeText(el.dataset.raw || el.textContent);
      b.textContent = "Copied!";
    } catch { b.textContent = "Select and copy"; }
    setTimeout(() => (b.textContent = "Copy"), 1500);
  });

  load(PRESETS[0]);
  drawHistory();

  // ============================================================
  //  MISSIONS
  // ============================================================
  const isStudentId = (p) => /^\/api\/students\/[^/]+$/.test(p);
  const MISSIONS = [
    { id: "read-all", t: "Read every student", h: "Send GET /api/students", ok: (r) => r.m === "GET" && /^\/api\/students\/?$/.test(r.path) && r.status === 200 },
    { id: "read-one", t: "Read just one student", h: "Put an id at the end of the URL", ok: (r) => r.m === "GET" && isStudentId(r.path) && r.status === 200 },
    { id: "not-found", t: "Get a 404 on purpose", h: "Ask for a student id that doesn't exist", ok: (r) => r.status === 404 },
    { id: "create", t: "Create a student", h: "POST to /api/students with a JSON body", ok: (r) => r.m === "POST" && /^\/api\/students\/?$/.test(r.path) && r.status === 201 },
    { id: "own", t: "Add yourself as a student", h: "Change the name in the body to your own name", ok: (r) => r.m === "POST" && r.status === 201 && r.body && !["Aman"].includes(r.body.name) },
    { id: "bad", t: "Make the server say 400", h: "POST a student with a missing field, or age in quotes", ok: (r) => r.m === "POST" && /^\/api\/students/.test(r.path) && r.status === 400 },
    { id: "update", t: "Update a student", h: "PUT to /api/students/1 with a full body", ok: (r) => r.m === "PUT" && r.status === 200 },
    { id: "delete", t: "Delete a student", h: "DELETE /api/students/ plus an id", ok: (r) => r.m === "DELETE" && r.status === 200 },
    { id: "query", t: "Use query parameters", h: "Try /api/add?a=10&b=32 with your own numbers", ok: (r) => r.m === "GET" && r.path === "/api/add" && r.status === 200 },
    { id: "hello", t: "Greet yourself", h: "GET /api/hello/ followed by your name", ok: (r) => r.m === "GET" && /^\/api\/hello\/./.test(r.path) && r.status === 200 && !/\/Riya$/i.test(r.path) },
  ];
  let done = new Set();
  try { done = new Set(JSON.parse(localStorage.getItem("apiMissions") || "[]")); } catch { /* storage blocked */ }

  function drawMissions() {
    $("missionList").innerHTML = MISSIONS.map((x) => `
      <li class="mission ${done.has(x.id) ? "done" : ""}">
        <span class="tick">${done.has(x.id) ? "✓" : ""}</span>
        <div><b>${x.t}</b><small>${x.h}</small></div>
      </li>`).join("");
    const n = MISSIONS.filter((x) => done.has(x.id)).length;
    $("progBar").style.width = (n / MISSIONS.length) * 100 + "%";
    $("progText").textContent = n === MISSIONS.length
      ? "All 10 done! You can now use every part of a REST API."
      : `${n} of ${MISSIONS.length} missions complete`;
  }
  function checkMissions(r) {
    let changed = false;
    for (const x of MISSIONS) if (!done.has(x.id) && x.ok(r)) { done.add(x.id); changed = true; }
    if (!changed) return;
    try { localStorage.setItem("apiMissions", JSON.stringify([...done])); } catch { /* ignore */ }
    drawMissions();
  }
  $("resetMissions").addEventListener("click", () => {
    done.clear();
    try { localStorage.removeItem("apiMissions"); } catch { /* ignore */ }
    drawMissions();
  });
  drawMissions();

  // ============================================================
  //  QUIZ
  // ============================================================
  const QUIZ = [
    { q: "Your page needs to show a list of products. Which method?", a: ["GET", "POST", "PUT", "DELETE"], c: 0, why: "You are only reading data, so GET." },
    { q: "A user submits a sign-up form. Which method sends the new user?", a: ["GET", "POST", "DELETE"], c: 1, why: "POST creates something new on the server." },
    { q: "The server answers 404. What does that mean?", a: ["Your data was saved", "The thing you asked for doesn't exist", "The server crashed"], c: 1, why: "404 = Not Found. Check the id or the URL." },
    { q: "In Express, how do you read the 5 from /api/students/5 ?", a: ["req.query.id", "req.body.id", "req.params.id"], c: 2, why: "Parts of the path declared with a colon (:id) live in req.params." },
    { q: "How do you read 'age' from /api/students?sort=age ?", a: ["req.query.sort", "req.params.sort", "req.sort"], c: 0, why: "Everything after the ? is in req.query." },
    { q: "What happens without app.use(express.json()) ?", a: ["The server won't start", "req.body is undefined", "GET stops working"], c: 1, why: "express.json() is what reads the JSON body into req.body." },
    { q: "You POST {\"name\": \"Aman\"} and get 400. Why?", a: ["The server is down", "Required fields (age, course) are missing", "POST is the wrong method"], c: 1, why: "400 means the data you sent was wrong or incomplete." },
    { q: "Which status should a successful create return?", a: ["200", "201", "204"], c: 1, why: "201 Created tells the client a new thing exists now." },
  ];
  const solved = new Set();
  $("quizBox").innerHTML = QUIZ.map((x, i) => `
    <div class="q" data-q="${i}">
      <p>${i + 1}. ${esc(x.q)}</p>
      ${x.a.map((a, j) => `<button data-a="${j}">${esc(a)}</button>`).join("")}
      <p class="why" hidden></p>
    </div>`).join("");
  $("quizBox").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const box = b.closest(".q");
    const x = QUIZ[box.dataset.q];
    const right = Number(b.dataset.a) === x.c;
    b.classList.add(right ? "right" : "wrong");
    const why = box.querySelector(".why");
    why.hidden = false;
    why.textContent = right ? "Correct! " + x.why : "Not quite, try another answer.";
    if (right) solved.add(box.dataset.q);
    $("quizScore").textContent = `Score: ${solved.size} / ${QUIZ.length}` + (solved.size === QUIZ.length ? ". Perfect!" : "");
  });

  // ============================================================
  //  BUILD YOUR OWN
  // ============================================================
  const STEPS = [
    { t: "Make a folder and install Express", d: "Open a terminal in VS Code (Ctrl + `). The prompt must show your new folder before you run anything.", code: `mkdir my-first-api\ncd my-first-api\nnpm init -y\nnpm install express` },
    { t: "Create server.js with one route", d: "Create a file called server.js and paste this in.", code: `const express = require("express");\nconst app = express();\n\napp.get("/", (req, res) => {\n  res.json({ message: "My API works!" });\n});\n\napp.listen(4000, () => console.log("Running on http://localhost:4000"));` },
    { t: "Run it and open the browser", d: "Then visit http://localhost:4000. You should see your JSON. Leave this terminal running.", code: `node --watch server.js` },
    { t: "Add data and GET routes", d: "Paste above app.listen. Visit /api/books and /api/books/1.", code: `let books = [\n  { id: 1, title: "Wings of Fire" },\n  { id: 2, title: "Godan" },\n];\n\napp.get("/api/books", (req, res) => {\n  res.json(books);\n});\n\napp.get("/api/books/:id", (req, res) => {\n  const book = books.find((b) => b.id === Number(req.params.id));\n  if (!book) return res.status(404).json({ error: "Book not found" });\n  res.json(book);\n});` },
    { t: "Add POST to create books", d: "Add express.json() near the top, then this route. Test it from the browser console (F12) with the fetch code from the Playground, changing the URL to http://localhost:4000/api/books.", code: `app.use(express.json()); // put this right after const app = express();\n\napp.post("/api/books", (req, res) => {\n  if (!req.body.title) {\n    return res.status(400).json({ error: "title is required" });\n  }\n  const book = { id: books.length + 1, title: req.body.title };\n  books.push(book);\n  res.status(201).json(book);\n});` },
  ];
  $("steps").innerHTML = STEPS.map((s, i) => `
    <li>
      <div>
        <h3>${s.t}</h3>
        <p>${s.d}</p>
        <div class="code-box" style="background:#17171f">
          <button class="copy" data-copy="step${i}">Copy</button>
          <pre id="step${i}" data-raw="${esc(s.code)}">${colorJS(s.code)}</pre>
        </div>
      </div>
    </li>`).join("");
}
