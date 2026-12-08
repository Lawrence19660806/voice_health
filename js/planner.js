import { BUDGETS, exercise } from "./content.js";

const LEAD = 1.0;
const AFTER_INTRO = 0.45;
const TAIL = 0.35;

function unitsFor(guide, available) {
  let n = 0;
  let used = 0;
  while (n < 200) {
    const next = guide.units[n % guide.units.length].seconds;
    if (used + next / 2 > available) break;
    used += next;
    n++;
  }
  return Math.max(n, 1);
}

function guided(ex, budget, bank, introId, guideId, unitCues) {
  const cues = [{ kind: "chime", t: 0, clipId: "sfx_phase" }, { kind: "say", t: LEAD, clipId: introId }];
  const guideAt = LEAD + bank.secondsOf(introId) + AFTER_INTRO;
  const guide = bank.guide(guideId);
  if (!guide) {
    return { exercise: ex, seconds: Math.max(budget, guideAt + 4), cues, guideAt, guideUnits: 0 };
  }
  const n = unitsFor(guide, budget - guideAt);
  for (const [unit, clipId] of Object.entries(unitCues)) {
    const u = Number(unit);
    if (u < n) cues.push({ kind: "say", t: guideAt + guide.startOfUnit(u) + 0.05, clipId });
  }
  cues.sort((a, b) => a.t - b.t);
  return {
    exercise: ex,
    seconds: guideAt + guide.secondsForUnits(n) + TAIL,
    cues,
    guide,
    guideAt,
    guideUnits: n,
  };
}

function breathe(ex, budget, bank, first) {
  const cues = [{ kind: "chime", t: 0, clipId: first ? "sfx_start" : "sfx_phase" }];
  let t = LEAD;
  let welcomeUntil = 0;
  if (first && bank.clip("narr_welcome")) {
    cues.push({ kind: "say", t, clipId: "narr_welcome" });
    t += bank.secondsOf("narr_welcome") + 0.5;
    welcomeUntil = t;
  }
  cues.push({ kind: "say", t, clipId: "narr_release_intro" });
  t += bank.secondsOf("narr_release_intro") + 3.2;
  const releaseUntil = t;
  cues.push({ kind: "say", t, clipId: "narr_breath_intro" });
  t += bank.secondsOf("narr_breath_intro") + AFTER_INTRO;
  const guide = bank.guide("guide_breath");
  if (!guide) {
    return {
      exercise: ex,
      seconds: Math.max(budget, t + 24),
      cues: cues.sort((a, b) => a.t - b.t),
      guideAt: t,
      welcomeUntil,
      releaseUntil,
      guideUnits: 0,
    };
  }
  const n = unitsFor(guide, budget - t);
  const split = guide.units[0].split - guide.units[0].start;
  const at = (unit, offset, clipId) => {
    if (unit < n) cues.push({ kind: "say", t: t + guide.startOfUnit(unit) + offset, clipId });
  };
  at(0, 0, "narr_breath_in_1");
  at(0, split, "narr_breath_out_1");
  at(1, 0, "narr_breath_in_2");
  at(1, split, "narr_breath_out_2");
  at(2, 0.3, "narr_breath_cue_3");
  return {
    exercise: ex,
    seconds: t + guide.secondsForUnits(n) + TAIL,
    cues: cues.sort((a, b) => a.t - b.t),
    guide,
    guideAt: t,
    guideUnits: n,
    welcomeUntil,
    releaseUntil,
  };
}

function speakDuration(text, round, lang) {
  const cjk = [...text].filter((ch) => {
    const c = ch.codePointAt(0);
    return c >= 0x4e00 && c <= 0x9fff;
  }).length;
  if (lang !== "en" || cjk > text.length / 2) {
    const pace = round === 0 ? 0.28 : 0.34;
    return Math.max(2.2, Math.max(cjk, 1) * pace + 0.5);
  }
  const words = text.split(/\s+/).filter(Boolean).length;
  const pace = round === 0 ? 0.42 : 0.48;
  return Math.max(2.2, words * pace + 0.5);
}

function speak(ex, budget, bank, scenario, lang) {
  const cues = [{ kind: "chime", t: 0, clipId: "sfx_phase" }, { kind: "say", t: LEAD, clipId: "narr_speak_intro" }];
  let t = LEAD + bank.secondsOf("narr_speak_intro") + 0.6;
  const guideAt = t;
  const lines = [];
  let i = 0;
  while (i < scenario.lines.length || t < budget - 3) {
    const text = scenario.lines[i % scenario.lines.length];
    const round = Math.floor(i / scenario.lines.length);
    let breathe = 1.8;
    let cueId = null;
    if (i === 1) cueId = "narr_speak_cue_pace";
    else if (i === scenario.lines.length) cueId = "narr_speak_cue_again";
    if (cueId && bank.clip(cueId)) {
      cues.push({ kind: "say", t, clipId: cueId });
      breathe = Math.max(breathe, bank.secondsOf(cueId) + 0.4);
    }
    const speakAt = t + breathe;
    const speakEnd = speakAt + speakDuration(text, round, lang);
    const endAt = speakEnd + 1.0;
    cues.push({ kind: "chime", t: speakAt, clipId: "sfx_line" });
    lines.push({ text, breatheAt: t, speakAt, speakEnd, endAt, round });
    t = endAt;
    i++;
    if (i > 40) break;
  }
  return {
    exercise: ex,
    seconds: t + TAIL,
    cues: cues.sort((a, b) => a.t - b.t),
    guideAt,
    lines,
    guideUnits: 0,
  };
}

export function planSession({ scenario, lengthId, bank, lang }) {
  const budget = BUDGETS[lengthId] || BUDGETS.standard;
  const phases = budget.map(([type, secs], index) => {
    const ex = exercise(lang, type);
    if (type === "breathe") return breathe(ex, secs, bank, index === 0);
    if (type === "hum") {
      return guided(ex, secs, bank, "narr_hum_intro", "guide_hum", {
        1: "narr_hum_cue_buzz",
        3: "narr_hum_cue_higher",
        6: "narr_hum_cue_light",
      });
    }
    if (type === "trill") {
      return guided(ex, secs, bank, "narr_trill_intro", "guide_trill", {
        1: "narr_trill_cue_loose",
        3: "narr_trill_cue_cheeks",
      });
    }
    if (type === "straw") {
      return guided(ex, secs, bank, "narr_straw_intro", "guide_straw", {
        1: "narr_straw_cue_bubbles",
        2: "narr_straw_cue_nostraw",
      });
    }
    if (type === "glide") {
      return guided(ex, secs, bank, "narr_glide_intro", "guide_glide", {
        1: "narr_glide_cue_steps",
        2: "narr_glide_cue_easy",
        4: "narr_glide_cue_smooth",
      });
    }
    if (type === "cool_down") {
      return guided(ex, secs, bank, "narr_cool_intro", "guide_cooldown", {
        1: "narr_cool_cue_water",
      });
    }
    return speak(ex, secs, bank, scenario, lang);
  });
  const totalSeconds = phases.reduce((s, p) => s + p.seconds, 0);
  return { scenario, lengthId, phases, totalSeconds };
}
