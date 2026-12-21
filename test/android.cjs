// Emülatörde gerçek uygulamayı dener: açılış, menü, ava çıkma, atış, yakalama, geri tuşu, kaydın kalıcılığı.
const { _android } = require('playwright'); const { execSync } = require('child_process'); const fs = require('fs');
const PKG = 'com.oltaustasi.app', sh = c => execSync(`adb shell ${JSON.stringify(c)}`).toString(), bekle = ms => new Promise(r => setTimeout(r, ms));
const cek = n => fs.writeFileSync(`cikti/${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 1e8 }));
const ok = (k, m) => { console.log(k ? 'TAMAM' : 'BASARISIZ', m); if (!k) process.exitCode = 1; };
(async () => {
  fs.mkdirSync('cikti', { recursive: true });
  let d;
  const ac = async () => {
    sh(`am start -W -n ${PKG}/.MainActivity`); await bekle(9000);
    console.log('uygulama çalışıyor mu (pid):', (() => { try { return sh(`pidof ${PKG}`).trim(); } catch (e) { return 'YOK'; } })());
    try { cek('0-acilis'); } catch (e) { console.log('ekran alınamadı', e.message); }
    for (let k = 0; k < 6 && !d; k++) { try { [d] = await _android.devices(); } catch (e) { console.log('cihaz bekleniyor', e.message.slice(0, 80)); await bekle(5000); } }
    if (!d) throw new Error('playwright cihaza bağlanamadı');
    d.setDefaultTimeout(60000);
    for (let k = 0; k < 10; k++) {
      for (const w of d.webViews().filter(w => w.pkg() === PKG)) { try { const pg = await w.page(); if (await pg.evaluate(() => !!window.__G)) return pg; } catch (e) { } }
      await bekle(2000);
    }
    throw new Error('oyun sayfası bulunamadı');
  };
  sh('settings put secure immersive_mode_confirmations confirmed');
  let p = await ac();
  ok(await p.evaluate(() => window.__G.mode === 'menu'), 'oyun açıldı, ana menü görünüyor');
  ok(await p.evaluate(() => document.fonts.check('800 20px "Baloo 2"')), 'yazı tipi internetsiz yüklendi');
  const boyut = sh('wm size'); console.log('ekran', boyut.trim());
  await bekle(1500); cek('1-menu');
  // gerçek dokunuş: Oyna düğmesi
  const r = await p.evaluate(() => { const b = document.getElementById('btnPlay').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: innerWidth, h: innerHeight, dpr: devicePixelRatio }; });
  const [, ew, eh] = boyut.match(/(\d+)x(\d+)/).map(Number); const W = Math.max(ew, eh), Hh = Math.min(ew, eh);
  sh(`input tap ${Math.round(r.x * W / r.w)} ${Math.round(r.y * Hh / r.h)}`); await bekle(1500);
  ok(await p.evaluate(() => document.getElementById('sChar').classList.contains('on')), 'Oyna düğmesi gerçek dokunuşla çalışıyor'); cek('2-balikci');
  sh('input keyevent 4'); await bekle(1000);
  ok(await p.evaluate(() => document.getElementById('sMenu').classList.contains('on')), 'geri tuşu menüye döndürdü');
  await p.evaluate(() => { document.getElementById('btnPlay').click(); document.querySelector('[data-sel="mira"]').click(); });
  await bekle(500); await p.evaluate(() => { document.querySelector('[data-s="kayalik"]').click(); document.querySelector('[data-b="maket"]').click(); document.getElementById('btnStart').click(); });
  await bekle(1500); ok(await p.evaluate(() => window.__G.mode === 'play'), 'av başladı');
  // gerçek dokunuşla atış
  sh(`input swipe ${W >> 1} ${Hh >> 1} ${W >> 1} ${Hh >> 1} 1500`); await bekle(4000);
  ok(await p.evaluate(() => ['sink', 'fly'].includes(window.__G.st)), 'olta atıldı: ' + await p.evaluate(() => window.__G.st)); cek('3-atis');
  if (!(await p.evaluate(() => window.__G.lure))) { await p.evaluate(() => { const G = window.__G; G.lure = { x: 600, y: 330, moving: false, since: 9, still: 0, gone: false }; G.st = 'sink'; }); }
  // balığı yemin yanına getirip yakalat
  await p.evaluate(() => { const G = window.__G; const f = G.fish[0]; f.id = 'levrek'; f.w = 1.2; f.L = 80; f.x = G.lure.x; f.y = G.lure.y; f.st = 'bite'; G.biter = f; G.st = 'bite'; G.biteT = 99; G.biteMax = 99; G.jumpCD = 99; });
  sh(`input tap ${W >> 1} ${Hh >> 1}`); await bekle(400);
  ok(await p.evaluate(() => window.__G.st === 'fight'), 'vuruş dokunuşu balığı taktı');
  for (let i = 0; i < 60 && await p.evaluate(() => window.__G.st === 'fight'); i++) { await p.evaluate(() => { window.__G.jumpCD = 99; }); sh(`input swipe ${W >> 1} ${Hh >> 1} ${W >> 1} ${Hh >> 1} 900`); }
  await bekle(3500); cek('4-yakalama');
  ok(await p.evaluate(() => document.getElementById('mCatch').classList.contains('on')), 'balık yakalandı, kart açıldı');
  await p.evaluate(() => { const b = document.getElementById('cOk') || document.getElementById('cRel'); b && b.click(); });
  sh('input keyevent 4'); await bekle(800);
  ok(await p.evaluate(() => window.__G.paused), 'oyunda geri tuşu duraklattı'); cek('5-duraklat');
  await p.evaluate(() => { document.getElementById('pEnd').click(); });
  await bekle(800); const para = await p.evaluate(() => window.__G && JSON.parse(localStorage.getItem('oltaUstasi') || '{}').coins);
  console.log('jeton', para);
  sh(`am force-stop ${PKG}`); await bekle(1500);
  p = await ac(); await bekle(1500);
  const para2 = await p.evaluate(() => document.getElementById('menuCoin').textContent);
  ok(para2.startsWith(String(para)), 'kayıt kalıcı: ' + para2);
  cek('6-yeniden');
  process.exit();
})().catch(e => { console.log('HATA', e); process.exit(1); });
