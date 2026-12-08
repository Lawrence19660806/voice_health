/**
 * Faithful Canvas port of Android Coach.kt — Milo the coach.
 * Coordinates: body center at (cx, cy), body width w.
 */

export const Mouth = {
  SMILE: "smile",
  GRIN: "grin",
  HUM: "hum",
  OOH: "ooh",
  AH: "ah",
  TALK: "talk",
  TRILL: "trill",
  STRAW: "straw",
  SSS: "sss",
  REST: "rest",
};

export const Eyes = {
  OPEN: "open",
  HAPPY: "happy",
  CLOSED: "closed",
  WIDE: "wide",
  SLEEPY: "sleepy",
};

export const Arms = {
  DOWN: "down",
  WAVE: "wave",
  CHEER: "cheer",
  ROLL: "roll",
  OPEN: "open",
};

const Ink = "#2B1B3F";
const Coral = "#FF6B4A";
const CoralDeep = "#D94A2B";
const Blush = "#FF8E7A";
const BodyTop = "#FFFFFF";
const BodyBottom = "#FFEAD4";
const BodyShade = "#FFDDBD";
const Shoe = "#4A3466";

export function speakingOr(talk, mouth, open = 0) {
  if (talk > 0.05) return { mouth: Mouth.TALK, open: talk };
  return { mouth, open };
}

function withCtx(ctx, fn) {
  ctx.save();
  fn();
  ctx.restore();
}

export function drawCoach(ctx, cx, cy, w, pose, t, calm = false) {
  const h = w * 1.04;
  const idle = calm ? 0 : 1;
  const breathe = 0.012 * Math.sin(t * 1.7) * idle;
  const squash = (pose.squash || 0) + breathe;
  const bob = -(pose.jump || 0) * w + w * 0.012 * Math.sin(t * 1.7 + 1) * idle;
  const shake = (pose.buzz || 0) * w * 0.004 * Math.sin(t * 95);

  // Ground shadow
  const shadowScale = 1 - 0.5 * Math.min(Math.max(pose.jump || 0, 0), 0.6);
  ctx.fillStyle = "rgba(0,0,0,0.13)";
  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy + h * 0.5 - w * 0.01,
    (w * 0.36 * shadowScale),
    (w * 0.05),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  withCtx(ctx, () => {
    ctx.translate(cx + shake, cy + bob);
    ctx.rotate(((pose.tilt || 0) * Math.PI) / 180);

    // Feet
    for (const side of [-1, 1]) {
      ctx.fillStyle = Shoe;
      ctx.beginPath();
      ctx.ellipse(side * w * 0.19, h * 0.5 - w * 0.02, w * 0.11, w * 0.057, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    withCtx(ctx, () => {
      ctx.scale(1 + squash, 1 - squash);
      drawArms(ctx, w, h, pose, t, idle);
      drawBody(ctx, w, h, t, idle);
      drawScarf(ctx, w, h, t, idle);
      drawFace(ctx, w, h, pose, t);
    });
  });
}

function drawBody(ctx, w, h, t, idle) {
  // Soft gumdrop path
  const body = new Path2D();
  body.moveTo(0, -h * 0.5);
  body.bezierCurveTo(w * 0.4, -h * 0.5, w * 0.5, -h * 0.16, w * 0.5, h * 0.1);
  body.bezierCurveTo(w * 0.5, h * 0.4, w * 0.34, h * 0.5, 0, h * 0.5);
  body.bezierCurveTo(-w * 0.34, h * 0.5, -w * 0.5, h * 0.4, -w * 0.5, h * 0.1);
  body.bezierCurveTo(-w * 0.5, -h * 0.16, -w * 0.4, -h * 0.5, 0, -h * 0.5);
  body.closePath();

  const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
  g.addColorStop(0, BodyTop);
  g.addColorStop(1, BodyBottom);
  ctx.fillStyle = g;
  ctx.fill(body);
  ctx.strokeStyle = "rgba(255,221,189,0.9)";
  ctx.lineWidth = w * 0.012;
  ctx.stroke(body);

  // Belly light
  const rg = ctx.createRadialGradient(-w * 0.12, -h * 0.22, 0, -w * 0.12, -h * 0.22, w * 0.34);
  rg.addColorStop(0, "rgba(255,255,255,0.9)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.ellipse(-w * 0.11, -h * 0.2, w * 0.35, h * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tuft
  const sway = w * 0.012 * Math.sin(t * 2.1) * idle;
  ctx.strokeStyle = Ink;
  ctx.lineWidth = w * 0.03;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.495);
  ctx.quadraticCurveTo(-w * 0.01, -h * 0.58, -w * 0.075 + sway, -h * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.01, -h * 0.495);
  ctx.quadraticCurveTo(w * 0.035, -h * 0.56, w * 0.085 + sway, -h * 0.565);
  ctx.stroke();
}

function drawArms(ctx, w, h, pose, t, idle) {
  const rollPhase = t * 2.4;
  for (const side of [-1, 1]) {
    let sx = side * w * 0.44;
    let sy = h * 0.06;
    let angle;
    switch (pose.arms) {
      case Arms.OPEN:
        angle = 34 + 3 * Math.sin(t * 1.7) * idle;
        break;
      case Arms.WAVE:
        angle = side === 1 ? 142 + 20 * Math.sin(t * 9) : 14;
        break;
      case Arms.CHEER:
        angle = 152 + 12 * Math.sin(t * 8 + side);
        break;
      case Arms.ROLL:
        sx += side * w * 0.03 * Math.cos(rollPhase);
        sy += -w * 0.05 * Math.sin(rollPhase);
        angle = 38 + 16 * Math.sin(rollPhase);
        break;
      default:
        angle = 14 + 4 * Math.sin(t * 1.7 + side) * idle;
    }
    const a = (angle * Math.PI) / 180;
    const len = w * 0.27;
    const ex = sx + side * Math.sin(a) * len;
    const ey = sy + Math.cos(a) * len;
    ctx.strokeStyle = BodyShade;
    ctx.lineWidth = w * 0.125;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = BodyBottom;
    ctx.beginPath();
    ctx.arc(ex, ey, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScarf(ctx, w, h, t, idle) {
  const y = h * 0.215;
  const swing = 5 * Math.sin(t * 1.9) * idle;
  withCtx(ctx, () => {
    ctx.translate(w * 0.2, y + h * 0.08);
    ctx.rotate(((8 + swing) * Math.PI) / 180);
    ctx.fillStyle = CoralDeep;
    roundRect(ctx, -w * 0.05, -h * 0.01, w * 0.13, h * 0.2, w * 0.03);
    ctx.fill();
  });
  const band = new Path2D();
  band.moveTo(-w * 0.492, y - h * 0.03);
  band.quadraticCurveTo(0, y + h * 0.075, w * 0.492, y - h * 0.03);
  band.lineTo(w * 0.47, y + h * 0.085);
  band.quadraticCurveTo(0, y + h * 0.185, -w * 0.47, y + h * 0.085);
  band.closePath();
  ctx.fillStyle = Coral;
  ctx.fill(band);
  ctx.fillStyle = CoralDeep;
  ctx.beginPath();
  ctx.arc(w * 0.2, y + h * 0.105, w * 0.055, 0, Math.PI * 2);
  ctx.fill();
}

function drawFace(ctx, w, h, pose, t) {
  const eyeY = -h * 0.155 + (pose.lookY || 0) * w * 0.02;
  const eyeDx = w * 0.165;
  const look = (pose.lookX || 0) * w * 0.028;

  // Cheeks
  const cheekR = w * (0.07 + 0.035 * (pose.puff || 0));
  for (const side of [-1, 1]) {
    ctx.fillStyle = "rgba(255,142,122,0.55)";
    ctx.beginPath();
    ctx.arc(side * w * (0.285 + 0.03 * (pose.puff || 0)), -h * 0.045, cheekR, 0, Math.PI * 2);
    ctx.fill();
  }

  const cycle = t % 3.9;
  const blink =
    cycle > 3.74 ? 1 - Math.min(1, Math.abs((cycle - 3.82) / 0.08)) : 0;

  for (const side of [-1, 1]) {
    const ex = side * eyeDx + look;
    const eyes = pose.eyes || Eyes.OPEN;
    if (eyes === Eyes.OPEN || eyes === Eyes.WIDE) {
      const k = eyes === Eyes.WIDE ? 1.18 : 1;
      const rx = w * 0.052 * k;
      const ry = w * 0.068 * k * (1 - 0.9 * blink);
      ctx.fillStyle = Ink;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, rx, Math.max(ry, 0.5), 0, 0, Math.PI * 2);
      ctx.fill();
      if (blink < 0.5) {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(ex - w * 0.016, eyeY - w * 0.026, w * 0.02 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.beginPath();
        ctx.arc(ex + w * 0.02, eyeY + w * 0.02, w * 0.009, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (eyes === Eyes.HAPPY) {
      ctx.strokeStyle = Ink;
      ctx.lineWidth = w * 0.03;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + w * 0.02, w * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (eyes === Eyes.CLOSED || eyes === Eyes.SLEEPY) {
      ctx.strokeStyle = Ink;
      ctx.lineWidth = w * 0.028;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY, w * 0.05, 0.15 * Math.PI, 0.85 * Math.PI, true);
      ctx.stroke();
    }
  }

  const my = h * 0.045;
  const open = Math.min(1, Math.max(0, pose.open || 0));
  ctx.strokeStyle = Ink;
  ctx.fillStyle = Ink;
  ctx.lineWidth = w * 0.03;
  ctx.lineCap = "round";

  switch (pose.mouth) {
    case Mouth.REST:
      ctx.beginPath();
      ctx.arc(0, my, w * 0.05, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      break;
    case Mouth.GRIN: {
      const p = new Path2D();
      p.moveTo(-w * 0.105, my - w * 0.02);
      p.quadraticCurveTo(0, my + w * 0.005, w * 0.105, my - w * 0.02);
      p.quadraticCurveTo(w * 0.09, my + w * 0.11, 0, my + w * 0.115);
      p.quadraticCurveTo(-w * 0.09, my + w * 0.11, -w * 0.105, my - w * 0.02);
      p.closePath();
      ctx.fill(p);
      ctx.fillStyle = Blush;
      ctx.beginPath();
      ctx.ellipse(0, my + w * 0.08, w * 0.05, w * 0.027, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case Mouth.HUM: {
      ctx.beginPath();
      const n = 18;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = (u - 0.5) * w * 0.16;
        const curve = -w * 0.022 * (1 - (2 * u - 1) * (2 * u - 1));
        const y = my - curve + (pose.buzz || 0) * w * 0.011 * Math.sin(u * 26 + t * 70);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }
    case Mouth.OOH: {
      const rx = w * 0.04;
      const ry = w * (0.035 + 0.035 * open);
      ctx.beginPath();
      ctx.ellipse(0, my + w * 0.015, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case Mouth.AH:
    case Mouth.TALK: {
      const rx = w * (pose.mouth === Mouth.AH ? 0.075 : 0.062);
      const ry = Math.max(w * 0.012, w * (pose.mouth === Mouth.AH ? 0.03 + 0.075 * open : 0.075 * open));
      ctx.beginPath();
      ctx.ellipse(0, my + ry * 0.6, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (ry > w * 0.03) {
        ctx.fillStyle = Blush;
        ctx.beginPath();
        ctx.ellipse(0, my + ry * 1.1, rx * 0.6, ry * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case Mouth.TRILL: {
      const flap = (pose.buzz || 0) * w * 0.02 * Math.sin(t * 2 * Math.PI * 13);
      const wob = (pose.buzz || 0) * w * 0.008 * Math.sin(t * 2 * Math.PI * 9 + 1);
      const rx = w * 0.078;
      const ry = w * 0.034;
      const gap = w * 0.012 + Math.abs(flap);
      ctx.fillStyle = Blush;
      ctx.beginPath();
      ctx.ellipse(wob, my - gap, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F2637E";
      ctx.beginPath();
      ctx.ellipse(-wob, my + gap + w * 0.02, rx * 0.94, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = Ink;
      ctx.lineWidth = w * 0.012 + Math.abs(flap) * 0.9;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.8, my + w * 0.02);
      ctx.lineTo(rx * 0.8, my + w * 0.02);
      ctx.stroke();
      break;
    }
    case Mouth.STRAW:
      ctx.fillStyle = "#F2637E";
      ctx.beginPath();
      ctx.arc(0, my + w * 0.02, w * 0.047, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = Ink;
      ctx.beginPath();
      ctx.arc(0, my + w * 0.02, w * 0.022, 0, Math.PI * 2);
      ctx.fill();
      break;
    case Mouth.SSS: {
      const rw = w * 0.17;
      const rh = w * 0.062;
      ctx.fillStyle = Ink;
      roundRect(ctx, -rw / 2 - w * 0.012, my - w * 0.012, rw + w * 0.024, rh + w * 0.024, rh);
      ctx.fill();
      ctx.fillStyle = "#fff";
      roundRect(ctx, -rw / 2, my, rw, rh, rh * 0.8);
      ctx.fill();
      break;
    }
    default: // SMILE
      ctx.beginPath();
      ctx.arc(0, my - w * 0.02, w * 0.085, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw Milo for home hero / done screens */
export function paintMiloIdle(canvas, t, wave = true) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const W = Math.max(1, Math.floor(rect.width * dpr));
  const H = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  const w = Math.min(W / 1.75, H / 1.42);
  drawCoach(
    ctx,
    W / 2,
    H * 0.56,
    w,
    {
      mouth: Mouth.SMILE,
      eyes: Eyes.OPEN,
      arms: wave && Math.sin(t * 2.4) > 0.55 ? Arms.WAVE : Arms.DOWN,
      tilt: 2.5 * Math.sin(t * 1.3),
    },
    t,
  );
}
