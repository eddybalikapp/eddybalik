# Simgeleri, açılış ekranlarını, mağaza görsellerini ve ekran görüntülerini üretir.
# Kullanım: python3 araclar/varliklar.py  (playwright + chromium gerekir)
import asyncio, os, sys
from playwright.async_api import async_playwright
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = 'file://' + os.path.join(KOK, 'www', 'index.html')
RES = os.path.join(KOK, 'android/app/src/main/res')
MAG = os.path.join(KOK, 'magaza')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

SIMGE_JS = r"""
async ([n, tur]) => {
 await document.fonts.ready;
 const C = window.__ciz, cn = document.createElement('canvas'); cn.width = cn.height = n; const g = cn.getContext('2d');
 const k = n / 512;
 g.save(); g.scale(k, k);
 if (tur !== 'on') {
  if (tur === 'yuvarlak') { g.beginPath(); g.arc(256, 256, 256, 0, 7); g.clip(); }
  else if (tur === 'kare') { g.beginPath(); g.roundRect(0, 0, 512, 512, 96); g.clip(); }
  const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, '#ffb56b'); s.addColorStop(.42, '#ffe2a8'); s.addColorStop(.43, '#1e94ad'); s.addColorStop(1, '#042a3a');
  g.fillStyle = s; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(380, 218, 54, Math.PI, 0); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(40 + i * 75, 240 + i * 30, 60, 3); }
 }
 // içerik güvenli alanı: ön katman için %66
 const sc = tur === 'on' ? .62 : 1; g.translate(256, 256); g.scale(sc, sc); g.translate(-256, -256);
 // sıçrama
 g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 18; i++) { const a = Math.PI + i / 17 * Math.PI; g.beginPath(); g.arc(250 + Math.cos(a) * 120, 228 + Math.sin(a) * 40 - Math.abs(Math.cos(a * 2)) * 30, 9 + (i % 3) * 4, 0, 7); g.fill(); }
 // olta ipi
 g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(512, 20); g.quadraticCurveTo(420, 60, 365, 165); g.stroke();
 // balık
 g.save(); g.translate(250, 200); g.rotate(-.55); C.drawFishW(g, 'levrek', 400, 1.2, .55); g.restore();
 g.restore();
 return cn.toDataURL('image/png');
}
"""

SPLASH_JS = r"""
async ([w, h]) => {
 await document.fonts.ready;
 const C = window.__ciz, cn = document.createElement('canvas'); cn.width = w; cn.height = h; const g = cn.getContext('2d');
 const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#0b3a52'); s.addColorStop(1, '#020c12'); g.fillStyle = s; g.fillRect(0, 0, w, h);
 const m = Math.min(w, h); g.save(); g.translate(w / 2, h / 2 - m * .08); g.rotate(-.35); C.drawFishW(g, 'levrek', m * .55, 1.2, .5); g.restore();
 g.textAlign = 'center'; g.font = `800 ${Math.round(m * .13)}px "Baloo 2"`; g.lineJoin = 'round'; g.lineWidth = m * .02; g.strokeStyle = '#063247';
 g.strokeText('Olta Ustası', w / 2, h / 2 + m * .28); g.fillStyle = '#ffb020'; g.fillText('Olta Ustası', w / 2, h / 2 + m * .28);
 return cn.toDataURL('image/png');
}
"""

async def kaydet(pg, js, arg, yol):
    import base64
    d = await pg.evaluate(js, arg)
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'wb').write(base64.b64decode(d.split(',')[1]))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}, device_scale_factor=2)
        await pg.goto(WWW); await pg.wait_for_timeout(1200)
        for d, n in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
            await kaydet(pg, SIMGE_JS, [n, 'kare'], f'{RES}/mipmap-{d}/ic_launcher.png')
            await kaydet(pg, SIMGE_JS, [n, 'yuvarlak'], f'{RES}/mipmap-{d}/ic_launcher_round.png')
            await kaydet(pg, SIMGE_JS, [int(n * 2.25), 'on'], f'{RES}/mipmap-{d}/ic_launcher_foreground.png')
        await kaydet(pg, SIMGE_JS, [512, 'tam'], f'{MAG}/simge-512.png')
        for d, (w, h) in [('mdpi', (480, 320)), ('hdpi', (800, 480)), ('xhdpi', (1280, 720)), ('xxhdpi', (1600, 960)), ('xxxhdpi', (1920, 1280))]:
            await kaydet(pg, SPLASH_JS, [w, h], f'{RES}/drawable-land-{d}/splash.png')
            await kaydet(pg, SPLASH_JS, [h, w], f'{RES}/drawable-port-{d}/splash.png')
        await kaydet(pg, SPLASH_JS, [480, 320], f'{RES}/drawable/splash.png')
        if '--ekran' in sys.argv:
            await ekranlar(pg)
            await tanitim(b)
        await b.close()

async def ekranlar(pg):
    E = lambda n: f'{MAG}/ekran-{n}.png'
    await pg.evaluate("localStorage.clear()")
    await pg.screenshot(path=E(1))
    await pg.click('#btnPlay'); await pg.wait_for_timeout(500); await pg.screenshot(path=E(2))
    await pg.click('[data-sel="mira"]'); await pg.wait_for_timeout(200)
    await pg.click('[data-s="kayalik"]'); await pg.click('[data-b="maket"]'); await pg.click('#btnStart'); await pg.wait_for_timeout(3500)
    await pg.evaluate("document.getElementById('toast').innerHTML=''")
    await pg.mouse.move(600, 300); await pg.mouse.down(); await pg.wait_for_timeout(650); await pg.mouse.up(); await pg.wait_for_timeout(1600)
    await pg.evaluate("""()=>{const G=__G;const f=G.fish[0];f.id='levrek';f.w=1.4;f.L=90;f.x=G.lure.x;f.y=G.lure.y;f.st='hooked';G.biter=f;G.st='fight';G.T=.62;G.over=0;G.slack=0;f.run=1.5;f.stam=.7;f.air=0;G.jumpCD=99;G.score=356;G.combo=2}""")
    await pg.mouse.down(); await pg.wait_for_timeout(900); await pg.evaluate("__G.T=.62;document.getElementById('toast').innerHTML=''"); await pg.screenshot(path=E(3)); await pg.mouse.up()
    await pg.evaluate("__G.mode='menu';document.getElementById('hud').classList.remove('on')"); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{MAG}/.arka.png'); await pg.evaluate("__G.mode='play';document.getElementById('hud').classList.add('on')")
    await pg.evaluate("""()=>{const G=__G,f=G.biter;f.y=250;f.run=1;f.air=1;f.vy=-330;f.vx=-40;f.shk=0;G.slow=.45;G.jumpCD=99}""")
    await pg.wait_for_timeout(520); await pg.evaluate("document.getElementById('toast').innerHTML=''"); await pg.screenshot(path=E(4))
    await pg.wait_for_timeout(1500)
    await pg.evaluate("""()=>{const G=__G,f=G.biter;f.air=0;G.slow=1;G.st='land';G.landT=0;G.lx=f.x;G.ly=f.y;G.netU=0}""")
    await pg.wait_for_timeout(1800); await pg.screenshot(path=E(5))
    await pg.wait_for_timeout(1500); await pg.click('#cOk'); await pg.wait_for_timeout(300)
    await pg.evaluate("""()=>{const G=__G;const f=G.fish[1];f.id='trakonya';f.w=.32;f.L=46;G.biter=f;G.st='land';G.landT=0;G.lx=400;G.ly=300}""")
    await pg.wait_for_timeout(2700); await pg.screenshot(path=E(6))
    await pg.click('#cq button >> nth=1'); await pg.wait_for_timeout(300); await pg.click('#cOk')
    await pg.evaluate("__G.time=0"); await pg.wait_for_timeout(400); await pg.click('#rMenu'); await pg.wait_for_timeout(300)
    await pg.click('#btnBook'); await pg.wait_for_timeout(300); await pg.click('[data-t="dz"]'); await pg.wait_for_timeout(500); await pg.screenshot(path=E(7))

async def tanitim(b):
    pg = await b.new_page(viewport={'width': 1024, 'height': 500})
    import base64
    b64 = lambda f: base64.b64encode(open(f,'rb').read()).decode()
    ek = 'data:image/png;base64,' + b64(E3())
    fB = 'data:font/woff2;base64,' + b64(f'{KOK}/www/baloo-2-latin-800-normal.woff2')
    fBx = 'data:font/woff2;base64,' + b64(f'{KOK}/www/baloo-2-latin-ext-800-normal.woff2')
    fN = 'data:font/woff2;base64,' + b64(f'{KOK}/www/nunito-latin-800-normal.woff2')
    fNx = 'data:font/woff2;base64,' + b64(f'{KOK}/www/nunito-latin-ext-800-normal.woff2')
    await pg.set_content(f"""<html><head><style>
    @font-face{{font-family:B;font-weight:800;src:url({fBx})}}
    @font-face{{font-family:B;font-weight:800;src:url({fB});unicode-range:U+0000-00FF}}
    @font-face{{font-family:N;font-weight:800;src:url({fNx})}}
    @font-face{{font-family:N;font-weight:800;src:url({fN});unicode-range:U+0000-00FF}}
    body{{margin:0;width:1024px;height:500px;overflow:hidden;background:url({ek}) center/cover;font-family:B}}
    .g{{position:absolute;inset:0;background:linear-gradient(90deg,rgba(2,16,26,.85),rgba(2,16,26,.35) 55%,rgba(2,16,26,0))}}
    h1{{position:absolute;left:48px;top:120px;margin:0;font-size:104px;line-height:.95;color:#fff;text-shadow:0 6px 0 #0a5d7a,0 12px 20px #0008}}
    h1 span{{color:#ffb020}}
    p{{position:absolute;left:52px;top:330px;margin:0;font:800 28px N,sans-serif;color:#e6f6f5;max-width:470px}}
    </style></head><body><div class=g></div><h1>Olta<br><span>Ustası</span></h1><p>Doğru yemi seç, zehirli balıkları tanı, efsane balığı yakala!</p></body></html>""")
    await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(500)
    await pg.screenshot(path=f'{MAG}/tanitim-1024x500.png'); os.remove(E3())

def E3(): return f'{MAG}/.arka.png'

asyncio.run(main())
