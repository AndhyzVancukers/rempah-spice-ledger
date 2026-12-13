// REMPAH — every sound is synthesised with WebAudio: gamelan-ish plucks,
// paper shuffles, a low gong for the boss. No audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain, filterFreq) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

// Pelog-ish scale so random plucks still sound like one instrument.
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];

export const sfx = {
  pluck(step = 0) { tone(SCALE[Math.abs(step) % SCALE.length], 0.35, 'triangle', 0.12); },
  card() { noise(0.12, 0.10, 2400); tone(523, 0.12, 'sine', 0.05); },
  draw() { noise(0.09, 0.07, 3200); },
  hit() { noise(0.16, 0.20, 700); tone(140, 0.18, 'square', 0.08, 70); },
  block() { tone(392, 0.16, 'sine', 0.10); tone(587, 0.22, 'sine', 0.07); },
  burn() { noise(0.30, 0.12, 1500); },
  coin() { tone(988, 0.10, 'square', 0.05); setTimeout(() => tone(1319, 0.16, 'square', 0.05), 70); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.09, 110); },
  gong() { tone(98, 1.6, 'sine', 0.22); tone(147, 1.2, 'sine', 0.12); tone(196, 0.9, 'sine', 0.08); },
  win() { [0, 2, 4, 7].forEach((s, i) => setTimeout(() => sfx.pluck(s), i * 130)); },
  lose() { [4, 2, 1, 0].forEach((s, i) => setTimeout(() => tone(SCALE[s] / 2, 0.5, 'triangle', 0.12), i * 180)); },
};
