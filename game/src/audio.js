// All sound is synthesised with WebAudio: splashes, the bite plip, reel
// clicks, a catch jingle and gentle waves with birds. No audio files.

let ctx = null;
let master = null;
let enabled = true;
let ambientStarted = false;

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.9 : 0;
}

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.9 : 0;
    master.connect(ctx.destination);
    startAmbient();
  } catch { /* no audio in this browser */ }
}

function tone(freq, dur, type = 'sine', gain = 0.18, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.25, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.16); tone(520, 0.3, 'sine', 0.05, 980); },
  splash(big = false) { noiseBurst(big ? 0.55 : 0.32, big ? 700 : 950, big ? 0.4 : 0.26); },
  nibble() { tone(880, 0.09, 'sine', 0.1, 660); },
  bite() { tone(1180, 0.14, 'triangle', 0.22, 1560); tone(1560, 0.18, 'triangle', 0.18, null, 0.1); },
  reelClick() { noiseBurst(0.04, 2600, 0.07); },
  strain() { tone(140, 0.16, 'sawtooth', 0.05, 110); },
  snap() { noiseBurst(0.18, 3000, 0.3); tone(900, 0.3, 'sine', 0.12, 240); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.2, null, i * 0.11)); },
  coin() { tone(1320, 0.12, 'square', 0.06); tone(1760, 0.22, 'square', 0.06, null, 0.08); },
  denied() { tone(220, 0.2, 'triangle', 0.14, 180); },
  ui() { tone(740, 0.07, 'triangle', 0.1); },
};

function startAmbient() {
  if (!ctx || ambientStarted) return;
  ambientStarted = true;
  // soft looping waves: filtered noise swelling slowly
  const len = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const g = ctx.createGain();
  g.gain.value = 0.12;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.05;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
  // occasional bird chirps
  const chirp = () => {
    if (ctx && enabled) {
      const base = 2100 + Math.random() * 900;
      tone(base, 0.12, 'sine', 0.035, base * 1.25);
      tone(base * 1.1, 0.1, 'sine', 0.03, base * 0.9, 0.16);
    }
    setTimeout(chirp, 3800 + Math.random() * 5200);
  };
  setTimeout(chirp, 1600);
}
