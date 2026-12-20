// Oyun mantığını, otomatik oynayan bir "çocuk" ile 30 bölümde dener.
// Bölümlerin geçilebilir olduğunu ve giderek zorlaştığını kontrol eder.
import * as O from '../src/oyun.js';
let hata = 0; const ok = (k, m) => { console.log(k ? 'TAMAM' : 'BASARISIZ', m); if (!k) hata++; };

// beceri: 0..1 (nişan kayması ve tepki gecikmesi)
function oyna(n, beceri, tohum, yuk = {}, gucKullan = true) {
  const r = O.rastgeleUret(tohum), o = O.yeniOyun(n, yuk, O.rastgeleUret(tohum * 7 + n));
  const dt = 1 / 60; let dusun = 0, sure = 0;
  while (!o.bitti && sure < 600) {
    dusun -= dt;
    if (dusun <= 0) {
      dusun = 0.12 + (1 - beceri) * 0.9 * r();
      const hedef = [...o.zombiler].sort((a, b) => b.y - a.y)[0];
      if (hedef) {
        const kay = (1 - beceri) * 90;
        const mesafe = Math.hypot(hedef.x - O.EDDY.x, hedef.y - O.EDDY.y);
        const onde = hedef.hiz * (mesafe / 560);
        O.dokun(o, hedef.x + (r() - 0.5) * kay, hedef.y + onde + (r() - 0.5) * kay);
        O.birak(o);
      }
      if (gucKullan && o.zombiler.filter(z => z.y > 420).length >= 3) O.agAt(o);
      if (gucKullan && o.bal > 0 && o.zombiler.length > 5) { O.balSec(o); O.dokun(o, O.G / 2, 380); }
    }
    O.guncelle(o, dt); sure += dt; o.olaylar.length = 0;
  }
  return { bitti: o.bitti, yildiz: o.yildiz, para: o.para, sure: Math.round(sure), kalp: o.kalp };
}

const satir = [];
for (let n = 1; n <= 30; n++) {
  const b = O.bolumBilgi(n);
  const yk = n < 8 ? {} : n < 15 ? { hiz: 2, ag: 1, bal: 1 } : n < 21 ? { hiz: 3, kalp: 1, ag: 1, bal: 1 } : { hiz: 4, kalp: 1, ag: 1, bal: 2 };
  const sonuc = (bec) => { let k = 0, y = 0, p = 0, s = 0; for (let t = 1; t <= 12; t++) { const x = oyna(n, bec, t * 31 + n, yk); if (x.bitti === 'kazandi') { k++; y += x.yildiz; } p += x.para; s += x.sure; } return { k, y: (y / Math.max(1, k)).toFixed(1), p: Math.round(p / 12), s: Math.round(s / 12) }; };
  const iyi = sonuc(0.85), orta = sonuc(0.55), zayif = sonuc(0.3);
  satir.push({ n, sayi: b.sayi, patron: b.patron ? 'P' : '', iyi: iyi.k, orta: orta.k, zayif: zayif.k, yildizOrta: orta.y, paraOrta: orta.p, sureOrta: orta.s });
}
console.table(satir);
ok(satir.slice(0, 3).every(s => s.zayif >= 10), 'ilk 3 bölümü zayıf oyuncu da geçiyor');
ok(satir.every(s => s.iyi >= 8), 'her bölümü iyi oyuncu (dükkân geliştirmeleriyle) çoğunlukla geçiyor');
ok(satir.slice(25).reduce((a, s) => a + s.zayif, 0) < satir.slice(0, 5).reduce((a, s) => a + s.zayif, 0) * 0.85, 'son bölümler ilk bölümlerden belirgin şekilde zor');
ok(satir.every(s => s.sureOrta > 18 && s.sureOrta < 240), 'bölüm süreleri makul (18 sn ile 4 dk arası)');

// ikiz bölünür, ağ hepsini iyileştirir, kalp sınırı
{ const o = O.yeniOyun(12, {}, O.rastgeleUret(5)); o.zombiler.push({ tur: 'ikiz', x: 200, y: 300, bx: 200, can: 1, enCan: 1, r: 22, hiz: 28, faz: 0, vurus: 0 });
  O.iyilestir(o, o.zombiler[0]); ok(o.zombiler.filter(z => z.tur === 'minik').length === 2, 'ikiz zombi iyileşince iki minik çıkıyor');
  ok(O.agAt(o) && o.zombiler.length === 0 && o.ag === 0, 'balık ağı ekrandaki zombileri iyileştiriyor'); ok(!O.agAt(o), 'ağ bitince atılamıyor'); }
{ const o = O.yeniOyun(5, {}, O.rastgeleUret(9)); let s = 0; while (!o.patronCikti && s < 200) { O.guncelle(o, 0.1); s++; } ok(o.zombiler.some(z => z.tur === 'kral'), '5. bölümde Kral Zombi çıkıyor'); }
{ const o = O.yeniOyun(1, {}, O.rastgeleUret(3)); o.kalp = 1; o.zombiler.push({ tur: 'uykucu', x: 200, y: O.SINIR - 1, bx: 200, can: 1, enCan: 1, r: 20, hiz: 30, faz: 0, vurus: 0 }); O.guncelle(o, 0.1);
  ok(o.bitti === 'kaybetti', 'son kalp gidince oyun bitiyor'); O.devamEt(o); ok(!o.bitti && o.kalp === 2, 'reklamla devam 2 kalp veriyor'); }
{ const z = oyna(10, 0.5, 4, {}, false), y = oyna(10, 0.5, 4, { hiz: 4, kalp: 1, ag: 1, bal: 2 }); console.log('10. bölüm geliştirmesiz/geliştirmeli:', z, y); }
process.exit(hata ? 1 : 0);
