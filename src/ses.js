// Ses efektleri: dosya yok, telefonun kendisi üretir.
let ac = null;
function baglam() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function ton(f1, f2, sure, tip = 'sine', guc = 0.18, gec = 0) {
  const a = baglam(); if (!a) return;
  const t = a.currentTime + gec, o = a.createOscillator(), g = a.createGain();
  o.type = tip; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + sure);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + sure + 0.02);
}
function hisirti(sure, guc = 0.15, frek = 1800, gec = 0) {
  const a = baglam(); if (!a) return;
  const t = a.currentTime + gec, n = Math.floor(a.sampleRate * sure), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = 0.8; g.gain.value = guc;
  s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(t);
}
let son = {};
export function cal(ad) {
  const simdi = performance.now();
  if (son[ad] && simdi - son[ad] < 45) return; // aynı ses üst üste binmesin
  son[ad] = simdi;
  switch (ad) {
    case 'dugme': ton(520, 760, 0.08, 'triangle', 0.15); break;
    case 'pasif': ton(220, 180, 0.12, 'square', 0.06); break;
    case 'atis': hisirti(0.09, 0.08, 2400); break;
    case 'vurus': ton(380, 180, 0.08, 'triangle', 0.14); break;
    case 'iyi': hisirti(0.05, 0.1, 3000); hisirti(0.14, 0.16, 1400, 0.07); ton(880, 1320, 0.12, 'sine', 0.08, 0.16); break;
    case 'kacti': ton(300, 90, 0.35, 'sawtooth', 0.08); break;
    case 'bonus': [660, 880, 1100].forEach((f, i) => ton(f, f * 1.05, 0.1, 'triangle', 0.12, i * 0.07)); break;
    case 'bal': ton(200, 120, 0.25, 'sine', 0.15); break;
    case 'ag': hisirti(0.35, 0.14, 700); break;
    case 'patron': ton(110, 70, 0.6, 'square', 0.1); ton(110, 70, 0.6, 'square', 0.1, 0.4); break;
    case 'patronYenildi': [523, 659, 784, 1046].forEach((f, i) => ton(f, f, 0.18, 'triangle', 0.14, i * 0.1)); break;
    case 'kazandi': [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, f, 0.2, 'triangle', 0.14, i * 0.11)); break;
    case 'kaybetti': [392, 330, 262, 196].forEach((f, i) => ton(f, f * 0.97, 0.25, 'triangle', 0.12, i * 0.16)); break;
  }
}
