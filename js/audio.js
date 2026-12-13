/** Audio bank + simple mixer using HTMLAudioElement (static, offline-friendly). */

const AUDIO_BASE = "./assets/audio/";

function wrap(t, seconds) {
  if (seconds <= 0) return 0;
  return ((t % seconds) + seconds) % seconds;
}

class GuideTrack {
  constructor(clip, meta) {
    this.clip = clip;
    this.hop = meta.hop;
    this.pitchHz = meta.pitchHz || [];
    this.level = meta.level || [];
    this.units = (meta.units || []).map((u) => ({
      kind: u.kind,
      start: u.start,
      end: u.end,
      voiceStart: u.voiceStart,
      voiceEnd: u.voiceEnd,
      split: u.split ?? u.voiceStart,
      seconds: u.end - u.start,
    }));
    this.source = meta.source || "";
    this.seconds = clip.seconds;

    let mn = Infinity;
    let mx = -Infinity;
    for (const f of this.pitchHz) {
      if (f > 0) {
        const l = Math.log2(f);
        mn = Math.min(mn, l);
        mx = Math.max(mx, l);
      }
    }
    if (!(mn < mx)) {
      mn = 0;
      mx = 1;
    }
    const span = Math.max(mx - mn, 0.58);
    const mid = (mx + mn) / 2;
    this._lo = mid - (span / 2) * 1.18;
    this._hi = mid + (span / 2) * 1.18;
  }

  pitchAt(t) {
    if (!this.pitchHz.length) return null;
    const x = Math.min(Math.max(t / this.hop, 0), this.pitchHz.length - 1);
    const i = Math.floor(x);
    const j = Math.min(i + 1, this.pitchHz.length - 1);
    const a = this.pitchHz[i];
    const b = this.pitchHz[j];
    if (a <= 0 && b <= 0) return null;
    const f = a <= 0 ? b : b <= 0 ? a : a + (b - a) * (x - i);
    return Math.min(1, Math.max(0, (Math.log2(f) - this._lo) / (this._hi - this._lo)));
  }

  levelAt(t) {
    if (!this.level.length) return 0;
    const x = Math.min(Math.max(t / this.hop, 0), this.level.length - 1);
    const i = Math.floor(x);
    const j = Math.min(i + 1, this.level.length - 1);
    return this.level[i] + (this.level[j] - this.level[i]) * (x - i);
  }

  secondsForUnits(n) {
    let total = 0;
    for (let i = 0; i < n; i++) total += this.units[i % this.units.length].seconds;
    return total;
  }

  startOfUnit(n) {
    return this.secondsForUnits(n);
  }

  wrap(t) {
    return wrap(t, this.seconds);
  }
}

export class AudioBank {
  constructor(clips, guides) {
    this.clips = clips;
    this.guides = guides;
  }

  clip(id) {
    return this.clips[id] || null;
  }

  guide(id) {
    return this.guides[id] || null;
  }

  secondsOf(id) {
    return this.clips[id]?.seconds ?? 0;
  }

  static async load(lang = "en") {
    const res = await fetch("./assets/audio_manifest.json");
    const manifest = await res.json();
    const clips = {};
    const guides = {};

    const loadClip = async (assetId, logicalId, caption, duration) => {
      const url = `${AUDIO_BASE}${assetId}.wav`;
      const el = new Audio(url);
      el.preload = "auto";
      el.setAttribute("playsinline", "true");
      clips[logicalId] = {
        id: logicalId,
        url,
        element: el,
        caption: caption || null,
        seconds: duration || 0,
      };
      // Warm the decoder without playing (helps first gesture).
      try {
        el.load();
      } catch {
        /* ignore */
      }
    };

    const sfx = manifest.sfx || {};
    await Promise.all(Object.keys(sfx).map((id) => loadClip(id, id, null, sfx[id].duration)));

    const narr = manifest.narration || {};
    const suffix = lang === "zh" ? "_zh" : lang === "yue" ? "_yue" : "";
    const jobs = [];
    for (const id of Object.keys(narr)) {
      const isZh = id.endsWith("_zh");
      const isYue = id.endsWith("_yue");
      const matches =
        lang === "en" ? !isZh && !isYue : lang === "zh" ? isZh : isYue;
      if (!matches) continue;
      const logical = isZh ? id.slice(0, -3) : isYue ? id.slice(0, -4) : id;
      jobs.push(loadClip(id, logical, narr[id].caption, narr[id].duration));
    }
    await Promise.all(jobs);

    // Fallback missing language clips to English base ids.
    if (suffix) {
      const fallbacks = [];
      for (const id of Object.keys(narr)) {
        if (id.endsWith("_zh") || id.endsWith("_yue")) continue;
        if (clips[id]) continue;
        fallbacks.push(loadClip(id, id, narr[id].caption, narr[id].duration));
      }
      await Promise.all(fallbacks);
    }

    for (const id of Object.keys(manifest.guides || {})) {
      const meta = manifest.guides[id];
      await loadClip(id, id, null, meta.duration);
      guides[id] = new GuideTrack(clips[id], meta);
    }

    return new AudioBank(clips, guides);
  }
}

export class AudioEngine {
  constructor() {
    this.unlocked = false;
    this.muted = false;
    this.paused = false;
    this._narr = null;
    this._guide = null;
    this._guideStartWall = 0;
    this._guidePauseAccum = 0;
    this._guidePausedAt = 0;
    this._guideDuration = 0;
    this._ctx = null;
  }

  /** Call from a user gesture to unlock autoplay. */
  async unlock() {
    if (this.unlocked) return;
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this._ctx.state === "suspended") await this._ctx.resume();
      const buf = this._ctx.createBuffer(1, 1, 22050);
      const src = this._ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this._ctx.destination);
      src.start(0);
    } catch {
      /* still mark unlocked; HTMLAudio may work after gesture */
    }
    this.unlocked = true;
  }

  playNarration(clip) {
    if (!clip || this.muted) return;
    this.stopNarration();
    const a = new Audio(clip.url);
    a.volume = 1;
    this._narr = a;
    if (this._guide) this._guide.volume = 0.22;
    const restore = () => {
      if (this._narr === a) {
        this._narr = null;
        if (this._guide && !this.muted) this._guide.volume = 0.85;
      }
    };
    a.addEventListener("ended", restore, { once: true });
    a.addEventListener("error", restore, { once: true });
    a.play().catch(restore);
  }

  stopNarration() {
    if (this._narr) {
      try {
        this._narr.pause();
      } catch {
        /* ignore */
      }
      this._narr = null;
      if (this._guide && !this.muted) this._guide.volume = 0.85;
    }
  }

  playSfx(clip, volume = 0.8) {
    if (!clip || this.muted) return;
    const a = new Audio(clip.url);
    a.volume = volume;
    a.play().catch(() => {});
  }

  startGuide(clip, durationSec) {
    this.stopGuide();
    if (!clip || this.muted) return;
    const a = new Audio(clip.url);
    a.loop = true;
    a.volume = 0.85;
    this._guide = a;
    this._guideDuration = durationSec;
    this._guideStartWall = performance.now();
    this._guidePauseAccum = 0;
    this._guidePausedAt = 0;
    a.play().catch(() => {});
  }

  stopGuide() {
    if (this._guide) {
      try {
        this._guide.pause();
      } catch {
        /* ignore */
      }
      this._guide = null;
    }
  }

  guideElapsedSec() {
    if (!this._guide) return -1;
    const now = this.paused && this._guidePausedAt ? this._guidePausedAt : performance.now();
    return Math.max(0, (now - this._guideStartWall - this._guidePauseAccum) / 1000);
  }

  stopAll() {
    this.stopNarration();
    this.stopGuide();
  }

  setPaused(p) {
    this.paused = p;
    if (p) {
      this._guidePausedAt = performance.now();
      if (this._narr) this._narr.pause();
      if (this._guide) this._guide.pause();
    } else {
      if (this._guidePausedAt) {
        this._guidePauseAccum += performance.now() - this._guidePausedAt;
        this._guidePausedAt = 0;
      }
      if (this._narr && !this.muted) this._narr.play().catch(() => {});
      if (this._guide && !this.muted) {
        const elapsed = this.guideElapsedSec();
        if (elapsed >= 0 && this._guideDuration > 0 && elapsed < this._guideDuration) {
          this._guide.currentTime = wrap(elapsed, this._guide.duration || this._guideDuration);
          this._guide.play().catch(() => {});
        }
      }
    }
  }

  setMuted(m) {
    this.muted = m;
    if (m) this.stopAll();
  }

  get isRunning() {
    return !!this._guide && !this.paused;
  }
}
