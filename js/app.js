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
import { paintHarmonicBanner, paintCompletionEmblem } from "./studio.js";
import { paintMascotCanvas, MascotMouth, MascotEyes, MascotArms } from "./mascot.js";
import { requestWakeLock, releaseWakeLock, installWakeLockVisibilityHandler } from "./wake.js";

const SCENARIO_COLORS = {
  teacher: "#1BA98C",
  lawyer: "#6F5CE6",
  presenter: "#E45D3A",
  singer: "#E69532",
  all_day: "#2E78D2",
};

const SCENARIO_SVGS = {
  teacher: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm-6.18 8.99L12 15.36l6.18-3.37V16c0 1.66-2.77 3-6.18 3s-6.18-1.34-6.18-3v-4.01z"/></svg>`,
  lawyer: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-1.1 0-2 .9-2 2H4v2h1.5L3 13c0 1.66 1.79 3 4 3s4-1.34 4-3L8.5 7H11v12H7v2h10v-2h-4V7h2.5L13 13c0 1.66 1.79 3 4 3s4-1.34 4-3l-2.5-6H20V5h-6c0-1.1-.9-2-2-2z"/></svg>`,
  presenter: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>`,
  singer: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,
  all_day: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a9 9 0 0 0-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h-4v8h4v1h-7v2h6c1.66 0 3-1.34 3-3V10a9 9 0 0 0-9-9z"/></svg>`,
};

const EXERCISE_SVGS = {
  breathe: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v8M8 10c-2.5 0-4 2-4 5s1.5 5 3.5 5c1.5 0 2.5-1 2.5-3v-7zm8 0c2.5 0 4 2 4 5s-1.5 5-3.5 5c-1.5 0-2.5-1-2.5-3v-7z"/></svg>`,
  hum: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 13c2.5-6 5 6 7.5 0s5-6 7.5 0 3-3 3-3"/></svg>`,
  trill: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9c3.5-3 10.5-3 14 0M5 13c3.5-3 10.5-3 14 0M5 17c3.5-3 10.5-3 14 0"/></svg>`,
  straw: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 8h12l-1.5 12h-9L6 8zm5-5l2 14"/><circle cx="12" cy="14" r="1.2" fill="currentColor"/></svg>`,
  glide: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 18c4 0 5-12 8-12s4 12 8 12"/></svg>`,
  speak: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="12" r="3.5"/><path d="M15 8.5a6 6 0 0 1 0 7M18 6a9.5 9.5 0 0 1 0 12"/></svg>`,
  cool_down: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg>`,
};

const MUTE_ON_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
const MUTE_OFF_SVG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6"/></svg>`;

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
  phaseSegmentsBuilt: 0,
};

const $ = (id) => document.getElementById(id);
const screens = {
  lang: $("screen-lang"),
  home: $("screen-home"),
  session: $("screen-session"),
  done: $("screen-done"),
};

function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => el.classList.toggle("active", k === name));
}

function setLoading(on, msg = "Loading…") {
  $("loading-msg").textContent = msg;
  $("loading").classList.toggle("show", on);
}

/* —— Session controller (mirrors Android SessionController) —— */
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
      if (!this.doneSpoken && this.finishedTime > 1.0) {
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
          this.talk = 0.85;
        }
      } else if (cue.kind === "chime") {
        const clip = this.bank.clip(cue.clipId);
        if (clip) this.engine.playSfx(clip, 0.8);
      }
      this.cueIndex++;
    }
    if (this.caption != null && this.phaseTime >= this.captionUntil) this.caption = null;
    this.talk = this.caption ? 0.45 + 0.35 * Math.abs(Math.sin(this.phaseTime * 7.5)) : this.talk * 0.88;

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
    if (t < lines[0].breatheAt) return { ...lines[0], mode: "listen" };
    for (const line of lines) {
      if (t >= line.breatheAt && t < line.speakAt) return { ...line, mode: "breathe" };
      if (t >= line.speakAt && t < line.speakEnd) return { ...line, mode: "speak" };
      if (t >= line.speakEnd && t < line.endAt) return { ...line, mode: "done" };
    }
    return { ...lines[lines.length - 1], mode: "done" };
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
  LANGS.forEach((L) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-btn";
    btn.innerHTML = `<div class="lang-btn-text"><span class="native">${L.nativeName}</span><span class="sub">${L.subtitle}</span></div><span class="chev">›</span>`;
    btn.addEventListener("click", async () => {
      state.lang = L.code;
      localStorage.setItem(STORE_KEY, L.code);
      await state.engine.unlock();
      await ensureBank();
      renderHome();
      showScreen("home");
    });
    box.appendChild(btn);
  });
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
  $("care-tip").textContent = tips(lang)[state.tipIndex % tips(lang).length];

  const sc = scenario(lang, state.scenarioId);
  const mins = SESSION_LENGTHS.find((x) => x.id === state.lengthId)?.minutes || 5;
  $("hero-pill").textContent = `${sc.title} · ${t(ui.minutesUnit, lang, mins)}`;

  const row = $("scenario-row");
  row.innerHTML = "";
  scenarios(lang).forEach((s) => {
    const selected = s.id === state.scenarioId;
    const color = SCENARIO_COLORS[s.id] || "#1BA98C";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "scenario-tile" + (selected ? " selected" : "");
    b.style.borderColor = selected ? color : "";
    b.style.background = selected ? color + "12" : "";
    b.innerHTML = `<span class="icon" style="background:${selected ? color : color + "20"};color:${selected ? "#fff" : color}">${SCENARIO_SVGS[s.id] || ""}</span><span class="title">${s.title}</span>`;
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
    b.innerHTML = `<span class="mins">${t(ui.minutesUnit, lang, L.minutes)}</span><span class="lbl">${L.label[lang] || L.label.en}</span>`;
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
    const pal = PALETTES[type] || PALETTES.hum;
    const step = document.createElement("div");
    step.className = "seq-step";
    step.innerHTML = `<span class="glyph" style="background:${pal.deep}1a;color:${pal.deep}">${EXERCISE_SVGS[type] || ""}</span><span class="lbl">${ex.shortTitle}</span>`;
    strip.appendChild(step);
    if (i < budget.length - 1) {
      const dot = document.createElement("div");
      dot.className = "seq-dot";
      strip.appendChild(dot);
    }
  });

  $("btn-start-label").textContent = t(ui.startWarmup, lang, mins);
  startAmbientCanvas();
}

function buildPhaseSegments(plan) {
  const container = $("phase-dots");
  container.innerHTML = "";
  plan.phases.forEach((ph) => {
    const seg = document.createElement("div");
    seg.className = "phase-seg";
    seg.style.flex = String(Math.max(1, ph.seconds));
    const fill = document.createElement("div");
    fill.className = "phase-seg-fill";
    seg.appendChild(fill);
    container.appendChild(seg);
  });
  state.phaseSegmentsBuilt = plan.phases.length;
}

async function ensureBank() {
  setLoading(true, t(ui.loadingAudio, state.lang || "en"));
  try {
    state.bank = await AudioBank.load(state.lang);
  } finally {
    setLoading(false);
  }
}

async function startSession() {
  await state.engine.unlock();
  if (!state.bank) await ensureBank();
  stopAmbientCanvas();
  const sc = scenario(state.lang, state.scenarioId);
  state.plan = planSession({
    scenario: sc,
    lengthId: state.lengthId,
    bank: state.bank,
    lang: state.lang,
  });
  buildPhaseSegments(state.plan);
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
  $("guide-backdrop").classList.remove("show");
  state.controller?.dispose();
  state.controller = null;
  state.holdingWake = false;
  releaseWakeLock();
  state.tipIndex++;
  renderHome();
  showScreen("home");
}

function finishToDone() {
  stopLoop();
  state.holdingWake = false;
  releaseWakeLock();
  const lang = state.lang;
  const mins = SESSION_LENGTHS.find((x) => x.id === state.lengthId)?.minutes || 5;
  $("done-title").textContent = t(ui.youreReady, lang);
  $("done-meta").textContent = `${state.plan?.scenario?.title || ""} · ${t(ui.minutesUnit, lang, mins)}`;
  $("done-tip").textContent = state.plan?.scenario?.tip || tips(lang)[0];
  $("done-easy").textContent = easyNote(lang);
  $("btn-home").textContent = t(ui.done, lang);
  showScreen("done");
  startAmbientCanvas();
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
    if (c.finished && c.finishedTime > 0.6) {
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
  const pal = PALETTES[p.exercise.type] || PALETTES.breathe;

  $("phase-title").textContent = p.exercise.title;
  $("phase-sub").textContent = t(ui.leftSeconds, lang, idx, total, left);
  $("btn-pause").textContent = c.paused ? t(ui.resume, lang) : t(ui.pause, lang);
  $("btn-pause").style.color = pal.deep;
  $("btn-mute").innerHTML = c.muted ? MUTE_OFF_SVG : MUTE_ON_SVG;
  $("btn-mute").title = c.muted ? t(ui.unmute, lang) : t(ui.mute, lang);
  $("paused-badge").textContent = t(ui.paused, lang);
  $("paused-badge").classList.toggle("show", c.paused && !c.finished);

  const bar = $("caption-bar");
  const hideBar = p.exercise.type === "speak" && !c.caption;
  bar.classList.toggle("hidden", hideBar);
  bar.classList.toggle("speaking", !!c.caption);
  $("caption-text").textContent = c.caption || p.exercise.hint;

  // Update segmented phase dots
  const segs = $("phase-dots").children;
  for (let i = 0; i < segs.length; i++) {
    const fill = segs[i].firstElementChild;
    if (!fill) continue;
    let pct = 0;
    if (c.finished || i < c.phaseIndex) pct = 100;
    else if (i === c.phaseIndex) pct = Math.min(100, (c.phaseTime / Math.max(0.1, p.seconds)) * 100);
    fill.style.width = `${pct}%`;
    fill.style.background = pal.accent;
  }
}

function paintFrame(clock) {
  const c = state.controller;
  const canvas = $("scene-canvas");
  if (!c) return;
  const p = c.phase;
  const lang = state.lang;
  const moment = c.guideMoment();
  const activeLine = p.exercise.type === "speak" ? c.activeSpeakLine() : null;
  paintScene(canvas, {
    t: clock,
    lang,
    type: c.finished ? "speak" : p.exercise.type,
    finished: c.finished,
    phaseTime: c.phaseTime,
    welcomeUntil: p.welcomeUntil || 0,
    releaseUntil: p.releaseUntil || 0,
    talk: c.talk,
    hasCaption: !!c.caption,
    moment,
    guide: p.guide || null,
    guideTime: c.guideTime,
    activeLine,
    scenarioTarget: c.plan.scenario.target,
    langUi: {
      breatheIn: t(ui.breatheIn, lang),
      sssOut: t(ui.sssOut, lang),
      ribsWiden: t(ui.ribsWiden, lang),
      ribsStayOpen: t(ui.ribsStayOpen, lang),
      diaphragmDrops: t(ui.diaphragmDrops, lang),
      longSteadySss: t(ui.longSteadySss, lang),
      releaseShoulders: t(ui.releaseShoulders, lang),
      loosenJaw: t(ui.loosenJaw, lang),
      getReady: t(ui.getReady, lang),
      sayItOutLoud: t(ui.sayItOutLoud, lang),
      itCarried: t(ui.itCarried, lang),
      standTall: t(ui.standTall, lang),
      shouldersDown: t(ui.shouldersDown, lang),
      breathNotPush: t(ui.breathNotPush, lang),
      lovely: t(ui.lovely, lang),
      humUnit: t(ui.humUnit, lang),
      trillUnit: t(ui.trillUnit, lang),
      throughTheStraw: t(ui.throughTheStraw, lang),
      glideUnit: t(ui.glideUnit, lang),
      fiveSteps: t(ui.fiveSteps, lang),
      follow: t(ui.follow, lang),
    },
  });
}

function openGuideSheet() {
  const c = state.controller;
  if (!c || c.finished) return;
  const ex = c.phase.exercise;
  const pal = PALETTES[ex.type] || PALETTES.breathe;
  $("guide-title").textContent = ex.title;
  $("guide-title").style.color = pal.deep;
  $("guide-why").textContent = ex.why;
  const ol = $("guide-steps");
  ol.innerHTML = "";
  (ex.how || []).forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    ol.appendChild(li);
  });
  $("guide-note").textContent = easyNote(state.lang);
  $("btn-close-guide").textContent = t(ui.done, state.lang);
  $("guide-backdrop").classList.add("show");
}

/* —— Wire buttons —— */
$("btn-change-lang").onclick = () => {
  renderLangPicker();
  showScreen("lang");
  startAmbientCanvas();
};

$("btn-start").onclick = () => startSession();

$("btn-exit").onclick = () => {
  if (confirm(t(ui.exitConfirm, state.lang))) {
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
$("btn-info").onclick = () => openGuideSheet();
$("btn-close-guide").onclick = () => $("guide-backdrop").classList.remove("show");
$("guide-backdrop").onclick = (e) => {
  if (e.target === $("guide-backdrop")) $("guide-backdrop").classList.remove("show");
};
$("btn-home").onclick = () => endSessionToHome();

installWakeLockVisibilityHandler(() => state.holdingWake);

/* —— Ambient studio canvases (Home / Language / Done) —— */
let ambientRaf = 0;
const prefersReduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

function startAmbientCanvas() {
  stopAmbientCanvas();
  const calm = prefersReduced();
  const tick = (ts) => {
    ambientRaf = requestAnimationFrame(tick);
    const t = ts / 1000;
    if (screens.home.classList.contains("active")) {
      paintHarmonicBanner($("home-wave"), t, calm);
      paintMascotCanvas(
        $("home-mascot"),
        (tt) => ({
          mouth: MascotMouth.SMILE,
          eyes: MascotEyes.OPEN,
          arms: Math.sin(tt * 2.2) > 0.55 ? MascotArms.WAVE : MascotArms.GENTLE,
          tilt: 2.2 * Math.sin(tt * 1.25),
          browLift: 0.15 + 0.1 * Math.sin(tt * 1.5),
          glow: 0.55,
        }),
        t,
        calm,
      );
    }
    if (screens.lang.classList.contains("active")) {
      paintHarmonicBanner($("lang-wave"), t, calm);
      paintMascotCanvas(
        $("lang-mascot"),
        (tt) => ({
          mouth: MascotMouth.SMILE,
          eyes: MascotEyes.OPEN,
          arms: Math.sin(tt * 2.2) > 0.45 ? MascotArms.WAVE : MascotArms.GENTLE,
          tilt: 2 * Math.sin(tt * 1.2),
          glow: 0.6,
        }),
        t,
        calm,
      );
    }
    if (screens.done.classList.contains("active")) {
      paintCompletionEmblem($("done-emblem"), t, calm);
      paintMascotCanvas(
        $("done-mascot"),
        (tt) => ({
          mouth: MascotMouth.GRIN,
          eyes: MascotEyes.HAPPY,
          arms: MascotArms.CHEER,
          jump: 0.06 + 0.035 * Math.abs(Math.sin(tt * 4)),
          browLift: 0.4,
          glow: 0.7,
        }),
        t,
        calm,
      );
    }
  };
  ambientRaf = requestAnimationFrame(tick);
}
function stopAmbientCanvas() {
  if (ambientRaf) cancelAnimationFrame(ambientRaf);
  ambientRaf = 0;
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
    startAmbientCanvas();
  } else {
    try {
      await ensureBank();
      renderHome();
      showScreen("home");
    } catch (e) {
      console.error(e);
      state.lang = null;
      renderLangPicker();
      showScreen("lang");
      startAmbientCanvas();
    }
  }
})();
