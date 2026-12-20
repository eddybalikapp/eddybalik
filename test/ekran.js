// Ekranları gerçek çizim koduyla PNG'ye çizer ve dokunuşları dener (telefon olmadan).
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import * as E from '../src/ekranlar.js';
import * as O from '../src/oyun.js';
import { ciz, arkaRenk, simgeResmi } from '../src/ciz.js';
GlobalFonts.registerFromPath('www/baloo-2-latin-ext-800-normal.woff2', 'Baloo');
GlobalFonts.registerFromPath('www/baloo-2-latin-800-normal.woff2', 'Baloo');
const cikti = process.argv[2] || 'cikti/ekran'; fs.mkdirSync(cikti, { recursive: true });
let hata = 0; const ok = (k, m) => { console.log(k ? 'TAMAM' : 'BASARISIZ', m); if (!k) hata++; };

const W = 1080, H = 1920; // telefon ekranı
const cv = createCanvas(W, H), ctx = cv.getContext('2d');
const olcek = Math.min(W / O.G, H / O.Y), ox = (W - O.G * olcek) / 2, oy = (H - O.Y * olcek) / 2;
function resim(u, ad) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dunya = u.o && (u.ekran !== 'menu' && u.ekran !== 'dukkan' && u.ekran !== 'bilgi') ? u.o.b.dunya : u.ekran === 'harita' ? u.sayfa : 0;
  const r = arkaRenk(dunya); ctx.fillStyle = r.ust; ctx.fillRect(0, 0, W, H / 2); ctx.fillStyle = r.alt; ctx.fillRect(0, H / 2, W, H / 2);
  ctx.setTransform(olcek, 0, 0, olcek, ox, oy);
  ciz(ctx, u);
  fs.writeFileSync(`${cikti}/${ad}.png`, cv.toBuffer('image/png'));
}
let reklamSayisi = 0, gecisSayisi = 0, kayitlar = 0, saat = 0;
const araclar = { kaydet: () => kayitlar++, ses: { cal: () => {} }, simdi: () => saat,
  reklam: { hazir: () => true, odullu: async () => { reklamSayisi++; return true; }, gecis: async () => { gecisSayisi++; } } };
const u = E.yeniUygulama(null, araclar);
const ilerle = (sn) => { for (let i = 0; i < sn * 60; i++) { E.guncelle(u, 1 / 60); saat += 1000 / 60; } };
const dugme = (id) => E.dugmeler(u).find(b => b.id === id);
const bas = (id, n) => { const b = E.dugmeler(u).find(b => b.id === id && (n === undefined || b.n === n)); if (!b) throw new Error('düğme yok: ' + id + ' ekran: ' + u.ekran); E.basla(u, b.x + b.w / 2, b.y + b.h / 2); E.bitir(u); };
const bekle = () => new Promise(r => setTimeout(r, 5));

ilerle(1); resim(u, '01-menu');
bas('oyna'); ok(u.ekran === 'bilgi', 'ilk açılışta "Nasıl Oynanır?" gösteriliyor'); ilerle(0.5); resim(u, '02-nasil');
bas('anladim'); ok(u.ekran === 'harita', 'sonra bölüm haritası açılıyor'); ilerle(0.5); resim(u, '03-harita');
bas('bolum', 2); ok(u.ekran === 'harita' && u.uyari, 'kilitli bölüm açılmıyor');
bas('bolum', 1); ok(u.ekran === 'oyun', '1. bölüm başlıyor'); ilerle(0.3); resim(u, '04-bolum-basi');
// otomatik oyna: en alttaki zombiye dokun
function otoOyna(sn, resimAd, resimAn) {
  for (let i = 0; i < sn * 10 && u.ekran === 'oyun'; i++) {
    const h = [...u.o.zombiler].sort((a, b) => b.y - a.y)[0];
    if (h) { E.basla(u, h.x, h.y + h.hiz * 0.4); E.bitir(u); }
    ilerle(0.1);
    if (resimAd && Math.abs(i / 10 - resimAn) < 0.05) resim(u, resimAd);
  }
}
otoOyna(9, '05-oyun', 8);
ok(u.o.iyilesen > 0, 'balık atınca zombiler iyileşiyor: ' + u.o.iyilesen);
otoOyna(120);
ok(u.ekran === 'son' && u.son.kazandi, '1. bölüm kazanılıyor'); ilerle(2); resim(u, '06-kazandi');
ok(u.k.acik === 2 && u.k.yildiz[1] >= 1 && u.k.para > 0, `kayıt güncellendi (açık: ${u.k.acik}, yıldız: ${u.k.yildiz[1]}, altın: ${u.k.para})`);
const p0 = u.k.para; bas('ikikat'); await bekle(); ok(u.k.para > p0 && u.son.ikiKat && !dugme('ikikat'), 'reklamla altın 2 katına çıkıyor ve düğme kayboluyor');
bas('sonraki'); await bekle(); ok(u.ekran === 'oyun' && u.o.b.n === 2 && gecisSayisi === 0, '2. bölüme geçiliyor, ilk bölümlerde geçiş reklamı yok');
// kaybetme ve reklamla devam
u.o.kalp = 1; u.o.zombiler.push({ tur: 'kosucu', x: 200, y: O.SINIR - 2, bx: 200, can: 1, enCan: 1, r: 18, hiz: 60, faz: 0, vurus: 0 }); ilerle(2);
ok(u.ekran === 'son' && !u.son.kazandi, 'son kalp gidince kaybetme ekranı'); ilerle(1); resim(u, '07-kaybetti');
bas('reklamDevam'); await bekle(); ok(u.ekran === 'oyun' && u.o.kalp === 2 && u.o.devamEtti, 'reklam izleyince 2 kalple devam');
u.o.kalp = 1; u.o.zombiler.push({ tur: 'kosucu', x: 200, y: O.SINIR - 2, bx: 200, can: 1, enCan: 1, r: 18, hiz: 60, faz: 0, vurus: 0 }); ilerle(5);
ok(u.ekran === 'son' && !dugme('reklamDevam'), 'ikinci kez reklamla devam sunulmuyor');
bas('tekrar'); ok(u.ekran === 'oyun', 'tekrar dene çalışıyor');
bas('duraklat'); ok(u.ekran === 'duraklat', 'duraklatılıyor'); resim(u, '08-mola'); bas('devam');
E.geriTusu(u); ok(u.ekran === 'duraklat', 'geri tuşu oyunu duraklatıyor'); bas('harita');
// dükkan
u.k.para = 300; E.geriTusu(u); bas('dukkan'); ilerle(0.2); bas('al'); ok(u.k.yuk.hiz === 1 && u.k.para === 260, 'dükkânda Hızlı Atış alınıyor'); resim(u, '09-dukkan');
// geç bölümler: güç ve patron görüntüsü
u.k.acik = 30; for (let n = 1; n < 30; n++) u.k.yildiz[n] = 1 + (n % 3);
E.geriTusu(u); bas('oyna'); u.sayfa = 1; resim(u, '10-harita-2');
u.sayfa = 2; resim(u, '11-harita-3');
E.bolumBaslat(u, 15); u.o.rnd = O.rastgeleUret(3); u.o.kalp = 99;
for (let i = 0; i < 400 && !u.o.patronCikti; i++) ilerle(0.1);
ilerle(6); u.o.kalp = 3; u.o.guc.uclu = 5; u.o.bonuslar.push({ tur: 'donma', x: 120, y: 300, bx: 120, t: 0 }, { tur: 'kalp', x: 300, y: 260, bx: 300, t: 0 }); u.o.ballar.push({ x: 260, y: 420, r: 72, t: 1, sure: 9 });
E.basla(u, 200, 200); for (let i = 0; i < 5; i++) ilerle(0.04); resim(u, '12-patron'); E.bitir(u);
E.bolumBaslat(u, 27); u.o.rnd = O.rastgeleUret(8); u.o.kalp = 99; ilerle(14); u.o.kalp = 3; u.o.efektler.push({ tur: 'ag', x: 200, y: 330, t: 0.3 }); resim(u, '13-gece');
// kazanma 3 yıldız ekranı, geçiş reklamı kuralı
E.bolumBaslat(u, 6); u.o.cikan = u.o.b.sayi; u.o.zombiler = []; ilerle(3); resim(u, '14-uc-yildiz');
saat += 200000; u.k.oynanan = 10; u.k.sonGecis = 0; bas('sonraki'); await bekle(); ok(gecisSayisi === 1 && u.o.b.n === 7, 'bölüm arasında geçiş reklamı kurala uygun gösteriliyor');
E.bolumBaslat(u, 7); u.o.cikan = u.o.b.sayi; u.o.zombiler = []; ilerle(3); bas('sonraki'); await bekle(); ok(gecisSayisi === 1, 'iki geçiş reklamı arka arkaya gösterilmiyor');
ok(reklamSayisi === 2 && kayitlar > 5, 'ödüllü reklam sayısı ve kayıtlar doğru');
// simge
const s = createCanvas(512, 512); simgeResmi(s.getContext('2d'), 512); fs.writeFileSync(`${cikti}/simge.png`, s.toBuffer('image/png'));
process.exit(hata ? 1 : 0);
