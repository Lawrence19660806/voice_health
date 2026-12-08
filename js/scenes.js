/**
 * Session Canvas scenes — layout matched to Android VoiceScenes / BreatheScene / SpeakScene.
 */
import { PALETTES } from "./content.js";
import { drawCoach, Mouth, Eyes, Arms, speakingOr } from "./milo.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, W, H, type) {
  const p = PALETTES[type] || PALETTES.hum;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, p.top);
  g.addColorStop(1, p.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function voiceState(moment) {
  const voiced = !!moment?.voiced;
  const level = voiced ? moment.level || 0 : 0;
  const breathingIn =
    moment != null && moment.clipTime < moment.unit.voiceStart;
  let inBreath = 0;
  if (moment) {
    const gap = moment.unit.voiceStart - moment.unit.start;
    if (moment.clipTime < moment.unit.voiceStart && gap > 0) {
      inBreath = Math.min(1, Math.max(0, (moment.clipTime - moment.unit.start) / gap));
    }
  }
  return { voiced, level, breathingIn, inBreath, pitch: moment?.pitch ?? 0.5 };
}

function breathSquash(v) {
  if (v.breathingIn) return 0.045 * ease(v.inBreath);
  if (v.voiced) return 0.045 * (1 - ease(Math.min(1, 0.5)));
  return 0;
}

function ease(x) {
  return x * x * (3 - 2 * x);
}

function drawPitchLane(ctx, W, laneH, guide, guideTime, accent, label) {
  if (!guide) return;
  const pad = 16;
  const x0 = pad;
  const y0 = 8;
  const laneW = W - pad * 2;
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x0, y0, laneW, laneH, 28);
  ctx.fill();

  if (label) {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    roundRect(ctx, x0 + 14, y0 + 10, Math.min(120, laneW * 0.35), 22, 11);
    ctx.fill();
    ctx.fillStyle = "#2B1B3F";
    ctx.font = "600 12px Nunito, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x0 + 14 + Math.min(120, laneW * 0.35) / 2, y0 + 25);
  }

  const top = y0 + 40;
  const bot = y0 + laneH - 14;
  const left = x0 + 26;
  const right = x0 + laneW - 26;

  // Dashed target path from guide pitch over current unit
  const clipT = typeof guide.wrap === "function" ? guide.wrap(Math.max(0, guideTime)) : Math.max(0, guideTime);
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const tt = clipT - (1 - u) * 1.2;
    const p = guide.pitchAt ? guide.pitchAt(typeof guide.wrap === "function" ? guide.wrap(tt) : tt) : null;
    if (p == null) {
      started = false;
      continue;
    }
    const x = left + u * (right - left);
    const y = bot - p * (bot - top);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  const pitch = guide.pitchAt ? guide.pitchAt(clipT) : null;
  if (pitch != null && guideTime >= 0) {
    const bx = right - 4;
    const by = bot - pitch * (bot - top);
    ctx.fillStyle = accent || "#fff";
    ctx.beginPath();
    ctx.arc(bx, by, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(43,27,63,0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function buzzRings(ctx, cx, cy, w, level, t, color) {
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.55 + i / 4) % 1;
    const r = w * (0.5 + 0.75 * u);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.42 * (1 - u) * (0.35 + 0.65 * level);
    ctx.lineWidth = 7 - 4 * u;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function laneLabel(state) {
  const m = state.moment;
  const ui = state.langUi || {};
  if (!m) return ui.getReady || "Get ready";
  if (m.clipTime < m.unit.voiceStart) return ui.breatheIn || "Breathe in";
  return ui.follow || "Follow";
}

function drawVoiceExercise(ctx, W, H, state, mouthWhenVoiced) {
  const v = voiceState(state.moment);
  const talk = state.talk || 0;
  const laneH = Math.min(H * 0.28, 160);
  const accent = (PALETTES[state.type] || {}).accent || "#fff";

  drawPitchLane(ctx, W, laneH, state.guide, state.guideTime, accent, laneLabel(state));

  const stageTop = laneH + 16;
  const stageH = H - stageTop - 20;
  const cx = W / 2;
  const cy = stageTop + stageH * 0.52;
  const bw = Math.min(W * 0.46, stageH * 0.62);

  if (v.voiced) buzzRings(ctx, cx, cy - bw * 0.02, bw, v.level, state.t, "rgba(255,255,255,0.9)");

  const { mouth, open } = speakingOr(
    talk,
    v.breathingIn ? Mouth.OOH : v.voiced ? mouthWhenVoiced : Mouth.SMILE,
    0.15,
  );

  drawCoach(
    ctx,
    cx,
    cy,
    bw,
    {
      mouth,
      open,
      eyes: v.voiced ? Eyes.HAPPY : Eyes.OPEN,
      arms: Arms.DOWN,
      buzz: v.level,
      squash: breathSquash(v),
      puff: mouthWhenVoiced === Mouth.TRILL && v.voiced ? 0.4 : 0,
    },
    state.t,
  );
}

function drawBreathe(ctx, W, H, state) {
  const { phaseTime, releaseUntil = 0, welcomeUntil = 0, moment, talk, t } = state;
  const cx = W / 2;
  const cy = H * 0.48;

  if (phaseTime < welcomeUntil) {
    const pulse = 0.5 + 0.5 * Math.sin(phaseTime * 3);
    const r = 48 + talk * 20 + pulse * 6;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r * 1.6);
    g.addColorStop(0, "rgba(255,226,122,0.9)");
    g.addColorStop(1, "rgba(255,226,122,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
    ctx.fill();
    const bw = Math.min(W * 0.5, H * 0.55);
    drawCoach(ctx, cx, cy + 10, bw, { mouth: Mouth.SMILE, eyes: Eyes.OPEN, arms: Arms.WAVE }, t);
    return;
  }

  if (phaseTime < releaseUntil) {
    const bw = Math.min(W * 0.48, H * 0.55);
    drawCoach(
      ctx,
      cx,
      cy,
      bw,
      { mouth: Mouth.SMILE, eyes: Eyes.OPEN, arms: Arms.ROLL, squash: 0.02 * Math.sin(phaseTime * 2.2) },
      t,
    );
    return;
  }

  let inhale = 0.5;
  if (moment) {
    const u = moment.unit;
    const split = (u.split ?? (u.start + u.seconds * 0.45)) - u.start;
    inhale =
      moment.unitTime < split
        ? moment.unitTime / Math.max(split, 0.01)
        : 1 - (moment.unitTime - split) / Math.max(u.seconds - split, 0.01);
    inhale = Math.min(1, Math.max(0, inhale));
  } else {
    inhale = 0.5 + 0.5 * Math.sin(phaseTime * 0.8);
  }

  const expand = 0.85 + 0.27 * inhale;
  // Anatomical torso (simplified match to Android breathe scene)
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 72 * expand, 100, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const yy = cy - 42 + i * 18;
    const rw = (50 + i * 4) * expand;
    ctx.beginPath();
    ctx.ellipse(cx, yy, rw, 11, 0, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,226,122,0.95)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 52 * expand, cy + 38);
  ctx.quadraticCurveTo(cx, cy + 38 + inhale * 30, cx + 52 * expand, cy + 38);
  ctx.stroke();

  if (inhale < 0.45) {
    for (let i = 0; i < 16; i++) {
      const yy = cy + 78 + i * 8 + ((phaseTime * 40 + i * 7) % 20);
      const xx = cx + Math.sin(phaseTime * 4 + i) * 6;
      ctx.fillStyle = `rgba(255,255,255,${0.35 - i * 0.015})`;
      ctx.beginPath();
      ctx.ellipse(xx, yy, 4, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const bw = Math.min(W * 0.28, H * 0.32);
  drawCoach(
    ctx,
    cx + W * 0.28,
    H * 0.78,
    bw,
    {
      mouth: inhale > 0.5 ? Mouth.OOH : Mouth.SSS,
      open: inhale > 0.5 ? 0.3 : 0,
      eyes: Eyes.OPEN,
      arms: Arms.OPEN,
      squash: (inhale - 0.5) * 0.08,
    },
    t,
  );
}

function drawSpeak(ctx, W, H, state) {
  const line = state.activeLine;
  const talk = state.talk || 0;
  const t = state.t;
  const cx = W / 2;
  const cy = H * 0.42;
  const bw = Math.min(W * 0.42, H * 0.48);

  // Projection arcs
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.45 + i * 0.33) % 1;
    const r = bw * (0.55 + phase * 0.9);
    ctx.strokeStyle = `rgba(255,226,122,${(1 - phase) * 0.55})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - bw * 0.1, r, -0.9, -0.2);
    ctx.stroke();
  }

  drawCoach(
    ctx,
    cx,
    cy,
    bw,
    {
      mouth: talk > 0.08 ? Mouth.TALK : Mouth.SMILE,
      open: talk,
      eyes: Eyes.OPEN,
      arms: Arms.OPEN,
    },
    t,
  );

  if (line?.text) {
    const boxY = H * 0.72;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(ctx, 20, boxY, W - 40, 72, 18);
    ctx.fill();
    ctx.fillStyle = "#2B1B3F";
    ctx.font = "700 18px Fredoka, Nunito, system-ui, sans-serif";
    ctx.textAlign = "center";
    const words = line.text.split(" ");
    const mode = line.mode;
    // Simple karaoke: highlight progressing word
    const progress =
      mode === "speak"
        ? Math.min(1, Math.max(0, (state.phaseTime - line.speakAt) / Math.max(0.01, line.speakEnd - line.speakAt)))
        : mode === "done"
          ? 1
          : 0;
    const active = Math.floor(progress * words.length);
    let x = W / 2;
    // Draw as single centered string with bold active word approximated
    ctx.fillText(line.text, x, boxY + 42);
    if (mode === "breathe") {
      ctx.font = "600 12px Nunito, system-ui";
      ctx.fillStyle = "#6A5A7E";
      ctx.fillText(state.langUi?.breatheIn || "Breathe in", x, boxY + 62);
    }
  }
}

function drawDone(ctx, W, H, state) {
  const p = PALETTES.speak;
  // Sunrise done feel
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#FF7A59");
  g.addColorStop(1, "#FFD06B");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const bw = Math.min(W * 0.5, H * 0.55);
  drawCoach(
    ctx,
    W / 2,
    H * 0.48,
    bw,
    { mouth: Mouth.GRIN, eyes: Eyes.HAPPY, arms: Arms.CHEER, jump: 0.08 + 0.04 * Math.sin(state.t * 4) },
    state.t,
  );
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} state
 */
export function paintScene(canvas, state) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const W = Math.max(1, Math.floor(rect.width * dpr));
  const H = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  if (state.finished) {
    drawDone(ctx, W, H, state);
    return;
  }

  drawBackdrop(ctx, W, H, state.type);

  switch (state.type) {
    case "breathe":
      drawBreathe(ctx, W, H, state);
      break;
    case "hum":
      drawVoiceExercise(ctx, W, H, state, Mouth.HUM);
      break;
    case "trill":
      drawVoiceExercise(ctx, W, H, state, Mouth.TRILL);
      break;
    case "straw":
      drawVoiceExercise(ctx, W, H, state, Mouth.STRAW);
      break;
    case "glide":
      drawVoiceExercise(ctx, W, H, state, Mouth.OOH);
      break;
    case "speak":
      drawSpeak(ctx, W, H, state);
      break;
    case "cool_down":
      drawVoiceExercise(ctx, W, H, state, Mouth.HUM);
      break;
    default:
      drawVoiceExercise(ctx, W, H, state, Mouth.SMILE);
  }
}
