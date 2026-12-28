// Процедурный звуковой движок (Web Audio API) — работает оффлайн без внешних mp3
// Включает звуки заброса, всплеска, удара о стену/школу, зацепа, рывков удочки и вываживания

class FishingAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastReelTick = 0;
    this.lastCreak = 0;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playCast() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.28;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + dur * 0.65);
    filter.frequency.exponentialRampToValueAtTime(620, now + dur);
    filter.Q.value = 1.9;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  playSplash(isDry = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (isDry) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    const dur = 0.26;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.Q.value = 0.8;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.15, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);
  }

  // Глухой «БОНК!» при ударе о фасад школы / окно / баскетбольный щит
  playBounce(metallic = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = metallic ? 'triangle' : 'sine';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(metallic ? 540 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(metallic ? 240 : 95, now + 0.16);
    osc2.frequency.setValueAtTime(metallic ? 1120 : 410, now);
    osc2.frequency.exponentialRampToValueAtTime(150, now + 0.09);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    osc2.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.19);
    osc2.stop(now + 0.12);
  }

  // Хруст / шуршание при зацепе за дерево, камыши, забор или крышу школы
  playSnag(kind = 'foliage') {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.24;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(kind === 'building' ? 680 : 1650, now);
    filt.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt).connect(g).connect(ctx.destination);
    src.start(now);

    // Тревожный низкий тон зацепа
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.19);
    og.gain.setValueAtTime(0.10, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // Хлёсткий рывок удилищем при освобождении зацепа!
  playJerk(tension = 0.4) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280 + tension * 340, now);
    osc.frequency.exponentialRampToValueAtTime(760 + tension * 420, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.13);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Радостный «чпок!» при освобождении снасти из зацепа
  playFree() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [380, 560, 740].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.13, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.17);
    });
  }

  playNibble() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.07);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playBiteBell() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.13].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc2.type = 'triangle';
      const base = idx === 0 ? 1180 : 1480;
      osc.frequency.setValueAtTime(base, now + delay);
      osc2.frequency.setValueAtTime(base * 2.02, now + delay);
      g.gain.setValueAtTime(0.16, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.28);
      osc.connect(g);
      osc2.connect(g);
      g.connect(ctx.destination);
      osc.start(now + delay);
      osc2.start(now + delay);
      osc.stop(now + delay + 0.3);
      osc2.stop(now + delay + 0.3);
    });
  }

  playReelTick(tension) {
    const ctx = this.ensure();
    if (!ctx) return;
    const nowMs = performance.now();
    const interval = Math.max(48, 125 - tension * 65);
    if (nowMs - this.lastReelTick < interval) return;
    this.lastReelTick = nowMs;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520 + tension * 480, now);
    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);

    if (tension > 0.78 && nowMs - this.lastCreak > 210) {
      this.lastCreak = nowMs;
      const c = ctx.createOscillator();
      const cg = ctx.createGain();
      c.type = 'sawtooth';
      c.frequency.setValueAtTime(190 + tension * 90, now);
      c.frequency.linearRampToValueAtTime(140, now + 0.09);
      cg.gain.setValueAtTime(0.05, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      c.connect(cg).connect(ctx.destination);
      c.start(now);
      c.stop(now + 0.11);
    }
  }

  playCatch(rarity) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      rarity === 'legend'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : rarity === 'trophy'
        ? [440, 554.37, 659.25, 880]
        : rarity === 'snag'
        ? [310, 260, 210]
        : [440, 554.37, 659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = rarity === 'snag' ? 'triangle' : 'sine';
      const t = now + i * 0.095;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  playSnap() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.25);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playQteSuccess() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0.16, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }

  playEventAlert() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [660, 880, 660].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      g.gain.setValueAtTime(0.08, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.09);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.1);
    });
  }

  playUltimatum() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 330, 440, 659.25, 880].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  playEquip() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 660].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      g.gain.setValueAtTime(0.12, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.16);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.18);
    });
  }
}

window.fishingAudio = new FishingAudio();
// Разблокировка Web Audio на iPhone / iOS Safari с первого касания экрана
window.addEventListener('touchstart', () => window.fishingAudio.ensure(), { once: true, passive: true });
window.addEventListener('pointerdown', () => window.fishingAudio.ensure(), { once: true, passive: true });
