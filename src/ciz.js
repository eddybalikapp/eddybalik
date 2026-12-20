// Bütün çizimler: resim dosyası kullanılmaz, her şey kodla çizilir.
// Çizimler 400 x 720 sanal ekrana yapılır.
import * as O from './oyun.js';
import { dugmeler, HARITA_NOKTA, toplamYildiz } from './ekranlar.js';

const YAZI = 'Baloo, "Baloo 2", "Trebuchet MS", "DejaVu Sans", sans-serif';
const TAU = Math.PI * 2;
let c; // çizim bağlamı
export function baglamKur(ctx) { c = ctx; }

function yk(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function daire(x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
function elips(x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); }
function yazi(t, x, y, boy, renk = '#fff', hiza = 'center', kontur = '#3b2a5a', kalin = 800) {
  c.font = `${kalin} ${boy}px ${YAZI}`; c.textAlign = hiza; c.textBaseline = 'middle';
  if (kontur) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, boy * 0.18); c.strokeStyle = kontur; c.strokeText(t, x, y); }
  c.fillStyle = renk; c.fillText(t, x, y);
}
function karart(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

// ---------------- karakterler ----------------

export function zombiCiz(x, y, r, tur, faz = 0, opt = {}) {
  const { vurus = 0, donuk = false, iyi = false, alfa = 1 } = opt;
  const T = O.TURLER[tur] || O.TURLER.uykucu;
  const ten = iyi ? '#ffc9ae' : T.renk;
  const yuru = Math.sin(faz), zip = tur === 'zipzip' ? Math.abs(Math.sin(faz * 0.9)) * r * 0.35 : 0;
  c.save(); c.globalAlpha = alfa; c.translate(x, y - zip);
  // gölge
  c.fillStyle = 'rgba(0,0,0,0.16)'; elips(0, r * 0.95 + zip, r * 0.85, r * 0.22); c.fill();
  if (tur === 'kral' && !iyi) { c.fillStyle = '#d6334f'; c.beginPath(); c.moveTo(-r * 0.8, -r * 0.4); c.quadraticCurveTo(0, -r * 0.1, r * 0.8, -r * 0.4); c.lineTo(r * 1.05, r * 0.95); c.quadraticCurveTo(0, r * 1.15, -r * 1.05, r * 0.95); c.closePath(); c.fill(); }
  // bacaklar
  c.fillStyle = karart(ten, 0.72);
  yk(-r * 0.5, r * 0.55 + yuru * r * 0.08, r * 0.34, r * 0.42, r * 0.15); c.fill();
  yk(r * 0.16, r * 0.55 - yuru * r * 0.08, r * 0.34, r * 0.42, r * 0.15); c.fill();
  // gövde: yumuşak bir damla
  const g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, karart(ten, 1.08)); g.addColorStop(1, karart(ten, 0.86));
  c.fillStyle = g; c.strokeStyle = karart(ten, 0.55); c.lineWidth = Math.max(2, r * 0.09);
  c.beginPath(); c.moveTo(0, -r);
  const gen = tur === 'tombul' ? 1.08 : 0.92;
  c.bezierCurveTo(r * gen, -r, r * gen * 1.05, r * 0.2, r * 0.82, r * 0.62);
  c.quadraticCurveTo(0, r * 0.92, -r * 0.82, r * 0.62);
  c.bezierCurveTo(-r * gen * 1.05, r * 0.2, -r * gen, -r, 0, -r); c.fill(); c.stroke();
  // göbek
  c.fillStyle = 'rgba(255,255,255,0.28)'; elips(0, r * 0.38, r * 0.48, r * 0.3); c.fill();
  // kollar öne uzanmış
  c.fillStyle = ten; c.strokeStyle = karart(ten, 0.55); c.lineWidth = Math.max(1.5, r * 0.07);
  const kol = Math.sin(faz * 0.5) * r * 0.06;
  if (iyi) { // mutlu el sallama
    daire(-r * 0.95, -r * 0.35, r * 0.2); c.fill(); c.stroke(); daire(r * 0.95, -r * 0.35, r * 0.2); c.fill(); c.stroke();
  } else {
    daire(-r * 0.72, r * 0.22 + kol, r * 0.2); c.fill(); c.stroke(); daire(r * 0.72, r * 0.22 - kol, r * 0.2); c.fill(); c.stroke();
  }
  // yüz
  const gy = -r * 0.28, ga = r * 0.32;
  if (iyi) {
    c.strokeStyle = '#3b2a5a'; c.lineWidth = Math.max(2, r * 0.09); c.lineCap = 'round';
    c.beginPath(); c.arc(-ga, gy + r * 0.04, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.arc(ga, gy + r * 0.04, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.fillStyle = 'rgba(255,90,120,0.45)'; daire(-r * 0.52, gy + r * 0.3, r * 0.13); c.fill(); daire(r * 0.52, gy + r * 0.3, r * 0.13); c.fill();
    c.beginPath(); c.arc(0, gy + r * 0.26, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  } else {
    const b1 = r * 0.24, b2 = r * 0.19;
    c.fillStyle = '#fff'; c.strokeStyle = '#3b2a5a'; c.lineWidth = Math.max(1.5, r * 0.06);
    daire(-ga, gy, b1); c.fill(); c.stroke(); daire(ga, gy + r * 0.03, b2); c.fill(); c.stroke();
    c.fillStyle = '#3b2a5a';
    const bak = Math.sin(faz * 0.3) * r * 0.04;
    daire(-ga + bak, gy + r * 0.05, b1 * 0.46); c.fill(); daire(ga + bak, gy + r * 0.07, b2 * 0.48); c.fill();
    c.fillStyle = '#fff'; daire(-ga + bak - b1 * 0.15, gy - b1 * 0.1, b1 * 0.16); c.fill();
    if (tur === 'uykucu') { // uykulu göz kapakları
      c.fillStyle = karart(ten, 0.92);
      c.beginPath(); c.arc(-ga, gy, b1 + 1, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(ga, gy + r * 0.03, b2 + 1, Math.PI, TAU); c.fill();
      c.strokeStyle = '#3b2a5a'; c.beginPath(); c.moveTo(-ga - b1, gy); c.lineTo(-ga + b1, gy); c.moveTo(ga - b2, gy + r * 0.03); c.lineTo(ga + b2, gy + r * 0.03); c.stroke();
    }
    // ağız ve tek diş
    c.strokeStyle = '#3b2a5a'; c.lineWidth = Math.max(1.5, r * 0.07); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-r * 0.25, gy + r * 0.38); c.quadraticCurveTo(-r * 0.08, gy + r * 0.3, 0, gy + r * 0.38); c.quadraticCurveTo(r * 0.12, gy + r * 0.46, r * 0.25, gy + r * 0.36); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-r * 0.04, gy + r * 0.36, r * 0.11, r * 0.11); c.strokeRect(-r * 0.04, gy + r * 0.36, r * 0.11, r * 0.11);
    // dikiş izi
    c.lineWidth = Math.max(1.2, r * 0.05); c.beginPath(); c.moveTo(r * 0.18, -r * 0.82); c.lineTo(r * 0.5, -r * 0.62);
    for (let i = 0; i < 3; i++) { const px = r * (0.24 + i * 0.1), py = -r * (0.78 - i * 0.065); c.moveTo(px - r * 0.04, py - r * 0.07); c.lineTo(px + r * 0.04, py + r * 0.07); }
    c.stroke();
  }
  // türe göre süs
  if (tur === 'kosucu') { c.fillStyle = '#e8384f'; yk(-r * 0.86, -r * 0.72, r * 1.72, r * 0.2, r * 0.1); c.fill(); }
  if (tur === 'zipzip') { c.strokeStyle = karart(ten, 0.6); c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(0, -r); for (let i = 0; i < 4; i++) c.arc(0, -r - r * 0.12 - i * r * 0.13, r * 0.12, Math.PI * 0.5, Math.PI * 2.5); c.stroke(); }
  if (tur === 'ikiz' || tur === 'minik') { c.fillStyle = '#ff6fa5'; c.beginPath(); c.moveTo(r * 0.3, -r * 0.88); c.lineTo(r * 0.05, -r * 1.12); c.lineTo(r * 0.05, -r * 0.7); c.closePath(); c.moveTo(r * 0.3, -r * 0.88); c.lineTo(r * 0.6, -r * 1.12); c.lineTo(r * 0.6, -r * 0.7); c.closePath(); c.fill(); daire(r * 0.32, -r * 0.9, r * 0.09); c.fill(); }
  if (tur === 'tombul' && !iyi) { c.fillStyle = karart(ten, 0.7); daire(0, r * 0.42, r * 0.05); c.fill(); }
  if (tur === 'kral') { // taç
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#b8860b'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-r * 0.45, -r * 0.86); c.lineTo(-r * 0.5, -r * 1.3); c.lineTo(-r * 0.22, -r * 1.06); c.lineTo(0, -r * 1.4); c.lineTo(r * 0.22, -r * 1.06); c.lineTo(r * 0.5, -r * 1.3); c.lineTo(r * 0.45, -r * 0.86); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff5d8f'; daire(0, -r * 1.02, r * 0.07); c.fill();
  }
  if (vurus > 0) { c.globalAlpha = alfa * Math.min(1, vurus * 6); c.fillStyle = '#fff'; elips(0, -r * 0.1, r * 0.95, r * 1.0); c.fill(); }
  if (donuk) { c.globalAlpha = alfa * 0.55; c.fillStyle = '#bdf0ff'; yk(-r * 1.05, -r * 1.1, r * 2.1, r * 2.2, r * 0.3); c.fill(); c.globalAlpha = alfa; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); }
  c.restore();
}

export function eddyCiz(x, y, at = 0, yon = 0, olcek = 1) {
  c.save(); c.translate(x, y); c.scale(olcek, olcek);
  c.fillStyle = 'rgba(0,0,0,0.18)'; elips(0, 44, 34, 9); c.fill();
  // çizmeler
  c.fillStyle = '#2f5d8a'; yk(-20, 30, 16, 14, 5); c.fill(); yk(4, 30, 16, 14, 5); c.fill();
  // tulum
  c.fillStyle = '#3f7fc4'; c.strokeStyle = '#24476f'; c.lineWidth = 2.5;
  yk(-24, -8, 48, 44, 14); c.fill(); c.stroke();
  c.fillStyle = '#ffcf3f'; yk(-15, -2, 30, 14, 5); c.fill(); // cep
  // kollar: atış sırasında sağ kol kalkar
  const kalk = at > 0 ? 1 : 0;
  c.strokeStyle = '#ffcf3f'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-22, -2); c.lineTo(-32, 18); c.stroke();
  c.beginPath(); c.moveTo(22, -2); if (kalk) c.lineTo(22 + yon * 16, -34); else c.lineTo(34, 16); c.stroke();
  c.fillStyle = '#ffd9b8'; daire(-33, 20, 6); c.fill(); daire(kalk ? 22 + yon * 16 : 35, kalk ? -36 : 18, 6); c.fill();
  // kafa
  c.fillStyle = '#ffd9b8'; c.strokeStyle = '#8a5a3c'; c.lineWidth = 2;
  daire(0, -26, 22); c.fill(); c.stroke();
  // sakal
  c.fillStyle = '#8a5a3c'; c.beginPath(); c.arc(0, -22, 21, 0.1 * Math.PI, 0.9 * Math.PI); c.quadraticCurveTo(0, -2, 20.5, -18); c.fill();
  c.fillStyle = '#ffd9b8'; elips(0, -14, 7, 4); c.fill();
  c.strokeStyle = '#5a3a24'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, -16, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  // gözler ve burun
  c.fillStyle = '#3b2a5a'; daire(-8, -30, 3.2); c.fill(); daire(8, -30, 3.2); c.fill();
  c.fillStyle = '#f3a98a'; daire(0, -24, 4.5); c.fill();
  // sarı balıkçı şapkası
  c.fillStyle = '#ffcf3f'; c.strokeStyle = '#c99a16'; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, -40, 32, 9, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-18, -40); c.quadraticCurveTo(-18, -62, 0, -62); c.quadraticCurveTo(18, -62, 18, -40); c.closePath(); c.fill(); c.stroke();
  // sepet
  c.fillStyle = '#c98a4b'; c.strokeStyle = '#8a5a2c'; c.lineWidth = 2; yk(-46, 14, 22, 18, 4); c.fill(); c.stroke();
  c.fillStyle = '#ff8c42'; elips(-35, 13, 8, 4); c.fill();
  c.restore();
}

function balikCiz(x, y, aci, boy = 1) {
  c.save(); c.translate(x, y); c.rotate(aci); c.scale(boy, boy);
  c.fillStyle = '#ff8c42'; c.strokeStyle = '#c4561b'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-9, 0); c.lineTo(-16, -6); c.lineTo(-16, 6); c.closePath(); c.fill(); c.stroke();
  elips(0, 0, 11, 6.5); c.fill(); c.stroke();
  c.fillStyle = '#fff'; daire(5, -1.5, 2.6); c.fill(); c.fillStyle = '#3b2a5a'; daire(5.6, -1.5, 1.3); c.fill();
  c.restore();
}

function kalpCiz(x, y, r, dolu = true) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.1, 0, -r * 0.4); c.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9);
  c.fillStyle = dolu ? '#ff5d8f' : 'rgba(255,255,255,0.35)'; c.fill(); c.strokeStyle = '#7a2346'; c.lineWidth = 2; c.stroke();
  if (dolu) { c.fillStyle = 'rgba(255,255,255,0.6)'; elips(-r * 0.4, -r * 0.35, r * 0.18, r * 0.12); c.fill(); }
  c.restore();
}
function altinCiz(x, y, r) {
  c.fillStyle = '#ffc531'; c.strokeStyle = '#b37d00'; c.lineWidth = 2; daire(x, y, r); c.fill(); c.stroke();
  c.fillStyle = '#ffe58a'; daire(x - r * 0.25, y - r * 0.25, r * 0.35); c.fill();
}
function yildizCiz(x, y, r, dolu = true) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = dolu ? '#ffd23f' : 'rgba(0,0,0,0.22)'; c.fill(); c.strokeStyle = dolu ? '#c98a00' : 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.stroke();
}

function simgeCiz(ad, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#3b2a5a'; c.fillStyle = '#3b2a5a'; c.lineWidth = 4;
  if (ad === 'duraklat') { yk(-8, -10, 6, 20, 2); c.fill(); yk(2, -10, 6, 20, 2); c.fill(); }
  else if (ad === 'geri' || ad === 'sol') { c.beginPath(); c.moveTo(5, -11); c.lineTo(-6, 0); c.lineTo(5, 11); c.stroke(); }
  else if (ad === 'sag') { c.beginPath(); c.moveTo(-5, -11); c.lineTo(6, 0); c.lineTo(-5, 11); c.stroke(); }
  else if (ad === 'sesAcik' || ad === 'sesKapali') {
    c.beginPath(); c.moveTo(-12, -5); c.lineTo(-6, -5); c.lineTo(1, -11); c.lineTo(1, 11); c.lineTo(-6, 5); c.lineTo(-12, 5); c.closePath(); c.fill();
    c.lineWidth = 3;
    if (ad === 'sesAcik') { c.beginPath(); c.arc(2, 0, 7, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(2, 0, 12, -0.8, 0.8); c.stroke(); }
    else { c.beginPath(); c.moveTo(6, -6); c.lineTo(14, 6); c.moveTo(14, -6); c.lineTo(6, 6); c.stroke(); }
  } else if (ad === 'ag') {
    c.strokeStyle = '#7a4b23'; c.save(); c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.clip();
    c.lineWidth = 1.8; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 6, -15); c.lineTo(i * 6, 15); c.moveTo(-15, i * 6); c.lineTo(15, i * 6); } c.stroke(); c.restore();
    c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(10, 10); c.lineTo(18, 18); c.stroke();
  } else if (ad === 'bal') {
    c.fillStyle = '#ffb703'; c.strokeStyle = '#9c5f00'; c.lineWidth = 2.5; yk(-11, -8, 22, 22, 7); c.fill(); c.stroke();
    c.fillStyle = '#e07a5f'; yk(-12, -14, 24, 7, 3); c.fill(); c.fillStyle = '#9c5f00'; yazi('BAL', 0, 4, 9, '#9c5f00', 'center', null);
  } else if (ad === 'kilit') {
    c.strokeStyle = '#555'; c.lineWidth = 3.5; c.beginPath(); c.arc(0, -4, 7, Math.PI, TAU); c.stroke(); c.fillStyle = '#777'; yk(-10, -4, 20, 15, 4); c.fill();
  }
  c.restore();
}

const DUGME_RENK = { yesil: ['#7ee36b', '#3fae3a', '#23701f'], turuncu: ['#ffb45c', '#f2852b', '#9c4b0e'], mavi: ['#7fd0ff', '#3a9be0', '#1d5a8f'], mor: ['#c79cff', '#8b5ce6', '#4d2c94'], beyaz: ['#ffffff', '#e8e4f5', '#8f86ad'], gri: ['#d6d3de', '#aaa6b6', '#6f6b7c'], sari: ['#fff08a', '#ffd23f', '#a5800d'] };
function dugmeCiz(b, u) {
  const [ust, alt, ken] = DUGME_RENK[b.renk] || DUGME_RENK.yesil;
  const basik = u.basili === b.id + (b.n || '') + (b.ad || '');
  const dy = basik ? 3 : 0;
  c.save();
  c.fillStyle = ken; yk(b.x, b.y + 5, b.w, b.h, Math.min(20, b.h / 2.4)); c.fill();
  const g = c.createLinearGradient(0, b.y + dy, 0, b.y + b.h + dy); g.addColorStop(0, ust); g.addColorStop(1, alt);
  c.fillStyle = g; yk(b.x, b.y + dy, b.w, b.h, Math.min(20, b.h / 2.4)); c.fill(); c.strokeStyle = ken; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)'; yk(b.x + 8, b.y + dy + 5, b.w - 16, b.h * 0.3, 8); c.fill();
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + dy;
  if (b.metin) {
    const kont = b.renk === 'beyaz' ? null : ken;
    const bos = b.w - (b.para || b.reklam ? 64 : 24);
    c.font = `800 ${b.boy}px ${YAZI}`; if (c.measureText(b.metin).width > bos) b = { ...b, boy: Math.floor(b.boy * bos / c.measureText(b.metin).width) };
    const renk = b.renk === 'beyaz' ? '#3b2a5a' : '#fff';
    if (b.para) { yazi(b.metin, cx + 12, cy + 1, b.boy, renk, 'center', kont); altinCiz(cx - c.measureText(b.metin).width / 2 - 4, cy, 9); }
    else if (b.reklam) { yazi(b.metin, cx + 16, cy + 1, b.boy, renk, 'center', kont); reklamSimge(b.x + 28, cy); }
    else yazi(b.metin, cx, cy + 1, b.boy, renk, 'center', kont);
  }
  if (b.simge) simgeCiz(b.simge, cx, b.sayi !== undefined ? cy - 6 : cy, b.sayi !== undefined ? 1.15 : 1);
  if (b.sayi !== undefined) yazi('x' + b.sayi, cx, b.y + b.h - 13 + dy, 18, '#fff', 'center', ken);
  c.restore();
}
function reklamSimge(x, y) { // küçük oynat işareti: reklam izleneceğini belli eder
  c.fillStyle = '#fff'; daire(x, y, 12); c.fill(); c.fillStyle = '#8b5ce6'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x + 7, y); c.lineTo(x - 4, y + 6); c.closePath(); c.fill();
}

// ---------------- sahne ----------------

const SUS = (() => { const r = O.rastgeleUret(42), a = []; for (let i = 0; i < 26; i++) a.push({ x: r() * 400, y: 140 + r() * 430, t: r(), s: 0.7 + r() * 0.6 }); return a; })();

export function arkaRenk(dunya) { const D = O.DUNYALAR[dunya]; return { ust: D.gok[0], alt: D.gece ? '#2f4a3a' : '#e9d4a0' }; }

function sahneCiz(dunya, t) {
  const D = O.DUNYALAR[dunya];
  // gökyüzü
  const g = c.createLinearGradient(0, -200, 0, 130); g.addColorStop(0, D.gok[0]); g.addColorStop(1, D.gok[1]);
  c.fillStyle = g; c.fillRect(-400, -400, 1200, 530);
  if (D.gece) {
    c.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const x = (i * 97) % 420, y = 10 + (i * 53) % 90; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); daire(x, y, 1.6); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#fff6c9'; daire(330, 52, 22); c.fill(); c.fillStyle = D.gok[0]; daire(340, 46, 18); c.fill();
  } else {
    c.fillStyle = '#fff3a8'; daire(335, 52, 24); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [bx, by, s] of [[60, 50, 1], [190, 34, 0.8], [270, 76, 0.7]]) { const x = (bx + t * 6 * s) % 480 - 40; elips(x, by, 26 * s, 11 * s); c.fill(); elips(x + 18 * s, by - 7 * s, 18 * s, 11 * s); c.fill(); }
  }
  // tepeler
  c.fillStyle = D.tepe; c.beginPath(); c.moveTo(-400, 130); for (let x = -400; x <= 800; x += 40) c.lineTo(x, 112 + Math.sin(x * 0.02) * 10); c.lineTo(800, 140); c.closePath(); c.fill();
  // çimen şeritleri
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? D.zemin : D.zemin2; c.fillRect(-400, 124 + i * 40, 1200, 41); }
  // süsler
  for (const s of SUS) {
    if (dunya === 0) { c.fillStyle = ['#ff7aa2', '#fff', '#ffd23f'][Math.floor(s.t * 3)]; for (let k = 0; k < 5; k++) { daire(s.x + Math.cos(k * 1.26) * 4 * s.s, s.y + Math.sin(k * 1.26) * 4 * s.s, 2.6 * s.s); c.fill(); } c.fillStyle = '#ffcf3f'; daire(s.x, s.y, 2.2 * s.s); c.fill(); }
    else if (dunya === 1) { c.strokeStyle = '#7a9a2e'; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x, s.y + 12); c.lineTo(s.x, s.y - 10 * s.s); c.stroke(); c.fillStyle = '#ffd54a'; elips(s.x, s.y - 12 * s.s, 3.5, 7 * s.s); c.fill(); }
    else { c.fillStyle = '#5fae7c'; c.beginPath(); c.arc(s.x, s.y, 7 * s.s, 0.3, TAU - 0.3); c.lineTo(s.x, s.y); c.fill(); c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + s.t * 9); c.fillStyle = '#fffaa0'; daire(s.x + 10, s.y - 14 + Math.sin(t + s.t * 6) * 5, 2); c.fill(); c.globalAlpha = 1; }
  }
  // köy toprağı
  c.fillStyle = D.gece ? '#5a6b52' : '#ecd9a6'; c.fillRect(-400, O.SINIR + 8, 1200, 600);
  if (dunya === 0) { c.fillStyle = '#5ec2f2'; c.fillRect(-400, 700, 1200, 400); c.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 8; i++) { elips((i * 70 + t * 12) % 460 - 30, 708, 14, 2.5); c.fill(); } }
  // evler
  evCiz(44, 646, '#ff8c69', '#c4473a', D.gece); evCiz(356, 650, '#8ecae6', '#3a6ea5', D.gece); evCiz(108, 690, '#ffd166', '#b5651d', D.gece, 0.7); evCiz(292, 692, '#c5a3ff', '#6b4fb5', D.gece, 0.7);
  // çit
  c.fillStyle = '#c98a4b'; c.strokeStyle = '#7a4b23'; c.lineWidth = 2;
  c.fillRect(-400, O.SINIR - 2, 1200, 6); c.fillRect(-400, O.SINIR + 10, 1200, 5);
  for (let x = -20; x < 430; x += 26) { yk(x, O.SINIR - 12, 10, 30, 3); c.fill(); c.stroke(); }
}
function evCiz(x, y, duvar, cati, gece, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = duvar; c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; yk(-26, -20, 52, 40, 4); c.fill(); c.stroke();
  c.fillStyle = cati; c.beginPath(); c.moveTo(-34, -18); c.lineTo(0, -46); c.lineTo(34, -18); c.closePath(); c.fill();
  c.fillStyle = '#8a5a2c'; yk(-7, 2, 14, 18, 3); c.fill();
  c.fillStyle = gece ? '#ffe680' : '#bfe9ff'; yk(10, -10, 11, 10, 2); c.fill(); yk(-21, -10, 11, 10, 2); c.fill();
  c.restore();
}

// ---------------- oyun ekranı ----------------

function oyunCiz(u) {
  const o = u.o, t = u.t;
  c.save();
  if (o.sarsinti > 0) c.translate(Math.sin(t * 80) * o.sarsinti * 14, 0);
  sahneCiz(o.b.dunya, t);
  for (const bl of o.ballar) {
    const a = Math.min(1, (bl.sure - bl.t) / 1.2, bl.t * 4);
    c.globalAlpha = 0.85 * a; c.fillStyle = '#ffb703'; elips(bl.x, bl.y, bl.r, bl.r * 0.55); c.fill();
    c.fillStyle = '#ffd56b'; elips(bl.x - bl.r * 0.2, bl.y - bl.r * 0.12, bl.r * 0.45, bl.r * 0.2); c.fill(); c.globalAlpha = 1;
  }
  const donuk = o.guc.donma > 0;
  const sirali = [...o.zombiler].sort((a, b) => a.y - b.y);
  for (const z of sirali) {
    zombiCiz(z.x, z.y, z.r, z.tur, z.faz, { vurus: z.vurus, donuk });
    if (z.enCan > 1) { const w = z.r * 1.6; c.fillStyle = 'rgba(0,0,0,0.35)'; yk(z.x - w / 2, z.y - z.r * (z.tur === 'kral' ? 1.65 : 1.35), w, 7, 3); c.fill(); c.fillStyle = '#7ee36b'; yk(z.x - w / 2, z.y - z.r * (z.tur === 'kral' ? 1.65 : 1.35), w * z.can / z.enCan, 7, 3); c.fill(); }
  }
  for (const f of o.baliklar) { c.fillStyle = 'rgba(255,255,255,0.5)'; daire(f.x - f.vx * 0.02, f.y - f.vy * 0.02, 3); c.fill(); balikCiz(f.x, f.y, Math.atan2(f.vy, f.vx)); }
  for (const bn of o.bonuslar) bonusCiz(bn, t);
  for (const e of o.efektler) efektCiz(e);
  eddyCiz(O.EDDY.x, O.EDDY.y, o.eddyAt, o.eddyYon);
  c.restore();
  if (o.balModu) { c.fillStyle = 'rgba(255,183,3,0.12)'; c.fillRect(-400, 60, 1200, O.SINIR - 60); }
  hudCiz(u);
  for (const y of o.yazilar) {
    const a = Math.min(1, y.t * 5, (y.sure - y.t) * 3), s = 1 + Math.max(0, 0.25 - y.t) * 2;
    c.save(); c.globalAlpha = a; c.translate(200, 300); c.scale(s, s); yazi(y.metin, 0, 0, y.metin.length > 18 ? 26 : 38, y.renk); c.restore();
  }
}

function bonusCiz(bn, t) {
  const B = O.BONUSLAR[bn.tur], a = bn.t > 6.5 ? (Math.sin(t * 20) > 0 ? 1 : 0.4) : 1;
  c.save(); c.globalAlpha = a; c.translate(bn.x, bn.y);
  c.fillStyle = 'rgba(255,255,255,0.55)'; daire(0, 0, 22); c.fill(); c.strokeStyle = B.renk; c.lineWidth = 3; c.stroke();
  if (bn.tur === 'uclu') { balikCiz(-6, -8, -0.4, 0.7); balikCiz(6, -2, -0.4, 0.7); balikCiz(-4, 8, -0.4, 0.7); }
  else if (bn.tur === 'hizli') { c.fillStyle = '#ffd23f'; c.strokeStyle = '#a5800d'; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -14); c.lineTo(-8, 2); c.lineTo(0, 2); c.lineTo(-3, 14); c.lineTo(9, -3); c.lineTo(1, -3); c.closePath(); c.fill(); c.stroke(); }
  else if (bn.tur === 'donma') { c.fillStyle = '#e0a060'; c.beginPath(); c.moveTo(-7, -1); c.lineTo(0, 15); c.lineTo(7, -1); c.closePath(); c.fill(); c.fillStyle = '#ffc6e0'; daire(-3, -5, 6); c.fill(); c.fillStyle = '#bdf0ff'; daire(4, -7, 6); c.fill(); }
  else if (bn.tur === 'kalp') kalpCiz(0, 1, 11);
  else altinCiz(0, 0, 11);
  c.fillStyle = 'rgba(255,255,255,0.8)'; elips(-9, -10, 5, 3); c.fill();
  c.restore();
}

function efektCiz(e) {
  if (e.tur === 'pat') { const a = 1 - e.t / 0.6; c.globalAlpha = a; for (let i = 0; i < 6; i++) { const k = i * TAU / 6, d = 6 + e.t * 50; yildizCiz(e.x + Math.cos(k) * d, e.y + Math.sin(k) * d, 4, true); } c.globalAlpha = 1; }
  else if (e.tur === 'iyi') {
    const s = e.kral ? 2.2 : 1.3, a = Math.max(0, 1 - e.t / s);
    zombiCiz(e.x, e.y - e.t * 50, e.r * 0.9, e.kral ? 'kral' : 'uykucu', 0, { iyi: true, alfa: a });
    c.globalAlpha = a; yazi(e.kral ? 'HAPŞUUU!' : 'Hapşu!', e.x, e.y - e.r - 18 - e.t * 50, e.kral ? 30 : 20, '#fff', 'center', '#e2558a');
    for (let i = 0; i < 5; i++) { const k = i * 1.3 + e.t * 4; c.fillStyle = '#fff6a0'; daire(e.x + Math.cos(k) * (e.r + 8), e.y - e.t * 50 + Math.sin(k) * (e.r + 4), 2.5); c.fill(); }
    c.globalAlpha = 1;
  } else if (e.tur === 'kacti') { const a = 1 - e.t / 0.6; c.globalAlpha = a; kalpCiz(e.x, e.y - 20 - e.t * 60, 12, true); yazi('Ah!', e.x, e.y - 48 - e.t * 60, 22, '#fff', 'center', '#c4473a'); c.globalAlpha = 1; }
  else if (e.tur === 'yildizlar') { const a = 1 - e.t / 0.6; c.globalAlpha = a; for (let i = 0; i < 8; i++) { const k = i * TAU / 8; yildizCiz(e.x + Math.cos(k) * (10 + e.t * 70), e.y + Math.sin(k) * (10 + e.t * 70), 6, true); } c.globalAlpha = 1; }
  else if (e.tur === 'ag') {
    const p = Math.min(1, e.t / 0.45), a = e.t > 0.7 ? 1 - (e.t - 0.7) / 0.4 : 1;
    c.save(); c.globalAlpha = Math.max(0, a); c.strokeStyle = '#7a4b23'; c.lineWidth = 3;
    const alt = 90 + p * (O.SINIR - 90);
    c.beginPath(); for (let x = -20; x <= 420; x += 30) { c.moveTo(x, 80); c.lineTo(x + (alt - 80) * 0.2, alt); } for (let y = 80; y <= alt; y += 30) { c.moveTo(-20, y); c.lineTo(420, y); } c.stroke();
    c.restore();
  }
}

function hudCiz(u) {
  const o = u.o;
  c.fillStyle = 'rgba(40,30,80,0.35)'; yk(6, 8, 334, 52, 16); c.fill();
  for (let i = 0; i < Math.max(o.ilkKalp, o.kalp); i++) kalpCiz(28 + i * 26, 28, 11, i < o.kalp);
  altinCiz(28, 50, 7); yazi(String(u.k.para + o.para), 40, 50, 16, '#ffe58a', 'left');
  yazi('Bölüm ' + o.b.n, 255, 26, 20, '#fff');
  c.fillStyle = 'rgba(0,0,0,0.3)'; yk(190, 42, 130, 10, 5); c.fill();
  c.fillStyle = '#7ee36b'; yk(190, 42, Math.max(10, 130 * O.ilerleme(o)), 10, 5); c.fill();
  if (o.b.patron) { c.save(); c.translate(326, 46); c.scale(0.6, 0.6); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-10, 6); c.lineTo(-12, -8); c.lineTo(-4, -2); c.lineTo(0, -10); c.lineTo(4, -2); c.lineTo(12, -8); c.lineTo(10, 6); c.closePath(); c.fill(); c.restore(); }
  // etkin bonuslar
  let x = 14;
  for (const ad of ['uclu', 'hizli', 'donma']) {
    const kalan = o.guc[ad]; if (kalan <= 0) continue;
    const B = O.BONUSLAR[ad];
    c.fillStyle = 'rgba(40,30,80,0.45)'; yk(x, 66, 104, 24, 12); c.fill();
    c.fillStyle = B.renk; yk(x + 2, 68, 100 * kalan / B.sure, 20, 10); c.fill();
    yazi(B.ad, x + 52, 78, 14, '#fff', 'center', '#3b2a5a', 700); x += 110;
  }
}

// ---------------- diğer ekranlar ----------------

function kart(x, y, w, h) { c.fillStyle = 'rgba(59,42,90,0.35)'; yk(x, y + 6, w, h, 26); c.fill(); c.fillStyle = '#fff8ec'; yk(x, y, w, h, 26); c.fill(); c.strokeStyle = '#3b2a5a'; c.lineWidth = 3; c.stroke(); }

function menuCiz(u) {
  const t = u.t;
  sahneCiz(0, t);
  for (const [i, tur] of ['uykucu', 'kosucu', 'tombul', 'zipzip', 'ikiz'].entries()) {
    const x = 50 + i * 75, y = 330 + Math.sin(t * 2 + i) * 6;
    zombiCiz(x, y, O.TURLER[tur].r * 1.1, tur, t * 4 + i);
  }
  c.save(); c.translate(200, 175); const s = 1 + Math.sin(t * 2.2) * 0.025; c.scale(s, s); c.rotate(-0.03);
  yazi('Eddy ve', 0, -48, 44, '#ffd23f'); yazi('Sevimli', 0, 6, 56, '#8ee07a'); yazi('Zombiler', 0, 62, 56, '#c59cf2');
  c.restore();
  eddyCiz(330, 660, Math.sin(t * 3) > 0.7 ? 0.1 : 0, -0.5, 0.95);
}

function haritaCiz(u) {
  const k = u.k, d = u.sayfa, D = O.DUNYALAR[d];
  sahneCiz(d, u.t);
  c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(-400, 0, 1200, 720);
  kart(70, 14, 260, 70);
  yazi(D.ad, 200, 40, 28, '#3b2a5a', 'center', null);
  yildizCiz(168, 66, 9); yazi(`${toplamYildiz(k)} / ${O.BOLUM_SAYISI * 3}`, 182, 67, 17, '#3b2a5a', 'left', null);
  altinCiz(262, 66, 8); yazi(String(k.para), 274, 67, 17, '#3b2a5a', 'left', null);
  // yol
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 7; c.setLineDash([2, 12]); c.lineCap = 'round';
  c.beginPath(); for (let i = 0; i < 10; i++) { const p = HARITA_NOKTA(i); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 10; i++) {
    const n = d * 10 + i + 1, p = HARITA_NOKTA(i), kilitli = n > k.acik, simdiki = n === k.acik, ys = k.yildiz[n] || 0;
    const r = 27 + (simdiki ? Math.sin(u.t * 5) * 2.5 : 0);
    c.fillStyle = 'rgba(0,0,0,0.2)'; daire(p.x, p.y + 5, r); c.fill();
    c.fillStyle = kilitli ? '#bdb8c9' : n % 5 === 0 ? '#e85d75' : '#ff9f43'; daire(p.x, p.y, r); c.fill();
    c.strokeStyle = kilitli ? '#7d7890' : '#fff'; c.lineWidth = 4; c.stroke();
    if (kilitli) simgeCiz('kilit', p.x, p.y + 2, 1);
    else yazi(String(n), p.x, p.y + 2, 26, '#fff', 'center', '#7a2e12');
    if (n % 5 === 0 && !kilitli) { c.save(); c.translate(p.x, p.y - r - 4); c.fillStyle = '#ffd23f'; c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 6); c.lineTo(-14, -8); c.lineTo(-5, -1); c.lineTo(0, -11); c.lineTo(5, -1); c.lineTo(14, -8); c.lineTo(12, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    if (!kilitli) for (let s = 0; s < 3; s++) yildizCiz(p.x - 18 + s * 18, p.y + r + 6, 8, s < ys);
  }
  if (d === 0 && k.acik === 1) eddyCiz(HARITA_NOKTA(0).x + 58, HARITA_NOKTA(0).y - 18, 0, 0, 0.6);
}

function dukkanCiz(u) {
  const k = u.k;
  sahneCiz(0, u.t); c.fillStyle = 'rgba(59,42,90,0.35)'; c.fillRect(-400, -400, 1200, 1600);
  yazi('Dükkân', 200, 46, 40, '#ffd23f');
  c.fillStyle = 'rgba(255,255,255,0.9)'; yk(130, 86, 140, 40, 20); c.fill();
  altinCiz(160, 106, 11); yazi(String(k.para), 178, 107, 24, '#3b2a5a', 'left', null);
  Object.keys(O.YUKSELTMELER).forEach((ad, i) => {
    const Y = O.YUKSELTMELER[ad], y = 150 + i * 124, sev = k.yuk[ad];
    kart(14, y, 372, 110);
    c.save(); c.translate(56, y + 55);
    if (ad === 'hiz') { balikCiz(-8, -6, -0.5, 1.4); balikCiz(8, 8, -0.5, 1.4); }
    else if (ad === 'kalp') kalpCiz(0, 2, 18);
    else simgeCiz(ad, 0, 0, 1.6);
    c.restore();
    yazi(Y.ad, 96, y + 28, 24, '#3b2a5a', 'left', null);
    yazi(Y.aciklama, 96, y + 56, 15, '#6b5d87', 'left', null, 700);
    for (let s = 0; s < Y.en; s++) { c.fillStyle = s < sev ? '#7ee36b' : '#ddd6ea'; daire(104 + s * 22, y + 84, 8); c.fill(); c.strokeStyle = '#3b2a5a'; c.lineWidth = 2; c.stroke(); }
  });
}

function bilgiCiz(u) {
  sahneCiz(0, u.t); c.fillStyle = 'rgba(59,42,90,0.35)'; c.fillRect(-400, -400, 1200, 1600);
  kart(20, 40, 360, 556);
  yazi('Nasıl Oynanır?', 200, 80, 32, '#3b2a5a', 'center', null);
  const satirlar = [
    ['zombi', 'Zombilere dokun. Eddy onlara şifalı balık atar.'],
    ['iyi', 'Balığı yiyen zombi iyileşir: "Hapşu!"'],
    ['cit', 'Zombiler çite varırsa bir kalp gider.'],
    ['bonus', 'Baloncuklara dokun, bonusları topla.'],
    ['ag', 'Ağ hepsini yakalar, bal yavaşlatır.'],
  ];
  satirlar.forEach(([ad, m], i) => {
    const y = 150 + i * 88;
    c.save(); c.translate(68, y);
    if (ad === 'zombi') zombiCiz(0, 0, 22, 'uykucu', u.t * 4);
    else if (ad === 'iyi') zombiCiz(0, 0, 22, 'uykucu', 0, { iyi: true });
    else if (ad === 'cit') kalpCiz(0, 0, 18);
    else if (ad === 'bonus') bonusCiz({ tur: 'uclu', x: 0, y: 0, t: 0 }, u.t);
    else simgeCiz('ag', 0, 0, 1.5);
    c.restore();
    satirYaz(m, 110, y, 250, 19);
  });
}
function satirYaz(m, x, y, w, boy) {
  c.font = `700 ${boy}px ${YAZI}`; const kel = m.split(' '); const satir = []; let s = '';
  for (const k of kel) { const d = s ? s + ' ' + k : k; if (c.measureText(d).width > w) { satir.push(s); s = k; } else s = d; }
  satir.push(s);
  satir.forEach((t, i) => yazi(t, x, y + (i - (satir.length - 1) / 2) * boy * 1.15, boy, '#3b2a5a', 'left', null, 700));
}

function duraklatCiz(u) {
  oyunCiz(u);
  c.fillStyle = 'rgba(40,30,80,0.55)'; c.fillRect(-400, -400, 1200, 1600);
  kart(60, 190, 280, 390); yazi('Mola', 200, 240, 40, '#3b2a5a', 'center', null);
}

function sonCiz(u) {
  oyunCiz(u);
  const s = u.son, t = u.ekranT;
  c.fillStyle = 'rgba(40,30,80,0.55)'; c.fillRect(-400, -400, 1200, 1600);
  kart(30, 150, 340, s.kazandi ? 530 : 490);
  if (s.kazandi) {
    yazi(s.bitirdi ? 'Oyunu Bitirdin!' : 'Harika!', 200, 200, 42, '#ff9f43', 'center', '#7a2e12');
    for (let i = 0; i < 3; i++) {
      const g = t - 0.3 - i * 0.35, sc = g < 0 ? 0 : Math.min(1.25, g * 6) - Math.max(0, Math.min(0.25, (g - 0.2) * 2));
      c.save(); c.translate(130 + i * 70, i === 1 ? 270 : 282); c.scale(Math.max(0, sc) || 0.001, Math.max(0, sc) || 0.001); yildizCiz(0, 0, i === 1 ? 32 : 26, i < s.yildiz); c.restore();
      if (g < 0) { c.save(); c.translate(130 + i * 70, i === 1 ? 270 : 282); yildizCiz(0, 0, i === 1 ? 32 : 26, false); c.restore(); }
    }
    zombiCiz(200, 372, 30, 'uykucu', 0, { iyi: true });
    altinCiz(166, 432, 13); yazi('+' + s.para, 186, 433, 30, '#3b2a5a', 'left', null);
  } else {
    yazi('Eyvah!', 200, 200, 44, '#e85d75', 'center', '#6b1a2c');
    satirYaz('Zombiler köye girdi. Bir daha dene, yapabilirsin!', 70, 260, 260, 20);
    zombiCiz(200, 345, 34, 'uykucu', u.t * 4);
    if (s.para > 0) { altinCiz(176, 396, 11); yazi('+' + s.para, 194, 397, 24, '#3b2a5a', 'left', null); }
  }
}

// ---------------- ana çizim ----------------

export function ciz(ctx, u) {
  c = ctx;
  switch (u.ekran) {
    case 'menu': menuCiz(u); break;
    case 'harita': haritaCiz(u); break;
    case 'dukkan': dukkanCiz(u); break;
    case 'bilgi': bilgiCiz(u); break;
    case 'oyun': oyunCiz(u); break;
    case 'duraklat': duraklatCiz(u); break;
    case 'son': sonCiz(u); break;
  }
  for (const b of dugmeler(u)) if (!b.gizli) dugmeCiz(b, u);
  if (u.uyari) { const a = Math.min(1, (1.6 - u.uyari.t) * 3); c.globalAlpha = a; c.fillStyle = 'rgba(40,30,80,0.85)'; yk(60, 640, 280, 44, 22); c.fill(); yazi(u.uyari.metin, 200, 663, 20, '#fff', 'center', null); c.globalAlpha = 1; }
  if (u.bekliyor) { c.fillStyle = 'rgba(40,30,80,0.6)'; c.fillRect(-400, -400, 1200, 1600); yazi('Reklam yükleniyor...', 200, 360, 26, '#fff'); }
}

export function simgeResmi(ctx, boyut, arka = true) { // uygulama simgesi
  c = ctx; const s = boyut / 512;
  c.save(); c.scale(s, s);
  if (arka) { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#7ccdfc'); g.addColorStop(1, '#8fd66f'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }
  zombiCiz(256, 280, 150, 'uykucu', 1.2);
  c.restore();
}
