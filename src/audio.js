// Procedural Web Audio Synthesizer for Blood Physics 3D
// Generates crisp gunshots, metallic blade swings, wet flesh impacts, bone crunches,
// arterial blood spurts, ragdoll thuds, explosions, and slow-motion pitch shifts.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.timeScale = 1.0;
    this.muted = false;
    this._lastCasingSound = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.15;

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.72;
    this.master.connect(compressor);
    compressor.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white noise
    const length = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  setTimeScale(scale) {
    this.timeScale = Math.max(0.25, Math.min(1.0, scale));
  }

  _pitch(base) {
    // Slow motion lowers audio pitch dramatically for cinematic bullet-time feel
    return base * (0.45 + 0.55 * this.timeScale);
  }

  _ready() {
    if (this.muted) return false;
    if (!this.ctx) this.init();
    if (!this.ctx || this.ctx.state === 'suspended') return false;
    return true;
  }

  _distAtten(distance) {
    if (distance == null) return 1.0;
    return Math.max(0, Math.min(1, 1 - distance / 55));
  }

  playGunshot(type = 'pistol', distance = 0) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance);
    if (vol <= 0.02) return;

    const now = this.ctx.currentTime;
    const durScale = 1 / Math.max(0.35, this.timeScale);

    // Noise crack layer
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const rate =
      type === 'shotgun'
        ? 0.65
        : type === 'double_barrel'
        ? 0.56
        : type === 'bolt_rifle'
        ? 0.82
        : type === 'deagle'
        ? 0.72
        : type === 'revolver'
        ? 0.78
        : type === 'smg'
        ? 1.35
        : type === 'minigun'
        ? 1.24
        : type === 'grenade_launcher'
        ? 0.48
        : type === 'spas12'
        ? 0.62
        : type === 'ak47'
        ? 0.94
        : type === 'rifle'
        ? 1.1
        : 1.0;
    src.playbackRate.value = this._pitch(rate);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const bpFreq =
      type === 'shotgun'
        ? 650
        : type === 'double_barrel'
        ? 580
        : type === 'bolt_rifle'
        ? 1350
        : type === 'deagle'
        ? 920
        : type === 'revolver'
        ? 850
        : type === 'smg'
        ? 1900
        : type === 'minigun'
        ? 1480
        : type === 'grenade_launcher'
        ? 380
        : type === 'spas12'
        ? 620
        : type === 'ak47'
        ? 1220
        : type === 'rifle'
        ? 1600
        : 1200;
    filter.frequency.setValueAtTime(this._pitch(bpFreq), now);
    filter.Q.value =
      type === 'shotgun'
        ? 0.5
        : type === 'double_barrel'
        ? 0.45
        : type === 'bolt_rifle'
        ? 0.55
        : type === 'deagle'
        ? 0.6
        : type === 'revolver'
        ? 0.65
        : type === 'smg'
        ? 1.15
        : type === 'minigun'
        ? 0.85
        : type === 'grenade_launcher'
        ? 1.4
        : type === 'spas12'
        ? 0.48
        : type === 'ak47'
        ? 0.78
        : type === 'rifle'
        ? 0.9
        : 0.9;

    const gain = this.ctx.createGain();
    const basePeak =
      type === 'double_barrel'
        ? 1.32
        : type === 'bolt_rifle'
        ? 1.22
        : type === 'shotgun'
        ? 1.15
        : type === 'deagle'
        ? 1.08
        : type === 'revolver'
        ? 0.95
        : type === 'grenade_launcher'
        ? 0.85
        : type === 'spas12'
        ? 1.18
        : type === 'ak47'
        ? 0.92
        : type === 'rifle'
        ? 0.72
        : type === 'minigun'
        ? 0.64
        : type === 'smg'
        ? 0.58
        : 0.65;
    const baseDecay =
      type === 'double_barrel'
        ? 0.5
        : type === 'bolt_rifle'
        ? 0.48
        : type === 'shotgun'
        ? 0.42
        : type === 'deagle'
        ? 0.36
        : type === 'revolver'
        ? 0.32
        : type === 'grenade_launcher'
        ? 0.24
        : type === 'rifle'
        ? 0.16
        : type === 'smg'
        ? 0.11
        : type === 'minigun'
        ? 0.095
        : 0.2;
    const peak = basePeak * vol;
    const decay = baseDecay * durScale;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + decay);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
    src.stop(now + decay + 0.04);

    // Extra supersonic muzzle crack for .308 bolt-action sniper rifle
    if (type === 'bolt_rifle') {
      const crack = this.ctx.createBufferSource();
      crack.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(this._pitch(2400), now);
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.88 * vol, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.07 * durScale);
      crack.connect(hp);
      hp.connect(cg);
      cg.connect(this.master);
      crack.start(now);
      crack.stop(now + 0.08 * durScale);
    }

    // Low-end punch oscillator
    const osc = this.ctx.createOscillator();
    osc.type =
      type === 'grenade_launcher'
        ? 'sine'
        : type === 'shotgun' || type === 'double_barrel' || type === 'bolt_rifle' || type === 'revolver' || type === 'deagle'
        ? 'sawtooth'
        : 'triangle';
    const startFreq = this._pitch(
      type === 'double_barrel'
        ? 125
        : type === 'bolt_rifle'
        ? 130
        : type === 'deagle'
        ? 145
        : type === 'shotgun'
        ? 150
        : type === 'revolver'
        ? 165
        : type === 'grenade_launcher'
        ? 190
        : type === 'minigun'
        ? 210
        : type === 'smg'
        ? 270
        : 220
    );
    const oscEnd = type === 'grenade_launcher' ? 45 : type === 'bolt_rifle' || type === 'double_barrel' ? 26 : 30;
    const oscDur = (type === 'bolt_rifle' || type === 'double_barrel' ? 0.22 : type === 'grenade_launcher' ? 0.18 : 0.12) * durScale;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(oscEnd, now + oscDur);

    const oGain = this.ctx.createGain();
    const oPeak =
      type === 'double_barrel'
        ? 1.05
        : type === 'bolt_rifle'
        ? 0.95
        : type === 'grenade_launcher'
        ? 0.92
        : type === 'shotgun'
        ? 0.9
        : type === 'deagle'
        ? 0.85
        : type === 'revolver'
        ? 0.72
        : type === 'minigun'
        ? 0.48
        : type === 'smg'
        ? 0.36
        : 0.45;
    oGain.gain.setValueAtTime(oPeak * vol, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + (oscDur + 0.02));

    osc.connect(oGain);
    oGain.connect(this.master);
    osc.start(now);
    osc.stop(now + oscDur + 0.04);
  }

  playMeleeSwing(heavy = false, isKatana = false, style = 'blade') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    if (style === 'chainsaw') {
      const dur = 0.11 / Math.max(0.4, this.timeScale);
      const saw = this.ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(this._pitch(85 + Math.random() * 33), now);
      saw.frequency.exponentialRampToValueAtTime(this._pitch(62), now + dur);

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.16, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      saw.connect(sGain);
      sGain.connect(this.master);
      saw.start(now);
      saw.stop(now + dur + 0.015);

      const grit = this.ctx.createBufferSource();
      grit.buffer = this.noiseBuffer;
      const gbp = this.ctx.createBiquadFilter();
      gbp.type = 'bandpass';
      gbp.frequency.setValueAtTime(this._pitch(1350), now);
      gbp.Q.value = 1.6;
      const gg = this.ctx.createGain();
      gg.gain.setValueAtTime(0.24, now);
      gg.gain.exponentialRampToValueAtTime(0.001, now + dur);
      grit.connect(gbp);
      gbp.connect(gg);
      gg.connect(this.master);
      grit.start(now);
      grit.stop(now + dur + 0.015);
      return;
    }

    const dur =
      (style === 'knife'
        ? 0.11
        : style === 'throw'
        ? 0.14
        : heavy
        ? 0.28
        : 0.18) / Math.max(0.4, this.timeScale);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = style === 'blunt' ? 2.4 : 3.2;
    const fStart =
      style === 'knife'
        ? 1400
        : style === 'throw'
        ? 780
        : style === 'blunt'
        ? 260
        : heavy
        ? 320
        : 650;
    const fEnd =
      style === 'knife'
        ? 420
        : style === 'throw'
        ? 240
        : style === 'blunt'
        ? 80
        : heavy
        ? 90
        : 180;
    filter.frequency.setValueAtTime(this._pitch(fStart), now);
    filter.frequency.exponentialRampToValueAtTime(this._pitch(fEnd), now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(heavy || style === 'blunt' ? 0.42 : 0.3, now + dur * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.02);

    if (isKatana) {
      // Razor-sharp high-frequency steel slice + subtle blade shimmer
      const edge = this.ctx.createBufferSource();
      edge.buffer = this.noiseBuffer;
      const ebp = this.ctx.createBiquadFilter();
      ebp.type = 'bandpass';
      ebp.Q.value = 5.0;
      ebp.frequency.setValueAtTime(this._pitch(2800), now);
      ebp.frequency.exponentialRampToValueAtTime(this._pitch(950), now + 0.14);
      const eg = this.ctx.createGain();
      eg.gain.setValueAtTime(0.24, now);
      eg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      edge.connect(ebp);
      ebp.connect(eg);
      eg.connect(this.master);
      edge.start(now);
      edge.stop(now + 0.16);

      const ring = this.ctx.createOscillator();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(this._pitch(2100), now);
      ring.frequency.exponentialRampToValueAtTime(this._pitch(1450), now + 0.14);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.065, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      ring.connect(rg);
      rg.connect(this.master);
      ring.start(now);
      ring.stop(now + 0.16);
    }
  }

  playBluntHit(metallic = false, distance = 0, isPan = false) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance);
    if (vol <= 0.02) return;
    const now = this.ctx.currentTime;

    const thud = this.ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(this._pitch(isPan ? 190 : 110), now);
    thud.frequency.exponentialRampToValueAtTime(isPan ? 62 : 34, now + 0.14);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime((isPan ? 0.5 : 0.65) * vol, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    thud.connect(tg);
    tg.connect(this.master);
    thud.start(now);
    thud.stop(now + 0.16);

    if (isPan) {
      for (const [freq, dur, gv] of [
        [540, 0.42, 0.34],
        [1085, 0.36, 0.28],
        [1690, 0.28, 0.18],
      ]) {
        const clang = this.ctx.createOscillator();
        clang.type = 'triangle';
        clang.frequency.setValueAtTime(this._pitch(freq), now);
        clang.frequency.exponentialRampToValueAtTime(this._pitch(freq * 0.97), now + dur);
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(gv * vol, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
        clang.connect(cg);
        cg.connect(this.master);
        clang.start(now);
        clang.stop(now + dur + 0.03);
      }
    } else if (metallic) {
      for (const freq of [1150, 1780]) {
        const ping = this.ctx.createOscillator();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(this._pitch(freq), now);
        ping.frequency.exponentialRampToValueAtTime(this._pitch(freq * 0.94), now + 0.25);
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.18 * vol, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        ping.connect(pg);
        pg.connect(this.master);
        ping.start(now);
        ping.stop(now + 0.27);
      }
    }
  }

  playChokeGasp(distance = 0) {
    if (!this._ready() || !this.noiseBuffer) return;
    const vol = this._distAtten(distance) * 0.36;
    if (vol <= 0.015) return;
    const now = this.ctx.currentTime;
    const dur = 0.22 / Math.max(0.4, this.timeScale);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = this._pitch(0.75 + Math.random() * 0.3);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(this._pitch(620 + Math.random() * 160), now);
    bp.frequency.exponentialRampToValueAtTime(this._pitch(280), now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.02);

    const glot = this.ctx.createOscillator();
    glot.type = 'sawtooth';
    glot.frequency.setValueAtTime(this._pitch(115 + Math.random() * 25), now);
    glot.frequency.exponentialRampToValueAtTime(this._pitch(72), now + dur);
    const lpf = this.ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.value = 380;
    const gg = this.ctx.createGain();
    gg.gain.setValueAtTime(vol * 0.42, now);
    gg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    glot.connect(lpf);
    lpf.connect(gg);
    gg.connect(this.master);
    glot.start(now);
    glot.stop(now + dur + 0.02);
  }

  playWaterSplash(intensity = 1.0, distance = 0) {
    if (!this._ready() || !this.noiseBuffer) return;
    const mag = Math.min(2.2, Math.max(0.25, intensity));
    const vol = this._distAtten(distance) * Math.min(0.65, 0.22 + mag * 0.26);
    if (vol <= 0.02) return;

    const now = this.ctx.currentTime;
    const dur = (0.28 + mag * 0.22) / Math.max(0.45, this.timeScale);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = this._pitch(0.9 + Math.random() * 0.25);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.3;
    bp.frequency.setValueAtTime(1400 + Math.random() * 400, now);
    bp.frequency.exponentialRampToValueAtTime(360, now + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol * 0.9, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.03);

    if (mag >= 0.75) {
      const plunge = this.ctx.createOscillator();
      plunge.type = 'sine';
      plunge.frequency.setValueAtTime(this._pitch(145), now);
      plunge.frequency.exponentialRampToValueAtTime(46, now + 0.16);
      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(vol * 0.45, now);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      plunge.connect(pg);
      pg.connect(this.master);
      plunge.start(now);
      plunge.stop(now + 0.2);
    }
  }

  playGrenadeTick(distance = 0) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance);
    if (vol <= 0.02) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playFleshHit(intensity = 1.0, severed = false, headshot = false, distance = 0) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance) * Math.min(1.4, intensity);
    if (vol <= 0.02) return;

    const now = this.ctx.currentTime;
    const durScale = 1 / Math.max(0.4, this.timeScale);

    // Wet squelch (swept resonant bandpass noise)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = this._pitch(0.85 + Math.random() * 0.35);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(this._pitch(900 + Math.random() * 500), now);
    bp.frequency.exponentialRampToValueAtTime(this._pitch(220), now + 0.13 * durScale);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.65 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16 * durScale);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.18 * durScale);

    // Visceral meaty thump
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this._pitch(135), now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.09 * durScale);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.5 * vol, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.1 * durScale);
    osc.connect(og);
    og.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.12 * durScale);

    // Bone crunch / skull crack on dismemberment or headshot
    if (severed || headshot) {
      const crunch = this.ctx.createBufferSource();
      crunch.buffer = this.noiseBuffer;
      crunch.playbackRate.value = this._pitch(1.4);

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(this._pitch(1800), now);

      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime((severed ? 0.95 : 0.75) * vol, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + (severed ? 0.22 : 0.11) * durScale);

      crunch.connect(hp);
      hp.connect(cg);
      cg.connect(this.master);
      crunch.start(now);
      crunch.stop(now + 0.25 * durScale);
    }
  }

  playBloodSpurt(distance = 0) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance) * 0.22;
    if (vol <= 0.015) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 4.0;
    bp.frequency.setValueAtTime(this._pitch(1500 + Math.random() * 800), now);
    bp.frequency.exponentialRampToValueAtTime(this._pitch(450), now + 0.09);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + 0.11);
  }

  playBodyThud(speed = 5, distance = 0) {
    if (!this._ready()) return;
    const vol = this._distAtten(distance) * Math.min(0.65, speed * 0.06);
    if (vol <= 0.03) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this._pitch(95 + Math.random() * 25), now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.12);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playExplosion(distance = 0) {
    if (!this._ready()) return;
    const vol = Math.max(0.15, this._distAtten(distance * 0.55));
    const now = this.ctx.currentTime;
    const durScale = 1 / Math.max(0.35, this.timeScale);

    // 1. Sharp initial supersonic blast crack
    const crack = this.ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(this._pitch(1400), now);
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(1.1 * vol, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.08 * durScale);
    crack.connect(hp);
    hp.connect(cg);
    cg.connect(this.master);
    crack.start(now);
    crack.stop(now + 0.09 * durScale);

    // 2. Massive sub-bass shockwave thump
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(this._pitch(78), now);
    osc.frequency.exponentialRampToValueAtTime(16, now + 0.85 * durScale);

    const og = this.ctx.createGain();
    og.gain.setValueAtTime(1.0 * vol, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.9 * durScale);

    osc.connect(og);
    og.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.95 * durScale);

    // 3. Rolling fireball & debris roar
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = this._pitch(0.46);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(this._pitch(1900), now);
    lp.frequency.exponentialRampToValueAtTime(130, now + 1.45 * durScale);

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(1.15 * vol, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 1.55 * durScale);

    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.master);
    src.start(now);
    src.stop(now + 1.6 * durScale);

    // 4. Scattered falling shrapnel clinks
    for (let i = 0; i < 4; i++) {
      const tOff = (0.24 + i * 0.19 + Math.random() * 0.08) * durScale;
      const clink = this.ctx.createOscillator();
      clink.type = 'triangle';
      clink.frequency.setValueAtTime(this._pitch(750 + Math.random() * 650), now + tOff);
      clink.frequency.exponentialRampToValueAtTime(180, now + tOff + 0.045);
      const clg = this.ctx.createGain();
      clg.gain.setValueAtTime(0.11 * vol, now + tOff);
      clg.gain.exponentialRampToValueAtTime(0.001, now + tOff + 0.05);
      clink.connect(clg);
      clg.connect(this.master);
      clink.start(now + tOff);
      clink.stop(now + tOff + 0.055);
    }
  }

  playReload() {
    if (!this._ready()) return;
    this.playMechClick('mag_out');
  }

  playMechClick(kind = 'mag_out') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    const clickTone = (type, fStart, fEnd, dur, vol, delay = 0) => {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(this._pitch(fStart), now + delay);
      osc.frequency.exponentialRampToValueAtTime(this._pitch(Math.max(25, fEnd)), now + delay + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.01);
    };

    const scrapeNoise = (freq, q, dur, vol, delay = 0) => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = q;
      bp.frequency.setValueAtTime(this._pitch(freq), now + delay);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now + delay);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.01);
    };

    if (kind === 'mag_out') {
      clickTone('square', 680, 310, 0.045, 0.14);
      scrapeNoise(1400, 2.2, 0.09, 0.12, 0.02);
    } else if (kind === 'mag_in') {
      clickTone('triangle', 240, 85, 0.065, 0.26);
      clickTone('square', 520, 280, 0.045, 0.14, 0.015);
    } else if (kind === 'slide_rack') {
      scrapeNoise(2200, 1.8, 0.08, 0.16, 0);
      clickTone('square', 950, 420, 0.04, 0.14, 0);
      clickTone('square', 1350, 420, 0.05, 0.19, 0.12);
      scrapeNoise(1800, 2.0, 0.06, 0.14, 0.12);
    } else if (kind === 'pump') {
      scrapeNoise(1100, 2.0, 0.08, 0.22, 0);
      clickTone('square', 780, 320, 0.04, 0.15, 0);
      scrapeNoise(1500, 2.2, 0.08, 0.24, 0.14);
      clickTone('square', 920, 360, 0.045, 0.18, 0.14);
    } else if (kind === 'shell_insert') {
      clickTone('triangle', 820, 340, 0.04, 0.18);
      scrapeNoise(1900, 3.0, 0.035, 0.1, 0.01);
    } else if (kind === 'bolt_open') {
      clickTone('square', 1150, 540, 0.035, 0.18);
      scrapeNoise(2400, 2.2, 0.11, 0.16, 0.05);
    } else if (kind === 'bolt_close') {
      scrapeNoise(2000, 2.0, 0.09, 0.15, 0);
      clickTone('square', 760, 260, 0.045, 0.19, 0.09);
      clickTone('triangle', 320, 110, 0.05, 0.22, 0.09);
    } else if (kind === 'cylinder_open') {
      clickTone('square', 1250, 620, 0.03, 0.16);
      scrapeNoise(2800, 2.4, 0.07, 0.12, 0.03);
    } else if (kind === 'cylinder_close') {
      clickTone('triangle', 340, 120, 0.05, 0.22);
      clickTone('square', 980, 420, 0.04, 0.16);
    }
  }

  playHeartbeat() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 64 : 52, now + offset);
      osc.frequency.exponentialRampToValueAtTime(26, now + offset + 0.11);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.35 : 0.22, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
  }

  playHitmarker(isKill = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isKill ? 1400 : 1950, now);
    osc.frequency.exponentialRampToValueAtTime(isKill ? 650 : 1200, now + 0.055);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(isKill ? 0.24 : 0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playCasingBounce(isShell = false, speed = 2.0, distance = 0) {
    if (!this._ready()) return;
    const nowMs = performance.now();
    if (nowMs - this._lastCasingSound < 26) return;
    this._lastCasingSound = nowMs;

    const spdScale = Math.min(0.65, Math.max(0.12, speed / 4.2));
    const vol = this._distAtten(distance) * spdScale * (isShell ? 0.22 : 0.28);
    if (vol <= 0.01) return;

    const now = this.ctx.currentTime;
    const durScale = 1 / Math.max(0.45, this.timeScale);

    if (isShell) {
      // Hollow plastic shotgun hull clatter + brass head tick
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const f = this._pitch(780 + Math.random() * 240);
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(180, f * 0.45), now + 0.036 * durScale);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04 * durScale);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.045 * durScale);

      const tick = this.ctx.createOscillator();
      tick.type = 'sine';
      tick.frequency.setValueAtTime(this._pitch(2350 + Math.random() * 450), now);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(vol * 0.4, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.025 * durScale);
      tick.connect(tg);
      tg.connect(this.master);
      tick.start(now);
      tick.stop(now + 0.03 * durScale);
    } else {
      // Two bright ringing metallic brass partials
      const f1 = this._pitch(4100 + Math.random() * 1100);
      const f2 = f1 * (1.58 + Math.random() * 0.14);
      const freqs = [f1, f2];
      for (let i = 0; i < 2; i++) {
        const osc = this.ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.94, now + (0.048 + i * 0.022) * durScale);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol * (i === 0 ? 0.65 : 0.42), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (0.055 + i * 0.024) * durScale);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.085 * durScale);
      }
    }
  }

  playParkourWhoosh(kind = 'slide') {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const durScale = 1 / Math.max(0.45, this.timeScale);

    const presets = {
      slide: { fStart: 900, fEnd: 320, q: 2.0, dur: 0.32, gain: 0.18 },
      vault: { fStart: 1400, fEnd: 550, q: 2.4, dur: 0.18, gain: 0.16 },
      roll: { fStart: 750, fEnd: 260, q: 1.8, dur: 0.28, gain: 0.18 },
      wallrun: { fStart: 1100, fEnd: 480, q: 2.2, dur: 0.10, gain: 0.14 },
    };
    const p = presets[kind] || presets.slide;
    const dur = p.dur * durScale;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(p.fStart, now);
    filter.frequency.exponentialRampToValueAtTime(p.fEnd, now + dur);
    filter.Q.value = p.q;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(p.gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.02);

    if (kind === 'roll') {
      const thudDur = 0.22 * durScale;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + thudDur);

      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.24, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + thudDur);

      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + thudDur + 0.02);
    }
  }
}
