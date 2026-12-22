// Zero-dependency procedural WebAudio synthesizer for
// The Clockmaker's Last Hour (钟表匠的最后一小时).

export function createAudioEngine() {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  function ensureContext() {
    if (muted) return null;
    if (typeof window === 'undefined') return null;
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
      const len = Math.floor(ctx.sampleRate * 1.0);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, startOffset, duration, type = 'sine', gainPeak = 0.12, endFreq = null) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(startOffset, duration, filterFreq, q = 1.5, gainPeak = 0.08, filterType = 'bandpass') {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime + startOffset;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function playClick() {
    tone(760, 0, 0.045, 'triangle', 0.07, 420);
    noiseBurst(0, 0.025, 2200, 2.0, 0.03);
  }

  function playHover() {
    tone(1120, 0, 0.022, 'sine', 0.02, 920);
  }

  function playFootstep() {
    tone(115, 0, 0.09, 'sine', 0.08, 62);
    noiseBurst(0, 0.07, 360, 1.0, 0.04, 'lowpass');
    tone(102, 0.14, 0.08, 'sine', 0.055, 58);
  }

  function playDrawerSlide() {
    noiseBurst(0, 0.24, 520, 1.2, 0.09, 'bandpass');
    tone(140, 0.16, 0.11, 'triangle', 0.07, 88);
  }

  function playPageTurn() {
    noiseBurst(0, 0.14, 1800, 0.9, 0.06, 'highpass');
    noiseBurst(0.06, 0.12, 1200, 1.4, 0.04, 'bandpass');
  }

  function playUnscrew() {
    for (let i = 0; i < 4; i++) {
      const t = i * 0.075;
      tone(640 + i * 85, t, 0.055, 'sawtooth', 0.035, 900 + i * 70);
      noiseBurst(t, 0.04, 3100, 3.0, 0.03);
    }
  }

  function playGearClick() {
    tone(1320, 0, 0.09, 'triangle', 0.09, 1080);
    tone(2640, 0.02, 0.14, 'sine', 0.05, 2200);
    tone(480, 0.04, 0.08, 'square', 0.03, 390);
  }

  function playCollect() {
    tone(659.25, 0, 0.16, 'triangle', 0.09);
    tone(987.77, 0.08, 0.24, 'sine', 0.1);
    tone(1318.5, 0.16, 0.3, 'sine', 0.07);
  }

  function playMusicBoxMelody() {
    // Original haunted-workshop music box waltz in D minor / F major
    const notes = [
      { f: 587.33, t: 0.0, d: 0.48 }, // D5
      { f: 880.0, t: 0.22, d: 0.45 }, // A5
      { f: 1046.5, t: 0.44, d: 0.48 }, // C6
      { f: 987.77, t: 0.66, d: 0.45 }, // B5
      { f: 880.0, t: 0.88, d: 0.45 }, // A5
      { f: 698.46, t: 1.1, d: 0.55 }, // F5
      { f: 783.99, t: 1.38, d: 0.45 }, // G5
      { f: 880.0, t: 1.6, d: 0.5 }, // A5
      { f: 1174.66, t: 1.84, d: 0.55 }, // D6
      { f: 1046.5, t: 2.1, d: 0.45 }, // C6
      { f: 880.0, t: 2.34, d: 0.48 }, // A5
      { f: 659.25, t: 2.58, d: 0.52 }, // E5
      { f: 698.46, t: 2.84, d: 0.55 }, // F5
      { f: 587.33, t: 3.12, d: 0.9 }, // D5
    ];
    for (const n of notes) {
      tone(n.f, n.t, n.d, 'sine', 0.085);
      // Celesta metallic bell overtone (2.76x partial)
      tone(n.f * 2.0, n.t, n.d * 0.55, 'triangle', 0.028);
      tone(n.f * 3.01, n.t, n.d * 0.22, 'sine', 0.015);
    }
    // Mechanical tray pop click near the end
    tone(320, 3.25, 0.09, 'triangle', 0.08, 190);
    noiseBurst(3.26, 0.07, 1400, 1.5, 0.05);
  }

  function playUvToggle(isOn) {
    tone(isOn ? 520 : 420, 0, 0.06, 'square', 0.035, isOn ? 880 : 280);
    if (isOn) {
      tone(196, 0.03, 0.32, 'sine', 0.045, 220);
      tone(588, 0.04, 0.28, 'triangle', 0.03, 660);
    }
  }

  function playKeypadBeep(freq = 640) {
    tone(freq, 0, 0.075, 'triangle', 0.075);
    tone(freq * 1.5, 0, 0.04, 'sine', 0.025);
  }

  function playUnlock() {
    noiseBurst(0, 0.05, 1900, 2.5, 0.06);
    tone(290, 0.02, 0.11, 'triangle', 0.09, 440);
    tone(580, 0.11, 0.16, 'sine', 0.08, 720);
  }

  function playDialTick() {
    tone(940, 0, 0.03, 'triangle', 0.065, 520);
    noiseBurst(0, 0.018, 2800, 3.0, 0.035);
  }

  function playTumblerLock(stepNum = 1) {
    const base = 240 + stepNum * 90;
    tone(base, 0, 0.13, 'triangle', 0.1, base * 1.25);
    tone(base * 2, 0.04, 0.16, 'sine', 0.06);
    noiseBurst(0, 0.05, 1100, 2.0, 0.05);
  }

  function playHeavyBolt() {
    noiseBurst(0, 0.35, 380, 1.4, 0.11, 'bandpass');
    tone(130, 0.05, 0.25, 'sawtooth', 0.05, 92);
    tone(196, 0.28, 0.22, 'triangle', 0.09, 140);
    tone(523.25, 0.36, 0.35, 'sine', 0.08);
  }

  function playHintChime() {
    tone(783.99, 0, 0.22, 'sine', 0.075);
    tone(1046.5, 0.1, 0.35, 'sine', 0.06);
  }

  function playError() {
    tone(195, 0, 0.14, 'sawtooth', 0.06, 155);
    tone(152, 0.12, 0.18, 'sawtooth', 0.055, 118);
  }

  function playClockChime(strikes = 1) {
    const count = Math.min(4, Math.max(1, strikes));
    for (let i = 0; i < count; i++) {
      const t = i * 0.72;
      // Rich bronze bell partials
      tone(220, t, 1.4, 'sine', 0.1);
      tone(440, t, 1.0, 'sine', 0.055);
      tone(528, t, 0.7, 'triangle', 0.035);
      tone(659.25, t, 0.5, 'sine', 0.025);
    }
  }

  function playSuccessArpeggio(grand = false) {
    const seq = grand
      ? [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66]
      : [440.0, 554.37, 659.25, 880.0];
    seq.forEach((f, idx) => {
      const t = idx * (grand ? 0.11 : 0.085);
      tone(f, t, grand ? 0.85 : 0.45, 'triangle', 0.085);
      tone(f * 2, t, grand ? 0.5 : 0.28, 'sine', 0.035);
    });
  }

  return {
    ensureContext,
    setMuted,
    isMuted,
    playClick,
    playHover,
    playFootstep,
    playDrawerSlide,
    playPageTurn,
    playUnscrew,
    playGearClick,
    playCollect,
    playMusicBoxMelody,
    playUvToggle,
    playKeypadBeep,
    playUnlock,
    playDialTick,
    playTumblerLock,
    playHeavyBolt,
    playHintChime,
    playError,
    playClockChime,
    playSuccessArpeggio,
  };
}
