// "Understand, don't type" exercises, the Linux terminal simulator, and interview cards.
//   Practice.mount(el, exercise, { done, onDone, color })
//   Practice.terminal(el, chapter, { isDone(id), onDone(id) })
//   Practice.cards(el, cards)
//   Practice.Shell  (used by the self-test too)
window.Practice = (function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const color = (code) => (window.MP ? MP.colorJS(code) : esc(code));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.length > 1 && a.every((x, i) => x === arr[i])) return shuffle(arr);
    return a;
  };
  const KIND = {
    predict: "Predict the output",
    bug: "Find the bug",
    arrange: "Put the code in order",
    blank: "Fill the blanks",
    match: "Match the pairs",
    sim: "Simulation",
  };

  function frame(el, ex, opts, body) {
    el.innerHTML = `
      <article class="px ${opts.done ? "solved" : ""}" style="--pc:${opts.color || "#2f6bff"}">
        <header class="px-head"><span class="px-kind">${KIND[ex.kind]}</span><span class="px-state">${opts.done ? "Done ✓" : ""}</span></header>
        <p class="px-q">${ex.q || ""}</p>
        <div class="px-body">${body}</div>
        <div class="px-fb" aria-live="polite"></div>
        <div class="px-btns"></div>
      </article>`;
    const card = el.querySelector(".px");
    const fb = el.querySelector(".px-fb");
    const btns = el.querySelector(".px-btns");
    return {
      card, fb, btns,
      win(msg) {
        card.classList.add("solved", "pop");
        setTimeout(() => card.classList.remove("pop"), 700);
        el.querySelector(".px-state").textContent = "Done ✓";
        fb.className = "px-fb good";
        fb.innerHTML = msg;
        // read the explanation aloud (without the code block) when the voice is on
        if (window.Narrator && window.Narrator.isOn()) window.Narrator.speak(msg.split("<pre")[0], null, "feedback");
        opts.onDone && opts.onDone(ex.id);
      },
      miss(msg) {
        fb.className = "px-fb bad";
        fb.innerHTML = msg;
        card.classList.remove("shake");
        card.offsetWidth;
        card.classList.add("shake");
      },
    };
  }

  // ---------- predict: read code, pick what it prints ----------
  function predict(el, ex, opts) {
    const ui = frame(el, { ...ex, q: ex.q || "What does this code print?" }, opts, `
      <pre class="px-code">${color(ex.code)}</pre>
      <div class="px-opts">${ex.options.map((o, i) => `<button type="button" data-o="${i}"><code>${esc(o)}</code></button>`).join("")}</div>`);
    let wrong = 0;
    ui.card.querySelector(".px-opts").addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]");
      if (!b || ui.card.classList.contains("locked")) return;
      if (Number(b.dataset.o) === ex.answer) {
        b.classList.add("right");
        ui.card.classList.add("locked");
        ui.win("Correct! " + ex.why);
      } else {
        b.classList.add("wrong");
        wrong++;
        ui.miss(wrong >= 2 ? `Not quite. Hint: ${ex.why}` : "Not quite. Read it line by line and try again.");
      }
    });
  }

  // ---------- bug: click the broken line ----------
  function bug(el, ex, opts) {
    const lines = ex.code.split("\n");
    const ui = frame(el, { ...ex, q: ex.q || "One line has a bug. Click it." }, opts, `
      <div class="px-lines">${lines.map((l, i) => `<button type="button" class="px-line" data-l="${i + 1}"><span>${i + 1}</span><code>${color(l) || "&nbsp;"}</code></button>`).join("")}</div>`);
    ui.card.querySelector(".px-lines").addEventListener("click", (e) => {
      const b = e.target.closest("[data-l]");
      if (!b || ui.card.classList.contains("locked")) return;
      if (Number(b.dataset.l) === ex.line) {
        b.classList.add("right");
        ui.card.classList.add("locked");
        ui.win(`Found it! ${ex.why}${ex.fix ? `<pre class="px-fix"><span>Fixed:</span>\n${color(ex.fix)}</pre>` : ""}`);
      } else {
        b.classList.add("wrong");
        setTimeout(() => b.classList.remove("wrong"), 700);
        ui.miss("That line is fine. Look for the one that breaks the rule from the lesson.");
      }
    });
  }

  // ---------- arrange: tap pieces into the right order ----------
  function arrange(el, ex, opts) {
    const pieces = (ex.lines.concat(ex.extra || [])).map((t, i) => ({ t, k: i }));
    let pool = shuffle(pieces), answer = [];
    const ui = frame(el, { ...ex, q: ex.q || "Tap the pieces in the right order." }, opts, `
      <div class="px-arr">
        <div><div class="px-sub">Your code</div><ol class="px-ans"></ol></div>
        <div><div class="px-sub">Pieces (tap to add)</div><div class="px-pool"></div></div>
      </div>`);
    const ansEl = ui.card.querySelector(".px-ans");
    const poolEl = ui.card.querySelector(".px-pool");
    function draw(marks = []) {
      // show each placed line with the indentation that position needs
      ansEl.innerHTML = answer.map((p, i) => `<li><button type="button" class="px-piece ${marks[i] || ""}" data-a="${i}"><code>${color(((ex.lines[i] || "").match(/^\s*/)[0]) + p.t.trim())}</code></button></li>`).join("") || `<li class="px-empty">Tap pieces below to build the code here</li>`;
      poolEl.innerHTML = pool.map((p, i) => `<button type="button" class="px-piece" data-p="${i}"><code>${color(p.t.trim())}</code></button>`).join("") || `<span class="px-empty">All pieces used. Press Check.</span>`;
    }
    ui.card.addEventListener("click", (e) => {
      if (ui.card.classList.contains("locked")) return;
      const a = e.target.closest("[data-a]"), p = e.target.closest("[data-p]");
      if (p) { answer.push(pool.splice(Number(p.dataset.p), 1)[0]); draw(); }
      else if (a) { pool.push(answer.splice(Number(a.dataset.a), 1)[0]); draw(); }
    });
    ui.btns.innerHTML = `<button type="button" class="btn run small" data-b="check">Check</button><button type="button" class="btn ghost small" data-b="reset">Start over</button>`;
    ui.btns.addEventListener("click", (e) => {
      const b = e.target.closest("[data-b]");
      if (!b || ui.card.classList.contains("locked")) return;
      if (b.dataset.b === "reset") { pool = shuffle(pieces); answer = []; ui.fb.textContent = ""; draw(); return; }
      const want = ex.lines;
      const marks = answer.map((p, i) => (want[i] !== undefined && p.t.trim() === want[i].trim() ? "ok" : "no"));
      if (answer.length === want.length && marks.every((m) => m === "ok")) {
        draw(marks);
        ui.card.classList.add("locked");
        ui.win("Perfect order! " + (ex.why || ""));
      } else {
        draw(marks);
        const right = marks.filter((m) => m === "ok").length;
        ui.miss(answer.length < want.length
          ? `You've placed ${answer.length} of ${want.length} lines. ${right} are in the right spot so far.`
          : `${right} of ${want.length} lines are in the right spot (green). Tap a red one to send it back.`);
      }
    });
    draw();
  }

  // ---------- blank: choose the missing words ----------
  function blank(el, ex, opts) {
    let n = 0;
    const html = esc(ex.code).replace(/\[\[(\d+)\]\]/g, (_, k) => {
      const b = ex.blanks[Number(k)];
      n++;
      return `<select class="px-sel" data-b="${k}" aria-label="Blank ${Number(k) + 1}"><option value="">?</option>${b.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`;
    });
    const ui = frame(el, { ...ex, q: ex.q || "Pick the missing pieces." }, opts, `<pre class="px-code">${html}</pre>`);
    ui.btns.innerHTML = `<button type="button" class="btn run small">Check</button>`;
    ui.btns.querySelector("button").addEventListener("click", () => {
      if (ui.card.classList.contains("locked")) return;
      const sels = [...ui.card.querySelectorAll(".px-sel")];
      let ok = 0;
      sels.forEach((s) => {
        const good = s.value === ex.blanks[Number(s.dataset.b)].answer;
        s.classList.toggle("ok", good);
        s.classList.toggle("no", !good);
        if (good) ok++;
      });
      if (ok === sels.length) { ui.card.classList.add("locked"); ui.win("All correct! " + (ex.why || "")); }
      else ui.miss(`${ok} of ${sels.length} right. Change the red ones.`);
    });
  }

  // ---------- match: tap a left item, then its partner ----------
  function match(el, ex, opts) {
    const left = ex.pairs.map((p, i) => ({ t: p[0], k: i }));
    const right = shuffle(ex.pairs.map((p, i) => ({ t: p[1], k: i })));
    const ui = frame(el, { ...ex, q: ex.q || "Tap an item on the left, then its match on the right." }, opts, `
      <div class="px-match">
        <div class="px-col">${left.map((x) => `<button type="button" class="px-m" data-side="l" data-k="${x.k}">${esc(x.t)}</button>`).join("")}</div>
        <div class="px-col">${right.map((x) => `<button type="button" class="px-m" data-side="r" data-k="${x.k}">${esc(x.t)}</button>`).join("")}</div>
      </div>`);
    let pick = null, matched = 0;
    ui.card.querySelector(".px-match").addEventListener("click", (e) => {
      const b = e.target.closest(".px-m");
      if (!b || b.classList.contains("done") || ui.card.classList.contains("locked")) return;
      if (b.dataset.side === "l") {
        ui.card.querySelectorAll('.px-m[data-side="l"]').forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        pick = b;
        return;
      }
      if (!pick) { ui.miss("First tap an item on the left."); return; }
      if (pick.dataset.k === b.dataset.k) {
        matched++;
        const hue = ["#00b37a", "#2f6bff", "#ff8a00", "#ff5d8f", "#22c3e6", "#9b6bff", "#d4a300", "#ff3b5c"][matched % 8];
        [pick, b].forEach((x) => { x.classList.remove("sel"); x.classList.add("done"); x.style.setProperty("--mc", hue); });
        pick = null;
        ui.fb.textContent = "";
        if (matched === ex.pairs.length) { ui.card.classList.add("locked"); ui.win("All matched! " + (ex.why || "")); }
      } else {
        b.classList.add("wrong");
        setTimeout(() => b.classList.remove("wrong"), 600);
        ui.miss("Not a pair. Try another.");
      }
    });
  }

  // ---------- sim: make decisions step by step, then watch it run ----------
  function sim(el, ex, opts) {
    const ui = frame(el, { ...ex, q: ex.q || ex.title || "" }, opts, `<div class="px-sim"><div class="px-steps"></div><div class="px-stage"></div><div class="px-vis"></div></div>`);
    const stepsEl = ui.card.querySelector(".px-steps");
    const stage = ui.card.querySelector(".px-stage");
    let k = 0;
    function draw() {
      stepsEl.innerHTML = ex.steps.map((s, i) => `<span class="${i < k ? "ok" : i === k ? "now" : ""}">${i + 1}. ${esc(s.short || "Step")}</span>`).join("");
      if (k >= ex.steps.length) {
        stage.innerHTML = `<p class="px-done">${ex.finish || "All set!"}</p>`;
        if (ex.visual && window.Visuals) Visuals.mount(ui.card.querySelector(".px-vis"), ex.visual, opts.color);
        if (!ui.card.classList.contains("locked")) { ui.card.classList.add("locked"); ui.win(ex.why || "Simulation complete!"); }
        return;
      }
      const s = ex.steps[k];
      stage.innerHTML = `<p class="px-sq">${s.q}</p><div class="px-opts">${s.options.map((o, i) => `<button type="button" data-o="${i}">${esc(o.t)}</button>`).join("")}</div><p class="px-why" aria-live="polite"></p>`;
    }
    stage.addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]");
      if (b) {
        const o = ex.steps[k].options[Number(b.dataset.o)];
        const why = stage.querySelector(".px-why");
        if (o.ok) {
          b.classList.add("right");
          stage.querySelectorAll("[data-o]").forEach((x) => (x.disabled = true));
          why.className = "px-why good";
          why.innerHTML = `${esc(o.why || "Right.")} <button type="button" class="btn run small" data-next="1">${k === ex.steps.length - 1 ? "Finish" : "Next step"}</button>`;
        } else {
          b.classList.add("wrong");
          why.className = "px-why bad";
          why.textContent = o.why || "Not the best choice. Try another.";
        }
      }
      if (e.target.closest("[data-next]")) { k++; draw(); }
    });
    if (opts.done) k = ex.steps.length;
    draw();
  }

  function mount(el, ex, opts = {}) {
    const fn = { predict, bug, arrange, blank, match, sim }[ex.kind];
    if (!fn) { el.textContent = "Unknown exercise: " + ex.kind; return; }
    fn(el, ex, opts);
  }

  // ================= Interview cards =================
  function cards(el, list, accent) {
    el.innerHTML = `<div class="icards" style="--pc:${accent || "#2f6bff"}">${list.map((c, i) => `
      <button type="button" class="icard" aria-pressed="false" data-i="${i}">
        <span class="icard-in">
          <span class="icard-f"><small>Interview question</small>${esc(c.q)}<em>Tap to see a good answer</em></span>
          <span class="icard-b"><small>Say something like</small>${esc(c.a)}</span>
        </span>
      </button>`).join("")}</div>`;
    el.addEventListener("click", (e) => {
      const b = e.target.closest(".icard");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", on);
      const N = window.Narrator;
      if (N && N.isOn()) on ? N.speak(list[Number(b.dataset.i)].a, null, "card") : N.stop();
    });
  }

  // ================= Linux shell simulator =================
  const MODES = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
  class Shell {
    constructor(init = {}) {
      this.user = "student";
      this.home = "/home/student";
      this.root = { type: "dir", children: {}, mode: "rwxr-xr-x" };
      this.mkdirp(this.home);
      Object.entries(init.files || {}).forEach(([p, content]) => {
        if (p.endsWith("/")) this.mkdirp(p);
        else { this.mkdirp(p.slice(0, p.lastIndexOf("/")) || "/"); this.parentOf(p).children[this.base(p)] = { type: "file", content: content || "", mode: "rw-r--r--" }; }
      });
      this.cwd = init.cwd || this.home;
      this.prev = this.cwd;
      this.history = [];
      this.procs = (init.procs || [{ pid: 1201, cmd: "node server.js" }, { pid: 1388, cmd: "nginx: worker process" }, { pid: 1450, cmd: "mongod --port 27017" }]).map((p) => ({ ...p }));
      this.lastCmd = "";
      this.lastOut = "";
      this.lastOk = true;
    }
    // ---- paths ----
    norm(p) {
      if (!p || p === "~") p = this.home;
      else if (p.startsWith("~/")) p = this.home + p.slice(1);
      else if (p === "-") p = this.prev;
      const abs = p.startsWith("/") ? p : (this.cwd === "/" ? "" : this.cwd) + "/" + p;
      const out = [];
      abs.split("/").forEach((s) => { if (!s || s === ".") return; if (s === "..") out.pop(); else out.push(s); });
      return "/" + out.join("/");
    }
    base(p) { const n = this.norm(p); return n.slice(n.lastIndexOf("/") + 1); }
    node(p) {
      const n = this.norm(p);
      if (n === "/") return this.root;
      let cur = this.root;
      for (const s of n.slice(1).split("/")) { if (!cur || cur.type !== "dir") return null; cur = cur.children[s]; }
      return cur || null;
    }
    parentOf(p) { const n = this.norm(p); return this.node(n.slice(0, n.lastIndexOf("/")) || "/"); }
    mkdirp(p) {
      let cur = this.root;
      for (const s of this.norm(p).slice(1).split("/").filter(Boolean)) {
        if (!cur.children[s]) cur.children[s] = { type: "dir", children: {}, mode: "rwxr-xr-x" };
        cur = cur.children[s];
        if (cur.type !== "dir") throw new Error(`${s}: Not a directory`);
      }
      return cur;
    }
    // ---- helpers for task checks ----
    isDir(p) { const n = this.node(p); return !!n && n.type === "dir"; }
    isFile(p) { const n = this.node(p); return !!n && n.type === "file"; }
    exists(p) { return !!this.node(p); }
    read(p) { const n = this.node(p); return n && n.type === "file" ? n.content : null; }
    mode(p) { const n = this.node(p); return n ? n.mode : null; }
    ran(re) { return this.history.some((h) => (re instanceof RegExp ? re.test(h) : h.trim() === re)); }
    display(p) { const n = this.norm(p); return n === this.home ? "~" : n.startsWith(this.home + "/") ? "~" + n.slice(this.home.length) : n; }

    // ---- parsing ----
    tokens(s) {
      const out = [];
      let cur = "", q = null, has = false;
      for (const ch of s) {
        if (q) { if (ch === q) q = null; else cur += ch; continue; }
        if (ch === '"' || ch === "'") { q = ch; has = true; continue; }
        if (/\s/.test(ch)) { if (cur || has) out.push(cur); cur = ""; has = false; continue; }
        cur += ch;
      }
      if (cur || has) out.push(cur);
      return out;
    }
    run(line) {
      line = line.trim();
      if (!line) return { out: "" };
      this.history.push(line);
      this.lastCmd = line;
      let out = "", ok = true, clear = false;
      try {
        let redirect = null;
        const m = line.match(/^(.*?)\s*(>>?)\s*([^\s>]+)\s*$/);
        let pipeline = line;
        if (m && !/['"][^'"]*>[^'"]*['"]\s*$/.test(line)) { pipeline = m[1]; redirect = { append: m[2] === ">>", file: m[3] }; }
        let input = null;
        for (const part of pipeline.split("|").map((x) => x.trim())) {
          const [cmd, ...args] = this.tokens(part);
          if (cmd === "clear") { clear = true; input = ""; continue; }
          input = this.exec(cmd, args, input);
        }
        out = input || "";
        if (redirect) {
          const target = this.norm(redirect.file);
          const parent = this.parentOf(target);
          if (!parent || parent.type !== "dir") throw new Error(`${redirect.file}: No such file or directory`);
          const ex = this.node(target);
          if (ex && ex.type === "dir") throw new Error(`${redirect.file}: Is a directory`);
          const text = out.endsWith("\n") || !out ? out : out + "\n";
          if (ex && redirect.append) ex.content += text;
          else parent.children[this.base(target)] = { type: "file", content: text, mode: ex ? ex.mode : "rw-r--r--" };
          out = "";
        }
      } catch (e) {
        ok = false;
        out = e.message;
      }
      this.lastOut = out;
      this.lastOk = ok;
      return { out: out.replace(/\n$/, ""), ok, clear };
    }
    need(args, n, usage) { if (args.length < n) throw new Error("usage: " + usage); }
    flags(args) {
      const f = new Set(), rest = [];
      args.forEach((a) => (a.startsWith("-") && a.length > 1 && !/^-\d+$/.test(a) ? [...a.slice(1)].forEach((c) => f.add(c)) : rest.push(a)));
      return { f, rest };
    }
    fileText(p) {
      const n = this.node(p);
      if (!n) throw new Error(`${p}: No such file or directory`);
      if (n.type === "dir") throw new Error(`${p}: Is a directory`);
      return n.content;
    }
    exec(cmd, args, input) {
      const C = this.commands[cmd];
      if (!C) throw new Error(`${cmd}: command not found${/^(nano|vim|vi|code)$/.test(cmd) ? ". Text editors aren't available here. Use: echo \"text\" > file" : ". Type help to see what works."}`);
      return C.call(this, args, input);
    }
  }
  const lines = (s) => (s || "").replace(/\n$/, "").split("\n").filter((x, i, a) => !(x === "" && i === a.length - 1));
  Shell.prototype.commands = {
    help() {
      return "Commands you can use here:\n  pwd  ls  cd  mkdir  touch  cat  echo  cp  mv  rm  rmdir  tree\n  head  tail  wc  grep  sort  uniq  find  chmod  ps  kill  whoami\n  date  uname  df  free  history  clear  man\nPipes (|) and redirects (> and >>) work too.";
    },
    pwd() { return this.cwd + "\n"; },
    whoami() { return this.user + "\n"; },
    date() { return "Fri Dec 18 10:30:00 UTC 2026\n"; },
    uname(args) { return args.includes("-a") ? "Linux practice-box 6.8.0-generic #1 SMP x86_64 GNU/Linux\n" : "Linux\n"; },
    df() { return "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        30G   12G   18G  40% /\n"; },
    free() { return "               total        used        free\nMem:           3.8Gi       1.2Gi       2.6Gi\n"; },
    history() { return this.history.map((h, i) => `  ${i + 1}  ${h}`).join("\n") + "\n"; },
    echo(args) { return args.join(" ") + "\n"; },
    man(args) {
      const m = { ls: "list files", cd: "change directory", pwd: "print working directory", mkdir: "make directories (-p: parents too)", touch: "create an empty file", cat: "print file contents", cp: "copy (-r for folders)", mv: "move or rename", rm: "remove (-r folders, -f force)", grep: "search text (-i ignore case, -n line numbers, -c count, -v invert)", chmod: "change permissions, e.g. 755 or +x", head: "first lines (-n N)", tail: "last lines (-n N)", wc: "count lines/words (-l lines)", ps: "list processes", kill: "stop a process by PID", find: "find files: find . -name \"*.log\"" };
      return (m[args[0]] ? `${args[0]}: ${m[args[0]]}` : "No manual entry. Try: man ls") + "\n";
    },
    ls(args) {
      const { f, rest } = this.flags(args);
      const targets = rest.length ? rest : ["."];
      return targets.map((t) => {
        const n = this.node(t);
        if (!n) throw new Error(`ls: cannot access '${t}': No such file or directory`);
        const entries = n.type === "file" ? [[this.base(t), n]] : Object.entries(n.children).filter(([k]) => f.has("a") || !k.startsWith(".")).sort(([a], [b]) => a.localeCompare(b));
        if (f.has("l")) return entries.map(([k, v]) => `${v.type === "dir" ? "d" : "-"}${v.mode}  student  ${String(v.type === "dir" ? 4096 : v.content.length).padStart(5)}  ${k}${v.type === "dir" ? "/" : ""}`).join("\n");
        return entries.map(([k, v]) => k + (v.type === "dir" ? "/" : "")).join("  ");
      }).join("\n") + "\n";
    },
    tree(args) {
      const start = args[0] || ".";
      const n = this.node(start);
      if (!n || n.type !== "dir") throw new Error(`tree: ${start}: not a folder`);
      const out = [start === "." ? "." : start];
      const walk = (d, pre) => {
        const e = Object.entries(d.children).sort(([a], [b]) => a.localeCompare(b));
        e.forEach(([k, v], i) => {
          const last = i === e.length - 1;
          out.push(pre + (last ? "└── " : "├── ") + k + (v.type === "dir" ? "/" : ""));
          if (v.type === "dir") walk(v, pre + (last ? "    " : "│   "));
        });
      };
      walk(n, "");
      return out.join("\n") + "\n";
    },
    cd(args) {
      const target = this.norm(args[0] || "~");
      const n = this.node(target);
      if (!n) throw new Error(`cd: ${args[0]}: No such file or directory`);
      if (n.type !== "dir") throw new Error(`cd: ${args[0]}: Not a directory`);
      this.prev = this.cwd;
      this.cwd = target;
      return "";
    },
    mkdir(args) {
      const { f, rest } = this.flags(args);
      this.need(rest, 1, "mkdir [-p] folder");
      rest.forEach((p) => {
        if (this.exists(p)) throw new Error(`mkdir: cannot create directory '${p}': File exists`);
        const parent = this.parentOf(p);
        if (!f.has("p") && (!parent || parent.type !== "dir")) throw new Error(`mkdir: cannot create directory '${p}': No such file or directory (use -p)`);
        this.mkdirp(p);
      });
      return "";
    },
    touch(args) {
      this.need(args, 1, "touch file");
      args.forEach((p) => {
        if (this.exists(p)) return;
        const parent = this.parentOf(p);
        if (!parent || parent.type !== "dir") throw new Error(`touch: cannot touch '${p}': No such file or directory`);
        parent.children[this.base(p)] = { type: "file", content: "", mode: "rw-r--r--" };
      });
      return "";
    },
    cat(args, input) {
      if (!args.length) return input || "";
      return args.map((p) => this.fileText(p)).join("");
    },
    rm(args) {
      const { f, rest } = this.flags(args);
      this.need(rest, 1, "rm [-r] path");
      rest.forEach((p) => {
        const n = this.node(p);
        if (!n) { if (f.has("f")) return; throw new Error(`rm: cannot remove '${p}': No such file or directory`); }
        if (n.type === "dir" && !f.has("r") && !f.has("R")) throw new Error(`rm: cannot remove '${p}': Is a directory (use rm -r)`);
        if (this.norm(p) === "/" || this.norm(p) === this.home) throw new Error("rm: refusing to remove that (nice try!)");
        delete this.parentOf(p).children[this.base(p)];
      });
      return "";
    },
    rmdir(args) {
      this.need(args, 1, "rmdir folder");
      args.forEach((p) => {
        const n = this.node(p);
        if (!n || n.type !== "dir") throw new Error(`rmdir: failed to remove '${p}': Not a directory`);
        if (Object.keys(n.children).length) throw new Error(`rmdir: failed to remove '${p}': Directory not empty`);
        delete this.parentOf(p).children[this.base(p)];
      });
      return "";
    },
    cp(args) {
      const { f, rest } = this.flags(args);
      this.need(rest, 2, "cp [-r] source destination");
      const [src, dst] = rest;
      const n = this.node(src);
      if (!n) throw new Error(`cp: cannot stat '${src}': No such file or directory`);
      if (n.type === "dir" && !f.has("r") && !f.has("R")) throw new Error(`cp: -r not specified; omitting directory '${src}'`);
      const d = this.node(dst);
      const copy = JSON.parse(JSON.stringify(n));
      if (d && d.type === "dir") d.children[this.base(src)] = copy;
      else {
        const parent = this.parentOf(dst);
        if (!parent || parent.type !== "dir") throw new Error(`cp: cannot create '${dst}': No such file or directory`);
        parent.children[this.base(dst)] = copy;
      }
      return "";
    },
    mv(args) {
      this.need(args, 2, "mv source destination");
      const [src, dst] = args;
      const n = this.node(src);
      if (!n) throw new Error(`mv: cannot stat '${src}': No such file or directory`);
      const d = this.node(dst);
      if (d && d.type === "dir") d.children[this.base(src)] = n;
      else {
        const parent = this.parentOf(dst);
        if (!parent || parent.type !== "dir") throw new Error(`mv: cannot move to '${dst}': No such file or directory`);
        parent.children[this.base(dst)] = n;
      }
      delete this.parentOf(src).children[this.base(src)];
      return "";
    },
    head(args, input) {
      let n = 10;
      const rest = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === "-n") n = Number(args[++i]);
        else if (/^-\d+$/.test(args[i])) n = Number(args[i].slice(1));
        else rest.push(args[i]);
      }
      const text = rest.length ? this.fileText(rest[0]) : input || "";
      return lines(text).slice(0, n).join("\n") + "\n";
    },
    tail(args, input) {
      let n = 10;
      const rest = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === "-n") n = Number(args[++i]);
        else if (/^-\d+$/.test(args[i])) n = Number(args[i].slice(1));
        else if (args[i] !== "-f") rest.push(args[i]);
      }
      const text = rest.length ? this.fileText(rest[0]) : input || "";
      return lines(text).slice(-n).join("\n") + "\n";
    },
    wc(args, input) {
      const { f, rest } = this.flags(args);
      const text = rest.length ? this.fileText(rest[0]) : input || "";
      const l = lines(text).length, w = text.split(/\s+/).filter(Boolean).length, c = text.length;
      const name = rest[0] ? " " + rest[0] : "";
      if (f.has("l")) return `${l}${name}\n`;
      if (f.has("w")) return `${w}${name}\n`;
      if (f.has("c")) return `${c}${name}\n`;
      return `  ${l}  ${w}  ${c}${name}\n`;
    },
    grep(args, input) {
      const { f, rest } = this.flags(args);
      this.need(rest, 1, "grep [-i -n -c -v] pattern [file]");
      const [pat, file] = rest;
      let re;
      try { re = new RegExp(pat, f.has("i") ? "i" : ""); } catch { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f.has("i") ? "i" : ""); }
      const text = file ? this.fileText(file) : input || "";
      const hits = lines(text).map((l, i) => [l, i + 1]).filter(([l]) => re.test(l) !== f.has("v"));
      if (f.has("c")) return hits.length + "\n";
      return hits.map(([l, i]) => (f.has("n") ? `${i}:${l}` : l)).join("\n") + (hits.length ? "\n" : "");
    },
    sort(args, input) {
      const { f, rest } = this.flags(args);
      const text = rest.length ? this.fileText(rest[0]) : input || "";
      const out = lines(text).sort(f.has("n") ? (a, b) => parseFloat(a) - parseFloat(b) : undefined);
      if (f.has("r")) out.reverse();
      return out.join("\n") + "\n";
    },
    uniq(args, input) {
      const { f, rest } = this.flags(args);
      const ls = lines(rest.length ? this.fileText(rest[0]) : input || "");
      const out = [];
      ls.forEach((l) => { if (out.length && out[out.length - 1][0] === l) out[out.length - 1][1]++; else out.push([l, 1]); });
      return out.map(([l, n]) => (f.has("c") ? `${String(n).padStart(4)} ${l}` : l)).join("\n") + "\n";
    },
    find(args) {
      const start = args[0] && !args[0].startsWith("-") ? args[0] : ".";
      const nameI = args.indexOf("-name"), typeI = args.indexOf("-type");
      const pat = nameI >= 0 ? new RegExp("^" + args[nameI + 1].replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$") : null;
      const type = typeI >= 0 ? args[typeI + 1] : null;
      const n = this.node(start);
      if (!n) throw new Error(`find: '${start}': No such file or directory`);
      const out = [];
      const walk = (node, p) => {
        Object.entries(node.children || {}).sort(([a], [b]) => a.localeCompare(b)).forEach(([k, v]) => {
          const path = p + "/" + k;
          if ((!pat || pat.test(k)) && (!type || (type === "d") === (v.type === "dir"))) out.push(path);
          if (v.type === "dir") walk(v, path);
        });
      };
      walk(n, start.replace(/\/$/, ""));
      return out.join("\n") + (out.length ? "\n" : "");
    },
    chmod(args) {
      this.need(args, 2, "chmod 755 file  or  chmod +x file");
      const [m, ...files] = args;
      files.forEach((p) => {
        const n = this.node(p);
        if (!n) throw new Error(`chmod: cannot access '${p}': No such file or directory`);
        if (/^[0-7]{3}$/.test(m)) n.mode = [...m].map((d) => MODES[d]).join("");
        else {
          const mm = m.match(/^([ugoa]*)([+-])([rwx]+)$/);
          if (!mm) throw new Error(`chmod: invalid mode: '${m}'`);
          const who = mm[1] && mm[1] !== "a" ? mm[1] : "ugo";
          const arr = [...n.mode];
          [..."ugo"].forEach((w, wi) => {
            if (!who.includes(w)) return;
            [..."rwx"].forEach((perm, pi) => { if (mm[3].includes(perm)) arr[wi * 3 + pi] = mm[2] === "+" ? perm : "-"; });
          });
          n.mode = arr.join("");
        }
      });
      return "";
    },
    ps() {
      return "  PID CMD\n" + this.procs.map((p) => `${String(p.pid).padStart(5)} ${p.cmd}`).join("\n") + "\n";
    },
    kill(args) {
      const pid = Number(args.filter((a) => !a.startsWith("-"))[0]);
      const i = this.procs.findIndex((p) => p.pid === pid);
      if (i === -1) throw new Error(`kill: (${args[0]}) - No such process`);
      this.procs.splice(i, 1);
      return "";
    },
    sudo(args) {
      if (!args.length) throw new Error("usage: sudo command");
      return this.exec(args[0], args.slice(1), null);
    },
    exit() { return "(This practice terminal stays open. Close the tab to leave.)\n"; },
  };

  function terminal(el, ch, opts) {
    const tasks = ch.tasks;
    const fresh = () => {
      const sh = new Shell(ch.shell || {});
      tasks.forEach((t) => { if (opts.isDone(t.id)) t.solution.split("\n").forEach((c) => sh.run(c)); });
      sh.history = [];
      return sh;
    };
    let sh = fresh();
    el.innerHTML = `
      <div class="lx" style="--pc:${opts.color || "#00b37a"}">
        <div class="lx-tasks"><div class="px-sub">Your tasks</div><ol class="lx-list"></ol>
          <div class="lx-help"><button type="button" class="btn ghost small" data-t="hint">Hint</button><button type="button" class="btn ghost small" data-t="show">Show command</button><button type="button" class="btn ghost small" data-t="reset">Reset terminal</button></div>
          <p class="lx-tip"></p>
        </div>
        <div class="lx-term" tabindex="-1">
          <div class="tbar"><i></i><i></i><i></i><span>practice terminal (type help)</span></div>
          <pre class="lx-screen" aria-live="polite"></pre>
          <label class="lx-line"><span class="lx-prompt"></span><input class="lx-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command"></label>
        </div>
      </div>`;
    const screen = el.querySelector(".lx-screen");
    const input = el.querySelector(".lx-in");
    const promptEl = el.querySelector(".lx-prompt");
    const list = el.querySelector(".lx-list");
    const tip = el.querySelector(".lx-tip");
    let hist = [], hi = 0;
    const current = () => tasks.find((t) => !opts.isDone(t.id));
    const promptText = () => `student@practice:${sh.display(sh.cwd)}$`;
    function drawTasks() {
      const cur = current();
      list.innerHTML = tasks.map((t) => `<li class="${opts.isDone(t.id) ? "ok" : t === cur ? "now" : ""}"><span class="lx-dot">${opts.isDone(t.id) ? "✓" : ""}</span><span>${t.text}</span></li>`).join("");
      promptEl.textContent = promptText();
      if (!cur) tip.innerHTML = "<b>All tasks done!</b> Keep practising freely in the terminal.";
    }
    function print(html) { screen.insertAdjacentHTML("beforeend", html); screen.scrollTop = screen.scrollHeight; }
    print(`<span class="to">Welcome! This is a practice Linux terminal. Your files are pretend, so nothing can break.\nType a command and press Enter. Arrow Up repeats, Tab completes names.\n</span>`);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const cmd = input.value;
        input.value = "";
        if (cmd.trim()) { hist.push(cmd); hi = hist.length; }
        const before = promptText();
        const r = sh.run(cmd);
        if (r.clear) screen.innerHTML = "";
        else print(`<span class="tp">${esc(before)}</span> ${esc(cmd)}\n${r.out ? `<span class="${r.ok ? "to" : "terr"}">${esc(r.out)}</span>\n` : ""}`);
        const cur = current();
        if (cur && r.ok !== false && cmd.trim()) {
          let pass = false;
          try { pass = !!cur.check(sh); } catch { pass = false; }
          if (pass) {
            opts.onDone(cur.id);
            print(`<span class="tok">✓ Task done: ${esc(cur.text.replace(/<[^>]+>/g, ""))}</span>\n`);
            tip.textContent = "";
          }
        }
        drawTasks();
      } else if (e.key === "ArrowUp") {
        if (hi > 0) { hi--; input.value = hist[hi]; }
        e.preventDefault();
      } else if (e.key === "ArrowDown") {
        if (hi < hist.length) { hi++; input.value = hist[hi] || ""; }
        e.preventDefault();
      } else if (e.key === "Tab") {
        e.preventDefault();
        const parts = input.value.split(" ");
        const word = parts.pop();
        const dir = word.includes("/") ? word.slice(0, word.lastIndexOf("/") + 1) : "";
        const n = sh.node(dir || ".");
        if (n && n.type === "dir") {
          const opt = Object.keys(n.children).filter((k) => k.startsWith(word.slice(dir.length)));
          if (opt.length === 1) input.value = [...parts, dir + opt[0] + (n.children[opt[0]].type === "dir" ? "/" : "")].join(" ");
        }
      }
    });
    el.querySelector(".lx-term").addEventListener("click", () => input.focus());
    el.querySelector(".lx-help").addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      const cur = current();
      if (b.dataset.t === "reset") { sh = fresh(); screen.innerHTML = ""; print('<span class="to">Terminal reset. Finished tasks were replayed.\n</span>'); drawTasks(); return; }
      if (!cur) return;
      tip.innerHTML = b.dataset.t === "hint" ? esc(cur.hint) : `Type: <code>${esc(cur.solution.split("\n").join("  then  "))}</code>`;
    });
    drawTasks();
  }

  // ================= SQL console (real SQLite in the browser) =================
  let sqlPromise = null;
  function loadSql() {
    if (!sqlPromise) {
      sqlPromise = new Promise((res, rej) => {
        if (window.initSqlJs) return res();
        const s = document.createElement("script");
        s.src = "/vendor/sql-wasm.js";
        s.onload = res;
        s.onerror = () => rej(new Error("Could not load the SQL engine"));
        document.head.appendChild(s);
      }).then(() => window.initSqlJs({ locateFile: (f) => "/vendor/" + f }));
    }
    return sqlPromise;
  }
  const lastResult = (res) => (res && res.length ? res[res.length - 1] : { columns: [], values: [] });
  const norm = (r, ordered) => {
    const rows = r.values.map((row) => JSON.stringify(row.map((v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v))));
    return JSON.stringify({ n: r.columns.length, rows: ordered ? rows : rows.slice().sort() });
  };
  // Is `userSql` a correct answer for `task`, starting from the state of `db`?
  function sqlCheck(SQL, db, task, userSql) {
    const ref = new SQL.Database(db.export());
    let expected, actual, userRes;
    try {
      const sol = ref.exec(task.solution);
      expected = task.verify ? lastResult(ref.exec(task.verify)) : lastResult(sol);
    } finally { ref.close(); }
    userRes = db.exec(userSql); // throws on SQL errors
    actual = task.verify ? lastResult(db.exec(task.verify)) : lastResult(userRes);
    return { pass: norm(expected, task.ordered) === norm(actual, task.ordered), result: lastResult(userRes) };
  }
  function tableHTML(r) {
    if (!r || !r.columns.length) return `<p class="sq-note">Done. (This statement doesn't return rows.)</p>`;
    const rows = r.values.slice(0, 50);
    return `<div class="scroll"><table class="sq-table"><thead><tr>${r.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${v === null ? '<span class="sq-null">NULL</span>' : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="sq-note">${r.values.length} row${r.values.length === 1 ? "" : "s"}${r.values.length > 50 ? " (showing 50)" : ""}</p>`;
  }

  async function sqlConsole(el, ch, opts) {
    el.innerHTML = `<div class="lx sq" style="--pc:${opts.color || "#2f6bff"}"><p>Loading the SQL engine…</p></div>`;
    let SQL;
    try { SQL = await loadSql(); } catch (e) { el.innerHTML = `<p class="px-fb bad">${esc(e.message)}</p>`; return; }
    const tasks = ch.tasks;
    const fresh = () => {
      const db = new SQL.Database();
      db.exec(ch.sqlSetup);
      tasks.forEach((t) => { if (opts.isDone(t.id)) { try { db.exec(t.solution); } catch { /* ignore */ } } });
      return db;
    };
    let db = fresh();
    const tables = lastResult(db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")).values.map((r) => r[0]);
    const schema = tables.map((t) => {
      const cols = lastResult(db.exec(`PRAGMA table_info(${t})`)).values.map((c) => `${c[1]}${c[5] ? " (PK)" : ""}`);
      return `<div class="sq-tbl"><button type="button" class="sq-peek" data-t="${esc(t)}">${esc(t)}</button><small>${cols.map(esc).join(", ")}</small></div>`;
    }).join("");
    el.innerHTML = `
      <div class="lx sq" style="--pc:${opts.color || "#2f6bff"}">
        <div class="lx-tasks"><div class="px-sub">Your tasks</div><ol class="lx-list"></ol>
          <div class="lx-help"><button type="button" class="btn ghost small" data-t="hint">Hint</button><button type="button" class="btn ghost small" data-t="show">Show query</button><button type="button" class="btn ghost small" data-t="reset">Reset data</button></div>
          <p class="lx-tip"></p>
          <div class="px-sub" style="margin-top:14px">Tables (tap to peek)</div><div class="sq-schema">${schema}</div>
        </div>
        <div class="sq-main">
          <div class="lx-term">
            <div class="tbar"><i></i><i></i><i></i><span>SQL console · SQLite (works like MySQL for these)</span></div>
            <textarea class="sq-in" rows="4" spellcheck="false" autocapitalize="off" aria-label="Type an SQL query">SELECT * FROM ${esc(tables[0] || "")};</textarea>
            <div class="sq-bar"><button type="button" class="btn run small" data-t="run">Run (Ctrl + Enter)</button><span class="sq-msg" aria-live="polite"></span></div>
          </div>
          <div class="sq-out"></div>
        </div>
      </div>`;
    const list = el.querySelector(".lx-list"), tip = el.querySelector(".lx-tip"), input = el.querySelector(".sq-in"), out = el.querySelector(".sq-out"), msg = el.querySelector(".sq-msg");
    const current = () => tasks.find((t) => !opts.isDone(t.id));
    function drawTasks() {
      const cur = current();
      list.innerHTML = tasks.map((t) => `<li class="${opts.isDone(t.id) ? "ok" : t === cur ? "now" : ""}"><span class="lx-dot">${opts.isDone(t.id) ? "✓" : ""}</span><span>${t.text}</span></li>`).join("");
      if (!cur) tip.innerHTML = "<b>All tasks done!</b> Keep experimenting with your own queries.";
    }
    function run() {
      const q = input.value.trim();
      if (!q) return;
      const cur = current();
      try {
        if (cur) {
          const r = sqlCheck(SQL, db, cur, q);
          out.innerHTML = tableHTML(r.result);
          if (r.pass) {
            opts.onDone(cur.id);
            msg.className = "sq-msg ok";
            msg.textContent = "✓ Task done!";
            tip.textContent = "";
          } else {
            msg.className = "sq-msg";
            msg.textContent = "Ran fine, but that's not the answer to the current task yet.";
          }
        } else {
          out.innerHTML = tableHTML(lastResult(db.exec(q)));
          msg.className = "sq-msg";
          msg.textContent = "";
        }
      } catch (e) {
        msg.className = "sq-msg bad";
        msg.textContent = "SQL error: " + e.message;
        out.innerHTML = "";
      }
      drawTasks();
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      const cur = current();
      const t = b.dataset.t;
      if (t === "run") return run();
      if (t === "reset") { db.close(); db = fresh(); out.innerHTML = ""; msg.textContent = "Data reset. Finished tasks were replayed."; drawTasks(); return; }
      if (t === "hint" && cur) tip.innerHTML = esc(cur.hint);
      if (t === "show" && cur) tip.innerHTML = `<code>${esc(cur.solution)}</code>`;
      if (b.classList.contains("sq-peek")) { input.value = `SELECT * FROM ${b.dataset.t};`; out.innerHTML = tableHTML(lastResult(db.exec(input.value))); msg.textContent = ""; }
    });
    input.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
    drawTasks();
  }

  return { mount, cards, terminal, sqlConsole, sqlCheck, loadSql, Shell, KIND };
})();
