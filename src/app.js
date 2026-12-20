// Telefonla bağlantı: ekran, dokunma, kayıt, reklam, ses ve geri tuşu.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Preferences } from '@capacitor/preferences';
import * as E from './ekranlar.js';
import * as O from './oyun.js';
import { ciz, arkaRenk } from './ciz.js';
import { cal } from './ses.js';
import { reklam, reklamBaslat } from './reklam.js';

const cv = document.getElementById('oyun'), ctx = cv.getContext('2d');
let W = 0, H = 0, oran = 1, olcek = 1, ox = 0, oy = 0, guvenli = { ust: 0, alt: 0 };

function boyutla() {
  oran = Math.min(window.devicePixelRatio || 1, 2.5);
  W = Math.round(innerWidth * oran); H = Math.round(innerHeight * oran);
  cv.width = W; cv.height = H;
  const s = getComputedStyle(document.getElementById('guvenli'));
  guvenli = { ust: (parseFloat(s.paddingTop) || 0) * oran, alt: (parseFloat(s.paddingBottom) || 0) * oran };
  const kullan = H - guvenli.ust - guvenli.alt;
  olcek = Math.min(W / O.G, kullan / O.Y);
  ox = (W - O.G * olcek) / 2; oy = guvenli.ust + (kullan - O.Y * olcek) / 2;
}
addEventListener('resize', boyutla);

async function kayitOku() {
  try { const { value } = await Preferences.get({ key: 'kayit' }); return value ? JSON.parse(value) : null; } catch (e) { return null; }
}
let yaziyor = null;
function kaydet(k) { const v = JSON.stringify(k); clearTimeout(yaziyor); yaziyor = setTimeout(() => Preferences.set({ key: 'kayit', value: v }).catch(() => {}), 50); }

let u = null;
const sanal = (e) => ({ x: (e.clientX * oran - ox) / olcek, y: (e.clientY * oran - oy) / olcek });
let parmak = null;
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!u || (parmak !== null && parmak !== e.pointerId)) return; parmak = e.pointerId; const p = sanal(e); E.basla(u, p.x, p.y); });
cv.addEventListener('pointermove', (e) => { if (u && e.pointerId === parmak) { const p = sanal(e); E.hareket(u, p.x, p.y); } });
const birak = (e) => { if (u && e.pointerId === parmak) { parmak = null; E.bitir(u); } };
cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

function dongu(onceki) {
  requestAnimationFrame((simdi) => {
    const dt = Math.min(0.05, Math.max(0, (simdi - onceki) / 1000));
    E.guncelle(u, dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dunya = u.ekran === 'harita' ? u.sayfa : (u.o && ['oyun', 'duraklat', 'son'].includes(u.ekran)) ? u.o.b.dunya : 0;
    const r = arkaRenk(dunya); ctx.fillStyle = r.ust; ctx.fillRect(0, 0, W, H / 2); ctx.fillStyle = r.alt; ctx.fillRect(0, H / 2, W, H / 2);
    ctx.setTransform(olcek, 0, 0, olcek, ox, oy);
    ciz(ctx, u);
    dongu(simdi);
  });
}

async function basla() {
  boyutla();
  try { await Promise.race([document.fonts.load('800 20px Baloo'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* yedek yazı tipi */ }
  const kayit = await kayitOku();
  u = E.yeniUygulama(kayit, { kaydet, ses: { cal }, reklam, simdi: () => Date.now() });
  window.__oyun = u; // denemeler için
  window.__ekran = () => ({ olcek, ox, oy, oran, dpr: window.devicePixelRatio || 1, yukseklik: innerHeight });
  document.getElementById('yukleniyor').remove();
  dongu(performance.now());
  if (Capacitor.isNativePlatform()) {
    App.addListener('backButton', () => { if (!E.geriTusu(u)) App.exitApp(); });
    App.addListener('appStateChange', ({ isActive }) => { if (!isActive) { E.arkaPlanaGitti(u); kaydet(u.k); } });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) E.arkaPlanaGitti(u); });
  reklamBaslat();
}
basla();
