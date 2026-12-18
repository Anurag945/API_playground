// Lesson page: shows one chapter (lesson, challenges, quiz) chosen by the URL hash, e.g. learn.html#express-3
{
  const $ = (id) => document.getElementById(id);
  const { esc, colorJS } = MP;
  const SUBJECTS = window.SUBJECTS;
  let progress = MP.load();

  // ---------------- routing ----------------
  function resolve() {
    const h = decodeURIComponent(location.hash.slice(1));
    let subject = SUBJECTS.find((s) => s.id === h.split("-")[0]) || SUBJECTS[0];
    let chapter = subject.chapters.find((c) => c.id === h);
    if (!chapter) chapter = MP.stats(subject, progress).next; // "#js" -> next unfinished lesson
    return { subject, chapter };
  }

  function draw() {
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

    $("main").innerHTML = `
      <div class="eyebrow">Lesson ${idx + 1} of ${subject.chapters.length}</div>
      <h2 class="ch-title">${esc(chapter.title)}</h2>

      ${chapter.lesson.map(([h, p, code], i) => `
        <section class="sec">
          <h3>${esc(h)}</h3>
          ${p ? `<p>${p}</p>` : ""}
          ${code ? `<div class="code-box"><button class="copy" data-copy="lc${i}">Copy</button><pre id="lc${i}" data-raw="${esc(code)}">${colorJS(code)}</pre></div>` : ""}
        </section>`).join("")}

      <h2 class="part-title">Practice</h2>
      <p class="part-lead">Write code in the box and press <b>Run tests</b> (or Ctrl + Enter). Your code is saved in this browser as you type.</p>
      ${subject.data ? `<details class="data"><summary>Show the practice data</summary><pre>${esc(subject.data)}</pre></details>` : ""}
      ${chapter.challenges.map((c, i) => challengeHTML(subject, c, i)).join("")}

      <h2 class="part-title">Quiz</h2>
      <div class="quiz-grid">${chapter.quiz.map((q, i) => quizHTML(chapter, q, i)).join("")}</div>

      <nav class="pager">
        ${prev ? `<a class="btn ghost" href="#${prev.id}">Lesson ${idx}: ${esc(prev.title)}</a>` : "<span></span>"}
        ${next
          ? `<a class="btn go" href="#${next.id}">Next: Lesson ${idx + 2}, ${esc(next.title)}</a>`
          : nextSubject
            ? `<a class="btn go" href="/learn.html#${nextSubject.id}-1">Next subject: ${esc(nextSubject.name)}</a>`
            : `<a class="btn go" href="/">Back to all subjects</a>`}
      </nav>`;

    chapter.challenges.forEach((c) => setupChallenge(subject, c));
    scrollTo(0, 0);
  }

  function drawProgress(subject) {
    const st = MP.stats(subject, progress);
    $("subjectBar").style.width = (st.total ? (st.passed / st.total) * 100 : 0) + "%";
    $("subjectStats").textContent = `${st.passed} of ${st.total} challenges passed`;
  }

  function drawChapterList(subject, current) {
    $("chapterList").innerHTML = subject.chapters.map((ch, i) => {
      const done = MP.chapterDone(ch, progress);
      const n = ch.challenges.filter((c) => progress.c[c.id]).length;
      return `<li><a href="#${ch.id}" class="${ch === current ? "on" : ""} ${done ? "done" : ""}">
        <span class="dot">${done ? "✓" : i + 1}</span>
        <span><small>Lesson ${i + 1}</small>${esc(ch.title)}<em>${n}/${ch.challenges.length} challenges</em></span>
      </a></li>`;
    }).join("");
  }

  // ---------------- challenges ----------------
  const savedCode = (id) => { try { return localStorage.getItem("code:" + id); } catch { return null; } };

  function challengeHTML(subject, c, i) {
    const passed = progress.c[c.id];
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
              <p>Try it yourself first! Here's one way to solve it:</p>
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

  function fit(ta) {
    ta.rows = Math.min(30, Math.max(8, ta.value.split("\n").length + 1));
  }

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

  // Tab inserts spaces, Enter keeps the indent, Ctrl/Cmd + Enter runs
  function editorKeys(e, ed, runIt) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runIt();
      return;
    }
    const s = ed.selectionStart, en = ed.selectionEnd, v = ed.value;
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      ed.setRangeText("  ", s, en, "end");
      ed.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter" && !e.shiftKey) {
      const lineStart = v.lastIndexOf("\n", s - 1) + 1;
      const line = v.slice(lineStart, s);
      let indent = line.match(/^\s*/)[0];
      if (/[{([]\s*$/.test(line)) indent += "  ";
      e.preventDefault();
      ed.setRangeText("\n" + indent, s, en, "end");
      ed.dispatchEvent(new Event("input"));
    }
  }

  async function run(subject, c) {
    const btn = $("run-" + c.id);
    const list = $("tests-" + c.id);
    const err = $("err-" + c.id);
    const log = $("log-" + c.id);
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
      const sym = !t ? "•" : t.pass ? "✓" : "✗";
      return `<li class="${cls}"><span class="mark ${cls}">${sym}</span><span>${esc(name)}${t && !t.pass ? `<small>${esc(t.msg)}</small>` : ""}</span></li>`;
    }).join("");
    log.innerHTML = r.logs.length ? esc(r.logs.join("\n")) : `<span class="muted">(nothing was logged)</span>`;

    const allPass = !r.error && r.results.length === c.tests.length && r.results.every((t) => t.pass);
    const st = $("st-" + c.id);
    if (allPass) {
      st.textContent = "Passed ✓";
      st.className = "ch-state ok";
      $(c.id).classList.add("flash");
      setTimeout(() => $(c.id).classList.remove("flash"), 900);
      if (!progress.c[c.id]) {
        progress = MP.load();
        progress.c[c.id] = 1;
        MP.save(progress);
        const { subject: s, chapter } = resolve();
        drawProgress(s);
        drawChapterList(s, chapter);
      }
    } else if (!progress.c[c.id]) {
      const n = r.results.filter((t) => t.pass).length;
      st.textContent = r.error ? "Error, see results" : `${n} of ${c.tests.length} tests pass`;
      st.className = "ch-state";
    }
  }

  // ---------------- quiz ----------------
  function quizHTML(chapter, q, i) {
    const id = `${chapter.id}-q${i}`;
    const solved = progress.q[id];
    return `<div class="q" data-qid="${id}" data-c="${q.c}">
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
    if (right) {
      progress = MP.load();
      progress.q[box.dataset.qid] = 1;
      MP.save(progress);
    }
  });

  // copy buttons on lesson code
  document.addEventListener("click", async (e) => {
    const b = e.target.closest(".copy");
    if (!b) return;
    const el = $(b.dataset.copy);
    try {
      await navigator.clipboard.writeText(el.dataset.raw || el.textContent);
      b.textContent = "Copied!";
    } catch {
      b.textContent = "Select and copy";
    }
    setTimeout(() => (b.textContent = "Copy"), 1500);
  });

  addEventListener("hashchange", draw);
  draw();
}
