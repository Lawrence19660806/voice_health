/**
 * Shared Warm Acoustic Studio Canvas visuals for VoiceWarm web:
 *   - paintHarmonicBanner: deep sunrise gradient + 4 layered harmonic sine waves
 *   - drawStudioBackdrop: deep 3-stop atmospheric aurora world + light motes
 *   - drawVoicePresence: audio-reactive translucent resonance orb
 *   - paintCompletionEmblem: rotating golden sunburst check medallion
 */

export function hash(i, salt = 0) {
  let x = (Math.imul(i, 374761393) + Math.imul(salt, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) | 0;
  x = x ^ (x >>> 16);
  return (x & 0x7fffffff) / 2147483647;
}

export function hexAlpha(hex, alpha) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
}

export function resizeCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const rect = canvas.getBoundingClientRect();
  const W = Math.max(1, Math.floor(rect.width * dpr));
  const H = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W: rect.width, H: rect.height };
}

/** Animated studio sunrise hero canvas with layered harmonic overtone ribbons. */
export function paintHarmonicBanner(canvas, t, calm = false) {
  const { ctx, W, H } = resizeCanvas(canvas);
  if (W < 2 || H < 2) return;
  const time = calm ? 0 : t;

  const sky = ctx.createLinearGradient(0, 0, W, H);
  sky.addColorStop(0, "#1F1630");
  sky.addColorStop(0.36, "#5D263E");
  sky.addColorStop(0.72, "#B54B3E");
  sky.addColorStop(1, "#E7954E");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Warm sunrise horizon glow
  const gx = W * 0.28;
  const gy = H * 0.88;
  const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, W * 0.65);
  glow.addColorStop(0, "rgba(255,216,133,0.44)");
  glow.addColorStop(1, "rgba(255,216,133,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Subtle amethyst top-right glow
  const g2 = ctx.createRadialGradient(W * 0.86, H * 0.14, 2, W * 0.86, H * 0.14, W * 0.45);
  g2.addColorStop(0, "rgba(140,99,210,0.22)");
  g2.addColorStop(1, "rgba(140,99,210,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Four harmonic sine ribbons
  const baseY = H * 0.72;
  const waves = [
    { freq: 1.1, speed: 0.75, amp: 17, fill: 0.14, stroke: 0.24, width: 2.2 },
    { freq: 1.7, speed: -1.05, amp: 12, fill: 0, stroke: 0.36, width: 1.8 },
    { freq: 2.4, speed: 1.35, amp: 8, fill: 0, stroke: 0.56, width: 1.5 },
    { freq: 0.85, speed: 0.45, amp: 20, fill: 0.08, stroke: 0.18, width: 2.8 },
  ];

  waves.forEach((w, idx) => {
    const steps = 52;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = u * W;
      const env = Math.sin(u * Math.PI);
      const y =
        baseY -
        (idx - 1.5) * 5.5 +
        Math.sin(u * Math.PI * 2 * w.freq + time * w.speed + idx * 1.1) * w.amp * (0.4 + 0.6 * env);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (w.fill > 0) {
      ctx.save();
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      const fg = ctx.createLinearGradient(0, baseY - w.amp, 0, H);
      fg.addColorStop(0, `rgba(255,225,163,${w.fill})`);
      fg.addColorStop(1, "rgba(255,225,163,0)");
      ctx.fillStyle = fg;
      ctx.fill();
      ctx.restore();
      // Re-stroke top ribbon
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * W;
        const env = Math.sin(u * Math.PI);
        const y =
          baseY -
          (idx - 1.5) * 5.5 +
          Math.sin(u * Math.PI * 2 * w.freq + time * w.speed + idx * 1.1) * w.amp * (0.4 + 0.6 * env);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = `rgba(255,240,206,${w.stroke})`;
    ctx.lineWidth = w.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  });
}

/** Full-bleed atmospheric session backdrop with aurora glows, acoustic rings & motes. */
export function drawStudioBackdrop(ctx, W, H, pal, t, calm = false) {
  const time = calm ? 0 : t;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, pal.top);
  g.addColorStop(0.52, pal.mid || pal.top);
  g.addColorStop(1, pal.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Drifting upper aurora orb
  const o1x = W * (0.22 + 0.14 * Math.sin(time * 0.23));
  const o1y = H * (0.20 + 0.06 * Math.cos(time * 0.19));
  const r1 = W * 0.72;
  const g1 = ctx.createRadialGradient(o1x, o1y, 2, o1x, o1y, r1);
  g1.addColorStop(0, hexAlpha(pal.glow || pal.accent, 0.24));
  g1.addColorStop(1, hexAlpha(pal.glow || pal.accent, 0));
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  // Warm lower-right aurora orb
  const o2x = W * (0.82 + 0.10 * Math.cos(time * 0.17));
  const o2y = H * (0.72 + 0.08 * Math.sin(time * 0.21));
  const r2 = W * 0.68;
  const g2 = ctx.createRadialGradient(o2x, o2y, 2, o2x, o2y, r2);
  g2.addColorStop(0, hexAlpha(pal.accent, 0.16));
  g2.addColorStop(1, hexAlpha(pal.accent, 0));
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Faint background acoustic horizon rings
  const acx = W * 0.5;
  const acy = H * 0.56;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const r = W * (0.48 + 0.22 * i) + (calm ? 0 : 7 * Math.sin(time * 0.4 + i));
    ctx.strokeStyle = `rgba(255,255,255,${0.038 - 0.009 * i})`;
    ctx.beginPath();
    ctx.arc(acx, acy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Delicate floating motes
  for (let i = 0; i < 16; i++) {
    const sx = hash(i, 31);
    const sy = hash(i, 47);
    const spd = 0.015 + 0.02 * hash(i, 53);
    const y = (((sy - time * spd) % 1) + 1) % 1;
    const x = sx + (calm ? 0 : 0.025 * Math.sin(time * 0.6 + i * 1.9));
    const shimmer = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * (0.8 + hash(i, 61)) + i * 2.3));
    const alpha = Math.max(0, Math.min(0.28, 0.2 * shimmer * Math.sin(y * Math.PI)));
    const rad = 1.1 + 1.8 * hash(i, 71);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x * W, y * H, rad, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Audio-reactive translucent voice presence orb (Welcome stage). */
export function drawVoicePresence(ctx, cx, cy, baseR, level, pal, t, calm = false) {
  const time = calm ? 0 : t;
  const energy = Math.max(0, Math.min(1, level || 0));
  const r = baseR * (1 + Math.sin(time * 2.1) * 0.04 + 0.16 * energy);

  const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.5);
  halo.addColorStop(0, hexAlpha(pal.accent, 0.34 + 0.22 * energy));
  halo.addColorStop(0.55, hexAlpha(pal.glow || pal.accent, 0.10));
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const u = calm ? (i + 0.5) / 3 : (time * 0.42 + i / 3) % 1;
    const rr = r * (1.04 + 1.15 * u);
    const alpha = Math.max(0, Math.min(0.75, (1 - u) * (0.28 + 0.45 * energy)));
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 2.4 - 1.4 * u;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
  }

  const core = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.28, r * 0.08, cx, cy, r * 1.4);
  core.addColorStop(0, "rgba(255,255,255,0.96)");
  core.addColorStop(0.65, hexAlpha(pal.accent, 0.86));
  core.addColorStop(1, hexAlpha(pal.glow || pal.accent, 0.48));
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Internal waveform ribbon
  const halfW = r * 0.62;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    const x = cx - halfW + u * halfW * 2;
    const env = Math.sin(u * Math.PI);
    const amp = r * (0.06 + 0.26 * energy) * env;
    const y = cy + Math.sin(u * Math.PI * 4 + time * 11) * amp;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(31,26,46,0.62)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.stroke();
}

/** Radiant completion sunburst emblem for Done screen. */
export function paintCompletionEmblem(canvas, t, calm = false) {
  const { ctx, W, H } = resizeCanvas(canvas);
  if (W < 2 || H < 2) return;
  ctx.clearRect(0, 0, W, H);
  const time = calm ? 0 : t;
  const cx = W / 2;
  const cy = H / 2;
  const s = Math.min(W, H);
  const r = s * 0.26;
  const accent = "#FFE59E";

  const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, s * 0.49);
  halo.addColorStop(0, "rgba(255,229,158,0.48)");
  halo.addColorStop(0.55, "rgba(255,229,158,0.14)");
  halo.addColorStop(1, "rgba(255,229,158,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.49, 0, Math.PI * 2);
  ctx.fill();

  const rays = 16;
  for (let i = 0; i < rays; i++) {
    const ang = (i / rays) * Math.PI * 2 + time * 0.18;
    const inner = r * 1.24;
    const outer = r * (i % 2 === 0 ? 1.66 : 1.48) + (calm ? 0 : r * 0.05 * Math.sin(time * 2.2 + i));
    ctx.strokeStyle = `rgba(255,229,158,${i % 2 === 0 ? 0.52 : 0.28})`;
    ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
    ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
    ctx.stroke();
  }

  for (let i = 0; i < 2; i++) {
    const u = calm ? 0.4 + i * 0.35 : (time * 0.35 + i * 0.5) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${(1 - u) * 0.35})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r * (1.05 + 0.9 * u), 0, Math.PI * 2);
    ctx.stroke();
  }

  const med = ctx.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.1, cx, cy, r * 1.35);
  med.addColorStop(0, "#FFFFFF");
  med.addColorStop(1, accent);
  ctx.fillStyle = med;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Checkmark
  ctx.strokeStyle = "#2B1B2F";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.36, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.10, cy + r * 0.28);
  ctx.lineTo(cx + r * 0.38, cy - r * 0.24);
  ctx.stroke();
}
