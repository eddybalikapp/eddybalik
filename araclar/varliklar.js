// Uygulama simgelerini, açılış ekranlarını ve mağaza görsellerini oyunun kendi çizim koduyla üretir.
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import path from 'path';
import { zombiCiz, eddyCiz, simgeResmi, baglamKur } from '../src/ciz.js';
GlobalFonts.registerFromPath('www/baloo-2-latin-ext-800-normal.woff2', 'Baloo');
GlobalFonts.registerFromPath('www/baloo-2-latin-800-normal.woff2', 'Baloo');
const yaz = (cv, p) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, cv.toBuffer('image/png')); };

function simge(boyut, arka = true, olcek = 1) {
  const cv = createCanvas(boyut, boyut), c = cv.getContext('2d');
  if (olcek !== 1) { c.translate(boyut / 2, boyut / 2); c.scale(olcek, olcek); c.translate(-boyut / 2, -boyut / 2); }
  simgeResmi(c, boyut, arka); return cv;
}
// Android simgeleri
const R = 'android/app/src/main/res';
for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  yaz(simge(s), `${R}/mipmap-${d}/ic_launcher.png`);
  const yuv = createCanvas(s, s), c = yuv.getContext('2d'); c.beginPath(); c.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); c.clip(); c.drawImage(simge(s), 0, 0); yaz(yuv, `${R}/mipmap-${d}/ic_launcher_round.png`);
  yaz(simge(s * 2.25, false, 0.62), `${R}/mipmap-${d}/ic_launcher_foreground.png`); // uyarlanabilir simge: ortadaki güvenli alanda
}
fs.writeFileSync(`${R}/values/ic_launcher_background.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#86D3B5</color>\n</resources>\n');
fs.rmSync(`${R}/drawable-v24/ic_launcher_foreground.xml`, { force: true });
fs.writeFileSync(`${R}/drawable/ic_launcher_background.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android">\n    <gradient android:angle="270" android:startColor="#7CCDFC" android:endColor="#8FD66F" />\n</shape>\n');
for (const f of ['ic_launcher.xml', 'ic_launcher_round.xml']) fs.writeFileSync(`${R}/mipmap-anydpi-v26/${f}`, '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@drawable/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n    <monochrome android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n');

// açılış ekranı
async function acilis(p) {
  const im = await loadImage(fs.readFileSync(p)); const w = im.width, h = im.height;
  const cv = createCanvas(w, h), c = cv.getContext('2d'); baglamKur(c);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ccdfc'); g.addColorStop(1, '#bfe9ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const s = Math.min(w, h) / 400;
  c.save(); c.translate(w / 2, h / 2); c.scale(s, s); zombiCiz(0, -10, 70, 'uykucu', 1.2); c.restore();
  yaz(cv, p);
}
const acilislar = [];
for (const d of fs.readdirSync(R)) if (d.startsWith('drawable')) for (const f of fs.readdirSync(`${R}/${d}`)) if (f === 'splash.png') acilislar.push(`${R}/${d}/${f}`);
for (const f of fs.readdirSync('ios/App/App/Assets.xcassets/Splash.imageset')) if (f.endsWith('.png')) acilislar.push('ios/App/App/Assets.xcassets/Splash.imageset/' + f);
for (const p of acilislar) await acilis(p);
// iPhone simgesi (saydamlık olmamalı)
yaz(simge(1024), 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');

// mağaza görselleri
yaz(simge(512), 'magaza/simge-512.png');
{
  const cv = createCanvas(1024, 500), c = cv.getContext('2d'); baglamKur(c);
  const g = c.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, '#7ccdfc'); g.addColorStop(0.62, '#d4f0ff'); g.addColorStop(0.62, '#8fd66f'); g.addColorStop(1, '#82cb62'); c.fillStyle = g; c.fillRect(0, 0, 1024, 500);
  const tur = ['uykucu', 'kosucu', 'tombul', 'zipzip', 'ikiz'];
  tur.forEach((t, i) => zombiCiz(560 + i * 92, 360 + (i % 2) * 34, t === 'tombul' ? 46 : 36, t, i));
  c.save(); c.translate(150, 300); eddyCiz(0, 0, 0.1, 0.6, 2.3); c.restore();
  c.font = '800 70px Baloo'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#3b2a5a';
  for (const [t, y, r] of [['Eddy ve Sevimli', 110, '#ffd23f'], ['Zombiler', 190, '#c59cf2']]) { c.strokeText(t, 640, y); c.fillStyle = r; c.fillText(t, 640, y); }
  yaz(cv, 'magaza/tanitim-1024x500.png');
}
console.log('hazır:', acilislar.length, 'açılış resmi');
