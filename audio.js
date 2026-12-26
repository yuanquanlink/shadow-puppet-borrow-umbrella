const shadowAudio = (() => {
  const storageKey = 'borrow_umbrella_sound_v2';
  let ctx = null;
  let noiseBuffer = null;
  let rainNode = null;
  let rainGain = null;
  let rainFilter = null;
  let enabled = false;

  try {
    enabled = localStorage.getItem(storageKey) === '1';
  } catch {
    enabled = false;
  }

  function ensureContext() {
    if (!enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown-pink rain texture without harsh hiss.
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 2.8;
      }
    }
    return ctx;
  }

  function startRain() {
    const audio = ensureContext();
    if (!audio || rainNode) return;
    try {
      const src = audio.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.7;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.055, audio.currentTime + 0.8);
      src.connect(filter).connect(gain).connect(audio.destination);
      src.start();
      rainNode = src;
      rainFilter = filter;
      rainGain = gain;
    } catch {
      rainNode = null;
    }
  }

  function stopRain() {
    if (!rainNode || !ctx) return;
    const node = rainNode;
    const gain = rainGain;
    rainNode = null;
    rainGain = null;
    rainFilter = null;
    try {
      const now = ctx.currentTime;
      gain?.gain.cancelScheduledValues(now);
      gain?.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      node.stop(now + 0.4);
    } catch {}
  }

  function tone(freq, duration, { type = 'triangle', peak = 0.07, delay = 0, slideTo = null } = {}) {
    const audio = ensureContext();
    if (!audio) return;
    try {
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {}
  }

  function whoosh(startFreq, endFreq, duration = 0.48, peak = 0.08) {
    const audio = ensureContext();
    if (!audio || !noiseBuffer) return;
    try {
      const now = audio.currentTime;
      const src = audio.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter).connect(gain).connect(audio.destination);
      src.start(now);
      src.stop(now + duration + 0.05);
    } catch {}
  }

  function play(cue, branch = 'umbrella') {
    if (!enabled) return;
    startRain();
    if (cue === 'offer') {
      // Warm pentatonic guzheng pluck (D4-A4-B4).
      tone(293.66, 0.55, { type: 'triangle', peak: 0.075 });
      tone(440.0, 0.65, { type: 'triangle', peak: 0.05, delay: 0.07 });
      tone(493.88, 0.72, { type: 'sine', peak: 0.04, delay: 0.14 });
    } else if (cue === 'guide') {
      // Bright airy xiao/chime ascending phrase (E4-G4-D5).
      tone(329.63, 0.45, { type: 'sine', peak: 0.06 });
      tone(392.0, 0.55, { type: 'sine', peak: 0.055, delay: 0.08 });
      tone(587.33, 0.85, { type: 'triangle', peak: 0.045, delay: 0.16 });
    } else if (cue === 'hold') {
      tone(branch === 'guide' ? 523.25 : 440, 0.42, { type: 'sine', peak: 0.045 });
    } else if (cue === 'walk') {
      if (branch === 'guide') {
        // Gentle double woodblock bow + clear breeze.
        tone(620, 0.09, { type: 'sine', peak: 0.055, slideTo: 420 });
        tone(680, 0.1, { type: 'sine', peak: 0.05, delay: 0.12, slideTo: 460 });
        tone(587.33, 1.0, { type: 'triangle', peak: 0.04, delay: 0.28 });
        if (rainFilter && ctx) {
          rainFilter.frequency.setTargetAtTime(1600, ctx.currentTime, 0.5);
          rainGain?.gain.setTargetAtTime(0.032, ctx.currentTime, 0.6);
        }
      } else {
        // Umbrella oiled-paper unfurl + warm departure chord.
        whoosh(340, 1750, 0.52, 0.085);
        tone(293.66, 0.9, { type: 'triangle', peak: 0.05, delay: 0.12 });
        tone(587.33, 1.05, { type: 'sine', peak: 0.042, delay: 0.22 });
        if (rainFilter && ctx) {
          rainFilter.frequency.setTargetAtTime(760, ctx.currentTime, 0.4);
          rainGain?.gain.setTargetAtTime(0.048, ctx.currentTime, 0.5);
        }
      }
      // Subtle receding footsteps.
      for (let i = 0; i < 4; i++) {
        tone(175 - i * 8, 0.07, { type: 'triangle', peak: 0.025 * (1 - i * 0.2), delay: 0.95 + i * 0.48, slideTo: 95 });
      }
    } else if (cue === 'end') {
      tone(branch === 'guide' ? 659.25 : 587.33, 1.1, { type: 'sine', peak: 0.032 });
    } else if (cue === 'reset') {
      tone(340, 0.11, { type: 'sine', peak: 0.03, slideTo: 240 });
      if (rainFilter && ctx) {
        rainFilter.frequency.setTargetAtTime(1150, ctx.currentTime, 0.35);
        rainGain?.gain.setTargetAtTime(0.055, ctx.currentTime, 0.45);
      }
    } else if (cue === 'armed') {
      tone(493.88, 0.16, { type: 'sine', peak: 0.024 });
    }
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    try {
      localStorage.setItem(storageKey, enabled ? '1' : '0');
    } catch {}
    if (enabled) {
      startRain();
      tone(440, 0.18, { type: 'sine', peak: 0.035 });
    } else {
      stopRain();
    }
    syncButtons();
    return enabled;
  }

  function syncButtons() {
    document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.textContent = enabled ? '声音：开' : '声音：关';
    });
  }

  function bindToggle() {
    document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
      btn.onclick = () => setEnabled(!enabled);
    });
    syncButtons();
    document.addEventListener('pointerdown', () => {
      if (enabled) startRain();
    }, { once: true });
  }

  return {
    play,
    setEnabled,
    bindToggle,
    get enabled() { return enabled; }
  };
})();
