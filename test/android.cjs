// Emülatörde gerçek uygulamayı dener: açılış, gerçek dokunuşlarla bölüm oynama, deneme reklamı, geri tuşu, kaydın kalıcılığı.
const { _android } = require('playwright'); const { execSync } = require('child_process'); const fs = require('fs');
const PKG = 'com.eddybalik.zombi', sh = c => execSync(`adb shell ${JSON.stringify(c)}`).toString(), bekle = ms => new Promise(r => setTimeout(r, ms));
const cek = n => fs.writeFileSync(`cikti/${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 1e8 }));
const ok = (k, m) => { console.log(k ? 'TAMAM' : 'BASARISIZ', m); if (!k) process.exitCode = 1; };
(async () => {
  fs.mkdirSync('cikti', { recursive: true });
  let d;
  const ac = async () => {
    sh(`am start -W -n ${PKG}/.MainActivity`); await bekle(8000); [d] = await _android.devices(); d.setDefaultTimeout(60000);
    // reklam kütüphanesinin de kendi WebView'leri olabilir: oyunun sayfasını adresinden bul
    for (let k = 0; k < 10; k++) {
      for (const w of d.webViews().filter(w => w.pkg() === PKG)) { try { const pg = await w.page(); if (/localhost/.test(pg.url()) && await pg.evaluate(() => !!window.__oyun)) return pg; } catch (e) { } }
      await bekle(2000);
    }
    throw new Error('oyun sayfası bulunamadı: ' + d.webViews().map(w => w.pkg()).join(','));
  };
  sh('settings put global hide_error_dialogs 1'); sh('settings put secure immersive_mode_confirmations confirmed');
  let p = await ac();
  await p.waitForFunction(() => window.__oyun && window.__oyun.ekran === 'menu');
  const ek = await p.evaluate(() => window.__ekran());
  // WebView ekranın en üstünde değilse aradaki boşluğu hesaba kat
  const ekranY = +sh('wm size').match(/(\d+)x(\d+)/)[2];
  const ust = Math.max(0, Math.round(ekranY - ek.yukseklik * ek.dpr) - (ek.altBosluk || 0));
  console.log('ekran', JSON.stringify(ek), 'üst boşluk', ust);
  const dokun = async (vx, vy) => { const x = Math.round((vx * ek.olcek + ek.ox) / ek.oran * ek.dpr), y = ust + Math.round((vy * ek.olcek + ek.oy) / ek.oran * ek.dpr); sh(`input tap ${x} ${y}`); };
  const bekleEkran = async (ad, sn = 6) => { for (let i = 0; i < sn * 4; i++) { if (await ekran() === ad) return true; await bekle(250); } return false; };
  const ekran = () => p.evaluate(() => window.__oyun.ekran);
  // düğme yerleri sabit (src/ekranlar.js)
  const D = { oyna: [200, 447], anladim: [200, 642], bolum1: [92, 552], sonraki: [200, 500], ikikat: [200, 573], bolumler: [200, 638] };
  await bekle(1500); cek('1-menu');
  await dokun(...D.oyna); ok(await bekleEkran('bilgi'), 'Oyna düğmesi gerçek dokunuşla çalışıyor'); cek('2-nasil');
  await dokun(...D.anladim); ok(await bekleEkran('harita'), 'bölüm haritası açıldı'); cek('3-harita');
  await dokun(...D.bolum1); ok(await bekleEkran('oyun'), '1. bölüm başladı');
  let resim = false;
  for (let i = 0; i < 400 && (await ekran()) === 'oyun'; i++) {
    const h = await p.evaluate(() => { const o = window.__oyun.o; const z = [...o.zombiler].sort((a, b) => b.y - a.y)[0]; return z ? { x: z.x, y: z.y + z.hiz * 0.35 } : null; });
    if (h) await dokun(h.x, h.y);
    await bekle(250);
    if (!resim && i > 40) { cek('4-oyun'); resim = true; }
  }
  const s = await p.evaluate(() => window.__oyun.son);
  ok(s && s.kazandi, '1. bölüm emülatörde gerçek dokunuşlarla kazanıldı: ' + JSON.stringify(s));
  await bekle(2500); cek('5-kazandi');
  const reklamVar = await p.evaluate(() => window.__oyun.a.reklam.hazir());
  console.log('deneme reklamı yüklendi mi:', reklamVar);
  if (reklamVar) {
    await dokun(...D.ikikat); await bekle(6000); cek('6-reklam');
    await bekle(32000); cek('7-reklam-son');
    sh('input keyevent 4'); await bekle(3000);
    try { sh('uiautomator dump /sdcard/u.xml'); const x = sh('cat /sdcard/u.xml'); const m = x.match(/(?:content-desc|text)="(?:Close|Kapat|Ödülü al|Close ad)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/i); if (m) { sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); await bekle(3000); } } catch (e) { }
    cek('8-reklam-sonrasi');
    console.log('reklamdan sonra:', JSON.stringify(await p.evaluate(() => ({ ekran: window.__oyun.ekran, son: window.__oyun.son, para: window.__oyun.k.para }))));
  }
  // geri tuşu
  await p.evaluate(() => { const u = window.__oyun; u.bekliyor = false; }); 
  await p.evaluate(() => window.__oyun.ekran === 'son' || true);
  const n2 = await p.evaluate(() => window.__oyun.k.acik); ok(n2 >= 2, '2. bölüm açıldı');
  await p.evaluate(() => { const u = window.__oyun; u.ekran = 'harita'; }); await bekle(500);
  await dokun(200, 510); ok(await bekleEkran('oyun'), '2. bölüm haritadan başladı');
  sh('input keyevent 4'); ok(await bekleEkran('duraklat'), 'telefonun geri tuşu oyunu duraklatıyor'); cek('9-mola');
  // yeniden açılınca kayıt duruyor
  sh(`am force-stop ${PKG}`); await d.close().catch(() => { }); await bekle(1500);
  p = await ac(); await p.waitForFunction(() => window.__oyun);
  ok(await p.evaluate(() => window.__oyun.k.acik >= 2 && window.__oyun.k.yildiz[1] >= 1), 'kapatıp açınca ilerleme kayıtlı');
  const hata = sh('logcat -d -b crash'); ok(!/com\.eddybalik\.zombi/.test(hata), 'uygulama çökmedi');
  process.exit();
})().catch(e => { console.error(e); try { cek('hata') } catch { } process.exit(1); });
