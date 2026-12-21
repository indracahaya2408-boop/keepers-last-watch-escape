// Synthesised sound for The Keeper's Last Watch — no audio files, no network.
// Rain and sea are filtered noise; locks, keys and the cat are small oscillators.
let ctx = null;
let master = null;
let rainNodes = null;

export function ensureAudio(state) {
  if (ctx || state.muted) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startRain();
  } catch {
    ctx = null;
  }
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function startRain() {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(3);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  // Slow swell, like wind worrying at the shutters.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain).connect(gain.gain);
  source.connect(filter).connect(gain).connect(master);
  source.start();
  lfo.start();
  rainNodes = { source, gain };
}

function tone(freq, dur, type = 'sine', vol = 0.18, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, freq, vol = 0.2, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(dur + 0.05);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  source.connect(filter).connect(gain).connect(master);
  source.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.1); },
  pickup() { tone(523, 0.12, 'triangle', 0.14); tone(784, 0.16, 'triangle', 0.12, null, 0.07); },
  keypad() { tone(880, 0.07, 'square', 0.05); },
  denied() { tone(160, 0.25, 'sawtooth', 0.1, 110); },
  unlock() {
    noiseBurst(0.08, 2400, 0.16);
    tone(220, 0.18, 'triangle', 0.2, 140, 0.05);
    tone(1046, 0.3, 'sine', 0.12, null, 0.16);
  },
  creak() { tone(90, 0.7, 'sawtooth', 0.05, 55); noiseBurst(0.5, 500, 0.05); },
  matchStrike() { noiseBurst(0.25, 3500, 0.14); tone(1200, 0.2, 'sine', 0.04, 700, 0.1); },
  dialTick() { tone(1400, 0.03, 'square', 0.04); },
  chain() { for (let i = 0; i < 5; i += 1) noiseBurst(0.05, 3000 + i * 300, 0.1, i * 0.06); },
  thunder() { noiseBurst(1.6, 120, 0.3); tone(48, 1.8, 'sine', 0.22, 34); },
  meow() { tone(620, 0.35, 'sine', 0.12, 880); tone(880, 0.3, 'sine', 0.1, 540, 0.3); },
  winch() { tone(140, 0.4, 'triangle', 0.12, 200); noiseBurst(0.3, 800, 0.06); },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, null, i * 0.14));
  },
};

export function setMuted(state, muted) {
  state.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  if (!muted) ensureAudio(state);
}
