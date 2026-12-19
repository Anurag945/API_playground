// Narrator: reads text aloud with the browser's built-in voices (Web Speech API). No server, no cost.
//   Narrator.speak(htmlOrText, onDone, owner)  Narrator.stop()  Narrator.isOn()  Narrator.setOn(bool)
// Settings (on/off, voice, speed) are remembered in this browser.
window.Narrator = (function () {
  const synth = window.speechSynthesis;
  const ok = !!synth && typeof window.SpeechSynthesisUtterance !== "undefined";
  const get = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

  let voices = [];
  function loadVoices() {
    voices = ok ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : [];
    window.dispatchEvent(new Event("narrator-voices"));
  }
  if (ok) {
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
  }

  // Best voice: natural/online voices first, Indian English preferred
  function score(v) {
    let s = 0;
    if (/natural|online|neural/i.test(v.name)) s += 4;
    if (/en-IN/i.test(v.lang)) s += 3;
    else if (/en-GB|en-US/i.test(v.lang)) s += 1;
    if (/google/i.test(v.name)) s += 1;
    return s;
  }
  function pickVoice() {
    const chosen = get("narrator-voice", "");
    const v = chosen && voices.find((x) => x.name === chosen);
    if (v) return v;
    return voices.slice().sort((a, b) => score(b) - score(a))[0] || null;
  }

  // Turn lesson HTML into something that sounds natural
  function clean(input) {
    const d = document.createElement("div");
    d.innerHTML = String(input);
    let t = d.textContent || "";
    return t
      .replace(/→/g, ", then ")
      .replace(/×/g, " times ")
      .replace(/≈/g, " about ")
      .replace(/₹/g, " rupees ")
      .replace(/===/g, " triple equals ")
      .replace(/!==/g, " not equal ")
      .replace(/=>/g, " arrow ")
      .replace(/\bres\.json\b/g, "res dot json")
      .replace(/\breq\.(\w+)/g, "req dot $1")
      .replace(/\s+/g, " ")
      .trim();
  }
  // Chrome stops long utterances, so speak sentence-sized chunks
  function chunks(text) {
    const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
    const out = [];
    let cur = "";
    for (const p of parts) {
      if ((cur + p).length > 220 && cur) { out.push(cur.trim()); cur = ""; }
      cur += p;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  let token = 0, owner = null;
  function speak(input, onDone, who) {
    if (!ok) return;
    const text = clean(input);
    if (owner && who !== owner) window.dispatchEvent(new CustomEvent("narrator-interrupt", { detail: owner }));
    synth.cancel();
    const my = ++token;
    owner = who || null;
    if (!text) { onDone && onDone(); return; }
    const list = chunks(text);
    const voice = pickVoice();
    const rate = Number(get("narrator-rate", "1")) || 1;
    list.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.rate = rate;
      if (i === list.length - 1) {
        u.onend = () => { if (my === token) { owner = null; onDone && onDone(); } };
        // a real failure (not just being cut off) still calls onDone, so a playing animation never gets stuck
        u.onerror = (e) => { if (my === token) { owner = null; if (!/interrupted|canceled/.test(e.error || "")) onDone && onDone(); } };
      }
      synth.speak(u);
    });
  }
  function stop() {
    token++;
    owner = null;
    if (ok) synth.cancel();
  }
  const isOn = () => ok && get("narrator-on", "0") === "1";
  function setOn(on) {
    set("narrator-on", on ? "1" : "0");
    if (!on) stop();
    window.dispatchEvent(new Event("narrator-change"));
  }
  const speaking = () => ok && synth.speaking;

  // settings controls (voice + speed), reused on lesson pages
  function controlsHTML() {
    if (!ok) return "";
    return `<label class="nv"><span>Voice</span><select class="nv-voice" aria-label="Narration voice"></select></label>
      <label class="nv"><span>Speed</span><select class="nv-rate" aria-label="Narration speed">
        ${[0.8, 0.9, 1, 1.15, 1.3].map((r) => `<option value="${r}">${r}×</option>`).join("")}
      </select></label>`;
  }
  function bindControls(root) {
    const vs = root.querySelector(".nv-voice"), rs = root.querySelector(".nv-rate");
    if (!vs) return;
    const fill = () => {
      const cur = pickVoice();
      vs.innerHTML = voices.length
        ? voices.map((v) => `<option value="${v.name.replace(/"/g, "&quot;")}"${cur && v.name === cur.name ? " selected" : ""}>${v.name.replace(/</g, "&lt;")} (${v.lang})</option>`).join("")
        : `<option>Default voice</option>`;
    };
    fill();
    window.addEventListener("narrator-voices", fill);
    rs.value = get("narrator-rate", "1");
    vs.addEventListener("change", () => { set("narrator-voice", vs.value); speak("This is how I sound.", null, "settings"); });
    rs.addEventListener("change", () => { set("narrator-rate", rs.value); speak("This is my speed.", null, "settings"); });
  }

  addEventListener("pagehide", stop);
  return { ok, speak, stop, isOn, setOn, speaking, clean, controlsHTML, bindControls };
})();
