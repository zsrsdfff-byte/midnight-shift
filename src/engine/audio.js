// v0.4 零依赖 Web Audio 医疗音效 + 动态都市 Lo-Fi / 医院氛围音景引擎
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmMuted = false;
    this.ambienceMode = null; // 'er' | 'hospital_day' | 'street'
    this.bgmTimer = null;
    this.chordStep = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopAmbienceLoop();
    else if (this.ambienceMode && !this.bgmMuted) this.startAmbienceLoop();
    return this.muted;
  }

  toggleBgm() {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmMuted) this.stopAmbienceLoop();
    else if (this.ambienceMode && !this.muted) this.startAmbienceLoop();
    return this.bgmMuted;
  }

  // 根据当前场景自动切换柔和氛围音乐（急诊冷寂 / 病房暖光 / 霓虹大道微醺 Lo-Fi 爵士电钢）
  setAmbience(mode) {
    if (this.ambienceMode === mode && this.bgmTimer) return;
    this.ambienceMode = mode;
    this.chordStep = 0;
    this.stopAmbienceLoop();
    if (!this.muted && !this.bgmMuted && mode) {
      this.startAmbienceLoop();
    }
  }

  stopAmbienceLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  startAmbienceLoop() {
    this.stopAmbienceLoop();
    const playStep = () => {
      if (this.muted || this.bgmMuted || !this.ambienceMode) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      if (this.ambienceMode === 'street') {
        // 温暖治愈都市 Lo-Fi 电钢和弦进行（Cm9 -> Fm9 -> Abmaj7 -> G7sus4）
        const progression = [
          [130.81, 196.0, 233.08, 293.66, 311.13],
          [174.61, 207.65, 261.63, 311.13, 392.0],
          [103.83, 155.56, 207.65, 246.94, 311.13],
          [98.0, 146.83, 196.0, 261.63, 293.66],
        ];
        const chord = progression[this.chordStep % progression.length];
        this.chordStep += 1;
        this.playRhodesChord(ctx, chord, 0.022, 2.7);
      } else if (this.ambienceMode === 'hospital_day') {
        // 温暖柔和晨间病房/门诊弦乐长音
        const progression = [
          [196.0, 246.94, 293.66, 392.0],
          [164.81, 246.94, 293.66, 329.63],
          [174.61, 220.0, 261.63, 349.23],
          [146.83, 220.0, 293.66, 329.63],
        ];
        const chord = progression[this.chordStep % progression.length];
        this.chordStep += 1;
        this.playRhodesChord(ctx, chord, 0.015, 3.1);
      } else if (this.ambienceMode === 'er') {
        // 深夜急诊低沉克制的冷感脉动垫音，烘托紧张而不抢监护仪报警
        const notes = this.chordStep % 2 === 0 ? [82.41, 123.47] : [73.42, 110.0];
        this.chordStep += 1;
        this.playRhodesChord(ctx, notes, 0.014, 2.8);
      }
    };

    playStep();
    this.bgmTimer = setInterval(playStep, 2800);
  }

  playRhodesChord(ctx, freqs, peakGain, duration) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.ambienceMode === 'er' ? 420 : 1050, ctx.currentTime);
    filter.connect(ctx.destination);

    freqs.forEach((f, idx) => {
      const now = ctx.currentTime + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = this.ambienceMode === 'street' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0002, now + duration);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.08);
    });
  }

  playMonitorBeep(spo2 = 96, isUrgent = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = isUrgent ? 980 : Math.max(420, 620 + (spo2 - 85) * 26);
    osc.type = isUrgent ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isUrgent ? 0.06 : 0.036, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isUrgent ? 0.14 : 0.085));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playCrisisAlarm() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [0, 0.16, 0.32].forEach((offset) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  playAmbulanceArrival() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [[0, 660], [0.2, 880], [0.42, 660], [0.62, 880]].forEach(([offset, freq]) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    });
  }

  playDefibCharge() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 1.15);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
    gain.gain.setValueAtTime(0.06, now + 1.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.22);
  }

  playDefibShock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playCPRHit(quality = 'perfect') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    thudGain.gain.setValueAtTime(0.14, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.11);

    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(quality === 'perfect' ? 880 : quality === 'ok' ? 620 : 240, now);
    chimeGain.gain.setValueAtTime(0.055, now);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now);
    chime.stop(now + 0.12);
  }

  playClick(type = 'normal') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === 'bad' ? 'sawtooth' : 'sine';
    const freq = type === 'good' ? 740 : type === 'bad' ? 210 : 520;
    osc.frequency.setValueAtTime(freq, now);
    if (type === 'good') osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playHeimlichThrust(step = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110 + step * 35, now);
    osc.frequency.exponentialRampToValueAtTime(320 + step * 55, now + 0.11);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playWarmChord() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [261.63, 329.63, 392.0, 493.88];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
    });
  }

  // 检验/影像报告回报清脆提示音
  playReportReady() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [659.25, 880.0].forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.038, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    });
  }

  // 真实临床听诊模拟音效（哮鸣音 / 房颤绝对不齐 / 湿啰音 / 舒张期杂音 / 正常窦速）
  playAuscultation(pattern = 'normal_tachy') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const base = ctx.currentTime;

    const lubDub = (offset, strong = 1.0) => {
      [0, 0.14].forEach((sub, i) => {
        const t = base + offset + sub;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 78 : 62, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.09);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14 * strong, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    };

    if (pattern === 'wheezing') {
      // 高调吸气性喉鸣 + 呼气相哮鸣音
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(720, base);
      filter.Q.setValueAtTime(7, base);
      osc.frequency.setValueAtTime(540, base);
      osc.frequency.linearRampToValueAtTime(840, base + 0.42);
      osc.frequency.linearRampToValueAtTime(610, base + 0.95);
      g.gain.setValueAtTime(0.001, base);
      g.gain.linearRampToValueAtTime(0.055, base + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, base + 1.0);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(base);
      osc.stop(base + 1.05);
    } else if (pattern === 'afib') {
      // 房颤典型绝对不齐心律（不等距 + 强弱不等）
      [
        [0.0, 1.0],
        [0.31, 0.7],
        [0.54, 1.1],
        [0.98, 0.8],
        [1.24, 1.0],
      ].forEach(([off, str]) => lubDub(off, str));
    } else if (pattern === 'diastolic_murmur') {
      // 主动脉瓣关闭不全：洪脉心音 + 舒张期叹气样递减杂音
      [0, 0.56].forEach((off) => {
        lubDub(off, 1.15);
        const bufSize = Math.floor(ctx.sampleRate * 0.28);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(950, base + off + 0.18);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.06, base + off + 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, base + off + 0.45);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(base + off + 0.18);
      });
    } else if (pattern === 'crackles') {
      // 心梗肺淤血：快而低钝心音 + 双肺底细湿啰音爆裂点
      [0, 0.48, 0.96].forEach((off) => lubDub(off, 0.85));
      [0.18, 0.24, 0.31, 0.68, 0.75, 0.81].forEach((off) => {
        const t = base + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1600 + Math.random() * 600, t);
        g.gain.setValueAtTime(0.032, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.03);
      });
    } else if (pattern === 'absent_left') {
      // 张力性气胸：单侧呼气杂音微弱 + 空鼓感低频共鸣
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, base);
      osc.frequency.exponentialRampToValueAtTime(92, base + 0.35);
      g.gain.setValueAtTime(0.09, base);
      g.gain.exponentialRampToValueAtTime(0.001, base + 0.38);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(base);
      osc.stop(base + 0.4);
      lubDub(0.45, 0.65);
    } else {
      // 规则窦性心动过速
      [0, 0.44, 0.88].forEach((off) => lubDub(off, 0.95));
    }
  }
}

export const sound = new SoundEngine();
