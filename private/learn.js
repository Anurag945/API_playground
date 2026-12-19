// Lesson page: one chapter, chosen by the URL hash, e.g. learn.html#express-3
// Order: In one line -> Watch it -> Read -> Practice (no typing) -> Terminal -> Interview corner -> Quiz -> Hands-on coding (optional)
(async () => {
  const $ = (id) => document.getElementById(id);
  const { esc, colorJS } = MP;
  const SUBJECTS = window.SUBJECTS;
  await MP.init();
  const P = () => MP.load();
  const N = () => (window.Narrator && window.Narrator.ok ? window.Narrator : null);
  const SPEAKER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

  function resolve() {
    const h = decodeURIComponent(location.hash.slice(1));
    const subject = SUBJECTS.find((s) => s.id === h.split("-")[0]) || SUBJECTS[0];
    const chapter = subject.chapters.find((c) => c.id === h) || MP.stats(subject).next;
    return { subject, chapter };
  }

  function refreshProgress() {
    const { subject, chapter } = resolve();
    drawProgress(subject);
    drawChapterList(subject, chapter);
  }
  function complete(id) {
    if (MP.mark("c", id)) refreshProgress();
  }

  function draw() {
    if (N()) N().stop(); // new lesson: stop any talking
    const { subject, chapter } = resolve();
    const idx = subject.chapters.indexOf(chapter);
    try { localStorage.setItem("mern-last", chapter.id); } catch { /* ignore */ }
    document.title = `Lesson ${idx + 1}: ${chapter.title} · ${subject.name}`;
    document.documentElement.style.setProperty("--sc", subject.color);
    document.documentElement.style.setProperty("--sk", subject.ink);

    $("topbar").innerHTML = MP.topbar(subject.id);
    $("subjectName").textContent = subject.name;
    $("subjectBlurb").textContent = subject.blurb;
    drawProgress(subject);
    drawChapterList(subject, chapter);

    const prev = subject.chapters[idx - 1];
    const next = subject.chapters[idx + 1];
    const nextSubject = SUBJECTS[SUBJECTS.indexOf(subject) + 1];
    const und = chapter.understand || [];
    const tasks = chapter.tasks || [];
    const challenges = chapter.challenges || [];
    const passedCh = challenges.filter((c) => P().c[c.id]).length;

    $("main").innerHTML = `
      <div class="eyebrow">Lesson ${idx + 1} of ${subject.chapters.length}</div>
      <h2 class="ch-title">${esc(chapter.title)}</h2>
      ${chapter.tldr ? `<p class="tldr"><span>In one line</span>${chapter.tldr}</p>` : ""}
      ${N() ? `<div class="voicebar">
        <button type="button" class="btn listen" id="listenBtn" aria-pressed="false">${SPEAKER}<span>Listen to this lesson</span></button>
        <label class="nv nv-toggle"><input type="checkbox" id="voiceAll"> Read animations, answers and feedback aloud</label>
        ${N().controlsHTML()}
      </div>` : ""}

      ${chapter.visual ? `<h3 class="part-title sm">Watch it work</h3><p class="part-lead">Press <b>Play</b>, or step through with <b>Next</b>.</p><div id="visual"></div>` : ""}

      <h3 class="part-title sm">Read</h3>
      ${chapter.lesson.map(([h, p, code], i) => `
        <section class="sec">
          <h3>${esc(h)}</h3>
          ${p ? `<p>${p}</p>` : ""}
          ${code ? `<div class="code-box"><button class="copy" data-copy="lc${i}">Copy</button><pre id="lc${i}" data-raw="${esc(code)}">${colorJS(code)}</pre></div>` : ""}
        </section>`).join("")}

      ${und.length ? `<h2 class="part-title">Practice <small>no typing needed</small></h2>
        <p class="part-lead">Read the code, then click or tap. This is the skill you use every day when you review AI-written code.</p>
        <div class="px-grid">${und.map((x) => `<div id="px-${x.id}"></div>`).join("")}</div>` : ""}

      ${tasks.length && chapter.console === "sql" ? `<h2 class="part-title">SQL practice</h2>
        <p class="part-lead">A real database runs in your browser. Write short queries; each task checks your result against the right answer. Tap a table name to peek at its data.</p>
        <div id="terminal"></div>` : ""}
      ${tasks.length && chapter.console !== "sql" ? `<h2 class="part-title">Terminal practice</h2>
        <p class="part-lead">Type real Linux commands. Each task ticks itself when your command works. Short commands are the one thing worth learning by heart.</p>
        <div id="terminal"></div>` : ""}

      ${(chapter.cards || []).length ? `<h2 class="part-title">Interview corner</h2>
        <p class="part-lead">Questions interviewers really ask. Say your answer out loud first, then tap the card.</p>
        <div id="cards"></div>` : ""}

      <h2 class="part-title">Quiz</h2>
      <div class="quiz-grid">${chapter.quiz.map((q, i) => quizHTML(chapter, q, i)).join("")}</div>

      ${challenges.length ? `
        <details class="handson" ${und.length || tasks.length ? "" : "open"}>
          <summary><span>Hands-on coding${und.length || tasks.length ? " (optional)" : ""}</span><small>${passedCh} of ${challenges.length} passed · write real code, tests check it</small></summary>
          <p class="part-lead">Write code in the box and press <b>Run tests</b> (or Ctrl + Enter). Stuck? Use Hint or Solution: reading a solution and understanding it counts too.</p>
          ${subject.data ? `<details class="data"><summary>Show the practice data</summary><pre>${esc(subject.data)}</pre></details>` : ""}
          ${challenges.map((c, i) => challengeHTML(subject, c, i)).join("")}
        </details>` : ""}

      <nav class="pager">
        ${prev ? `<a class="btn ghost" href="#${prev.id}">Lesson ${idx}: ${esc(prev.title)}</a>` : "<span></span>"}
        ${next
          ? `<a class="btn go" href="#${next.id}">Next: Lesson ${idx + 2}, ${esc(next.title)}</a>`
          : nextSubject
            ? `<a class="btn go" href="/learn.html#${nextSubject.id}-1">Next subject: ${esc(nextSubject.name)}</a>`
            : `<a class="btn go" href="/">Back to all subjects</a>`}
      </nav>`;

    if (N()) setupVoice(chapter);
    if (chapter.visual) Visuals.mount($("visual"), chapter.visual, subject.color);
    und.forEach((x) => Practice.mount($("px-" + x.id), x, { done: !!P().c[x.id], onDone: complete, color: subject.color }));
    if (tasks.length) {
      const consoleFn = chapter.console === "sql" ? Practice.sqlConsole : Practice.terminal;
      consoleFn($("terminal"), chapter, { isDone: (id) => !!P().c[id], onDone: complete, color: subject.color });
    }
    if ((chapter.cards || []).length) Practice.cards($("cards"), chapter.cards, subject.color);
    challenges.forEach((c) => setupChallenge(subject, c));
    scrollTo(0, 0);
  }

  // ---------------- voice ----------------
  function setupVoice(chapter) {
    const btn = $("listenBtn"), all = $("voiceAll");
    N().bindControls(btn.parentElement);
    all.checked = N().isOn();
    all.addEventListener("change", () => N().setOn(all.checked));
    addEventListener("narrator-change", () => { if ($("voiceAll")) $("voiceAll").checked = N().isOn(); });
    const label = (on) => {
      btn.setAttribute("aria-pressed", on);
      btn.querySelector("span").textContent = on ? "Stop listening" : "Listen to this lesson";
    };
    // what gets read: title, the one-liner, then each section's heading and text (code is skipped)
    const script = [`Lesson: ${chapter.title}.`, chapter.tldr || "", ...chapter.lesson.map(([h, p]) => `${h}. ${p || ""}`)].join(" ");
    btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") { N().stop(); label(false); return; }
      label(true);
      N().speak(script, () => label(false), "lesson");
    });
    addEventListener("narrator-interrupt", (e) => { if (e.detail === "lesson") label(false); });
  }

  function drawProgress(subject) {
    const st = MP.stats(subject);
    $("subjectBar").style.width = (st.total ? (st.passed / st.total) * 100 : 0) + "%";
    $("subjectStats").textContent = `${st.passed} of ${st.total} activities done`;
  }

  function drawChapterList(subject, current) {
    $("chapterList").innerHTML = subject.chapters.map((ch, i) => {
      const done = MP.chapterDone(ch);
      const req = MP.required(ch);
      const n = req.filter((id) => P().c[id]).length;
      return `<li><a href="#${ch.id}" class="${ch === current ? "on" : ""} ${done ? "done" : ""}">
        <span class="dot">${done ? "✓" : i + 1}</span>
        <span><small>Lesson ${i + 1}</small>${esc(ch.title)}<em>${n}/${req.length} done</em></span>
      </a></li>`;
    }).join("");
  }

  // ---------------- coding challenges (optional) ----------------
  const savedCode = (id) => { try { return localStorage.getItem("code:" + id); } catch { return null; } };

  function challengeHTML(subject, c, i) {
    const passed = P().c[c.id];
    return `
      <article class="ch" id="${c.id}">
        <header class="ch-head">
          <span class="ch-num">Challenge ${i + 1}</span>
          <h3>${esc(c.title)}</h3>
          <span class="ch-state ${passed ? "ok" : ""}" id="st-${c.id}">${passed ? "Passed ✓" : "Not passed yet"}</span>
        </header>
        <p class="task">${c.task}</p>
        <div class="ch-grid">
          <div class="ed-col">
            <label class="sr" for="ed-${c.id}">Your code for ${esc(c.title)}</label>
            <textarea class="editor" id="ed-${c.id}" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
            <div class="ch-btns">
              <button class="btn run" id="run-${c.id}">Run tests</button>
              <button class="btn ghost small" id="hint-${c.id}">Hint</button>
              <button class="btn ghost small" id="sol-${c.id}">Solution</button>
              <button class="btn ghost small" id="reset-${c.id}">Reset code</button>
            </div>
            <p class="hint" id="hintbox-${c.id}" hidden>${esc(c.hint || "")}</p>
            <div class="sol" id="solbox-${c.id}" hidden>
              <p>Here's one way to solve it. Read it line by line, then try it in the editor:</p>
              <div class="code-box"><pre>${colorJS(c.solution)}</pre></div>
              <button class="btn ghost small" id="use-${c.id}">Copy into my editor</button>
            </div>
          </div>
          <div class="out">
            <div class="out-title">Results</div>
            <div class="err" id="err-${c.id}" hidden></div>
            <ul class="tests" id="tests-${c.id}">
              ${c.tests.map(([name]) => `<li><span class="mark wait">•</span><span>${esc(name)}</span></li>`).join("")}
            </ul>
            ${subject.runner === "react" ? `<div class="out-title">Preview</div><div class="preview" id="pv-${c.id}"><p class="muted">Run your code to see it here.</p></div>` : ""}
            <div class="out-title">Console</div>
            <pre class="console" id="log-${c.id}"><span class="muted">console.log output appears here</span></pre>
          </div>
        </div>
      </article>`;
  }

  const fit = (ta) => (ta.rows = Math.min(30, Math.max(8, ta.value.split("\n").length + 1)));

  function setupChallenge(subject, c) {
    const ed = $("ed-" + c.id);
    ed.value = savedCode(c.id) ?? c.starter;
    fit(ed);
    let t;
    ed.addEventListener("input", () => {
      fit(ed);
      clearTimeout(t);
      t = setTimeout(() => { try { localStorage.setItem("code:" + c.id, ed.value); } catch { /* ignore */ } }, 300);
    });
    ed.addEventListener("keydown", (e) => editorKeys(e, ed, () => run(subject, c)));
    $("run-" + c.id).addEventListener("click", () => run(subject, c));
    $("hint-" + c.id).addEventListener("click", () => ($("hintbox-" + c.id).hidden = !$("hintbox-" + c.id).hidden));
    $("sol-" + c.id).addEventListener("click", () => ($("solbox-" + c.id).hidden = !$("solbox-" + c.id).hidden));
    $("reset-" + c.id).addEventListener("click", () => {
      ed.value = c.starter;
      fit(ed);
      try { localStorage.removeItem("code:" + c.id); } catch { /* ignore */ }
      ed.focus();
    });
    $("use-" + c.id).addEventListener("click", () => {
      ed.value = c.solution;
      fit(ed);
      ed.dispatchEvent(new Event("input"));
      ed.focus();
    });
  }

  function editorKeys(e, ed, runIt) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); runIt(); return; }
    const s = ed.selectionStart, en = ed.selectionEnd, v = ed.value;
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      ed.setRangeText("  ", s, en, "end");
      ed.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter" && !e.shiftKey) {
      const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s);
      let indent = line.match(/^\s*/)[0];
      if (/[{([]\s*$/.test(line)) indent += "  ";
      e.preventDefault();
      ed.setRangeText("\n" + indent, s, en, "end");
      ed.dispatchEvent(new Event("input"));
    }
  }

  async function run(subject, c) {
    const btn = $("run-" + c.id), list = $("tests-" + c.id), err = $("err-" + c.id), log = $("log-" + c.id);
    btn.disabled = true;
    btn.textContent = "Running…";
    list.querySelectorAll(".mark").forEach((m) => { m.className = "mark wait"; m.textContent = "•"; });
    const r = await window.runChallenge({
      kind: subject.runner === "react" ? "react" : "worker",
      setup: (subject.setup || "") + "\n" + (c.setup || ""),
      code: $("ed-" + c.id).value,
      tests: c.tests,
      preview: c.preview,
      previewBox: $("pv-" + c.id),
    });
    btn.disabled = false;
    btn.textContent = "Run tests";
    err.hidden = !r.error;
    err.textContent = r.error || "";
    list.innerHTML = c.tests.map(([name], i) => {
      const t = r.results[i];
      const cls = !t ? "wait" : t.pass ? "pass" : "fail";
      return `<li class="${cls}"><span class="mark ${cls}">${!t ? "•" : t.pass ? "✓" : "✗"}</span><span>${esc(name)}${t && !t.pass ? `<small>${esc(t.msg)}</small>` : ""}</span></li>`;
    }).join("");
    log.innerHTML = r.logs.length ? esc(r.logs.join("\n")) : `<span class="muted">(nothing was logged)</span>`;
    const allPass = !r.error && r.results.length === c.tests.length && r.results.every((t) => t.pass);
    const st = $("st-" + c.id);
    if (allPass) {
      st.textContent = "Passed ✓";
      st.className = "ch-state ok";
      $(c.id).classList.add("flash");
      setTimeout(() => $(c.id).classList.remove("flash"), 900);
      complete(c.id);
    } else if (!P().c[c.id]) {
      st.textContent = r.error ? "Error, see results" : `${r.results.filter((t) => t.pass).length} of ${c.tests.length} tests pass`;
      st.className = "ch-state";
    }
  }

  // ---------------- quiz ----------------
  function quizHTML(chapter, q, i) {
    const id = `${chapter.id}-q${i}`;
    const solved = P().q[id];
    return `<div class="q" data-qid="${id}">
      <p>${i + 1}. ${esc(q.q)}</p>
      ${q.a.map((a, j) => `<button data-a="${j}" class="${solved && j === q.c ? "right" : ""}">${esc(a)}</button>`).join("")}
      <p class="why" ${solved ? "" : "hidden"}>${solved ? "Correct! " + esc(q.why) : ""}</p>
    </div>`;
  }
  $("main").addEventListener("click", (e) => {
    const b = e.target.closest(".q button[data-a]");
    if (!b) return;
    const box = b.closest(".q");
    const { chapter } = resolve();
    const q = chapter.quiz[Number(box.dataset.qid.split("-q")[1])];
    const right = Number(b.dataset.a) === q.c;
    b.classList.add(right ? "right" : "wrong");
    const why = box.querySelector(".why");
    why.hidden = false;
    why.textContent = right ? "Correct! " + q.why : "Not quite. Try another answer.";
    if (right) MP.mark("q", box.dataset.qid);
  });

  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".copy");
    if (!b) return;
    const el = $(b.dataset.copy);
    try { await navigator.clipboard.writeText(el.dataset.raw || el.textContent); b.textContent = "Copied!"; }
    catch { b.textContent = "Select and copy"; }
    setTimeout(() => (b.textContent = "Copy"), 1500);
  });

  addEventListener("hashchange", draw);
  draw();
})();
