/**
 * 二十四节气专属声景引擎 (24 Unique Procedural Soundscapes)
 * 每一个节气均拥有独立的：
 *  1. 自然环境音景层（细雨、檐滴、远雷、仓庚、夜莺、初蛙、蝉鸣、促织、鸿雁、欢鹊、落叶、炉火、朔风、冰凌）
 *  2. 专属五声乐句与器乐音色（古琴泛音 / 古筝拨弦 / 玉磬 / 古刹梵钟 / 编钟）
 * 严格管理所有定时器和音频节点生命周期，切换节气零残留、零爆音、纯离线运行。
 */

(function () {
  // 24 节气专属声景指纹表（每项均为唯一音高序列、音色与自然声景配方）
  const TERM_PROFILES = {
    lichun:      { timbre: "guqin",  notes: [261.63, 329.63, 392.00, 523.25], gaps: [0, 0.22, 0.44, 0.72], windFreq: 480, windGain: 0.038, fx: ["drip", "breeze"],          fxRate: 1400, dripFreq: 1320 },
    yushui:      { timbre: "guzheng",notes: [293.66, 392.00, 440.00, 587.33], gaps: [0, 0.16, 0.34, 0.56], windFreq: 860, windGain: 0.055, fx: ["rain_light", "drip"],      fxRate: 780,  dripFreq: 1180 },
    jingzhe:     { timbre: "guzheng",notes: [329.63, 392.00, 523.25, 659.25], gaps: [0, 0.12, 0.26, 0.45], windFreq: 340, windGain: 0.042, fx: ["thunder_soft", "oriole"],  fxRate: 2600 },
    chunfen:     { timbre: "jade",   notes: [261.63, 293.66, 392.00, 440.00, 523.25], gaps: [0, 0.18, 0.36, 0.54, 0.78], windFreq: 640, windGain: 0.048, fx: ["kite_wind", "breeze"], fxRate: 2400 },
    qingming:    { timbre: "bell",   notes: [220.00, 261.63, 329.63],         gaps: [0, 0.42, 0.88],       windFreq: 720, windGain: 0.052, fx: ["rain_light", "bell_far"],  fxRate: 2900 },
    guyu:        { timbre: "guqin",  notes: [293.66, 329.63, 440.00, 523.25], gaps: [0, 0.24, 0.48, 0.76], windFreq: 950, windGain: 0.048, fx: ["rain_leaf", "teapot"],     fxRate: 980 },

    lixia:       { timbre: "guzheng",notes: [392.00, 440.00, 523.25, 587.33], gaps: [0, 0.14, 0.30, 0.50], windFreq: 520, windGain: 0.036, fx: ["frog"],                    fxRate: 2100 },
    xiaoman:     { timbre: "guqin",  notes: [329.63, 392.00, 493.88, 587.33], gaps: [0, 0.20, 0.44, 0.70], windFreq: 760, windGain: 0.044, fx: ["wheat_wind", "nightingale"],fxRate: 2500 },
    mangzhong:   { timbre: "guzheng",notes: [261.63, 329.63, 392.00, 440.00, 659.25], gaps: [0, 0.14, 0.28, 0.46, 0.68], windFreq: 1020, windGain: 0.058, fx: ["rain_mid", "drip"], fxRate: 620, dripFreq: 980 },
    xiazhi:      { timbre: "jade",   notes: [392.00, 523.25, 587.33, 659.25], gaps: [0, 0.18, 0.38, 0.62], windFreq: 580, windGain: 0.034, fx: ["cicada"],                  fxRate: 3000 },
    xiaoshu:     { timbre: "guqin",  notes: [329.63, 440.00, 523.25, 659.25], gaps: [0, 0.22, 0.46, 0.74], windFreq: 460, windGain: 0.028, fx: ["cricket", "drip"],         fxRate: 1150, dripFreq: 1480 },
    dashu:       { timbre: "bell",   notes: [196.00, 293.66, 392.00, 523.25], gaps: [0, 0.20, 0.42, 0.72], windFreq: 1180, windGain: 0.072, fx: ["rain_heavy", "thunder_deep"], fxRate: 3200 },

    liqiu:       { timbre: "guqin",  notes: [220.00, 329.63, 392.00, 440.00], gaps: [0, 0.26, 0.54, 0.84], windFreq: 540, windGain: 0.044, fx: ["cicada_soft", "leaf_rustle"], fxRate: 2400 },
    chushu:      { timbre: "jade",   notes: [293.66, 349.23, 440.00, 587.33], gaps: [0, 0.22, 0.48, 0.78], windFreq: 680, windGain: 0.056, fx: ["high_wind", "water_lap"],  fxRate: 1900 },
    bailu:       { timbre: "jade",   notes: [440.00, 523.25, 659.25],         gaps: [0, 0.30, 0.66],       windFreq: 420, windGain: 0.032, fx: ["dew_jade", "goose"],       fxRate: 2600 },
    qiufen:      { timbre: "jade",   notes: [261.63, 329.63, 392.00, 440.00, 523.25], gaps: [0, 0.20, 0.40, 0.62, 0.86], windFreq: 490, windGain: 0.040, fx: ["jade_chime", "breeze"], fxRate: 2300 },
    hanlu:       { timbre: "guqin",  notes: [220.00, 261.63, 392.00, 329.63], gaps: [0, 0.28, 0.58, 0.90], windFreq: 410, windGain: 0.048, fx: ["autumn_wind", "goose_low"],fxRate: 2700 },
    shuangjiang: { timbre: "bell",   notes: [196.00, 261.63, 329.63, 293.66], gaps: [0, 0.36, 0.74, 1.12], windFreq: 620, windGain: 0.050, fx: ["leaf_rustle", "bell_far"], fxRate: 1650 },

    lidong:      { timbre: "guqin",  notes: [196.00, 220.00, 293.66, 261.63], gaps: [0, 0.32, 0.66, 1.02], windFreq: 260, windGain: 0.030, fx: ["hearth"],                  fxRate: 620 },
    xiaoxue:     { timbre: "guqin",  notes: [220.00, 293.66, 329.63, 392.00], gaps: [0, 0.28, 0.58, 0.92], windFreq: 310, windGain: 0.038, fx: ["hearth", "snow_wind"],     fxRate: 780 },
    daxue:       { timbre: "bell",   notes: [174.61, 220.00, 261.63],         gaps: [0, 0.46, 0.96],       windFreq: 250, windGain: 0.068, fx: ["hollow_wind", "bell_far"], fxRate: 3400 },
    dongzhi:     { timbre: "bell",   notes: [146.83, 220.00, 293.66, 392.00], gaps: [0, 0.52, 1.02, 1.48], windFreq: 210, windGain: 0.034, fx: ["temple_bell"],             fxRate: 4200 },
    xiaohan:     { timbre: "jade",   notes: [523.25, 587.33, 659.25, 783.99], gaps: [0, 0.14, 0.30, 0.48], windFreq: 380, windGain: 0.044, fx: ["icicle", "magpie"],        fxRate: 1850 },
    dahan:       { timbre: "bell",   notes: [196.00, 246.94, 293.66, 392.00, 523.25], gaps: [0, 0.26, 0.52, 0.80, 1.12], windFreq: 290, windGain: 0.062, fx: ["winter_gale", "chime_set"], fxRate: 2800 }
  };

  class PentatonicAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.termGain = null;
      this.noiseBuffer = null;
      this.enabled = false;
      this.currentTerm = null;
      this.activeNodes = [];
      this.activeTimers = [];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.34;
        this.masterGain.connect(this.ctx.destination);

        // Pre-compute a 3s soft pink-ish noise buffer reused by all 24 profiles
        const len = this.ctx.sampleRate * 3;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const out = this.noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          out[i] = (b0 + b1 + b2 + w * 0.05) * 1.6;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    clearTermAudio() {
      this.activeTimers.forEach((id) => {
        clearInterval(id);
        clearTimeout(id);
      });
      this.activeTimers = [];

      this.activeNodes.forEach((node) => {
        try { if (node.stop) node.stop(); } catch (_) {}
        try { node.disconnect(); } catch (_) {}
      });
      this.activeNodes = [];

      if (this.termGain && this.ctx) {
        const old = this.termGain;
        try {
          old.gain.cancelScheduledValues(this.ctx.currentTime);
          old.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
          setTimeout(() => { try { old.disconnect(); } catch (_) {} }, 400);
        } catch (_) {}
        this.termGain = null;
      }
    }

    getProfile(term) {
      return TERM_PROFILES[term?.id] || TERM_PROFILES.jingzhe;
    }

    toggle(currentTerm) {
      if (currentTerm) this.currentTerm = currentTerm;
      if (!this.enabled) {
        if (!this.ensureContext()) return false;
        this.enabled = true;
        if (this.currentTerm) this.playTerm(this.currentTerm);
      } else {
        this.enabled = false;
        this.clearTermAudio();
      }
      return this.enabled;
    }

    ensureEnabledAndPlay(term) {
      this.currentTerm = term;
      if (!this.ensureContext()) return false;
      this.enabled = true;
      this.playTerm(term);
      return true;
    }

    playTerm(term) {
      if (!term) return;
      this.currentTerm = term;
      if (!this.enabled || !this.ctx) return;

      this.clearTermAudio();
      const profile = this.getProfile(term);

      // Fresh bus with smooth fade-in
      this.termGain = this.ctx.createGain();
      this.termGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.termGain.gain.linearRampToValueAtTime(1.0, this.ctx.currentTime + 0.35);
      this.termGain.connect(this.masterGain);

      this.startAmbientBed(profile);
      this.playTermSignature(profile);
    }

    startAmbientBed(profile) {
      if (!this.ctx || !this.termGain) return;
      // 1. Filtered wind/rain base layer unique to each term
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = profile.fx.some((f) => f.startsWith("rain")) ? "bandpass" : "lowpass";
      filter.frequency.value = profile.windFreq;
      filter.Q.value = filter.type === "bandpass" ? 0.65 : 1.1;

      const g = this.ctx.createGain();
      g.gain.value = profile.windGain;

      // Gentle slow breathing modulation on wind/rain bed
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 0.14 + Math.random() * 0.08;
      lfoGain.gain.value = profile.windGain * 0.38;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.termGain);
      src.start();
      lfo.start();
      this.activeNodes.push(src, filter, g, lfo, lfoGain);

      // 2. Continuous seasonal insect shimmer where applicable
      if (profile.fx.includes("cicada") || profile.fx.includes("cicada_soft")) {
        this.startCicadaShimmer(profile.fx.includes("cicada") ? 0.022 : 0.011);
      }

      // 3. Immediate opening natural cue (feels unmistakably unique right away)
      const fireFx = () => {
        if (!this.enabled || !this.ctx || !this.termGain) return;
        const fx = profile.fx[Math.floor(Math.random() * profile.fx.length)];
        this.triggerEffect(fx, profile);
      };
      this.activeTimers.push(setTimeout(fireFx, 320));
      this.activeTimers.push(setInterval(fireFx, profile.fxRate || 1800));
    }

    startCicadaShimmer(level) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = 3950;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 4100;
      bp.Q.value = 6.5;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 9.5;
      lfoGain.gain.value = level * 0.55;

      const g = ctx.createGain();
      g.gain.value = level * 0.45;

      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.termGain);
      osc.start();
      lfo.start();
      this.activeNodes.push(osc, bp, lfo, lfoGain, g);
    }

    triggerEffect(fx, profile) {
      const ctx = this.ctx;
      const dest = this.termGain;
      if (!ctx || !dest) return;
      const t = ctx.currentTime;

      if (fx === "drip" || fx === "dew_jade") {
        const freq = (profile.dripFreq || 1280) * (0.9 + Math.random() * 0.24);
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.09);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(fx === "dew_jade" ? 0.11 : 0.075, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0006, t + 0.28);
        osc.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + 0.3);
      } else if (fx === "thunder_soft" || fx === "thunder_deep") {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(fx === "thunder_deep" ? 135 : 95, t);
        lp.frequency.exponentialRampToValueAtTime(42, t + 2.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(fx === "thunder_deep" ? 0.28 : 0.18, t + 0.28);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
        src.connect(lp); lp.connect(g); g.connect(dest);
        src.start(t); src.stop(t + 2.6);
      } else if (fx === "oriole" || fx === "nightingale") {
        const base = fx === "oriole" ? 1580 : 1960;
        [0, 0.16, 0.34].forEach((off, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          const f0 = base * (i === 1 ? 1.18 : 1.0);
          osc.frequency.setValueAtTime(f0, t + off);
          osc.frequency.exponentialRampToValueAtTime(f0 * (i === 2 ? 0.82 : 1.28), t + off + 0.12);
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.linearRampToValueAtTime(0.075, t + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0006, t + off + 0.16);
          osc.connect(g); g.connect(dest);
          osc.start(t + off); osc.stop(t + off + 0.18);
        });
      } else if (fx === "magpie") {
        [0, 0.11, 0.22].forEach((off) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(2400 + Math.random() * 250, t + off);
          osc.frequency.exponentialRampToValueAtTime(1400, t + off + 0.06);
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.linearRampToValueAtTime(0.065, t + off + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0006, t + off + 0.08);
          osc.connect(g); g.connect(dest);
          osc.start(t + off); osc.stop(t + off + 0.09);
        });
      } else if (fx === "goose" || fx === "goose_low") {
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        const f = fx === "goose_low" ? 490 : 620;
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.86, t + 0.45);
        bp.type = "bandpass"; bp.frequency.value = f * 1.4; bp.Q.value = 3.2;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.055, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0006, t + 0.52);
        osc.connect(bp); bp.connect(g); g.connect(dest);
        osc.start(t); osc.stop(t + 0.56);
      } else if (fx === "frog") {
        [0, 0.24].forEach((off) => {
          const osc = ctx.createOscillator();
          const bp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(165, t + off);
          osc.frequency.exponentialRampToValueAtTime(118, t + off + 0.14);
          bp.type = "bandpass"; bp.frequency.value = 460; bp.Q.value = 4.5;
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.linearRampToValueAtTime(0.11, t + off + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0006, t + off + 0.18);
          osc.connect(bp); bp.connect(g); g.connect(dest);
          osc.start(t + off); osc.stop(t + off + 0.2);
        });
      } else if (fx === "cricket") {
        for (let k = 0; k < 4; k++) {
          const off = k * 0.065;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(3400 + (k % 2) * 180, t + off);
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.linearRampToValueAtTime(0.042, t + off + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0005, t + off + 0.045);
          osc.connect(g); g.connect(dest);
          osc.start(t + off); osc.stop(t + off + 0.05);
        }
      } else if (fx === "hearth") {
        // Warm cozy crackle pops + subtle ember hiss
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.value = 1800 + Math.random() * 1400;
        hp.Q.value = 2.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0006, t + 0.045);
        src.connect(hp); hp.connect(g); g.connect(dest);
        src.start(t); src.stop(t + 0.06);
      } else if (fx === "icicle" || fx === "jade_chime") {
        const f = fx === "icicle" ? 1760 + Math.random() * 880 : 880 + Math.random() * 440;
        this.playVoice(f, "jade", 0, fx === "icicle" ? 1.4 : 2.2, 0.10);
      } else if (fx === "bell_far" || fx === "temple_bell") {
        const f = fx === "temple_bell" ? 146.83 : 220.0;
        this.playVoice(f, "bell", 0, fx === "temple_bell" ? 4.2 : 3.0, 0.14);
      } else if (fx === "chime_set") {
        const pool = [293.66, 392.00, 523.25, 587.33];
        this.playVoice(pool[Math.floor(Math.random() * pool.length)], "bell", 0, 2.2, 0.09);
      } else if (fx === "leaf_rustle" || fx === "rain_leaf" || fx === "rain_light" || fx === "rain_mid" || fx === "rain_heavy" || fx === "teapot") {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = fx === "leaf_rustle" ? 1900 : (fx === "teapot" ? 1450 : 1200 + Math.random() * 600);
        bp.Q.value = fx === "leaf_rustle" ? 1.8 : 0.9;
        const g = ctx.createGain();
        const peak = fx === "rain_heavy" ? 0.10 : 0.055;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
        src.connect(bp); bp.connect(g); g.connect(dest);
        src.start(t); src.stop(t + 0.28);
      } else if (fx === "water_lap" || fx === "hollow_wind" || fx === "snow_wind" || fx === "winter_gale" || fx === "high_wind" || fx === "kite_wind" || fx === "wheat_wind" || fx === "autumn_wind" || fx === "breeze") {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        const fBase = fx === "hollow_wind" ? 310 : fx === "water_lap" ? 420 : fx === "winter_gale" ? 480 : 620;
        bp.frequency.setValueAtTime(fBase, t);
        bp.frequency.linearRampToValueAtTime(fBase * 1.45, t + 0.7);
        bp.frequency.linearRampToValueAtTime(fBase * 0.9, t + 1.5);
        bp.Q.value = fx === "hollow_wind" ? 2.8 : 1.3;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(fx === "winter_gale" ? 0.095 : 0.06, t + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 1.65);
        src.connect(bp); bp.connect(g); g.connect(dest);
        src.start(t); src.stop(t + 1.75);
      }
    }

    playVoice(freq, timbre, offset = 0, duration = 2.4, volume = 0.20) {
      if (!this.enabled || !this.ctx) return;
      const dest = this.termGain || this.masterGain;
      const t0 = this.ctx.currentTime + offset;

      if (timbre === "bell") {
        // Bronze temple bell / bianzhong with classic inharmonic partials
        const ratios = [1, 2.0, 2.756, 4.07];
        const amps = [1, 0.42, 0.24, 0.12];
        ratios.forEach((r, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq * r, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(volume * amps[idx], t0 + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0006, t0 + duration / (1 + idx * 0.45));
          osc.connect(g); g.connect(dest);
          osc.start(t0); osc.stop(t0 + duration + 0.1);
        });
      } else if (timbre === "jade") {
        // Crystalline jade chime (玉磬)
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(freq, t0);
        osc2.frequency.setValueAtTime(freq * 2.42, t0);
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(volume, t0 + 0.008);
        g1.gain.exponentialRampToValueAtTime(0.0006, t0 + duration);
        g2.gain.setValueAtTime(0.0001, t0);
        g2.gain.linearRampToValueAtTime(volume * 0.28, t0 + 0.006);
        g2.gain.exponentialRampToValueAtTime(0.0005, t0 + duration * 0.45);
        osc1.connect(g1); osc2.connect(g2);
        g1.connect(dest); g2.connect(dest);
        osc1.start(t0); osc2.start(t0);
        osc1.stop(t0 + duration + 0.08); osc2.stop(t0 + duration + 0.08);
      } else {
        // guqin (warm silk pluck) or guzheng (brighter crisp pluck)
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = timbre === "guzheng" ? "triangle" : "sine";
        osc2.type = timbre === "guzheng" ? "sawtooth" : "triangle";
        osc1.frequency.setValueAtTime(freq, t0);
        osc2.frequency.setValueAtTime(freq * 2, t0);

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(freq * (timbre === "guzheng" ? 6.5 : 3.8), t0);
        lp.frequency.exponentialRampToValueAtTime(freq * 1.25, t0 + duration * 0.72);

        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();
        g1.gain.setValueAtTime(0.0001, t0);
        g1.gain.linearRampToValueAtTime(volume, t0 + (timbre === "guzheng" ? 0.01 : 0.025));
        g1.gain.exponentialRampToValueAtTime(0.0006, t0 + duration);
        g2.gain.setValueAtTime(0.0001, t0);
        g2.gain.linearRampToValueAtTime(volume * (timbre === "guzheng" ? 0.25 : 0.16), t0 + 0.012);
        g2.gain.exponentialRampToValueAtTime(0.0005, t0 + duration * 0.52);

        osc1.connect(g1); osc2.connect(g2);
        g1.connect(lp); g2.connect(lp);
        lp.connect(dest);
        osc1.start(t0); osc2.start(t0);
        osc1.stop(t0 + duration + 0.08); osc2.stop(t0 + duration + 0.08);
      }
    }

    playTermSignature(profile) {
      if (!this.enabled || !this.ctx) return;
      const dur = profile.timbre === "bell" ? 3.4 : profile.timbre === "jade" ? 2.4 : 2.6;
      profile.notes.forEach((freq, i) => {
        const off = profile.gaps[i] ?? i * 0.22;
        this.playVoice(freq, profile.timbre, off, dur, 0.19 - i * 0.015);
      });
    }

    playInkPluck(normalizedX = 0.5) {
      if (!this.enabled || !this.ctx) return;
      const profile = this.getProfile(this.currentTerm);
      const pool = profile.notes;
      const idx = Math.max(0, Math.min(pool.length - 1, Math.floor(normalizedX * pool.length)));
      this.playVoice(pool[idx], profile.timbre, 0, 1.8, 0.14);
    }
  }

  window.PentatonicAudioEngine = PentatonicAudioEngine;
})();
