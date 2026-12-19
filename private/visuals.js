// Step-by-step animations for lessons.  Visuals.mount(element, spec, color)
// spec.type: "flow" | "trace" | "boxes" | "term".  Every spec has steps[], each with a plain-words `note`.
window.Visuals = (function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- small line icons for flow nodes ----------
  const ICONS = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    browser: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6" cy="6.5" r=".6"/><circle cx="8.5" cy="6.5" r=".6"/>',
    server: '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h4M8 17.5h4"/><circle cx="16.5" cy="6.5" r=".8"/><circle cx="16.5" cy="17.5" r=".8"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
    cloud: '<path d="M7 19h10a4.5 4.5 0 0 0 .6-9A6 6 0 0 0 6 9.5 4.8 4.8 0 0 0 7 19z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    queue: '<rect x="3" y="5" width="18" height="4" rx="1"/><rect x="3" y="10.5" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    split: '<path d="M12 3v6M12 9l-7 6v6M12 9l7 6v6M12 9v12"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    file: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/>',
    react: '<ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.box}</svg>`;

  const N = () => (window.Narrator && window.Narrator.ok ? window.Narrator : null);
  const SPEAKER = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  let players = 0;

  // ---------- shared player: Back / Play / Next / Voice / Restart ----------
  function player(el, spec, engine, color) {
    el.innerHTML = `
      <div class="vis" style="--vc:${color}">
        ${spec.title ? `<div class="vis-title">${esc(spec.title)}</div>` : ""}
        <div class="vis-stage"></div>
        <p class="vis-note" aria-live="polite"></p>
        <div class="vis-ctl">
          <button type="button" class="vbtn" data-v="back">Back</button>
          <button type="button" class="vbtn main" data-v="play">Play</button>
          <button type="button" class="vbtn" data-v="next">Next</button>
          <span class="vis-count"></span>
          ${N() ? `<button type="button" class="vbtn voice" data-v="voice" aria-pressed="false" title="Read each step aloud">${SPEAKER}<span>Voice off</span></button>` : ""}
          <button type="button" class="vbtn ghosty" data-v="restart">Restart</button>
        </div>
        <div class="vis-dots">${spec.steps.map((_, i) => `<button type="button" class="vdot" data-i="${i}" aria-label="Step ${i + 1}"></button>`).join("")}</div>
      </div>`;
    const stage = el.querySelector(".vis-stage");
    const note = el.querySelector(".vis-note");
    const count = el.querySelector(".vis-count");
    const playBtn = el.querySelector('[data-v="play"]');
    const voiceBtn = el.querySelector('[data-v="voice"]');
    const render = engine(stage, spec);
    const n = spec.steps.length;
    const me = "vis" + ++players;
    let i = 0, timer = null, playing = false;
    const voiceOn = () => !!N() && N().isOn();

    function go(k, speakIt) {
      i = Math.max(0, Math.min(n - 1, k));
      render(i);
      note.innerHTML = spec.steps[i].note || "";
      count.textContent = `Step ${i + 1} of ${n}`;
      el.querySelectorAll(".vdot").forEach((d, j) => d.classList.toggle("on", j <= i));
      if (speakIt && voiceOn()) N().speak(spec.steps[i].note || "", () => { if (playing) timer = setTimeout(advance, 450); }, me);
    }
    function stop() {
      playing = false;
      clearTimeout(timer);
      timer = null;
      playBtn.textContent = i >= n - 1 ? "Replay" : "Play";
    }
    // with the voice on, the next step starts when the sentence ends; otherwise after a reading-time pause
    function advance() {
      if (!playing) return;
      if (i >= n - 1) return stop();
      go(i + 1, true);
      if (!voiceOn()) wait();
    }
    function wait() {
      const ms = calm ? 2600 : Math.min(6500, 2000 + (spec.steps[i].note || "").length * 32);
      timer = setTimeout(advance, ms);
    }
    function play() {
      if (playing) { stop(); if (voiceOn()) N().stop(); return; }
      playing = true;
      playBtn.textContent = "Pause";
      go(i >= n - 1 ? 0 : i, true);
      if (!voiceOn()) wait();
    }
    function drawVoice() {
      if (!voiceBtn) return;
      const on = voiceOn();
      voiceBtn.setAttribute("aria-pressed", on);
      voiceBtn.querySelector("span").textContent = on ? "Voice on" : "Voice off";
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v],[data-i]");
      if (!b) return;
      const v = b.dataset.v;
      if (v === "play") return play();
      if (v === "voice") {
        clearTimeout(timer);
        N().setOn(!voiceOn());
        if (voiceOn()) go(i, true); // speaks now; if playing, moves on when it finishes
        else if (playing) wait();   // voice off mid-play: fall back to timed steps
        return;
      }
      stop();
      if (v === "back") go(i - 1, true);
      else if (v === "next") go(i + 1, true);
      else if (v === "restart") go(0, true);
      else if (b.dataset.i) go(Number(b.dataset.i), true);
      playBtn.textContent = i >= n - 1 ? "Replay" : "Play";
    });
    addEventListener("narrator-change", drawVoice);
    addEventListener("narrator-interrupt", (e) => { if (e.detail === me) stop(); }); // someone else started talking
    drawVoice();
    go(0, false);
  }

  // ---------- flow: boxes on a board, a packet travels between them ----------
  function flow(stage, spec) {
    const byId = Object.fromEntries(spec.nodes.map((nd) => [nd.id, nd]));
    stage.innerHTML = `
      <div class="flow">
        <svg class="flow-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${(spec.edges || []).map(([a, b]) => `<line data-e="${a}-${b}" x1="${byId[a].x}" y1="${byId[a].y}" x2="${byId[b].x}" y2="${byId[b].y}"/>`).join("")}
        </svg>
        ${spec.nodes.map((nd) => `
          <div class="fnode" data-id="${nd.id}" style="left:${nd.x}%;top:${nd.y}%;--nc:${nd.color || "#5b5b6b"}">
            <span class="ficon">${icon(nd.icon)}</span>
            <b>${esc(nd.label)}</b>${nd.sub ? `<small>${esc(nd.sub)}</small>` : ""}
            <em class="fbadge"></em>
          </div>`).join("")}
        <div class="fpacket" hidden></div>
      </div>`;
    const packet = stage.querySelector(".fpacket");
    const nodes = Object.fromEntries([...stage.querySelectorAll(".fnode")].map((e) => [e.dataset.id, e]));

    // Height follows the width, but never taller than ~half the window, so the caption and buttons stay in view
    const board = stage.querySelector(".flow");
    function size() {
      const w = stage.clientWidth || 600;
      const ratio = w < 560 ? spec.mratio || (spec.ratio || 0.56) * 1.45 : spec.ratio || 0.56;
      const cap = Math.max(w < 560 ? 340 : 280, innerHeight * (w < 560 ? 0.6 : 0.46));
      board.style.height = Math.round(Math.min(w * ratio, cap)) + "px";
    }
    size();
    if (window.ResizeObserver) { const sizer = new ResizeObserver(size); sizer.observe(stage); }
    addEventListener("resize", size);

    return (i) => {
      const st = spec.steps[i];
      spec.nodes.forEach((nd) => {
        const e = nodes[nd.id];
        const visible = (nd.from === undefined || i >= nd.from) && (nd.until === undefined || i < nd.until);
        e.classList.toggle("hide", !visible);
        e.classList.toggle("glow", (st.glow || []).includes(nd.id) || st.from === nd.id || st.to === nd.id);
        e.classList.toggle("bad", (st.bad || []).includes(nd.id));
        const badge = (st.status || {})[nd.id];
        const b = e.querySelector(".fbadge");
        b.textContent = badge || "";
        b.hidden = !badge;
      });
      stage.querySelectorAll(".flow-lines line").forEach((l) => {
        const [a, b] = l.dataset.e.split("-");
        const on = (st.from === a && st.to === b) || (st.from === b && st.to === a);
        l.classList.toggle("on", on);
        const va = nodes[a].classList.contains("hide") || nodes[b].classList.contains("hide");
        l.style.opacity = va ? 0 : "";
      });
      if (st.from && st.to) {
        const a = byId[st.from], b = byId[st.to];
        packet.hidden = false;
        packet.textContent = st.label || "";
        packet.style.background = st.color || "var(--vc)";
        packet.style.transition = "none";
        packet.style.left = a.x + "%";
        packet.style.top = a.y + "%";
        packet.offsetWidth;
        packet.style.transition = calm ? "none" : "";
        packet.style.left = b.x + "%";
        packet.style.top = b.y + "%";
      } else {
        packet.hidden = true;
      }
    };
  }

  // ---------- trace: run code line by line, show memory and console ----------
  // strings starting with "ƒ " are labels like "ƒ add" and are shown as-is
  // strings starting with "⟨" are labels like "⟨not ready⟩" and are shown as-is too
  const show = (v) => (typeof v === "string" && (v.startsWith("ƒ ") || v.startsWith("⟨")) ? v : v === undefined ? "undefined" : JSON.stringify(v));
  function trace(stage, spec) {
    const lines = spec.code.split("\n");
    stage.innerHTML = `
      <div class="trace">
        <div class="tcode"><div class="tlabel">Code</div>
          <ol>${lines.map((l) => `<li><code>${window.MP ? MP.colorJS(l) || "&nbsp;" : esc(l)}</code></li>`).join("")}</ol>
        </div>
        <div class="tside">
          <div class="tlabel">Memory</div><div class="tmem"></div>
          <div class="tpanels"></div>
          <div class="tlabel">Console</div><pre class="tout"></pre>
        </div>
      </div>`;
    const lis = stage.querySelectorAll(".tcode li");
    const mem = stage.querySelector(".tmem");
    const out = stage.querySelector(".tout");
    const panels = stage.querySelector(".tpanels");
    let prevVars = {};
    return (i) => {
      const st = spec.steps[i];
      const active = [].concat(st.line || []);
      lis.forEach((li, k) => li.classList.toggle("on", active.includes(k + 1)));
      const vars = st.vars || {};
      mem.innerHTML = Object.keys(vars).length
        ? Object.entries(vars).map(([k, v]) => `<div class="tvar${show(prevVars[k]) !== show(v) ? " changed" : ""}"><span>${esc(k)}</span><code>${esc(show(v))}</code></div>`).join("")
        : `<p class="tempty">nothing yet</p>`;
      prevVars = vars;
      const printed = spec.steps.slice(0, i + 1).flatMap((s) => [].concat(s.out === undefined ? [] : s.out));
      out.textContent = printed.join("\n");
      panels.innerHTML = Object.entries(st.panels || {}).map(([t, items]) => `
        <div class="tpanel"><div class="tlabel">${esc(t)}</div>
          <div class="tstack">${items.length ? items.map((x) => `<span>${esc(x)}</span>`).join("") : `<p class="tempty">empty</p>`}</div>
        </div>`).join("");
    };
  }

  // ---------- boxes: cards that move, fade and change (arrays, queries, lists) ----------
  function boxes(stage, spec) {
    stage.innerHTML = `<div class="boxes"><div class="bcode"></div><div class="brows"></div><div class="bresult"></div></div>`;
    const codeEl = stage.querySelector(".bcode");
    const rowsEl = stage.querySelector(".brows");
    const resEl = stage.querySelector(".bresult");
    return (i) => {
      const st = spec.steps[i];
      const before = {};
      rowsEl.querySelectorAll("[data-k]").forEach((e) => (before[e.dataset.k] = e.getBoundingClientRect()));
      codeEl.innerHTML = st.code ? `<code>${window.MP ? MP.colorJS(st.code) : esc(st.code)}</code>` : "";
      codeEl.hidden = !st.code;
      const rows = st.rows || [{ items: st.items || [] }];
      rowsEl.innerHTML = rows.map((r) => `
        <div class="brow">${r.label ? `<div class="blabel">${esc(r.label)}</div>` : ""}
          <div class="bitems">${r.items.map((it) => `
            <div class="bcard ${it.tone || ""}" data-k="${esc(it.id || it.label)}">
              <b>${esc(it.label)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}
            </div>`).join("") || `<span class="bempty">(empty)</span>`}</div>
        </div>`).join("");
      resEl.innerHTML = st.result ? `<span>Result</span> <code>${esc(st.result)}</code>` : "";
      resEl.hidden = !st.result;
      if (calm) return;
      rowsEl.querySelectorAll("[data-k]").forEach((e) => {
        const old = before[e.dataset.k];
        if (!old) { e.classList.add("enter"); return; }
        const now = e.getBoundingClientRect();
        const dx = old.left - now.left, dy = old.top - now.top;
        if (!dx && !dy) return;
        e.style.transition = "none";
        e.style.transform = `translate(${dx}px, ${dy}px)`;
        e.offsetWidth;
        e.style.transition = "";
        e.style.transform = "";
      });
    };
  }

  // ---------- term: a terminal that types commands ----------
  function term(stage, spec) {
    stage.innerHTML = `<div class="tterm"><div class="tbar"><i></i><i></i><i></i><span>${esc(spec.prompt || "student@practice:~$")}</span></div><pre class="tscreen"></pre></div>`;
    const screen = stage.querySelector(".tscreen");
    let typing = null;
    const prompt = (s) => `<span class="tp">${esc(s.prompt || spec.prompt || "$")}</span> `;
    return (i) => {
      clearInterval(typing);
      const done = spec.steps.slice(0, i).map((s) => `${prompt(s)}${esc(s.cmd)}\n${s.out ? `<span class="to">${esc(s.out)}</span>\n` : ""}`).join("");
      const st = spec.steps[i];
      if (calm) {
        screen.innerHTML = done + `${prompt(st)}${esc(st.cmd)}\n${st.out ? `<span class="to">${esc(st.out)}</span>` : ""}`;
        return;
      }
      let k = 0;
      typing = setInterval(() => {
        k++;
        const typed = st.cmd.slice(0, k);
        const finished = k >= st.cmd.length;
        screen.innerHTML = done + `${prompt(st)}${esc(typed)}${finished ? `\n${st.out ? `<span class="to">${esc(st.out)}</span>` : ""}` : '<span class="tcur"></span>'}`;
        screen.scrollTop = screen.scrollHeight;
        if (finished) clearInterval(typing);
      }, 28);
    };
  }

  const ENGINES = { flow, trace, boxes, term };
  function mount(el, spec, color) {
    const engine = ENGINES[spec.type];
    if (!engine) { el.textContent = "Unknown animation type"; return; }
    player(el, spec, engine, color || "#2f6bff");
  }
  return { mount, icon, ICONS };
})();
