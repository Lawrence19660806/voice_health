import {
  LANGS,
  SESSION_LENGTHS,
  BUDGETS,
  scenarios,
  scenario,
  exercise,
  tips,
  easyNote,
  ui,
  t,
  PALETTES,
} from "./content.js";
import { planSession } from "./planner.js";
import { AudioBank, AudioEngine } from "./audio.js";
import { paintScene } from "./scenes.js";
import { paintMiloIdle } from "./milo.js";
import { requestWakeLock, releaseWakeLock, installWakeLockVisibilityHandler } from "./wake.js";

const SCENARIO_COLORS = {
  teacher: "#1FBF9F",
  lawyer: "#7B61FF",
  presenter: "#FF6B4A",
  singer: "#FFB648",
  all_day: "#3B82F6",
  call_centre: "#3B82F6",
};

const SCENARIO_ICONS = {
  teacher: "🎓",
  lawyer: "⚖️",
  presenter: "🎤",
  singer: "🎵",
  all_day: "🎧",
  call_centre: "🎧",
};

const EXERCISE_COLORS = {
  breathe: "#1F5FC4",
  hum: "#C25A00",
  trill: "#C0264C",
  straw: "#07757A",
  glide: "#4326C4",
  speak: "#0B7550",
  cool_down: "#1D1F6B",
};

const EXERCISE_GLYPHS = {
  breathe: "🫁",
  hum: "〰",
  trill: "≋",
  straw: "🥤",
  glide: "📶",
  speak: "📣",
  cool_down: "🌙",
};

const STORE_KEY = "voicewarm.lang";

const state = {
  lang: localStorage.getItem(STORE_KEY) || null,
  scenarioId: "teacher",
  lengthId: "standard",
  bank: null,
  engine: new AudioEngine(),
  plan: null,
  controller: null,
  tipIndex: 0,
  holdingWake: false,
};

const $ = (id) => document.getElementById(id);
const screens = {
  lang: $("screen-lang"),
  home: $("screen-home"),
  session: $("screen-session"),
  done: $("screen-done"),
};

function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle("active", k === name);
  });
}

function setLoading(on, msg = "Loading…") {
  const el = $("loading");
  el.textContent = msg;
  el.classList.toggle("show", on);
}

/* —— Session controller (web port of SessionController) —— */
class SessionController {
  constructor(plan, engine, bank) {
    this.plan = plan;
    this.engine = engine;
    this.bank = bank;
    this.phaseIndex = 0;
    this.phaseTime = 0;
    this.paused = false;
    this.finished = false;
    this.caption = null;
    this.guideTime = -1;
    this.muted = false;
    this.finishedTime = 0;
    this.cueIndex = 0;
    this.captionUntil = 0;
    this.guideStarted = false;
    this.doneSpoken = false;
    this.talk = 0;
  }

  get phase() {
    return this.plan.phases[this.phaseIndex];
  }

  start() {
    this.enter(0);
  }

  tick(dt) {
    if (this.paused) return;
    if (this.finished) {
      this.finishedTime += dt;
      if (!this.doneSpoken && this.finishedTime > 1.1) {
        this.doneSpoken = true;
        const clip = this.bank.clip("narr_done");
        if (clip) this.engine.playNarration(clip);
      }
      return;
    }
    this.phaseTime += dt;
    const p = this.phase;
    while (this.cueIndex < p.cues.length && p.cues[this.cueIndex].t <= this.phaseTime) {
      const cue = p.cues[this.cueIndex];
      if (cue.kind === "say") {
        const clip = this.bank.clip(cue.clipId);
        if (clip) {
          this.engine.playNarration(clip);
          this.caption = clip.caption;
          this.captionUntil = this.phaseTime + clip.seconds + 0.6;
          this.talk = 0.7;
        }
      } else if (cue.kind === "chime") {
        const clip = this.bank.clip(cue.clipId);
        if (clip) this.engine.playSfx(clip, 0.8);
      }
      this.cueIndex++;
    }
    if (this.caption != null && this.phaseTime >= this.captionUntil) this.caption = null;
    this.talk *= 0.92;

    const guide = p.guide;
    if (guide && this.phaseTime >= p.guideAt) {
      const total = guide.secondsForUnits(p.guideUnits);
      if (!this.guideStarted) {
        this.guideStarted = true;
        this.engine.startGuide(guide.clip, total);
        this.guideTime = 0;
      } else {
        const measured = this.engine.guideElapsedSec();
        let next = this.guideTime;
        if (!this.engine.isRunning) next = this.phaseTime - p.guideAt;
        else if (measured >= 0) {
          next += dt;
          const err = measured - next;
          next += Math.abs(err) > 0.25 ? err : err * 0.12;
        }
        this.guideTime = Math.min(Math.max(next, 0), total);
        if (this.guideTime >= total - 0.05) {
          // let phase clock finish naturally
        }
      }
    }
    if (this.phaseTime >= p.seconds) this.advance();
  }

  guideMoment() {
    const guide = this.phase.guide;
    if (!guide || this.guideTime < 0) return null;
    let n = 0;
    let start = 0;
    while (n < this.phase.guideUnits - 1) {
      const len = guide.units[n % guide.units.length].seconds;
      if (this.guideTime < start + len) break;
      start += len;
      n++;
    }
    const unit = guide.units[n % guide.units.length];
    const inUnit = this.guideTime - start;
    const clipT = unit.start + inUnit;
    const voiced = clipT >= unit.voiceStart && clipT <= unit.voiceEnd;
    return {
      unit,
      unitNumber: n,
      unitTime: inUnit,
      clipTime: clipT,
      voiced,
      pitch: voiced ? guide.pitchAt(clipT) : null,
      level: guide.levelAt(clipT),
    };
  }

  activeSpeakLine() {
    const lines = this.phase.lines || [];
    if (!lines.length) return null;
    const t = this.phaseTime;
    for (const line of lines) {
      if (t >= line.breatheAt && t < line.speakAt) {
        return { ...line, mode: "breathe" };
      }
      if (t >= line.speakAt && t < line.speakEnd) {
        return { ...line, mode: "speak" };
      }
      if (t >= line.speakEnd && t < line.endAt) {
        return { ...line, mode: "done" };
      }
    }
    return null;
  }

  togglePause() {
    if (this.finished) return;
    this.paused = !this.paused;
    this.engine.setPaused(this.paused);
  }

  toggleMute() {
    this.muted = !this.muted;
    this.engine.setMuted(this.muted);
  }

  next() {
    if (this.finished) return;
    if (this.paused) {
      this.paused = false;
      this.engine.setPaused(false);
    }
    this.engine.stopAll();
    if (this.phaseIndex === this.plan.phases.length - 1) this.finish();
    else this.enter(this.phaseIndex + 1);
  }

  previous() {
    if (this.finished) return;
    if (this.paused) {
      this.paused = false;
      this.engine.setPaused(false);
    }
    this.engine.stopAll();
    this.enter(this.phaseTime > 4 || this.phaseIndex === 0 ? this.phaseIndex : this.phaseIndex - 1);
  }

  dispose() {
    this.engine.stopAll();
    this.engine.setPaused(false);
  }

  enter(i) {
    this.phaseIndex = i;
    this.phaseTime = 0;
    this.cueIndex = 0;
    this.caption = null;
    this.captionUntil = 0;
    this.guideStarted = false;
    this.guideTime = -1;
    this.talk = 0;
  }

  advance() {
    this.engine.stopAll();
    if (this.phaseIndex >= this.plan.phases.length - 1) this.finish();
    else this.enter(this.phaseIndex + 1);
  }

  finish() {
    this.finished = true;
    this.finishedTime = 0;
    this.engine.stopAll();
    const clip = this.bank.clip("sfx_complete");
    if (clip) this.engine.playSfx(clip, 0.9);
  }
}

/* —— UI builders —— */
function renderLangPicker() {
  const box = $("lang-options");
  box.innerHTML = "";
  let selected = state.lang || "en";
  LANGS.forEach((L) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-btn" + (selected === L.code ? " selected" : "");
    btn.innerHTML = `<span class="native">${L.nativeName}</span><span class="en">${L.displayName}</span>`;
    btn.addEventListener("click", () => {
      selected = L.code;
      [...box.children].forEach((c) => c.classList.remove("selected"));
      btn.classList.add("selected");
      $("lang-continue").disabled = false;
    });
    box.appendChild(btn);
  });
  $("lang-continue").disabled = false;
  $("lang-continue").onclick = async () => {
    state.lang = selected;
    localStorage.setItem(STORE_KEY, selected);
    await state.engine.unlock();
    await ensureBank();
    renderHome();
    showScreen("home");
  };
  $("lang-picker-title").textContent = ui.pickerTitle;
  $("lang-picker-sub").textContent = ui.pickerSubtitle;
}

function renderHome() {
  const lang = state.lang;
  $("home-brand").textContent = t(ui.warmVoice, lang);
  $("home-tagline").textContent = t(ui.homeTagline, lang);
  $("label-scene").textContent = t(ui.yourScene, lang);
  $("label-length").textContent = t(ui.howLong, lang);
  $("label-sequence").textContent = t(ui.todaysWarmup, lang);
  const langMeta = LANGS.find((L) => L.code === lang);
  $("btn-change-lang").textContent = langMeta?.nativeName || t(ui.language, lang);
  $("easy-note").textContent = easyNote(lang);
  $("care-tip").textContent = tips(lang)[state.tipIndex % tips(lang).length];

  const sc = scenario(lang, state.scenarioId);
  const mins = SESSION_LENGTHS.find((x) => x.id === state.lengthId)?.minutes || 5;
  $("hero-pill").textContent = `${SCENARIO_ICONS[state.scenarioId] || ""} ${sc.title} · ${mins} min`;

  const row = $("scenario-row");
  row.innerHTML = "";
  const list = scenarios(lang);
  // Android: first row 3, second row remaining — CSS grid 3-col handles this
  list.forEach((s) => {
    const selected = s.id === state.scenarioId;
    const color = SCENARIO_COLORS[s.id] || "#1FBF9F";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "scenario-tile" + (selected ? " selected" : "");
    b.style.borderColor = selected ? color : "";
    b.innerHTML = `<span class="icon" style="background:${selected ? color : color + "26"}">${SCENARIO_ICONS[s.id] || "•"}</span><span class="title">${s.title}</span>`;
    b.onclick = () => {
      state.scenarioId = s.id;
      renderHome();
    };
    row.appendChild(b);
  });

  const lenRow = $("length-row");
  lenRow.innerHTML = "";
  SESSION_LENGTHS.forEach((L) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "length-tile" + (L.id === state.lengthId ? " selected" : "");
    b.innerHTML = `<span class="mins">${L.minutes} min</span><span class="lbl">${L.label[lang] || L.label.en}</span>`;
    b.onclick = () => {
      state.lengthId = L.id;
      renderHome();
    };
    lenRow.appendChild(b);
  });

  const strip = $("sequence-strip");
  strip.innerHTML = "";
  const budget = BUDGETS[state.lengthId] || BUDGETS.standard;
  budget.forEach(([type], i) => {
    const ex = exercise(lang, type);
    const color = EXERCISE_COLORS[type] || "#C25A00";
    const step = document.createElement("div");
    step.className = "seq-step";
    const short = (ex.shortTitle || ex.title).split(/[\s与同]/)[0].slice(0, 4);
    step.innerHTML = `<span class="glyph" style="background:${color}1f;color:${color}">${EXERCISE_GLYPHS[type] || "•"}</span><span class="lbl">${short}</span>`;
    strip.appendChild(step);
    if (i < budget.length - 1) {
      const dot = document.createElement("div");
      dot.className = "seq-dot";
      strip.appendChild(dot);
    }
  });

  $("btn-start-label").textContent = t(ui.startWarmup, lang, mins);
  startHeroIdle();
}

async function ensureBank() {
  setLoading(true, "Loading audio…");
  try {
    state.bank = await AudioBank.load(state.lang);
  } finally {
    setLoading(false);
  }
}

async function startSession() {
  await state.engine.unlock();
  if (!state.bank) await ensureBank();
  stopHeroIdle();
  const sc = scenario(state.lang, state.scenarioId);
  state.plan = planSession({
    scenario: sc,
    lengthId: state.lengthId,
    bank: state.bank,
    lang: state.lang,
  });
  state.controller = new SessionController(state.plan, state.engine, state.bank);
  state.controller.start();
  state.holdingWake = true;
  await requestWakeLock();
  showScreen("session");
  updateSessionChrome();
  startLoop();
}

function endSessionToHome() {
  stopLoop();
  state.controller?.dispose();
  state.controller = null;
  state.holdingWake = false;
  releaseWakeLock();
  state.tipIndex++;
  renderHome();
  showScreen("home");
  startHeroIdle();
}

function finishToDone() {
  stopLoop();
  state.holdingWake = false;
  releaseWakeLock();
  const lang = state.lang;
  $("done-title").textContent = t(ui.allWarmedUp, lang);
  $("done-ready").textContent = t(ui.youreReady, lang);
  $("done-tip").textContent = state.plan?.scenario?.tip || tips(lang)[0];
  $("btn-home").textContent = t(ui.home, lang);
  showScreen("done");
  startHeroIdle();
}

let raf = 0;
let lastTs = 0;

function startLoop() {
  stopLoop();
  lastTs = performance.now();
  const loop = (ts) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const c = state.controller;
    if (!c) return;
    c.tick(dt);
    updateSessionChrome();
    paintFrame(ts / 1000);
    if (c.finished && c.finishedTime > 3.2) {
      finishToDone();
    }
  };
  raf = requestAnimationFrame(loop);
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function updateSessionChrome() {
  const c = state.controller;
  if (!c) return;
  const lang = state.lang;
  const p = c.phase;
  const idx = c.phaseIndex + 1;
  const total = c.plan.phases.length;
  const left = Math.max(0, Math.ceil(p.seconds - c.phaseTime));
  $("phase-title").textContent = p.exercise.title;
  $("phase-sub").textContent = t(ui.leftSeconds, lang, idx, total, left);
  $("hint-line").textContent = c.caption ? "" : p.exercise.hint;
  $("btn-pause").textContent = c.paused ? t(ui.resume, lang) : t(ui.pause, lang);
  $("btn-next").textContent = t(ui.skip, lang);
  $("btn-mute").textContent = c.muted ? "🔇" : "🔊";
  $("btn-mute").title = c.muted ? t(ui.unmute, lang) : t(ui.mute, lang);
  $("paused-badge").textContent = t(ui.paused, lang);
  $("paused-badge").classList.toggle("show", c.paused && !c.finished);

  const bubble = $("caption-bubble");
  if (c.caption) {
    bubble.textContent = c.caption;
    bubble.classList.add("show");
  } else {
    bubble.classList.remove("show");
  }

  const elapsed =
    c.plan.phases.slice(0, c.phaseIndex).reduce((s, ph) => s + ph.seconds, 0) +
    Math.min(c.phaseTime, p.seconds);
  const pct = (elapsed / c.plan.totalSeconds) * 100;
  $("progress-fill").style.width = `${Math.min(100, pct)}%`;

  const pal = PALETTES[p.exercise.type] || PALETTES.breathe;
  screens.session.style.background = pal.top;
}

function paintFrame(clock) {
  const c = state.controller;
  const canvas = $("scene-canvas");
  if (!c) return;
  const p = c.phase;
  const moment = c.guideMoment();
  const activeLine = p.exercise.type === "speak" ? c.activeSpeakLine() : null;
  paintScene(canvas, {
    t: clock,
    type: c.finished ? "speak" : p.exercise.type,
    finished: c.finished,
    phaseTime: c.phaseTime,
    welcomeUntil: p.welcomeUntil || 0,
    releaseUntil: p.releaseUntil || 0,
    talk: Math.max(c.talk, moment?.level || 0) * (c.caption ? 1 : 0.35),
    moment,
    guide: p.guide || null,
    guideTime: c.guideTime,
    activeLine,
    langUi: {
      breatheIn: t(ui.breatheIn, state.lang),
      getReady: t(ui.getReady, state.lang),
      sayItOutLoud: t(ui.sayItOutLoud, state.lang),
    },
  });
}

/* —— Wire buttons —— */
$("btn-change-lang").onclick = () => {
  state.lang = null;
  localStorage.removeItem(STORE_KEY);
  renderLangPicker();
  showScreen("lang");
};

$("btn-start").onclick = () => startSession();

$("btn-exit").onclick = () => {
  if (confirm(state.lang === "zh" ? "退出热身？" : state.lang === "yue" ? "退出熱身？" : "Exit warm-up?")) {
    endSessionToHome();
  }
};

$("btn-pause").onclick = () => state.controller?.togglePause();
$("btn-next").onclick = () => state.controller?.next();
$("btn-prev").onclick = () => state.controller?.previous();
$("btn-mute").onclick = () => {
  state.controller?.toggleMute();
  updateSessionChrome();
};
$("btn-home").onclick = () => endSessionToHome();

installWakeLockVisibilityHandler(() => state.holdingWake);

/* —— Milo idle animation on home / language / done —— */
let heroRaf = 0;
function startHeroIdle() {
  stopHeroIdle();
  const tick = (ts) => {
    heroRaf = requestAnimationFrame(tick);
    const t = ts / 1000;
    const home = $("home-milo");
    const lang = $("lang-milo");
    const done = $("done-milo");
    if (screens.home.classList.contains("active") && home) paintMiloIdle(home, t, true);
    if (screens.lang.classList.contains("active") && lang) paintMiloIdle(lang, t, true);
    if (screens.done.classList.contains("active") && done) paintMiloIdle(done, t, true);
  };
  heroRaf = requestAnimationFrame(tick);
}
function stopHeroIdle() {
  if (heroRaf) cancelAnimationFrame(heroRaf);
  heroRaf = 0;
}

$("tip-card")?.addEventListener("click", () => {
  state.tipIndex++;
  if (state.lang) $("care-tip").textContent = tips(state.lang)[state.tipIndex % tips(state.lang).length];
});

/* —— Boot —— */
(async function boot() {
  if (!state.lang) {
    renderLangPicker();
    showScreen("lang");
    startHeroIdle();
  } else {
    setLoading(true);
    try {
      await ensureBank();
      renderHome();
      showScreen("home");
    } catch (e) {
      console.error(e);
      state.lang = null;
      renderLangPicker();
      showScreen("lang");
      startHeroIdle();
    } finally {
      setLoading(false);
    }
  }
})();
