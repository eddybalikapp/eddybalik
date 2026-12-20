// Ekranlar arası geçiş, düğmeler, kayıt ve reklam kararları.
// Tarayıcıya bağlı değildir: telefon, reklam, ses ve kayıt işleri "araclar" ile verilir.
import * as O from './oyun.js';

export const BOS_KAYIT = () => ({ acik: 1, yildiz: {}, para: 0, yuk: { hiz: 0, kalp: 0, ag: 0, bal: 0 }, ses: true, gordu: false, oynanan: 0, sonGecis: 0 });

export function yeniUygulama(kayit, araclar) {
  const k = Object.assign(BOS_KAYIT(), kayit || {});
  k.yuk = Object.assign(BOS_KAYIT().yuk, k.yuk || {});
  return { ekran: 'menu', k, a: araclar, o: null, sayfa: Math.min(2, Math.floor((k.acik - 1) / 10)), son: null, t: 0, ekranT: 0, bekliyor: false, basili: null, uyari: null, sonGecisZaman: 0, sonrakiEkran: null };
}

function git(u, ekran) { u.ekran = ekran; u.ekranT = 0; u.basili = null; }
function kaydet(u) { try { u.a.kaydet(u.k); } catch (e) { /* kayıt yapılamazsa oyun yine sürer */ } }
function ses(u, ad) { if (u.k.ses) u.a.ses.cal(ad); }
export function toplamYildiz(k) { let s = 0; for (const n in k.yildiz) s += k.yildiz[n]; return s; }

const HX = [92, 200, 308, 200]; // yol sağa sola kıvrılır
export const HARITA_NOKTA = (i) => ({ x: HX[i % 4], y: 552 - i * 42 });

// Her ekranın düğmeleri: hem çizim hem dokunma bu listeyi kullanır
export function dugmeler(u) {
  const d = [];
  const k = u.k, o = u.o;
  if (u.ekran === 'menu') {
    d.push({ id: 'oyna', x: 95, y: 410, w: 210, h: 74, metin: 'Oyna', renk: 'yesil', boy: 40 });
    d.push({ id: 'dukkan', x: 95, y: 498, w: 210, h: 58, metin: 'Dükkân', renk: 'turuncu', boy: 28 });
    d.push({ id: 'nasil', x: 95, y: 570, w: 210, h: 52, metin: 'Nasıl Oynanır?', renk: 'mavi', boy: 24 });
    d.push({ id: 'ses', x: 340, y: 18, w: 46, h: 46, simge: k.ses ? 'sesAcik' : 'sesKapali', renk: 'beyaz' });
  } else if (u.ekran === 'harita') {
    d.push({ id: 'geri', x: 12, y: 18, w: 46, h: 46, simge: 'geri', renk: 'beyaz' });
    if (u.sayfa > 0) d.push({ id: 'sol', x: 8, y: 300, w: 44, h: 64, simge: 'sol', renk: 'beyaz' });
    if (u.sayfa < 2) d.push({ id: 'sag', x: 348, y: 300, w: 44, h: 64, simge: 'sag', renk: 'beyaz' });
    for (let i = 0; i < 10; i++) {
      const n = u.sayfa * 10 + i + 1, p = HARITA_NOKTA(i);
      d.push({ id: 'bolum', n, x: p.x - 32, y: p.y - 32, w: 64, h: 64, gizli: true, kilitli: n > k.acik });
    }
  } else if (u.ekran === 'dukkan') {
    d.push({ id: 'geri', x: 12, y: 18, w: 46, h: 46, simge: 'geri', renk: 'beyaz' });
    Object.keys(O.YUKSELTMELER).forEach((ad, i) => {
      const Y = O.YUKSELTMELER[ad], sev = k.yuk[ad], dolu = sev >= Y.en, fiyat = dolu ? 0 : Y.fiyat[sev];
      d.push({ id: 'al', ad, x: 262, y: 168 + i * 124 + 52, w: 116, h: 50, metin: dolu ? 'Tamam' : String(fiyat), para: !dolu, renk: dolu ? 'gri' : k.para >= fiyat ? 'yesil' : 'gri', boy: 24, pasif: dolu || k.para < fiyat });
    });
  } else if (u.ekran === 'bilgi') {
    d.push({ id: 'anladim', x: 105, y: 612, w: 190, h: 60, metin: 'Anladım!', renk: 'yesil', boy: 30 });
  } else if (u.ekran === 'oyun' && o) {
    d.push({ id: 'duraklat', x: 346, y: 12, w: 44, h: 44, simge: 'duraklat', renk: 'beyaz' });
    if (!o.bitti) {
      d.push({ id: 'ag', x: 8, y: 650, w: 70, h: 62, simge: 'ag', sayi: o.ag, renk: o.ag > 0 ? 'turuncu' : 'gri', pasif: o.ag <= 0 });
      d.push({ id: 'bal', x: 322, y: 650, w: 70, h: 62, simge: 'bal', sayi: o.bal, renk: o.balModu ? 'sari' : o.bal > 0 ? 'turuncu' : 'gri', pasif: o.bal <= 0 && !o.balModu });
    }
  } else if (u.ekran === 'duraklat') {
    d.push({ id: 'devam', x: 95, y: 290, w: 210, h: 64, metin: 'Devam Et', renk: 'yesil', boy: 30 });
    d.push({ id: 'yeniden', x: 95, y: 368, w: 210, h: 54, metin: 'Baştan Başla', renk: 'turuncu', boy: 24 });
    d.push({ id: 'harita', x: 95, y: 436, w: 210, h: 54, metin: 'Bölümler', renk: 'mavi', boy: 24 });
    d.push({ id: 'ses', x: 95, y: 504, w: 210, h: 50, metin: k.ses ? 'Ses: Açık' : 'Ses: Kapalı', renk: 'beyaz', boy: 22 });
  } else if (u.ekran === 'son' && u.son) {
    const s = u.son;
    if (s.kazandi) {
      if (s.n < O.BOLUM_SAYISI) d.push({ id: 'sonraki', x: 90, y: 468, w: 220, h: 64, metin: 'Sonraki Bölüm', renk: 'yesil', boy: 28 });
      if (!s.ikiKat && s.para > 0 && u.a.reklam.hazir()) d.push({ id: 'ikikat', x: 50, y: 546, w: 300, h: 54, metin: 'Reklam izle, 2 kat altın', renk: 'mor', boy: 21, reklam: true });
      d.push({ id: 'harita', x: 120, y: s.n < O.BOLUM_SAYISI ? 614 : 468, w: 160, h: 48, metin: 'Bölümler', renk: 'mavi', boy: 22 });
    } else {
      if (!s.devamEtti && u.a.reklam.hazir()) d.push({ id: 'reklamDevam', x: 45, y: 420, w: 310, h: 62, metin: 'Reklam izle, devam et', renk: 'mor', boy: 21, reklam: true });
      d.push({ id: 'tekrar', x: 90, y: 498, w: 220, h: 58, metin: 'Tekrar Dene', renk: 'yesil', boy: 26 });
      d.push({ id: 'harita', x: 120, y: 570, w: 160, h: 48, metin: 'Bölümler', renk: 'mavi', boy: 22 });
    }
  }
  return d;
}

function bulDugme(u, x, y) {
  const ds = dugmeler(u);
  for (let i = ds.length - 1; i >= 0; i--) { const b = ds[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; }
  return null;
}

export function bolumBaslat(u, n) {
  u.o = O.yeniOyun(n, u.k.yuk);
  u.son = null;
  u.o.yazilar.push({ metin: 'Bölüm ' + n, t: 0, sure: 1.8, renk: '#fff' });
  git(u, 'oyun');
}

// Parmak ekrana değdi
export function basla(u, x, y) {
  if (u.bekliyor) return;
  const b = bulDugme(u, x, y);
  if (b) {
    u.basili = b.id + (b.n || '') + (b.ad || '');
    if (b.pasif) { ses(u, 'pasif'); if (b.id === 'al') u.uyari = { metin: b.metin === 'Tamam' ? 'Bu zaten tamam!' : 'Altının yetmiyor', t: 0 }; return; }
    if (b.kilitli) { ses(u, 'pasif'); u.uyari = { metin: 'Önce önceki bölümü geç', t: 0 }; return; }
    ses(u, 'dugme');
    eylem(u, b);
    return;
  }
  if (u.ekran === 'oyun' && u.o && !u.o.bitti) O.dokun(u.o, x, y);
}
export function hareket(u, x, y) { if (u.ekran === 'oyun' && u.o) O.surukle(u.o, x, y); }
export function bitir(u) { u.basili = null; if (u.o) O.birak(u.o); }

async function reklamIzle(u) {
  u.bekliyor = true;
  try { return await u.a.reklam.odullu(); } catch (e) { return false; } finally { u.bekliyor = false; }
}

async function gecisReklami(u) {
  // Çocuk oyunu kuralları: açılışta asla, üçüncü bölümden önce asla, en az 2 bölüm ve 2 dakika arayla
  const simdi = u.a.simdi();
  if (u.son.n < 3 || u.k.oynanan - u.k.sonGecis < 2 || simdi - u.sonGecisZaman < 120000) return;
  u.k.sonGecis = u.k.oynanan; u.sonGecisZaman = simdi; kaydet(u);
  u.bekliyor = true;
  try { await u.a.reklam.gecis(); } catch (e) { /* reklam gelmezse sorun değil */ } finally { u.bekliyor = false; }
}

function eylem(u, b) {
  const k = u.k;
  switch (b.id) {
    case 'oyna': if (!k.gordu) { u.sonrakiEkran = 'harita'; git(u, 'bilgi'); } else git(u, 'harita'); break;
    case 'dukkan': git(u, 'dukkan'); break;
    case 'nasil': u.sonrakiEkran = 'menu'; git(u, 'bilgi'); break;
    case 'anladim': k.gordu = true; kaydet(u); git(u, u.sonrakiEkran || 'menu'); break;
    case 'ses': k.ses = !k.ses; kaydet(u); break;
    case 'geri': git(u, 'menu'); break;
    case 'sol': u.sayfa = Math.max(0, u.sayfa - 1); break;
    case 'sag': u.sayfa = Math.min(2, u.sayfa + 1); break;
    case 'bolum': bolumBaslat(u, b.n); break;
    case 'al': {
      const Y = O.YUKSELTMELER[b.ad], sev = k.yuk[b.ad];
      if (sev < Y.en && k.para >= Y.fiyat[sev]) { k.para -= Y.fiyat[sev]; k.yuk[b.ad]++; kaydet(u); ses(u, 'bonus'); u.uyari = { metin: Y.ad + ' alındı!', t: 0 }; }
      break;
    }
    case 'duraklat': git(u, 'duraklat'); break;
    case 'devam': git(u, 'oyun'); break;
    case 'yeniden': case 'tekrar': bolumBaslat(u, u.o.b.n); break;
    case 'ag': O.agAt(u.o); break;
    case 'bal': O.balSec(u.o); break;
    case 'harita':
      if (u.ekran === 'son' && u.son.kazandi) { u.sayfa = Math.min(2, Math.floor((Math.min(k.acik, 30) - 1) / 10)); gecisReklami(u).then(() => git(u, 'harita')); }
      else { u.sayfa = Math.floor((u.o.b.n - 1) / 10); git(u, 'harita'); }
      break;
    case 'sonraki': { const n = u.son.n + 1; gecisReklami(u).then(() => bolumBaslat(u, n)); break; }
    case 'ikikat':
      reklamIzle(u).then(ok => { if (ok && !u.son.ikiKat) { u.son.ikiKat = true; k.para += u.son.para; u.son.para *= 2; kaydet(u); ses(u, 'bonus'); } });
      break;
    case 'reklamDevam':
      reklamIzle(u).then(ok => { if (ok && !u.son.devamEtti) { k.para -= u.son.para; O.devamEt(u.o); u.o.bittiT = 0; u.son = null; git(u, 'oyun'); } });
      break;
  }
}

function bolumBitti(u) {
  const o = u.o, k = u.k, n = o.b.n;
  k.oynanan++;
  if (o.bitti === 'kazandi') {
    const yeni = !k.yildiz[n];
    k.yildiz[n] = Math.max(k.yildiz[n] || 0, o.yildiz);
    if (n >= k.acik) k.acik = Math.min(O.BOLUM_SAYISI, n + 1);
    k.para += o.para;
    u.son = { kazandi: true, n, yildiz: o.yildiz, para: o.para, ikiKat: false, yeni, bitirdi: n === O.BOLUM_SAYISI };
  } else {
    const para = Math.floor(o.para / 2); // kaybedince de biraz altın kalır
    k.para += para;
    u.son = { kazandi: false, n, para, devamEtti: o.devamEtti };
  }
  kaydet(u);
  git(u, 'son');
}

export function guncelle(u, dt) {
  u.t += dt; u.ekranT += dt;
  if (u.uyari) { u.uyari.t += dt; if (u.uyari.t > 1.6) u.uyari = null; }
  if (u.ekran === 'oyun' && u.o) {
    O.guncelle(u.o, Math.min(dt, 0.05));
    for (const ol of u.o.olaylar) ses(u, ol);
    u.o.olaylar.length = 0;
    if (u.o.bitti) { u.o.bittiT = (u.o.bittiT || 0) + dt; if (u.o.bittiT > 1.2) bolumBitti(u); }
  } else if (u.o && (u.ekran === 'son')) {
    O.guncelle(u.o, dt); u.o.olaylar.length = 0;
  }
}

// Telefonun geri tuşu
export function geriTusu(u) {
  if (u.bekliyor) return true;
  switch (u.ekran) {
    case 'oyun': git(u, 'duraklat'); return true;
    case 'duraklat': git(u, 'oyun'); return true;
    case 'harita': case 'dukkan': git(u, 'menu'); return true;
    case 'bilgi': git(u, u.sonrakiEkran || 'menu'); return true;
    case 'son': git(u, 'harita'); return true;
    default: return false; // menüdeyken uygulama kapanır
  }
}
export function arkaPlanaGitti(u) { if (u.ekran === 'oyun') git(u, 'duraklat'); bitir(u); }
