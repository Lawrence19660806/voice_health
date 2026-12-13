/**
 * Studio Milo — VoiceWarm's illustrated vocal-coach mascot (Web Canvas).
 * Mirrors Android StudioMascot.kt: layered 3D-style soft studio lighting, distinct head/shoulder
 * silhouette, bouncing coral acoustic crest, knitted terracotta scarf, expressive eyebrows,
 * glossy iris eyes with catchlights, articulated arms, and exercise-accurate vocal mouths.
 */
import { resizeCanvas } from "./studio.js";

export const MascotMouth = {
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

export const MascotEyes = {
  OPEN: "open",
  HAPPY: "happy",
  CLOSED: "closed",
  WIDE: "wide",
  SLEEPY: "sleepy",
};

export const MascotArms = {
  DOWN: "down",
  WAVE: "wave",
  CHEER: "cheer",
  ROLL: "roll",
  OPEN: "open",
  GENTLE: "gentle",
};

export function mascotMouthOrTalk(talk, mouth, open = 0) {
  return talk > 0.05 ? { mouth: MascotMouth.TALK, open: talk } : { mouth, open };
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

export function drawMascot(ctx, cx, cy, w, pose = {}, t = 0, calm = false) {
  const p = {
    mouth: MascotMouth.SMILE,
    open: 0,
    eyes: MascotEyes.OPEN,
    arms: MascotArms.DOWN,
    buzz: 0,
    lookX: 0,
    lookY: 0,
    squash: 0,
    puff: 0,
    tilt: 0,
    jump: 0,
    browLift: 0,
    glow: 0,
    ...pose,
  };

  const idle = calm ? 0 : 1;
  const breathWave = Math.sin(t * 1.85) * idle;
  const squash = p.squash + 0.012 * breathWave;
  const bob = -p.jump * w + w * 0.014 * Math.sin(t * 1.85 + 0.9) * idle;
  const microBuzz = calm ? 0 : p.buzz * w * 0.0045 * Math.sin(t * 92);

  // Warm ambient studio aura when glowing/humming
  if (p.glow > 0.02) {
    const aura = ctx.createRadialGradient(cx, cy - w * 0.04, 2, cx, cy - w * 0.04, w * 0.92);
    aura.addColorStop(0, `rgba(248,216,120,${0.36 * p.glow})`);
    aura.addColorStop(1, "rgba(248,216,120,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - w * 0.04, w * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground shadow
  const shScale = Math.max(0.55, 1 - 0.45 * Math.max(0, Math.min(0.7, p.jump)));
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.20 * shScale})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + w * 0.62, w * 0.36 * shScale, w * 0.065 * shScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx + microBuzz, cy + bob);
  ctx.translate(0, w * 0.52);
  ctx.rotate((p.tilt * Math.PI) / 180);
  ctx.translate(0, -w * 0.52);

  // Sculpted shoes
  for (const side of [-1, 1]) {
    const fx = side * w * 0.18;
    const fy = w * 0.54;
    const sg = ctx.createLinearGradient(0, fy - w * 0.06, 0, fy + w * 0.07);
    sg.addColorStop(0, "#5D4675");
    sg.addColorStop(1, "#39284C");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(fx, fy, w * 0.12, w * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Squash & stretch anchored at feet
  ctx.translate(0, w * 0.52);
  ctx.scale(1 + squash, 1 - squash);
  ctx.translate(0, -w * 0.52);

  drawArms(ctx, w, p, t, idle);

  // Sculpted cozy torso
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, w * 0.14);
  ctx.bezierCurveTo(-w * 0.40, w * 0.20, -w * 0.42, w * 0.46, -w * 0.24, w * 0.54);
  ctx.quadraticCurveTo(0, w * 0.59, w * 0.24, w * 0.54);
  ctx.bezierCurveTo(w * 0.42, w * 0.46, w * 0.40, w * 0.20, w * 0.26, w * 0.14);
  ctx.closePath();
  const tg = ctx.createRadialGradient(-w * 0.10, w * 0.26, w * 0.04, 0, w * 0.36, w * 0.52);
  tg.addColorStop(0, "#FFFDF9");
  tg.addColorStop(0.55, "#FFF1E0");
  tg.addColorStop(1, "#EBD0B4");
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.strokeStyle = "rgba(235,208,180,0.7)";
  ctx.lineWidth = w * 0.012;
  ctx.stroke();

  // Warm belly highlight
  ctx.beginPath();
  ctx.moveTo(-w * 0.23, w * 0.27);
  ctx.quadraticCurveTo(0, w * 0.23, w * 0.23, w * 0.27);
  ctx.bezierCurveTo(w * 0.28, w * 0.43, w * 0.16, w * 0.53, 0, w * 0.54);
  ctx.bezierCurveTo(-w * 0.16, w * 0.53, -w * 0.28, w * 0.43, -w * 0.23, w * 0.27);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.fill();

  drawScarf(ctx, w, t, idle);
  drawHead(ctx, w, p, t, idle);

  ctx.restore();
}

function drawArms(ctx, w, pose, t, idle) {
  const roll = t * 2.2;
  for (const side of [-1, 1]) {
    let sx = side * w * 0.33;
    let sy = w * 0.28;
    let angle = 18 + 4 * Math.sin(t * 1.8 + side) * idle;
    if (pose.arms === MascotArms.GENTLE) angle = 28 + 5 * Math.sin(t * 1.5 + side) * idle;
    else if (pose.arms === MascotArms.OPEN) angle = 46 + 4 * Math.sin(t * 1.7) * idle;
    else if (pose.arms === MascotArms.WAVE) angle = side === 1 ? 142 + 18 * Math.sin(t * 8.5) : 18;
    else if (pose.arms === MascotArms.CHEER) angle = 150 + 12 * Math.sin(t * 7.5 + side);
    else if (pose.arms === MascotArms.ROLL) {
      sx += side * w * 0.035 * Math.cos(roll);
      sy += -w * 0.055 * Math.sin(roll);
      angle = 42 + 18 * Math.sin(roll);
    }
    const rad = (angle * Math.PI) / 180;
    const len = w * 0.24;
    const ex = sx + side * Math.sin(rad) * len;
    const ey = sy + Math.cos(rad) * len;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#EBD0B4";
    ctx.lineWidth = w * 0.125;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = "#FFF1E0";
    ctx.lineWidth = w * 0.095;
    ctx.beginPath();
    ctx.moveTo(sx, sy - w * 0.008);
    ctx.lineTo(ex, ey - w * 0.008);
    ctx.stroke();

    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    ctx.arc(ex, ey, w * 0.066, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScarf(ctx, w, t, idle) {
  const y = w * 0.21;
  const swing = 6 * Math.sin(t * 2.0) * idle;

  // Tail
  ctx.save();
  ctx.translate(w * 0.18, y + w * 0.06);
  ctx.rotate(((10 + swing) * Math.PI) / 180);
  ctx.translate(-w * 0.18, -(y + w * 0.06));
  const tailG = ctx.createLinearGradient(0, y + w * 0.04, 0, y + w * 0.28);
  tailG.addColorStop(0, "#E45D3A");
  tailG.addColorStop(1, "#B33B20");
  ctx.fillStyle = tailG;
  roundRect(ctx, w * 0.13, y + w * 0.04, w * 0.135, w * 0.23, w * 0.04);
  ctx.fill();
  ctx.strokeStyle = "rgba(248,216,120,0.85)";
  ctx.lineWidth = w * 0.02;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.145, y + w * 0.22);
  ctx.lineTo(w * 0.25, y + w * 0.22);
  ctx.stroke();
  ctx.restore();

  // Neck wrap band
  ctx.beginPath();
  ctx.moveTo(-w * 0.34, y - w * 0.03);
  ctx.quadraticCurveTo(0, y + w * 0.065, w * 0.34, y - w * 0.03);
  ctx.quadraticCurveTo(w * 0.36, y + w * 0.075, w * 0.31, y + w * 0.095);
  ctx.quadraticCurveTo(0, y + w * 0.175, -w * 0.31, y + w * 0.095);
  ctx.quadraticCurveTo(-w * 0.36, y + w * 0.075, -w * 0.34, y - w * 0.03);
  ctx.closePath();
  const bg = ctx.createLinearGradient(0, y - w * 0.03, 0, y + w * 0.17);
  bg.addColorStop(0, "#F37D54");
  bg.addColorStop(0.5, "#E45D3A");
  bg.addColorStop(1, "#B33B20");
  ctx.fillStyle = bg;
  ctx.fill();

  // Gold stitch accent
  ctx.strokeStyle = "rgba(248,216,120,0.72)";
  ctx.lineWidth = w * 0.014;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, y + w * 0.06);
  ctx.quadraticCurveTo(0, y + w * 0.13, w * 0.26, y + w * 0.06);
  ctx.stroke();

  // Knot
  ctx.fillStyle = "#B33B20";
  ctx.beginPath();
  ctx.arc(w * 0.18, y + w * 0.075, w * 0.056, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F37D54";
  ctx.beginPath();
  ctx.arc(w * 0.175, y + w * 0.068, w * 0.042, 0, Math.PI * 2);
  ctx.fill();
}

function drawHead(ctx, w, pose, t, idle) {
  const headCy = -w * 0.12;
  const rx = w * 0.44;
  const ry = w * 0.39;

  // Coral-gold acoustic ear pads
  for (const side of [-1, 1]) {
    const ex = side * rx * 0.94;
    const ey = headCy + ry * 0.04;
    const eg = ctx.createLinearGradient(0, ey - w * 0.1, 0, ey + w * 0.1);
    eg.addColorStop(0, "#F37D54");
    eg.addColorStop(1, "#C9492C");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.ellipse(ex, ey, w * 0.065, w * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(248,216,120,0.85)";
    ctx.beginPath();
    ctx.ellipse(ex, ey, w * 0.025, w * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Acoustic crest tuft on crown
  const sway = w * 0.022 * Math.sin(t * 2.4) * idle;
  ctx.beginPath();
  ctx.moveTo(-w * 0.02, headCy - ry * 0.96);
  ctx.bezierCurveTo(-w * 0.06, headCy - ry * 1.28, -w * 0.18 + sway, headCy - ry * 1.32, -w * 0.12 + sway, headCy - ry * 1.12);
  ctx.quadraticCurveTo(-w * 0.06, headCy - ry * 1.02, w * 0.02, headCy - ry * 0.96);
  ctx.closePath();
  const cg1 = ctx.createLinearGradient(0, headCy - ry * 1.32, 0, headCy - ry * 0.95);
  cg1.addColorStop(0, "#F8D878");
  cg1.addColorStop(1, "#F37D54");
  ctx.fillStyle = cg1;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.01, headCy - ry * 0.97);
  ctx.bezierCurveTo(w * 0.07, headCy - ry * 1.24, w * 0.20 + sway, headCy - ry * 1.20, w * 0.14 + sway, headCy - ry * 1.04);
  ctx.closePath();
  const cg2 = ctx.createLinearGradient(0, headCy - ry * 1.24, 0, headCy - ry * 0.95);
  cg2.addColorStop(0, "#F37D54");
  cg2.addColorStop(1, "#C9492C");
  ctx.fillStyle = cg2;
  ctx.fill();

  // Main sculpted head
  ctx.beginPath();
  ctx.moveTo(0, headCy - ry);
  ctx.bezierCurveTo(rx * 0.72, headCy - ry, rx, headCy - ry * 0.45, rx, headCy + ry * 0.08);
  ctx.bezierCurveTo(rx, headCy + ry * 0.72, rx * 0.60, headCy + ry, 0, headCy + ry);
  ctx.bezierCurveTo(-rx * 0.60, headCy + ry, -rx, headCy + ry * 0.72, -rx, headCy + ry * 0.08);
  ctx.bezierCurveTo(-rx, headCy - ry * 0.45, -rx * 0.72, headCy - ry, 0, headCy - ry);
  ctx.closePath();
  const hg = ctx.createRadialGradient(-rx * 0.28, headCy - ry * 0.38, rx * 0.06, 0, headCy, rx * 1.55);
  hg.addColorStop(0, "#FFFDF9");
  hg.addColorStop(0.58, "#FFF1E0");
  hg.addColorStop(1, "#EBD0B4");
  ctx.fillStyle = hg;
  ctx.fill();
  ctx.strokeStyle = "rgba(235,208,180,0.85)";
  ctx.lineWidth = w * 0.014;
  ctx.stroke();

  // Sunlit brow rim highlight
  const hl = ctx.createRadialGradient(-rx * 0.26, headCy - ry * 0.46, 1, -rx * 0.26, headCy - ry * 0.46, rx * 0.56);
  hl.addColorStop(0, "rgba(255,255,255,0.82)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.26, headCy - ry * 0.46, rx * 0.52, ry * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  drawFace(ctx, w, headCy, pose, t);
}

function drawFace(ctx, w, headCy, pose, t) {
  const eyeY = headCy - w * 0.02 + pose.lookY * w * 0.022;
  const eyeDx = w * 0.165;
  const lookX = pose.lookX * w * 0.026;

  // Rosy cheeks
  const cheekR = w * (0.082 + 0.036 * pose.puff);
  for (const side of [-1, 1]) {
    const ccx = side * w * (0.275 + 0.025 * pose.puff);
    const ccy = headCy + w * 0.095;
    const cg = ctx.createRadialGradient(ccx, ccy, 1, ccx, ccy, cheekR * 1.35);
    cg.addColorStop(0, `rgba(255,136,120,${0.52 + 0.22 * pose.puff})`);
    cg.addColorStop(1, "rgba(255,136,120,0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(ccx, ccy, cheekR * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  const browY = eyeY - w * (0.115 + 0.028 * pose.browLift);
  ctx.strokeStyle = "rgba(93,58,88,0.78)";
  ctx.lineWidth = w * 0.024;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    const bx = side * eyeDx + lookX * 0.5;
    ctx.beginPath();
    ctx.moveTo(bx - side * w * 0.055, browY + w * 0.01);
    ctx.quadraticCurveTo(bx, browY - w * (0.022 + 0.015 * pose.browLift), bx + side * w * 0.055, browY + w * 0.018);
    ctx.stroke();
  }

  // Eyes + natural blink
  const cycle = t % 4.1;
  const blink = cycle > 3.94 ? 1 - Math.min(1, Math.abs((cycle - 4.02) / 0.08)) : 0;
  for (const side of [-1, 1]) {
    const ex = side * eyeDx + lookX;
    if (pose.eyes === MascotEyes.OPEN || pose.eyes === MascotEyes.WIDE) {
      const k = pose.eyes === MascotEyes.WIDE ? 1.15 : 1;
      const rx = w * 0.062 * k;
      const ry = w * 0.074 * k * (1 - 0.92 * blink);
      const eg = ctx.createLinearGradient(0, eyeY - ry, 0, eyeY + ry);
      eg.addColorStop(0, "#21172B");
      eg.addColorStop(1, "#5D3A58");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, rx, Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.fill();
      if (blink < 0.45) {
        ctx.fillStyle = "#21172B";
        ctx.beginPath();
        ctx.arc(ex + pose.lookX * w * 0.01, eyeY + pose.lookY * w * 0.01, rx * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(ex - w * 0.02, eyeY - w * 0.028, w * 0.023 * k, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.78)";
        ctx.beginPath();
        ctx.arc(ex + w * 0.022, eyeY + w * 0.022, w * 0.01 * k, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pose.eyes === MascotEyes.HAPPY) {
      ctx.strokeStyle = "#21172B";
      ctx.lineWidth = w * 0.03;
      ctx.beginPath();
      ctx.arc(ex, eyeY + w * 0.02, w * 0.064, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (pose.eyes === MascotEyes.CLOSED) {
      ctx.strokeStyle = "#21172B";
      ctx.lineWidth = w * 0.028;
      ctx.beginPath();
      ctx.arc(ex, eyeY - w * 0.01, w * 0.06, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    } else if (pose.eyes === MascotEyes.SLEEPY) {
      ctx.fillStyle = "#21172B";
      ctx.beginPath();
      ctx.arc(ex, eyeY + w * 0.01, w * 0.056, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = "#21172B";
      ctx.lineWidth = w * 0.026;
      ctx.beginPath();
      ctx.moveTo(ex - w * 0.07, eyeY + w * 0.01);
      ctx.lineTo(ex + w * 0.07, eyeY + w * 0.01);
      ctx.stroke();
    }
  }

  // Soft nose dot
  ctx.fillStyle = "rgba(235,208,180,0.78)";
  ctx.beginPath();
  ctx.ellipse(lookX * 0.35, headCy + w * 0.066, w * 0.018, w * 0.011, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  const my = headCy + w * 0.145;
  const open = Math.max(0, Math.min(1, pose.open || 0));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pose.mouth === MascotMouth.SMILE) {
    ctx.strokeStyle = "#21172B";
    ctx.lineWidth = w * 0.028;
    ctx.beginPath();
    ctx.arc(0, my - w * 0.012, w * 0.082, 0.42, Math.PI - 0.42);
    ctx.stroke();
  } else if (pose.mouth === MascotMouth.REST) {
    ctx.strokeStyle = "#21172B";
    ctx.lineWidth = w * 0.026;
    ctx.beginPath();
    ctx.arc(0, my - w * 0.008, w * 0.052, 0.55, Math.PI - 0.55);
    ctx.stroke();
  } else if (pose.mouth === MascotMouth.GRIN) {
    ctx.fillStyle = "#21172B";
    ctx.beginPath();
    ctx.moveTo(-w * 0.108, my - w * 0.02);
    ctx.quadraticCurveTo(0, my + w * 0.008, w * 0.108, my - w * 0.02);
    ctx.quadraticCurveTo(w * 0.092, my + w * 0.112, 0, my + w * 0.116);
    ctx.quadraticCurveTo(-w * 0.092, my + w * 0.112, -w * 0.108, my - w * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FF98A9";
    ctx.beginPath();
    ctx.ellipse(0, my + w * 0.082, w * 0.052, w * 0.027, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose.mouth === MascotMouth.HUM) {
    ctx.strokeStyle = "#21172B";
    ctx.lineWidth = w * 0.028;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = (u - 0.5) * w * 0.165;
      const curve = -w * 0.022 * (1 - (2 * u - 1) * (2 * u - 1));
      const y = my - curve + pose.buzz * w * 0.011 * Math.sin(u * 26 + t * 68);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (pose.mouth === MascotMouth.OOH) {
    const rx = w * 0.042;
    const ry = w * (0.036 + 0.036 * open);
    ctx.fillStyle = "#21172B";
    ctx.beginPath();
    ctx.ellipse(0, my + w * 0.014, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,152,169,0.78)";
    ctx.beginPath();
    ctx.ellipse(0, my + ry * 0.45, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose.mouth === MascotMouth.AH || pose.mouth === MascotMouth.TALK) {
    const rx = w * (pose.mouth === MascotMouth.AH ? 0.078 : 0.064);
    const ry = Math.max(w * 0.014, w * (pose.mouth === MascotMouth.AH ? 0.03 + 0.072 * open : 0.072 * open));
    ctx.fillStyle = "#21172B";
    ctx.beginPath();
    ctx.ellipse(0, my + ry * 0.58, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (ry > w * 0.028) {
      ctx.fillStyle = "#FF98A9";
      ctx.beginPath();
      ctx.ellipse(0, my + ry * 1.1, rx * 0.6, ry * 0.39, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pose.mouth === MascotMouth.TRILL) {
    const flap = pose.buzz * w * 0.021 * Math.sin(t * Math.PI * 2 * 14);
    const wob = pose.buzz * w * 0.008 * Math.sin(t * Math.PI * 2 * 9 + 1);
    const rx = w * 0.082;
    const ry = w * 0.034;
    const gap = w * 0.012 + Math.abs(flap);
    ctx.fillStyle = "#FF98A9";
    ctx.beginPath();
    ctx.ellipse(wob, my + w * 0.02 - gap - ry, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F06B82";
    ctx.beginPath();
    ctx.ellipse(-wob, my + w * 0.02 + gap + ry, rx * 0.94, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#21172B";
    ctx.lineWidth = w * 0.011 + Math.abs(flap) * 0.85;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.78, my + w * 0.02);
    ctx.lineTo(rx * 0.78, my + w * 0.02);
    ctx.stroke();
  } else if (pose.mouth === MascotMouth.STRAW) {
    ctx.fillStyle = "#F06B82";
    ctx.beginPath();
    ctx.arc(0, my + w * 0.015, w * 0.048, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#21172B";
    ctx.beginPath();
    ctx.arc(0, my + w * 0.015, w * 0.023, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose.mouth === MascotMouth.SSS) {
    const rw = w * 0.165;
    const rh = w * 0.056;
    ctx.fillStyle = "#21172B";
    roundRect(ctx, -rw / 2 - w * 0.012, my - w * 0.012, rw + w * 0.024, rh + w * 0.024, rh);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, -rw / 2, my, rw, rh, rh * 0.8);
    ctx.fill();
    ctx.strokeStyle = "rgba(33,23,43,0.5)";
    ctx.lineWidth = w * 0.008;
    ctx.beginPath();
    ctx.moveTo(-rw / 2, my + rh / 2);
    ctx.lineTo(rw / 2, my + rh / 2);
    ctx.stroke();
  }
}

/** Paint Studio Milo standalone onto a dedicated small canvas (Home / Language Picker / Done). */
export function paintMascotCanvas(canvas, poseFn, t, calm = false) {
  const { ctx, W, H } = resizeCanvas(canvas);
  if (W < 2 || H < 2) return;
  ctx.clearRect(0, 0, W, H);
  const w = Math.min(W / 1.56, H / 1.48);
  drawMascot(ctx, W / 2, H * 0.50, w, poseFn(t), t, calm);
}
