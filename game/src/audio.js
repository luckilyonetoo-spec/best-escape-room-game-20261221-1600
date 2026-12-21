// Tiny WebAudio synth: every sound is made here, nothing is loaded.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slideTo = null, delay = 0 } = {}) {
  if (muted) return;
  const a = ac();
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, { gain = 0.1, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  const a = ac();
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  click: () => tone(620, 0.07, { type: 'triangle', gain: 0.08 }),
  examine: () => tone(440, 0.12, { type: 'sine', gain: 0.07, slideTo: 520 }),
  pickup: () => { tone(740, 0.12, { type: 'triangle', gain: 0.13 }); tone(1108, 0.18, { type: 'triangle', gain: 0.11, delay: 0.08 }); },
  locked: () => { tone(140, 0.16, { type: 'square', gain: 0.07 }); noise(0.1, { gain: 0.06, freq: 500 }); },
  unlock: () => { noise(0.08, { gain: 0.14, freq: 2400 }); tone(320, 0.22, { type: 'triangle', gain: 0.15, slideTo: 190, delay: 0.05 }); },
  dial: () => tone(980, 0.05, { type: 'square', gain: 0.045 }),
  beep: (n) => tone(660 + n * 45, 0.1, { type: 'sine', gain: 0.1 }),
  error: () => tone(196, 0.32, { type: 'sawtooth', gain: 0.07, slideTo: 147 }),
  power: () => { tone(120, 0.3, { type: 'sawtooth', gain: 0.05, slideTo: 480 }); tone(880, 0.2, { type: 'sine', gain: 0.09, delay: 0.22 }); },
  slide: () => noise(0.4, { gain: 0.07, freq: 700 }),
  creak: () => tone(180, 0.7, { type: 'sawtooth', gain: 0.045, slideTo: 320 }),
  chime: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.65, { type: 'sine', gain: 0.12, delay: i * 0.17 })),
  purr: () => tone(58, 0.8, { type: 'sine', gain: 0.13, slideTo: 52 }),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
