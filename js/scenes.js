/**
 * Session Canvas scenes — Warm Acoustic Studio worlds + Studio Milo mascot
 * with 1:1 parity to Android VoiceScenes / BreatheScene / SpeakScene / PitchLane.
 */
import { PALETTES } from "./content.js";
import { drawStudioBackdrop, hash, hexAlpha, resizeCanvas } from "./studio.js";
import { drawMascot, MascotMouth, MascotEyes, MascotArms, mascotMouthOrTalk } from "./mascot.js";

function ease(u) {
  const x = Math.max(0, Math.min(1, u));
  return 0.5 - 0.5 * Math.cos(x * Math.PI);
}

function ramp(a, b, x) {
  return ease((x - a) / (b - a));
}

function median3(a, b, c) {
  return Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawGlassPill(ctx, text, x, y, align = "left") {
  ctx.save();
  ctx.font = "700 12px Nunito, system-ui, -apple-system, sans-serif";
  const tw = ctx.measureText(text).width;
  const pw = tw + 22;
  const ph = 26;
  const bx = align === "center" ? x - pw / 2 : align === "right" ? x - pw : x;
  const by = y - ph / 2;
  ctx.fillStyle = "rgba(11,24,38,0.52)";
  roundRect(ctx, bx, by, pw, ph, 13);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, bx + pw / 2, by + ph / 2 + 0.5);
  ctx.restore();
}

function voiceState(moment) {
  const voiced = !!moment?.voiced;
  const level = voiced ? moment.level || 0 : 0;
  const breathingIn = moment != null && moment.clipTime < moment.unit.voiceStart;
  let inBreath = 0;
  if (moment) {
    const gap = moment.unit.voiceStart - moment.unit.start;
    if (moment.clipTime < moment.unit.voiceStart && gap > 0) {
      inBreath = Math.max(0, Math.min(1, (moment.clipTime - moment.unit.start) / gap));
    }
  }
  return { voiced, level, breathingIn, inBreath, pitch: moment?.pitch ?? 0.5, m: moment };
}

function breathSquash(v) {
  if (v.breathingIn) return 0.045 * ease(v.inBreath);
  if (v.voiced && v.m) return 0.045 * (1 - ease((v.m.clipTime - v.m.unit.voiceStart) / 1.2));
  return 0;
}

function laneLabel(state) {
  const m = state.moment;
  const u = state.langUi || {};
  if (!m) return u.getReady || "Get ready";
  if (m.clipTime < m.unit.voiceStart) return u.breatheIn || "Breathe in";
  if (m.clipTime > m.unit.voiceEnd) return u.lovely || "Lovely";
  switch (m.unit.kind) {
    case "hum": return u.humUnit || "Hum";
    case "trill": return u.trillUnit || "Trill";
    case "straw": return u.throughTheStraw || "Through the straw";
    case "glide": return u.glideUnit || "Glide";
    case "steps": return u.fiveSteps || "Five steps";
    default: return u.follow || "Follow";
  }
}

/** Spike-free Bezier frosted glass PitchLane spanning the entire current demonstration unit. */
function drawPitchLane(ctx, x0, y0, laneW, laneH, state, pal) {
  const guide = state.guide;
  if (!guide) return;
  const m = state.moment;
  const unit = m?.unit || guide.units[0];
  if (!unit) return;

  ctx.fillStyle = "rgba(255,255,255,0.09)";
  roundRect(ctx, x0, y0, laneW, laneH, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const padX = 22;
  const top = y0 + 44;
  const bot = y0 + laneH - 18;
  const left = x0 + padX;
  const right = x0 + laneW - padX;
  const span = Math.max(0.1, unit.end - unit.start);

  const xOf = (ct) => left + (right - left) * ((ct - unit.start) / span);
  const yOf = (p) => bot - (bot - top) * p;

  for (let i = 0; i <= 2; i++) {
    const y = yOf(i / 2);
    const lg = ctx.createLinearGradient(left, y, right, y);
    lg.addColorStop(0, "rgba(255,255,255,0)");
    lg.addColorStop(0.15, "rgba(255,255,255,0.16)");
    lg.addColorStop(0.85, "rgba(255,255,255,0.16)");
    lg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }

  const rawT = [];
  const rawP = [];
  for (let s = unit.voiceStart; s <= unit.voiceEnd; s += 0.04) {
    const p = guide.pitchAt(s);
    if (p != null) {
      rawT.push(s);
      rawP.push(p);
    }
  }
  const pts = [];
  const times = [];
  if (rawP.length >= 3) {
    const med = rawP.map((_, i) =>
      median3(rawP[Math.max(0, i - 1)], rawP[i], rawP[Math.min(rawP.length - 1, i + 1)]),
    );
    for (let i = 0; i < med.length; i++) {
      const prev = med[Math.max(0, i - 1)];
      const cur = med[i];
      const next = med[Math.min(med.length - 1, i + 1)];
      const avg = Math.abs(next - prev) > 0.35 ? cur : prev * 0.25 + cur * 0.5 + next * 0.25;
      times.push(rawT[i]);
      pts.push({ x: xOf(rawT[i]), y: yOf(avg) });
    }
  } else {
    for (let i = 0; i < rawP.length; i++) {
      times.push(rawT[i]);
      pts.push({ x: xOf(rawT[i]), y: yOf(rawP[i]) });
    }
  }

  const traceBezier = (arr) => {
    ctx.beginPath();
    if (!arr.length) return;
    ctx.moveTo(arr[0].x, arr[0].y);
    for (let i = 1; i < arr.length - 1; i++) {
      const mx = (arr[i].x + arr[i + 1].x) * 0.5;
      const my = (arr[i].y + arr[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(arr[i].x, arr[i].y, mx, my);
    }
    const last = arr[arr.length - 1];
    ctx.lineTo(last.x, last.y);
  };

  const now = m?.clipTime ?? unit.start;
  const donePts = [];
  for (let i = 0; i < pts.length; i++) {
    if (times[i] <= now) donePts.push(pts[i]);
  }

  if (donePts.length >= 2) {
    traceBezier(donePts);
    ctx.lineTo(donePts[donePts.length - 1].x, bot);
    ctx.lineTo(donePts[0].x, bot);
    ctx.closePath();
    const fg = ctx.createLinearGradient(0, top, 0, bot);
    fg.addColorStop(0, hexAlpha(pal.accent, 0.25));
    fg.addColorStop(1, hexAlpha(pal.accent, 0));
    ctx.fillStyle = fg;
    ctx.fill();
  }

  if (pts.length >= 2) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    traceBezier(pts);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 14;
    ctx.stroke();
    traceBezier(pts);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 7.5;
    ctx.stroke();
  }

  if (donePts.length >= 2) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    traceBezier(donePts);
    ctx.strokeStyle = hexAlpha(pal.accent, 0.28);
    ctx.lineWidth = 17;
    ctx.stroke();
    traceBezier(donePts);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 7.5;
    ctx.stroke();
    traceBezier(donePts);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  const startPt = pts[0] || { x: xOf(unit.voiceStart), y: yOf(0.5) };
  const gapY = startPt.y;
  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = "rgba(255,255,255,0.32)";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left, gapY);
  ctx.lineTo(startPt.x, gapY);
  ctx.stroke();
  ctx.restore();

  if (m && m.clipTime < unit.voiceStart) {
    const cx = Math.max(left, Math.min(startPt.x, xOf(m.clipTime)));
    ctx.strokeStyle = hexAlpha(pal.accent, 0.7);
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(left, gapY);
    ctx.lineTo(cx, gapY);
    ctx.stroke();
  }

  let ball;
  if (!m) ball = { x: left, y: gapY };
  else if (m.clipTime < unit.voiceStart) ball = { x: xOf(m.clipTime), y: gapY };
  else if (donePts.length) ball = { x: xOf(Math.min(m.clipTime, unit.voiceEnd)), y: donePts[donePts.length - 1].y };
  else if (m.pitch != null) ball = { x: xOf(m.clipTime), y: yOf(m.pitch) };
  else ball = { x: xOf(Math.min(m.clipTime, unit.voiceEnd)), y: gapY };

  const voiced = !!m?.voiced;
  const level = m?.level || 0;
  const r = 9.5 * (voiced ? 1 + 0.22 * level : 0.88 + 0.07 * Math.sin(state.phaseTime * 4.5));

  const bg = ctx.createRadialGradient(ball.x, ball.y, 1, ball.x, ball.y, r * 3.3);
  bg.addColorStop(0, hexAlpha(pal.accent, voiced ? 0.6 : 0.28));
  bg.addColorStop(1, hexAlpha(pal.accent, 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r * 3.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r * 0.56, 0, Math.PI * 2);
  ctx.fill();

  if (m && m.clipTime < unit.voiceStart) {
    const leftSec = unit.voiceStart - m.clipTime;
    const pips = Math.max(0, Math.min(4, Math.floor(leftSec / 0.55)));
    for (let i = 0; i < pips; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.92 - i * 0.14})`;
      roundRect(ctx, startPt.x - (i + 1) * 11, gapY - 21, 6, 6, 3);
      ctx.fill();
    }
  }

  drawGlassPill(ctx, laneLabel(state), x0 + 12, y0 + 23, "left");
}

function drawCueArrow(ctx, x1, y1, x2, y2, color, width) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const head = width * 2.5;
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * head - uy * head * 0.65, y2 - uy * head + ux * head * 0.65);
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * head + uy * head * 0.65, y2 - uy * head - ux * head * 0.65);
  ctx.stroke();
  ctx.restore();
}

/* —— BREATHE: Welcome Milo -> Release Milo -> Anatomical Torso + Companion Milo —— */
function drawBreathe(ctx, W, H, topY, botY, state, pal) {
  const { phaseTime, welcomeUntil = 0, releaseUntil = 0, moment, talk, langUi = {} } = state;
  const stageH = botY - topY;
  const cx = W * 0.5;
  const cy = topY + stageH * 0.5;

  if (phaseTime < welcomeUntil) {
    const mw = Math.min(W * 0.48, stageH * 0.48);
    const energy = 0.25 + 0.75 * Math.min(1, talk || 0);
    for (let i = 0; i < 3; i++) {
      const u = (phaseTime * 0.38 + i / 3) % 1;
      ctx.strokeStyle = hexAlpha(pal.accent, (1 - u) * 0.34 * energy);
      ctx.lineWidth = 2.6 - 1.4 * u;
      ctx.beginPath();
      ctx.arc(cx, cy - mw * 0.05, mw * (0.55 + 0.65 * u), 0, Math.PI * 2);
      ctx.stroke();
    }
    const { mouth, open } = mascotMouthOrTalk(talk, MascotMouth.GRIN, 0.25);
    drawMascot(
      ctx,
      cx,
      cy,
      mw,
      {
        mouth,
        open,
        eyes: MascotEyes.OPEN,
        arms: MascotArms.WAVE,
        tilt: 2.2 * Math.sin(phaseTime * 1.6),
        browLift: 0.25,
        glow: 0.55 + 0.35 * (talk || 0),
      },
      phaseTime,
    );
    return;
  }

  if (phaseTime < releaseUntil) {
    const mw = Math.min(W * 0.46, stageH * 0.46);
    const { mouth, open } = mascotMouthOrTalk(talk, MascotMouth.AH, 0.45);
    drawMascot(
      ctx,
      cx,
      cy,
      mw,
      {
        mouth,
        open,
        eyes: MascotEyes.HAPPY,
        arms: MascotArms.ROLL,
        tilt: 2.4 * Math.sin(phaseTime * 2.2),
        glow: 0.45,
      },
      phaseTime,
    );
    const spin = phaseTime * 2.2;
    for (const side of [-1, 1]) {
      const ocx = cx + side * mw * 0.72;
      const ocy = cy + mw * 0.22;
      const or = mw * 0.16;
      const sa = side === 1 ? (205 * Math.PI) / 180 + spin : (155 * Math.PI) / 180 - spin;
      const ea = sa + ((245 * Math.PI) / 180) * side;
      ctx.strokeStyle = hexAlpha(pal.accent, 0.92);
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ocx, ocy, or, sa, ea, side < 0);
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ocx + or * Math.cos(ea), ocy + or * Math.sin(ea), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlassPill(ctx, langUi.releaseShoulders || "Roll shoulders back", cx, botY - 24, "center");
    drawGlassPill(ctx, langUi.loosenJaw || "Unclench jaw", W * 0.72, topY + stageH * 0.16, "center");
    return;
  }

  // Stage 2: Anatomical torso + companion Studio Milo
  let inhale = true;
  let progress = 0;
  let dia = 0;
  let rib = 0.45;
  let secs = 0;
  let halfLen = 4;
  let running = false;

  if (moment) {
    running = true;
    const u = moment.unit;
    const inLen = Math.max(0.1, (u.split ?? u.start + 4) - u.start);
    const outLen = Math.max(0.1, u.end - (u.split ?? u.start + 4));
    if (moment.unitTime < inLen) {
      inhale = true;
      progress = Math.min(1, moment.unitTime / inLen);
      dia = ease(progress);
      rib = 0.45 + 0.55 * ease(progress);
      secs = moment.unitTime;
      halfLen = inLen;
    } else {
      inhale = false;
      progress = Math.min(1, (moment.unitTime - inLen) / outLen);
      dia = 1 - ease(progress * 0.96);
      rib = 1 - 0.55 * ramp(0.38, 1, progress);
      secs = moment.unitTime - inLen;
      halfLen = outLen;
    }
  }

  const pacerH = 44;
  const availH = stageH - pacerH - 14;
  const fh = availH * 0.88;
  const fw = Math.min(W * 0.52, fh * 0.64);
  const tcx = W * 0.50;
  const y0 = topY + 10;
  const headR = fw * 0.155;
  const ySh = y0 + headR * 2.15 + fw * 0.05;
  const yB = y0 + fh;

  const bl = ctx.createRadialGradient(tcx, ySh + fh * 0.28, 4, tcx, ySh + fh * 0.28, fw * 0.78);
  bl.addColorStop(0, hexAlpha(pal.glow, 0.18 + 0.14 * dia));
  bl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = bl;
  ctx.beginPath();
  ctx.arc(tcx, ySh + fh * 0.28, fw * 0.78, 0, Math.PI * 2);
  ctx.fill();

  const chest = fw * (0.435 + 0.042 * rib);
  const waist = fw * (0.355 + 0.015 * dia);
  ctx.beginPath();
  ctx.moveTo(tcx - fw * 0.085, ySh - fw * 0.015);
  ctx.bezierCurveTo(tcx - fw * 0.28, ySh, tcx - fw * 0.49, ySh + fh * 0.02, tcx - fw * 0.49, ySh + fh * 0.13);
  ctx.bezierCurveTo(tcx - fw * 0.49, ySh + fh * 0.24, tcx - chest, ySh + fh * 0.26, tcx - chest, ySh + fh * 0.38);
  ctx.bezierCurveTo(tcx - chest, ySh + fh * 0.52, tcx - waist, ySh + fh * 0.58, tcx - waist, yB);
  ctx.lineTo(tcx + waist, yB);
  ctx.bezierCurveTo(tcx + waist, ySh + fh * 0.58, tcx + chest, ySh + fh * 0.52, tcx + chest, ySh + fh * 0.38);
  ctx.bezierCurveTo(tcx + chest, ySh + fh * 0.26, tcx + fw * 0.49, ySh + fh * 0.24, tcx + fw * 0.49, ySh + fh * 0.13);
  ctx.bezierCurveTo(tcx + fw * 0.49, ySh + fh * 0.02, tcx + fw * 0.28, ySh, tcx + fw * 0.085, ySh - fw * 0.015);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, ySh, 0, yB);
  bg.addColorStop(0, "rgba(255,255,255,0.16)");
  bg.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.48)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const headC = { x: tcx, y: y0 + headR * 1.05 };
  const hw = headR * 0.88;
  const hh = headR * 1.06;
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(tcx - fw * 0.075, headC.y + hh * 0.82, fw * 0.15, ySh - headC.y - hh * 0.78);
  ctx.beginPath();
  ctx.ellipse(headC.x, headC.y, hw, hh, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.52)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const nosePt = { x: headC.x + hw * 0.12, y: headC.y + hh * 0.12 };
  const mouthPt = { x: headC.x + hw * 0.35, y: headC.y + hh * 0.52 };

  const lungTop = ySh + fh * 0.075;
  const lungBot = ySh + fh * (0.375 + 0.062 * dia);
  const lungAlpha = 0.35 + 0.42 * dia;
  for (const side of [-1, 1]) {
    const inner = tcx + side * fw * 0.036;
    const outer = tcx + side * fw * (0.295 + 0.048 * rib);
    ctx.beginPath();
    ctx.moveTo(inner + side * fw * 0.03, lungTop + fh * 0.02);
    ctx.bezierCurveTo(inner + side * fw * 0.11, lungTop - fh * 0.015, outer, lungTop + fh * 0.07, outer, lungTop + fh * 0.2);
    ctx.bezierCurveTo(outer, lungBot - fh * 0.01, outer - side * fw * 0.03, lungBot + fh * 0.012, outer - side * fw * 0.07, lungBot + fh * 0.012);
    ctx.bezierCurveTo(inner + side * fw * 0.09, lungBot - fh * 0.006, inner, lungBot - fh * 0.045, inner, lungBot - fh * 0.075);
    ctx.closePath();
    const lg = ctx.createLinearGradient(0, lungTop, 0, lungBot);
    lg.addColorStop(0, `rgba(162,232,245,${lungAlpha})`);
    lg.addColorStop(1, `rgba(81,181,204,${lungAlpha * 0.72})`);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const carina = { x: tcx, y: ySh + fh * 0.115 };
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineCap = "round";
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(tcx, headC.y + hh * 0.78);
  ctx.lineTo(carina.x, carina.y);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const pe = { x: tcx + side * fw * (0.145 + 0.012 * rib), y: carina.y + fh * 0.062 };
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(carina.x, carina.y);
    ctx.quadraticCurveTo(tcx + side * fw * 0.06, carina.y + fh * 0.022, pe.x, pe.y);
    ctx.stroke();
  }

  ctx.strokeStyle = `rgba(255,255,255,${0.42 + 0.25 * rib})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = ySh + fh * (0.145 + 0.064 * i);
    for (const side of [-1, 1]) {
      const reach = fw * (0.315 + 0.015 * i + 0.055 * rib);
      ctx.beginPath();
      ctx.moveTo(tcx + side * fw * 0.022, y);
      ctx.quadraticCurveTo(tcx + side * reach * 0.72, y - fh * (0.032 + 0.01 * rib), tcx + side * reach, y + fh * 0.038);
      ctx.stroke();
    }
  }

  const dY = ySh + fh * (0.41 + 0.058 * dia);
  const dome = fh * (0.076 - 0.048 * dia);
  const dW = fw * (0.35 + 0.04 * rib);
  const drawDia = () => {
    ctx.beginPath();
    ctx.moveTo(tcx - dW, dY + fh * 0.018);
    ctx.bezierCurveTo(tcx - dW * 0.52, dY - dome, tcx + dW * 0.52, dY - dome, tcx + dW, dY + fh * 0.018);
  };
  drawDia();
  ctx.strokeStyle = hexAlpha(pal.accent, 0.32);
  ctx.lineWidth = 13;
  ctx.stroke();
  drawDia();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  if (running) {
    if (inhale) {
      for (let i = 0; i < 8; i++) {
        const u = (phaseTime * 0.58 + i / 8) % 1;
        const px = tcx + (hash(i) - 0.5) * fw * 0.025;
        const py = nosePt.y - headR * 0.5 + (carina.y - nosePt.y + headR * 0.5) * u;
        ctx.fillStyle = `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const a = ramp(0, 0.22, progress) * (1 - ramp(0.86, 1, progress));
      for (const side of [-1, 1]) {
        const fx = tcx + side * (chest + fw * 0.035);
        const fy = ySh + fh * 0.26;
        drawCueArrow(ctx, fx, fy, fx + side * fw * (0.06 + 0.05 * progress), fy, hexAlpha(pal.glow, a), 2.4);
      }
      drawCueArrow(ctx, tcx, dY + fh * 0.035, tcx, dY + fh * (0.085 + 0.03 * progress), hexAlpha(pal.accent, a), 2.4);
      drawGlassPill(ctx, langUi.ribsWiden || "Ribs widen", W * 0.65, ySh + fh * 0.22, "left");
      drawGlassPill(ctx, langUi.diaphragmDrops || "Diaphragm drops", W * 0.60, dY + fh * 0.06, "left");
    } else {
      const a = ramp(0, 0.08, progress) * (1 - ramp(0.92, 1, progress));
      const sx0 = mouthPt.x + hw * 0.55;
      const sLen = Math.max(fw * 0.35, W - sx0 - 18);
      for (let st = -1; st <= 1; st++) {
        const sy = mouthPt.y + st * 4.5;
        ctx.beginPath();
        for (let i = 0; i <= 26; i++) {
          const u = i / 26;
          const x = sx0 + sLen * u;
          const wv = Math.sin(u * 10 - phaseTime * 9 + st * 1.4) * (1.4 + 1.2 * u);
          if (i === 0) ctx.moveTo(x, sy + wv);
          else ctx.lineTo(x, sy + wv);
        }
        const sg = ctx.createLinearGradient(sx0, 0, sx0 + sLen, 0);
        sg.addColorStop(0, hexAlpha(pal.accent, a * (st === 0 ? 0.92 : 0.48)));
        sg.addColorStop(1, hexAlpha(pal.accent, 0));
        ctx.strokeStyle = sg;
        ctx.lineWidth = st === 0 ? 2.6 : 1.5;
        ctx.stroke();
      }
      drawCueArrow(ctx, tcx, dY + fh * 0.095, tcx, dY + fh * 0.042, hexAlpha(pal.accent, a * 0.85), 2.4);
      drawGlassPill(ctx, langUi.longSteadySss || "Long, steady sss", W * 0.60, y0 + 22, "left");
      drawGlassPill(ctx, langUi.ribsStayOpen || "Ribs stay open", W * 0.62, ySh + fh * 0.24, "left");
    }
  }

  // Companion Studio Milo on bottom-left demonstrating breath shape
  const mw = Math.min(W * 0.21, availH * 0.24);
  const { mouth, open } = mascotMouthOrTalk(
    talk,
    !running ? MascotMouth.SMILE : inhale ? MascotMouth.OOH : MascotMouth.SSS,
    inhale ? 0.35 : 0.15,
  );
  drawMascot(
    ctx,
    W * 0.14,
    botY - pacerH - mw * 0.68,
    mw,
    {
      mouth,
      open,
      eyes: running && !inhale ? MascotEyes.HAPPY : MascotEyes.OPEN,
      arms: MascotArms.GENTLE,
      squash: running ? 0.05 * (rib - 0.6) : 0,
      lookX: 0.6,
      glow: running ? 0.35 : 0.15,
    },
    phaseTime,
  );

  // Frosted BreathPacer bar
  const px = 18;
  const pw = W - 36;
  const py = botY - pacerH;
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  roundRect(ctx, px, py, pw, pacerH, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1;
  ctx.stroke();

  const pLabel = !running ? (langUi.getReady || "Ready") : inhale ? (langUi.breatheIn || "Breathe in") : (langUi.sssOut || "Sss… out");
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 13px Nunito, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(pLabel, px + 14, py + pacerH / 2);

  const count = Math.max(1, Math.min(10, Math.round(halfLen)));
  const gap = 4;
  const maxTrackW = pw * 0.54;
  const pipW = Math.min(20, (maxTrackW - gap * (count - 1)) / count);
  const totW = pipW * count + gap * (count - 1);
  const xStart = px + pw - 14 - totW;
  for (let i = 0; i < count; i++) {
    const fill = running ? Math.max(0, Math.min(1, secs - i)) : 0;
    const x = xStart + i * (pipW + gap);
    const y = py + pacerH / 2 - 4.5;
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    roundRect(ctx, x, y, pipW, 9, 4.5);
    ctx.fill();
    if (fill > 0) {
      ctx.fillStyle = pal.accent;
      roundRect(ctx, x, y, pipW * fill, 9, 4.5);
      ctx.fill();
    }
  }
}

/* —— HUM: Studio Milo + Golden Facial-Mask Resonance —— */
function drawHumStage(ctx, W, stageTop, stageH, v, t, talk, pal) {
  const mw = Math.min(W * 0.44, stageH * 0.62);
  const cx = W * 0.50;
  const cy = stageTop + stageH * 0.52;
  const maskY = cy - mw * 0.03;

  if (v.voiced) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.52 + i / 4) % 1;
      ctx.strokeStyle = hexAlpha(pal.accent, (1 - u) * (0.32 + 0.52 * v.level));
      ctx.lineWidth = 3.6 - 2.1 * u;
      ctx.beginPath();
      ctx.arc(cx, maskY, mw * (0.48 + 0.72 * u), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const { mouth, open } = mascotMouthOrTalk(
    talk,
    v.breathingIn ? MascotMouth.OOH : v.voiced ? MascotMouth.HUM : MascotMouth.SMILE,
    0.2,
  );
  drawMascot(
    ctx,
    cx,
    cy,
    mw,
    {
      mouth,
      open,
      eyes: v.voiced ? MascotEyes.HAPPY : MascotEyes.OPEN,
      arms: MascotArms.GENTLE,
      buzz: v.level,
      squash: breathSquash(v),
      glow: 0.25 + 0.75 * v.level,
    },
    t,
  );

  if (v.voiced) {
    const flick = 0.65 + 0.35 * Math.sin(t * 28);
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const x = cx + side * mw * (0.18 + 0.06 * k);
        const y = maskY + mw * 0.04;
        ctx.strokeStyle = hexAlpha(pal.accent, (0.95 - 0.35 * k) * v.level * flick);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x, y - mw * 0.04);
        ctx.quadraticCurveTo(x + side * mw * 0.032, y, x, y + mw * 0.04);
        ctx.stroke();
      }
    }
  }
}

/* —— TRILL: Studio Milo with Fluttering Lips + Ribbons —— */
function drawTrillStage(ctx, W, stageTop, stageH, v, t, talk, pal) {
  const mw = Math.min(W * 0.44, stageH * 0.62);
  const cx = W * 0.50;
  const cy = stageTop + stageH * 0.52;
  const lipsY = cy + mw * 0.04;

  const { mouth, open } = mascotMouthOrTalk(
    talk,
    v.breathingIn ? MascotMouth.OOH : v.voiced ? MascotMouth.TRILL : MascotMouth.SMILE,
    0.2,
  );
  drawMascot(
    ctx,
    cx,
    cy,
    mw,
    {
      mouth,
      open,
      eyes: v.voiced ? MascotEyes.CLOSED : MascotEyes.OPEN,
      arms: MascotArms.GENTLE,
      buzz: v.level,
      puff: v.voiced ? 0.85 : 0,
      squash: breathSquash(v),
      glow: 0.20 + 0.70 * v.level,
    },
    t,
  );

  if (v.voiced) {
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const x0 = cx + side * mw * (0.58 + 0.12 * k);
        const amp = mw * 0.032 * v.level * (1 - 0.22 * k);
        ctx.beginPath();
        for (let j = 0; j <= 16; j++) {
          const yy = lipsY - mw * 0.18 + mw * 0.36 * (j / 16);
          const xx = x0 + amp * Math.sin(j * 1.25 + t * 24 + k);
          if (j === 0) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.strokeStyle = hexAlpha(pal.accent, (0.9 - 0.25 * k) * v.level);
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }
    }
    for (let i = 0; i < 12; i++) {
      const u = (t * 1.45 + hash(i, 1)) % 1;
      const ang = (hash(i, 2) - 0.5) * 2.3 + Math.PI / 2;
      const d = mw * (0.14 + 0.52 * u);
      const px = cx + Math.cos(ang) * d * 1.3;
      const py = lipsY + Math.sin(ang) * d * 0.55;
      ctx.fillStyle = `rgba(255,255,255,${0.82 * (1 - u) * v.level})`;
      ctx.beginPath();
      ctx.arc(px, py, 2 + 2.5 * hash(i, 4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* —— STRAW: Studio Milo + Aligned Coral Straw + Studio Water Glass —— */
function drawStrawStage(ctx, W, stageTop, stageH, v, t, talk, pal) {
  const mw = Math.min(W * 0.35, stageH * 0.54);
  const cx = W * 0.25;
  const cy = stageTop + stageH * 0.48;
  const mouthPt = { x: cx + mw * 0.01, y: cy + mw * 0.04 };

  const gw = Math.min(W * 0.30, stageH * 0.44);
  const gh = Math.min(stageH * 0.68, gw * 1.48);
  const gx = W * 0.58;
  const gy = stageTop + stageH * 0.90 - gh;

  const surfaceY = gy + gh * 0.32;
  const tip = { x: gx + gw * 0.50, y: gy + gh * 0.78 };
  const bend = { x: gx + gw * 0.32, y: gy - gh * 0.10 };

  const traceGlass = () => {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + gw * 0.08, gy + gh - gw * 0.12);
    ctx.quadraticCurveTo(gx + gw * 0.10, gy + gh, gx + gw * 0.22, gy + gh);
    ctx.lineTo(gx + gw * 0.78, gy + gh);
    ctx.quadraticCurveTo(gx + gw * 0.90, gy + gh, gx + gw * 0.92, gy + gh - gw * 0.12);
    ctx.lineTo(gx + gw, gy);
    ctx.closePath();
  };

  ctx.save();
  traceGlass();
  ctx.clip();

  ctx.beginPath();
  ctx.moveTo(gx, surfaceY);
  for (let i = 0; i <= 26; i++) {
    const x = gx + (gw * i) / 26;
    const y = surfaceY + Math.sin(i * 0.9 + t * 7.2) * 2.6 * (0.22 + v.level);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(gx + gw, gy + gh);
  ctx.lineTo(gx, gy + gh);
  ctx.closePath();
  const wg = ctx.createLinearGradient(0, surfaceY, 0, gy + gh);
  wg.addColorStop(0, "rgba(152,246,240,0.72)");
  wg.addColorStop(1, "rgba(44,156,168,0.82)");
  ctx.fillStyle = wg;
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx + gw * 0.04, surfaceY + 1);
  ctx.lineTo(gx + gw * 0.96, surfaceY + 1);
  ctx.stroke();

  if (v.voiced) {
    for (let i = 0; i < 18; i++) {
      const u = (t * (0.85 + 0.25 * hash(i, 2)) + i / 18) % 1;
      const bx = tip.x + Math.sin(u * 8.5 + i * 1.9) * gw * 0.09 * u + (hash(i, 3) - 0.5) * gw * 0.16;
      const by = tip.y - (tip.y - surfaceY) * u;
      const r = (2.2 + 4.0 * hash(i, 5)) * (0.65 + 0.55 * u);
      const a = Math.max(0, Math.min(1, 0.95 * v.level * (u > 0.9 ? (1 - u) / 0.1 : 1)));
      ctx.fillStyle = `rgba(255,255,255,${a * 0.24})`;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${a * 0.92})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  traceGlass();
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const { mouth, open } = mascotMouthOrTalk(talk, MascotMouth.STRAW);
  drawMascot(
    ctx,
    cx,
    cy,
    mw,
    {
      mouth,
      open,
      eyes: v.voiced ? MascotEyes.HAPPY : MascotEyes.OPEN,
      arms: MascotArms.GENTLE,
      lookX: 0.8,
      lookY: 0.4,
      buzz: v.level * 0.5,
      puff: v.voiced ? 0.45 : 0,
      squash: breathSquash(v),
      glow: 0.2 + 0.45 * v.level,
    },
    t,
  );

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(mouthPt.x + mw * 0.01, mouthPt.y);
  ctx.lineTo(bend.x, bend.y);
  ctx.lineTo(tip.x, tip.y);
  ctx.strokeStyle = "#E45D3A";
  ctx.lineWidth = 7.5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (v.voiced) {
    for (let i = 0; i < 5; i++) {
      const u = (t * 1.1 + i / 5) % 1;
      const pt =
        u < 0.35
          ? { x: mouthPt.x + (bend.x - mouthPt.x) * (u / 0.35), y: mouthPt.y + (bend.y - mouthPt.y) * (u / 0.35) }
          : { x: bend.x + (tip.x - bend.x) * ((u - 0.35) / 0.65), y: bend.y + (tip.y - bend.y) * ((u - 0.35) / 0.65) };
      ctx.fillStyle = hexAlpha(pal.accent, 0.92 * v.level);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* —— GLIDE: Studio Milo Floating with Pitch + Side-by-Side Vocal Fold Lens —— */
function drawGlideStage(ctx, W, stageTop, stageH, v, t, talk, pal) {
  const rise = v.voiced ? v.pitch : 0.20;

  // Left: Studio Milo floating effortlessly with pitch
  const mw = Math.min(W * 0.34, stageH * 0.54);
  const { mouth, open } = mascotMouthOrTalk(
    talk,
    v.breathingIn ? MascotMouth.OOH : v.voiced ? MascotMouth.OOH : MascotMouth.SMILE,
    v.voiced ? 0.35 + 0.65 * rise : 0.12,
  );
  drawMascot(
    ctx,
    W * 0.27,
    stageTop + stageH * 0.56,
    mw,
    {
      mouth,
      open,
      eyes: v.voiced && rise > 0.65 ? MascotEyes.HAPPY : MascotEyes.OPEN,
      arms: v.voiced && rise > 0.55 ? MascotArms.OPEN : MascotArms.GENTLE,
      lookY: -rise,
      browLift: rise * 0.85,
      buzz: v.level * 0.35,
      squash: v.voiced ? -0.055 * rise : breathSquash(v),
      jump: 0.16 * rise,
      glow: 0.25 + 0.55 * v.level,
    },
    t,
  );

  // Right: Top-down vocal folds lens
  const cx = W * 0.67;
  const cy = stageTop + stageH * 0.52;
  const lensR = Math.min(W * 0.20, stageH * 0.38);

  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, lensR * 1.45);
  halo.addColorStop(0, hexAlpha(pal.glow, 0.24 + 0.2 * v.level));
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, lensR * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.34)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const halfLen = lensR * (0.48 + 0.24 * rise);
  const topY = cy - halfLen;
  const botY = cy + halfLen;
  const gap = v.voiced ? lensR * (0.025 + 0.03 * (1 - rise)) : lensR * 0.22;
  const thick = lensR * (0.24 - 0.055 * rise);
  const waveAmp = v.voiced ? lensR * 0.03 * v.level : 0;
  const waveFreq = 18 + 22 * rise;

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.bezierCurveTo(
      cx + side * (gap + thick * 1.25),
      cy - halfLen * 0.35,
      cx + side * (gap + thick * 1.35),
      cy + halfLen * 0.35,
      cx + side * (gap + thick * 0.65),
      botY,
    );
    ctx.lineTo(cx + side * gap, botY);
    for (let i = 14; i >= 0; i--) {
      const u = i / 14;
      const y = topY + (botY - topY) * u;
      const shimmer = waveAmp > 0 ? Math.sin(u * Math.PI * 2 - t * waveFreq) * waveAmp * Math.sin(u * Math.PI) : 0;
      ctx.lineTo(cx + side * (gap * u + shimmer), y);
    }
    ctx.closePath();
    const fg = ctx.createLinearGradient(cx - lensR * 0.6, 0, cx + lensR * 0.6, 0);
    if (side === 1) {
      fg.addColorStop(0, "rgba(255,255,255,0.92)");
      fg.addColorStop(0.55, hexAlpha(pal.accent, 0.62));
      fg.addColorStop(1, hexAlpha(pal.glow, 0.3));
    } else {
      fg.addColorStop(0, hexAlpha(pal.glow, 0.3));
      fg.addColorStop(0.45, hexAlpha(pal.accent, 0.62));
      fg.addColorStop(1, "rgba(255,255,255,0.92)");
    }
    ctx.fillStyle = fg;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  const rx = Math.min(W - 14, cx + lensR + 18);
  const rTop = cy - lensR * 0.78;
  const rBot = cy + lensR * 0.78;
  const my = rBot - (rBot - rTop) * rise;
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rx, rTop);
  ctx.lineTo(rx, rBot);
  ctx.stroke();
  ctx.strokeStyle = pal.accent;
  ctx.beginPath();
  ctx.moveTo(rx, rBot);
  ctx.lineTo(rx, my);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(rx, my, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(rx, my, 3, 0, Math.PI * 2);
  ctx.fill();
}

/* —— COOL DOWN: Sleepy Studio Milo under Twilight Sanctuary —— */
function drawCoolDownStage(ctx, W, stageTop, stageH, v, t, talk, pal) {
  for (let i = 0; i < 18; i++) {
    const px = W * (0.06 + 0.88 * hash(i, 11));
    const py = stageTop + stageH * (0.06 + 0.54 * hash(i, 12));
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.7 + hash(i, 13)) + i * 1.7));
    ctx.fillStyle = `rgba(255,255,255,${0.7 * tw})`;
    ctx.beginPath();
    ctx.arc(px, py, 1 + 1.5 * hash(i, 14), 0, Math.PI * 2);
    ctx.fill();
  }

  const mx = W * 0.82;
  const my = stageTop + stageH * 0.22;
  const mr = Math.min(W, stageH) * 0.10;
  const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr * 2.6);
  mg.addColorStop(0, hexAlpha(pal.accent, 0.3));
  mg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, mr * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.accent;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.arc(mx - mr * 0.38, my - mr * 0.18, mr * 0.86, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 2; layer++) {
    const yb = stageTop + stageH * (0.78 + layer * 0.09);
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const y = yb + Math.sin(u * Math.PI * (2.2 + layer) + t * (0.4 - layer * 0.12)) * 7;
      if (i === 0) ctx.moveTo(u * W, y);
      else ctx.lineTo(u * W, y);
    }
    ctx.lineTo(W, stageTop + stageH);
    ctx.lineTo(0, stageTop + stageH);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,255,255,${layer === 0 ? 0.07 : 0.12})`;
    ctx.fill();
  }

  const mw = Math.min(W * 0.42, stageH * 0.58);
  const cx = W * 0.50;
  const cy = stageTop + stageH * 0.54;
  if (v.voiced) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.32 + i / 3) % 1;
      ctx.strokeStyle = hexAlpha(pal.accent, (1 - u) * 0.42 * v.level);
      ctx.lineWidth = 2.6 - 1.4 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, mw * (0.50 + 0.65 * u), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const { mouth, open } = mascotMouthOrTalk(
    talk,
    v.breathingIn ? MascotMouth.OOH : v.voiced ? MascotMouth.HUM : MascotMouth.REST,
    0.12,
  );
  drawMascot(
    ctx,
    cx,
    cy,
    mw,
    {
      mouth,
      open,
      eyes: v.voiced ? MascotEyes.CLOSED : MascotEyes.SLEEPY,
      arms: MascotArms.DOWN,
      buzz: v.level * 0.55,
      squash: breathSquash(v),
      glow: 0.25 + 0.4 * v.level,
    },
    t,
  );
}

/* —— SPEAK: Studio Milo in Architectural Auditorium + Karaoke Card —— */
function drawSpeak(ctx, W, H, topY, botY, state, pal) {
  const { phaseTime, activeLine, scenarioTarget, lang, talk, langUi = {} } = state;
  const cardH = 104;
  const stageH = Math.max(160, botY - topY - cardH - 12);
  const sx = W * 0.18;
  const sy = topY + stageH * 0.60;
  const mouth = { x: sx + W * 0.06, y: sy - stageH * 0.04 };
  const target = { x: W * 0.84, y: topY + stageH * 0.44 };

  const mode = activeLine?.mode || "listen";
  let p = 0;
  if (activeLine) {
    if (mode === "breathe") p = Math.min(1, (phaseTime - activeLine.breatheAt) / Math.max(0.01, activeLine.speakAt - activeLine.breatheAt));
    else if (mode === "speak") p = Math.min(1, (phaseTime - activeLine.speakAt) / Math.max(0.01, activeLine.speakEnd - activeLine.speakAt));
    else if (mode === "done") p = Math.min(1, (phaseTime - activeLine.speakEnd) / Math.max(0.01, activeLine.endAt - activeLine.speakEnd));
  }
  const reach = mode === "speak" ? ease(p / 0.65) : mode === "done" ? 1 : 0;
  const landed = mode === "done" ? 1 - p : mode === "speak" ? ramp(0.6, 0.78, p) : 0;

  for (let i = 0; i < 5; i++) {
    const u = (i + 1) / 5;
    const tx = mouth.x + (target.x - mouth.x) * (0.28 + 0.72 * u);
    const ty = topY + stageH * (0.76 - 0.32 * u);
    const ah = stageH * (0.14 + 0.14 * u);
    const hit = reach > 0 && reach >= u * 0.92;
    ctx.strokeStyle = hit ? hexAlpha(pal.accent, 0.78) : `rgba(255,255,255,${0.18 + 0.12 * u})`;
    ctx.lineWidth = 3.2 - 0.3 * i;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(tx - ah * 0.25, ty, ah * 0.48, ah * 0.5, 0, -0.84, 0.84);
    ctx.stroke();
  }

  const br = W * (0.044 + 0.008 * Math.sin(phaseTime * 2.8) + 0.022 * landed);
  const bg = ctx.createRadialGradient(target.x, target.y, 2, target.x, target.y, br * 2.4);
  bg.addColorStop(0, hexAlpha(pal.accent, 0.45 + 0.32 * landed));
  bg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(target.x, target.y, br * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(target.x, target.y, br, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(target.x, target.y, br * 0.32, 0, Math.PI * 2);
  ctx.fill();

  if (scenarioTarget) {
    drawGlassPill(ctx, scenarioTarget, target.x, target.y - br - 18, "center");
  }

  if (reach > 0) {
    for (let k = 0; k < 6; k++) {
      const u = (phaseTime * 0.58 + k / 6) % 1;
      if (u > reach) continue;
      const wx = mouth.x + (target.x - mouth.x) * u;
      const wy = mouth.y + (target.y - mouth.y) * u;
      const hh = stageH * (0.055 + 0.11 * u);
      ctx.strokeStyle = hexAlpha(pal.accent, 0.92 * (1 - 0.45 * u) * ramp(0, 0.08, u));
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(wx - hh * 0.35, wy, hh * 0.42, hh, 0, -0.94, 0.94);
      ctx.stroke();
    }
  }

  // Studio Milo standing tall projecting across auditorium
  const mw = Math.min(W * 0.29, stageH * 0.46);
  const speaking = mode === "speak";
  const flap = speaking ? 0.35 + 0.45 * Math.abs(Math.sin(phaseTime * 9)) : 0;
  const fallbackMouth =
    mode === "speak"
      ? MascotMouth.AH
      : mode === "breathe"
        ? MascotMouth.OOH
        : mode === "done"
          ? MascotMouth.GRIN
          : MascotMouth.SMILE;
  const { mouth: mShape, open } = mascotMouthOrTalk(talk, fallbackMouth, speaking ? flap : 0.16);
  drawMascot(
    ctx,
    sx,
    sy,
    mw,
    {
      mouth: mShape,
      open,
      eyes: mode === "done" ? MascotEyes.HAPPY : MascotEyes.OPEN,
      arms: speaking ? MascotArms.OPEN : MascotArms.GENTLE,
      lookX: 0.9,
      lookY: -0.35,
      browLift: speaking ? 0.35 : 0.1,
      squash: mode === "breathe" ? 0.045 * ease(p) : mode === "speak" ? 0.045 * (1 - p) - 0.02 : -0.02,
      glow: speaking ? 0.55 : 0.25,
    },
    phaseTime,
  );

  if (phaseTime >= 2.4) drawGlassPill(ctx, "✓ " + (langUi.standTall || "Stand tall"), 18, topY + 18, "left");
  if (phaseTime >= 3.6) drawGlassPill(ctx, "✓ " + (langUi.shouldersDown || "Shoulders down"), 18, topY + 48, "left");
  if (phaseTime >= 6.2) drawGlassPill(ctx, "✓ " + (langUi.breathNotPush || "Breath, not push"), 18, topY + 78, "left");

  if (activeLine?.text) {
    const cx0 = 16;
    const cw = W - 32;
    const cy0 = botY - cardH;
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    roundRect(ctx, cx0, cy0, cw, cardH, 22);
    ctx.fill();

    const dotColor = mode === "speak" || mode === "done" ? "#1BA98C" : mode === "breathe" ? pal.deep : "#666173";
    const statusLabel =
      mode === "speak"
        ? langUi.sayItOutLoud || "Say it out loud"
        : mode === "done"
          ? langUi.itCarried || "It carried!"
          : mode === "breathe"
            ? langUi.breatheIn || "Breathe in"
            : langUi.getReady || "Get ready";

    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(cx0 + 20, cy0 + 20, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1B1A24";
    ctx.font = "700 13px Nunito, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(statusLabel, cx0 + 30, cy0 + 20);

    const isEn = lang === "en";
    const tokens = isEn ? activeLine.text.split(" ").filter(Boolean) : [...activeLine.text].filter((ch) => !/\s/.test(ch));
    const activeIdx = mode === "speak" ? Math.min(tokens.length - 1, Math.floor(p * tokens.length)) : mode === "done" ? tokens.length : -1;

    ctx.font = "600 19px Fredoka, Nunito, system-ui, sans-serif";
    const fullStr = isEn ? tokens.join(" ") : tokens.join("");
    const totalW = ctx.measureText(fullStr).width;
    const scale = totalW > cw - 32 ? (cw - 32) / totalW : 1;
    ctx.save();
    ctx.translate(cx0 + cw / 2, cy0 + 56);
    ctx.scale(scale, scale);
    let drawX = -totalW / 2;
    ctx.textAlign = "left";
    tokens.forEach((tok, idx) => {
      const seg = isEn && idx < tokens.length - 1 ? tok + " " : tok;
      ctx.fillStyle =
        activeIdx < 0
          ? "rgba(27,26,36,0.55)"
          : idx < activeIdx
            ? "#1B1A24"
            : idx === activeIdx
              ? pal.deep
              : "rgba(27,26,36,0.30)";
      ctx.fillText(seg, drawX, 0);
      drawX += ctx.measureText(seg).width;
    });
    ctx.restore();

    const barX = cx0 + 18;
    const barY = cy0 + cardH - 16;
    const barW = cw - 36;
    const fill = mode === "speak" ? p : mode === "done" ? 1 : 0;
    ctx.fillStyle = "rgba(27,26,36,0.08)";
    roundRect(ctx, barX, barY, barW, 5, 2.5);
    ctx.fill();
    if (fill > 0) {
      ctx.fillStyle = "#1BA98C";
      roundRect(ctx, barX, barY, barW * fill, 5, 2.5);
      ctx.fill();
    }
  }
}

/** Main per-frame scene painter. */
export function paintScene(canvas, state) {
  const { ctx, W, H } = resizeCanvas(canvas);
  if (W < 2 || H < 2) return;

  const pal = state.finished ? PALETTES.complete : PALETTES[state.type] || PALETTES.hum;
  drawStudioBackdrop(ctx, W, H, pal, state.t);

  if (state.finished) return;

  const topY = 92;
  const botY = H - (state.type === "speak" && !state.hasCaption ? 96 : 156);
  const availH = Math.max(180, botY - topY);

  if (state.type === "breathe") {
    drawBreathe(ctx, W, H, topY, botY, state, pal);
    return;
  }
  if (state.type === "speak") {
    drawSpeak(ctx, W, H, topY, botY, state, pal);
    return;
  }

  const laneFrac = state.type === "glide" ? 0.44 : 0.39;
  const laneH = Math.max(115, Math.min(200, availH * laneFrac));
  drawPitchLane(ctx, 16, topY + 4, W - 32, laneH, state, pal);

  const stageTop = topY + laneH + 12;
  const stageH = Math.max(120, botY - stageTop);
  const v = voiceState(state.moment);
  const talk = state.talk || 0;

  switch (state.type) {
    case "hum":
      drawHumStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
      break;
    case "trill":
      drawTrillStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
      break;
    case "straw":
      drawStrawStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
      break;
    case "glide":
      drawGlideStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
      break;
    case "cool_down":
      drawCoolDownStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
      break;
    default:
      drawHumStage(ctx, W, stageTop, stageH, v, state.phaseTime, talk, pal);
  }
}
