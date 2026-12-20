// Oyun mantığı. Tarayıcıya bağlı değildir; testlerde de aynen çalışır.
// Sanal ekran 400 x 720 birimdir, telefon ekranına ölçeklenir.

export const G = 400, Y = 720;
export const SINIR = 588;              // köyün çiti: zombi buraya varırsa kalp gider
export const EDDY = { x: 200, y: 640 };
export const BOLUM_SAYISI = 30;

export const DUNYALAR = [
  { ad: 'Sahil Köyü', gok: ['#7ccdfc', '#d4f0ff'], zemin: '#8fd66f', zemin2: '#82cb62', tepe: '#6dbb55', gece: false },
  { ad: 'Mısır Tarlası', gok: ['#ffbe7a', '#ffe8c2'], zemin: '#c7d65c', zemin2: '#bccc50', tepe: '#a5b944', gece: false },
  { ad: 'Ay Işığı Gölü', gok: ['#262a66', '#5b4f9e'], zemin: '#4c8c68', zemin2: '#44805e', tepe: '#3a6e52', gece: true },
];

export const TURLER = {
  uykucu: { ad: 'Uykucu', can: 1, hiz: 26, r: 20, renk: '#8ee07a', para: 1 },
  kosucu: { ad: 'Koşucu', can: 1, hiz: 56, r: 18, renk: '#ffb35c', para: 2 },
  tombul: { ad: 'Tombul', can: 3, hiz: 17, r: 28, renk: '#c59cf2', para: 3 },
  zipzip: { ad: 'Zıpzıp', can: 2, hiz: 32, r: 19, renk: '#7cc8f2', para: 2 },
  ikiz:   { ad: 'İkiz', can: 1, hiz: 28, r: 22, renk: '#ffe066', para: 2 },
  minik:  { ad: 'Minik', can: 1, hiz: 44, r: 13, renk: '#ffe98f', para: 1 },
  kral:   { ad: 'Kral Zombi', can: 20, hiz: 10, r: 46, renk: '#9be7b0', para: 25 },
};
const AGIRLIK = { uykucu: 5, kosucu: 3, tombul: 2, zipzip: 2, ikiz: 2 };

export const BONUSLAR = {
  uclu:  { ad: 'Üçlü Balık', renk: '#ff8c42', sure: 9 },
  hizli: { ad: 'Süper Hız', renk: '#ffd23f', sure: 9 },
  donma: { ad: 'Dondurma', renk: '#7fdcff', sure: 4 },
  kalp:  { ad: 'Kalp', renk: '#ff5d8f', sure: 0 },
  altin: { ad: 'Altın', renk: '#ffc531', sure: 0 },
};

// Dükkândaki geliştirmeler: her biri 0'dan en çok seviyeye kadar alınır
export const YUKSELTMELER = {
  hiz:  { ad: 'Hızlı Atış', aciklama: 'Eddy daha sık balık atar', en: 4, fiyat: [40, 80, 140, 220] },
  kalp: { ad: 'Fazla Kalp', aciklama: 'Bölüme bir kalp fazla başla', en: 1, fiyat: [150] },
  ag:   { ad: 'Balık Ağı', aciklama: 'Her bölüme bir ağ fazla', en: 1, fiyat: [120] },
  bal:  { ad: 'Yapışkan Bal', aciklama: 'Her bölüme bir bal fazla', en: 2, fiyat: [50, 120] },
};

export function rastgeleUret(tohum) { // küçük, tekrarlanabilir rastgele sayı üreteci
  let a = tohum >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function bolumBilgi(n) {
  const turler = ['uykucu'];
  if (n >= 2) turler.push('kosucu');
  if (n >= 4) turler.push('tombul');
  if (n >= 7) turler.push('zipzip');
  if (n >= 11) turler.push('ikiz');
  const patron = n % 5 === 0;
  return {
    n, dunya: Math.min(2, Math.floor((n - 1) / 10)), patron, turler,
    sayi: Math.round(9 + n * 1.7),
    aralik: Math.max(0.36, 1.9 - n * 0.058),
    hizKat: 1 + (n - 1) * 0.031,
    patronCan: patron ? 10 + n : 0,
    kalabalik: n >= 3 ? [0.45, 0.8] : [],
  };
}

export function yeniOyun(n, yuk = {}, rnd = Math.random) {
  const b = bolumBilgi(n);
  const ekKalp = yuk.kalp || 0;
  return {
    b, rnd, t: 0, kalp: 3 + ekKalp, ilkKalp: 3 + ekKalp, enKalp: 5 + ekKalp,
    ag: 1 + (yuk.ag || 0), bal: 1 + (yuk.bal || 0),
    atisAralik: 0.48 - (yuk.hiz || 0) * 0.045,
    zombiler: [], baliklar: [], bonuslar: [], efektler: [], yazilar: [], ballar: [], olaylar: [],
    guc: { uclu: 0, hizli: 0, donma: 0 },
    cikan: 0, sayac: 1.4, kalabalikSira: 0, patronCikti: false,
    bekleme: 0, parmak: null, balModu: false, sarsinti: 0, eddyAt: 0, eddyYon: 0,
    bitti: null, yildiz: 0, para: 0, iyilesen: 0, kaybedilenKalp: 0, devamEtti: false,
  };
}

function yaz(o, metin, sure = 2, renk = '#fff') { o.yazilar.push({ metin, t: 0, sure, renk }); }

function zombiEkle(o, tur, x, y) {
  const T = TURLER[tur];
  const can = tur === 'kral' ? o.b.patronCan : T.can;
  const z = { tur, x, y, bx: x, can, enCan: can, r: T.r, hiz: T.hiz * o.b.hizKat, faz: o.rnd() * 6.28, vurus: 0, cagir: 3.5 };
  o.zombiler.push(z);
  return z;
}

function turSec(o) {
  const ts = o.b.turler; let top = 0;
  for (const t of ts) top += AGIRLIK[t];
  let r = o.rnd() * top;
  for (const t of ts) { r -= AGIRLIK[t]; if (r <= 0) return t; }
  return ts[0];
}

function cikar(o) {
  const x = 34 + o.rnd() * (G - 68);
  zombiEkle(o, turSec(o), x, 96 + o.rnd() * 10);
  o.cikan++;
}

export function iyilestir(o, z, kaynak = 'balik') {
  const i = o.zombiler.indexOf(z); if (i < 0) return;
  o.zombiler.splice(i, 1);
  const T = TURLER[z.tur];
  o.para += T.para; o.iyilesen++;
  o.efektler.push({ tur: 'iyi', x: z.x, y: z.y, t: 0, r: z.r, renk: T.renk, kral: z.tur === 'kral' });
  o.olaylar.push(z.tur === 'kral' ? 'patronYenildi' : 'iyi');
  if (z.tur === 'ikiz') {
    zombiEkle(o, 'minik', Math.max(20, z.x - 16), z.y - 4);
    zombiEkle(o, 'minik', Math.min(G - 20, z.x + 16), z.y - 4);
  }
  if (z.tur === 'kral') { bonusBirak(o, z.x, z.y, 'kalp'); yaz(o, 'Kral Zombi iyileşti!', 2.4, '#ffe066'); }
  else if (z.tur !== 'minik' && kaynak === 'balik' && o.rnd() < 0.11) bonusBirak(o, z.x, z.y);
}

function bonusBirak(o, x, y, tur) {
  if (!tur) {
    const liste = ['uclu', 'uclu', 'uclu', 'hizli', 'hizli', 'hizli', 'donma', 'donma', 'altin', 'altin', 'altin'];
    if (o.kalp < o.enKalp) liste.push('kalp', 'kalp');
    tur = liste[Math.floor(o.rnd() * liste.length)];
  }
  o.bonuslar.push({ tur, x, y, bx: x, t: 0 });
}

function bonusAl(o, bn) {
  o.bonuslar.splice(o.bonuslar.indexOf(bn), 1);
  const B = BONUSLAR[bn.tur];
  if (bn.tur === 'kalp') o.kalp = Math.min(o.enKalp, o.kalp + 1);
  else if (bn.tur === 'altin') o.para += 10;
  else o.guc[bn.tur] = B.sure;
  o.efektler.push({ tur: 'yildizlar', x: bn.x, y: bn.y, t: 0, renk: B.renk });
  yaz(o, B.ad + '!', 1.4, B.renk);
  o.olaylar.push('bonus');
}

function balikAt(o, hx, hy) {
  const ox = EDDY.x + 14, oy = EDDY.y - 34;
  let a = Math.atan2(hy - oy, hx - ox);
  if (a > -0.12) a = -0.12; if (a < Math.PI * -1 + 0.12) a = -Math.PI + 0.12; // hep yukarı doğru
  const acilar = o.guc.uclu > 0 ? [a - 0.2, a, a + 0.2] : [a];
  for (const k of acilar) o.baliklar.push({ x: ox, y: oy, vx: Math.cos(k) * 560, vy: Math.sin(k) * 560, t: 0 });
  o.bekleme = o.atisAralik * (o.guc.hizli > 0 ? 0.5 : 1);
  o.eddyAt = 0.2; o.eddyYon = Math.cos(a);
  o.olaylar.push('atis');
}

// Oyuncu ekrana dokundu (oyun alanında). Düğmeler daha önce ayıklanır.
export function dokun(o, x, y) {
  if (o.bitti) return;
  if (o.balModu) {
    o.balModu = false;
    o.ballar.push({ x, y: Math.min(y, SINIR - 20), r: 72, t: 0, sure: 9 });
    o.olaylar.push('bal');
    return;
  }
  for (const bn of o.bonuslar) if (Math.hypot(bn.x - x, bn.y - y) < 34) { bonusAl(o, bn); return; }
  o.parmak = { x, y };
  if (o.bekleme <= 0) balikAt(o, x, y);
}
export function surukle(o, x, y) { if (o.parmak) { o.parmak.x = x; o.parmak.y = y; } }
export function birak(o) { o.parmak = null; }

export function agAt(o) {
  if (o.bitti || o.ag <= 0) return false;
  o.ag--;
  for (const z of [...o.zombiler]) {
    if (z.tur === 'kral') { z.can -= 6; z.vurus = 0.3; if (z.can <= 0) iyilestir(o, z, 'ag'); }
    else iyilestir(o, z, 'ag');
  }
  o.efektler.push({ tur: 'ag', x: G / 2, y: 330, t: 0 });
  o.olaylar.push('ag');
  return true;
}
export function balSec(o) {
  if (o.bitti || o.bal <= 0) return false;
  if (o.balModu) { o.balModu = false; return false; }
  o.bal--; o.balModu = true; yaz(o, 'Balı koymak için bir yere dokun', 1.6);
  return true;
}

// Reklam izleyip devam: iki kalp verir, çite yakın zombileri iyileştirir
export function devamEt(o) {
  o.bitti = null; o.devamEtti = true; o.kalp = 2;
  for (const z of [...o.zombiler]) if (z.y > 330 && z.tur !== 'kral') iyilestir(o, z, 'ag');
  o.guc.donma = 2.5;
  yaz(o, 'Devam!', 1.4, '#ffe066');
}

export function guncelle(o, dt) {
  if (o.bitti) { efektGuncelle(o, dt); return; }
  o.t += dt;
  for (const k in o.guc) o.guc[k] = Math.max(0, o.guc[k] - dt);
  o.bekleme -= dt; o.eddyAt = Math.max(0, o.eddyAt - dt); o.sarsinti = Math.max(0, o.sarsinti - dt);
  if (o.parmak && o.bekleme <= 0) balikAt(o, o.parmak.x, o.parmak.y);

  // yeni zombiler
  const b = o.b;
  if (o.cikan < b.sayi) {
    o.sayac -= dt;
    if (o.sayac <= 0) {
      cikar(o);
      o.sayac = b.aralik * (0.7 + o.rnd() * 0.6);
      const ks = b.kalabalik[o.kalabalikSira];
      if (ks !== undefined && o.cikan >= b.sayi * ks) {
        o.kalabalikSira++;
        yaz(o, 'Dikkat! Kalabalık geliyor!', 2, '#ffe066');
        for (let i = 0; i < 3 && o.cikan < b.sayi; i++) cikar(o);
        o.sayac += 1.5;
      }
    }
  }
  if (b.patron && !o.patronCikti && o.cikan >= Math.floor(b.sayi * 0.5)) {
    o.patronCikti = true;
    zombiEkle(o, 'kral', G / 2, 70);
    yaz(o, 'Kral Zombi geliyor!', 2.4, '#ffe066');
    o.olaylar.push('patron');
  }

  // zombiler yürür
  const donuk = o.guc.donma > 0;
  for (const z of [...o.zombiler]) {
    z.faz += dt * (donuk ? 0 : 6); z.vurus = Math.max(0, z.vurus - dt);
    if (donuk) continue;
    let h = z.hiz;
    for (const bl of o.ballar) if (Math.hypot(bl.x - z.x, bl.y - z.y) < bl.r + z.r * 0.5) { h *= 0.35; break; }
    z.y += h * dt;
    if (z.tur === 'zipzip') z.x = Math.max(24, Math.min(G - 24, z.bx + Math.sin(z.faz * 0.45) * 46));
    if (z.tur === 'kral') {
      z.cagir -= dt;
      if (z.cagir <= 0) { z.cagir = 5; zombiEkle(o, 'minik', Math.max(24, z.x - 40), z.y + 20); zombiEkle(o, 'minik', Math.min(G - 24, z.x + 40), z.y + 20); }
    }
    if (z.y >= SINIR) {
      o.zombiler.splice(o.zombiler.indexOf(z), 1);
      const kayip = z.tur === 'kral' ? 3 : 1;
      o.kalp -= kayip; o.kaybedilenKalp += kayip; o.sarsinti = 0.35;
      o.efektler.push({ tur: 'kacti', x: z.x, y: SINIR, t: 0 });
      o.olaylar.push('kacti');
      if (z.tur === 'kral') o.patronKacti = true;
    }
  }

  // balıklar uçar
  for (const f of [...o.baliklar]) {
    f.x += f.vx * dt; f.y += f.vy * dt; f.t += dt;
    if (f.y < 60 || f.x < -20 || f.x > G + 20) { o.baliklar.splice(o.baliklar.indexOf(f), 1); continue; }
    let carpti = false;
    for (const bn of o.bonuslar) if (Math.hypot(bn.x - f.x, bn.y - f.y) < 24) { bonusAl(o, bn); carpti = true; break; }
    if (!carpti) for (const z of o.zombiler) {
      if (Math.hypot(z.x - f.x, z.y - f.y) < z.r + 9) {
        z.can--; z.vurus = 0.15; if (z.tur !== 'kral') z.y -= 7;
        o.efektler.push({ tur: 'pat', x: f.x, y: f.y, t: 0 });
        o.olaylar.push('vurus');
        if (z.can <= 0) iyilestir(o, z);
        carpti = true; break;
      }
    }
    if (carpti) o.baliklar.splice(o.baliklar.indexOf(f), 1);
  }

  // bonus baloncukları süzülür
  for (const bn of [...o.bonuslar]) {
    bn.t += dt; bn.y += 38 * dt; bn.x = bn.bx + Math.sin(bn.t * 2.4) * 14;
    if (bn.t > 8 || bn.y > SINIR) o.bonuslar.splice(o.bonuslar.indexOf(bn), 1);
  }
  for (const bl of [...o.ballar]) { bl.t += dt; if (bl.t > bl.sure) o.ballar.splice(o.ballar.indexOf(bl), 1); }
  efektGuncelle(o, dt);

  if (o.kalp <= 0) { o.kalp = 0; o.bitti = 'kaybetti'; o.parmak = null; o.balModu = false; o.olaylar.push('kaybetti'); return; }
  const hepsiCikti = o.cikan >= b.sayi && (!b.patron || o.patronCikti);
  if (hepsiCikti && o.zombiler.length === 0) {
    o.bitti = 'kazandi'; o.parmak = null; o.balModu = false;
    o.yildiz = o.kaybedilenKalp === 0 ? 3 : o.kaybedilenKalp <= 1 ? 2 : 1;
    o.para += o.yildiz * 5;
    o.olaylar.push('kazandi');
  }
}

function efektGuncelle(o, dt) {
  for (const e of [...o.efektler]) { e.t += dt; if (e.t > (e.tur === 'iyi' ? (e.kral ? 2.2 : 1.3) : e.tur === 'ag' ? 1.1 : 0.6)) o.efektler.splice(o.efektler.indexOf(e), 1); }
  for (const y of [...o.yazilar]) { y.t += dt; if (y.t > y.sure) o.yazilar.splice(o.yazilar.indexOf(y), 1); }
}

// Kalan iş: ilerleme çubuğu için 0..1
export function ilerleme(o) {
  const top = o.b.sayi + (o.b.patron ? 1 : 0);
  const cikan = o.cikan + (o.patronCikti ? 1 : 0);
  return Math.min(1, (cikan - o.zombiler.filter(z => z.tur !== 'minik').length) / top);
}
