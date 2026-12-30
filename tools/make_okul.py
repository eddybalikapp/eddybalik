"""Eddy'nin Balık Okulu: Eddy (balıkçı, Erdinç'e benzer) + Palamut (Lüfer Palamut kadrosu) eğitici çizgi film.
Dikey 1080x1920, en fazla 3 dk (Shorts).

Kullanım:
  python3 tools/make_okul.py <spec.json> <cikti> --sahte [--kare]
  python3 tools/make_okul.py <spec.json> <cikti> --eddy eddy.wav --palamut palamut.wav [--kare]
eddy.wav / palamut.wav: o karakterin replikleri sırayla, aralarında boş satır (Gemini TTS tek kayıt).
Spec: {slug, ders, baslik, konu, kaynak, satirlar:[{kim: eddy|palamut, soz, gorsel?:{tip,...}}]}
gorsel.tip: kapak(baslik) takim(vurgu) samandira(mod durgun|vurus) dip(mod) makara(adim 1-4) dugum(sahne, ad)
            dugum_ozet dolasik yazi(deger) yemler karides fileto tasma guvenlik soru
Gorsel verilmeyen satır bir öncekini sürdürür.
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, "luferpalamut"))
import make_kaptan as MK
import gercek, dugumler  # noqa: F401 (düğüm sahneleri)
import kadro

W, H, FPS = 1080, 1920, 30
F, ease, pop = MK.F, MK.ease, MK.pop
ORANGE, YEL, WHITE, INK, RED, GREEN = MK.ORANGE, MK.YEL, MK.WHITE, MK.INK, MK.RED, MK.GREEN
BLUE = (30, 110, 200)
CX, CY, CW, CH = 60, 470, 960, 900          # görsel kart
SEA_Y = 1390
LINE = (40, 160, 70)
STEEL = (120, 128, 140)
PAPER = (246, 246, 249)

# ---------- arka plan ----------
_sky = MK.grad((120, 200, 240), (255, 214, 150), SEA_Y)
_sea = MK.grad((20, 170, 195), (0, 70, 110), H - SEA_Y)
BG = Image.fromarray(np.vstack([_sky, _sea]), "RGB")
_bd = ImageDraw.Draw(BG)
for cx_, cy_, r in ((180, 360, 40), (300, 340, 55), (420, 365, 38), (780, 250, 45), (880, 232, 60), (990, 255, 40)):
    _bd.ellipse([cx_ - r * 1.6, cy_ - r, cx_ + r * 1.6, cy_ + r], fill=(255, 255, 255))
# iskele (Eddy'nin durduğu yer)
_bd.rectangle([0, SEA_Y - 10, 560, SEA_Y + 36], fill=(150, 100, 60), outline=INK, width=5)
for x in range(30, 560, 120): _bd.rectangle([x, SEA_Y + 36, x + 30, H], fill=(120, 80, 48), outline=INK, width=4)
CARD_MASK = Image.new("L", (CW, CH), 0); ImageDraw.Draw(CARD_MASK).rounded_rectangle([0, 0, CW - 1, CH - 1], 36, fill=255)


def arka(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    for k in range(6):
        y = SEA_Y + 70 + k * 85
        pts = [(x, y + 9 * math.sin(x / 80 + t * 2 + k)) for x in range(-20, W + 40, 30)]
        d.line(pts, fill=(80, 205, 220), width=4)
    return img, d


# ---------- karttaki çizimler (kart koordinatı 960x900) ----------
def lbl(d, x, y, s, sz=56, fill=INK, bg=None, w="Black"):
    f = F(sz, w)
    if bg: MK.kutu_yazi(d, x, y, s, f, WHITE, bg, pad=22, r=22)
    else: d.text((x, y), s, font=f, fill=fill, anchor="mm")


def hook_icon(d, x, y, s=1.0, col=STEEL, w=10):
    """Basit iğne: göz üstte (x,y), kanca aşağıda."""
    S = lambda v: v * s; W_ = max(3, int(w * s))
    d.ellipse([x - S(16), y - S(16), x + S(16), y + S(16)], outline=col, width=W_)
    d.line([(x, y + S(16)), (x, y + S(220))], fill=col, width=W_)
    d.arc([x - S(110), y + S(140), x + S(10), y + S(290)], 0, 180, fill=col, width=W_)
    d.line([(x - S(110), y + S(215)), (x - S(110), y + S(160))], fill=col, width=W_)
    d.polygon([(x - S(110), y + S(130)), (x - S(124), y + S(170)), (x - S(96), y + S(170))], fill=col)


def rod_icon(d, x0, y0, x1, y1, w=14):
    d.line([(x0, y0), (x1, y1)], fill=(60, 50, 45), width=w)
    d.line([(x0, y0), (x0 + (x1 - x0) * .25, y0 + (y1 - y0) * .25)], fill=(30, 30, 30), width=w + 8)
    for k in (0.45, 0.65, 0.82, 0.95):
        gx, gy = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k
        d.ellipse([gx - 9, gy - 9, gx + 9, gy + 9], outline=STEEL, width=4)


def reel_icon(d, x, y, s=1.0, open_bail=False, fill=0.8, rot=0.0):
    S = lambda v: v * s
    d.rounded_rectangle([x - S(70), y - S(40), x + S(70), y + S(70)], S(24), fill=(70, 78, 92), outline=INK, width=6)  # gövde
    d.rectangle([x - S(40), y - S(170), x + S(40), y - S(40)], fill=(200, 205, 212), outline=INK, width=6)          # makara
    d.rectangle([x - S(34), y - S(160 - 120 * (1 - fill)), x + S(34), y - S(50)], fill=LINE)
    d.line([(x + S(70), y + S(10)), (x + S(150), y + S(10) + S(40) * math.sin(rot))], fill=INK, width=8)             # kol
    d.ellipse([x + S(135), y - S(5) + S(40) * math.sin(rot), x + S(165), y + S(25) + S(40) * math.sin(rot)], fill=ORANGE, outline=INK, width=4)
    if open_bail: d.arc([x - S(90), y - S(260), x + S(90), y - S(90)], 180, 360, fill=STEEL, width=8)
    else: d.arc([x - S(90), y - S(200), x + S(90), y - S(20)], 0, 180, fill=STEEL, width=8)
    d.line([(x, y + S(70)), (x, y + S(120))], fill=INK, width=12)  # ayak


def float_icon(d, x, y, s=1.0):
    S = lambda v: v * s
    d.line([(x, y - S(90)), (x, y + S(110))], fill=(60, 60, 60), width=max(3, int(6 * s)))
    d.ellipse([x - S(36), y - S(60), x + S(36), y + S(70)], fill=WHITE, outline=INK, width=5)
    d.chord([x - S(36), y - S(60), x + S(36), y + S(70)], 180, 360, fill=RED, outline=INK, width=5)


def sinker(d, x, y, s=1.0):
    S = lambda v: v * s
    d.polygon([(x, y - S(40)), (x + S(26), y + S(10)), (x, y + S(36)), (x - S(26), y + S(10))], fill=(120, 125, 135), outline=INK)


def shrimp(d, x, y, s=1.0, ang=0):
    S = lambda v: v * s
    for k in range(6):
        r = S(42 - k * 4); cx_ = x + S(k * 52); cy_ = y + S(8 * math.sin(k * .7))
        d.ellipse([cx_ - r, cy_ - r * .8, cx_ + r, cy_ + r * .8], fill=(245, 150, 120), outline=(170, 70, 60), width=4)
    d.polygon([(x - S(30), y), (x - S(95), y - S(40)), (x - S(95), y + S(40))], fill=(245, 150, 120), outline=(170, 70, 60))
    hx = x + S(300); d.ellipse([hx - S(50), y - S(42), hx + S(50), y + S(42)], fill=(245, 160, 130), outline=(170, 70, 60), width=4)
    d.ellipse([hx + S(18), y - S(22), hx + S(34), y - S(6)], fill=INK)
    for a in (-1, 1): d.line([(hx + S(40), y), (hx + S(190), y + a * S(70))], fill=(200, 90, 70), width=3)


def worm(d, x, y, s=1.0, t=0):
    pts = [(x + k * 14 * s, y + 22 * s * math.sin(k * .55 + t * 3)) for k in range(22)]
    d.line(pts, fill=(200, 80, 90), width=int(20 * s), joint="curve")


def mussel(d, x, y, s=1.0):
    S = lambda v: v * s
    d.ellipse([x - S(80), y - S(40), x + S(80), y + S(40)], fill=(40, 40, 70), outline=INK, width=5)
    d.ellipse([x - S(60), y - S(24), x + S(50), y + S(24)], fill=(240, 180, 90))


def crab(d, x, y, s=1.0, t=0):
    S = lambda v: v * s; R = (220, 90, 60); D = (150, 50, 35)
    for sd in (-1, 1):
        for j in range(3):  # bacaklar
            bx = x + sd * S(60); by = y + S(-10 + j * 22)
            d.line([(bx, by), (bx + sd * S(55), by + S(18) + S(6) * math.sin(t * 6 + j))], fill=D, width=int(S(10)))
        d.line([(x + sd * S(50), y - S(30)), (x + sd * S(95), y - S(85))], fill=D, width=int(S(12)))
        d.pieslice([x + sd * S(95) - S(30), y - S(115), x + sd * S(95) + S(30), y - S(55)], 30 if sd > 0 else 120, 330 if sd > 0 else 420, fill=R, outline=D, width=4)
    d.ellipse([x - S(75), y - S(50), x + S(75), y + S(45)], fill=R, outline=D, width=5)
    for sd in (-1, 1):
        d.line([(x + sd * S(18), y - S(45)), (x + sd * S(22), y - S(70))], fill=D, width=5)
        d.ellipse([x + sd * S(22) - S(9), y - S(80), x + sd * S(22) + S(9), y - S(62)], fill=INK)


def fishpiece(d, x, y, s=1.0):
    S = lambda v: v * s
    d.rounded_rectangle([x - S(90), y - S(55), x + S(90), y + S(55)], S(18), fill=(240, 205, 200), outline=INK, width=5)
    d.rounded_rectangle([x - S(90), y - S(55), x + S(90), y - S(15)], S(18), fill=(170, 185, 205), outline=INK, width=5)


# mırmır (Lithognathus mormyrus): gümüş gövde, koyu dikey çizgiler, sivri burun
kadro.FK.PAL["mirmir"] = dict(body=(200, 205, 214), back=(150, 158, 172), belly=(240, 242, 246), fin=(170, 172, 180))
kadro.FK.SHAPE["mirmir"] = (210, 0.95)


kadro.FK.PAL["kefal"] = dict(body=(185, 192, 200), back=(110, 120, 135), belly=(235, 238, 242), fin=(150, 155, 165))
kadro.FK.SHAPE["kefal"] = (230, 0.8)


def bread(d, x, y, r):
    d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=(250, 240, 215), outline=(200, 170, 120), width=3)


def mirmir(d, x, y, s, t, face=1, acik=0.0):
    kadro.FK.fish(d, "mirmir", x, y, s, t, face, False, "normal", acik=acik)
    s2 = s * kadro.FK.BUYUK
    for k in range(9):  # dikey çizgiler
        px = x + face * (-150 + 34 * k) * s2
        h = 62 * s2 * math.sin(math.pi * (k + 1) / 10) ** 0.6
        d.line([(px, y - h), (px, y + h * 0.8)], fill=(55, 60, 75), width=max(2, int(7 * s2)))


_FOTO = {}
TAKIM = ["KAMIŞ", "MAKİNE", "MİSİNA", "İĞNE", "KURŞUN", "ŞAMANDIRA"]


def kart(g, tt, k, kim):
    """Kart görseli -> (RGB 960x900). g: gorsel dict, k: satır içindeki süre (sn)."""
    tip = g.get("tip", "soru")
    if tip == "dugum":
        img = Image.new("RGB", (W, H)); gercek.sahne(img, g["sahne"], min(k, 2.6) if k < 2.6 else 2.6)
        c = img.crop((CX, CY, CX + CW, CY + CH)); d = ImageDraw.Draw(c)
        lbl(d, CW / 2, 70, g.get("ad", ""), 52, bg=ORANGE)
        return c
    c = Image.new("RGB", (CW, CH), PAPER); d = ImageDraw.Draw(c)
    if tip == "kapak":
        lbl(d, CW / 2, 150, g.get("rozet") or f"DERS {g.get('ders', 1)}", 110, bg=ORANGE)
        for n, l in enumerate(g.get("baslik", "").split("\n")): lbl(d, CW / 2, 360 + n * 120, l.upper(), 92)
        if g.get("rozet") == "MIRMIR": mirmir(d, CW / 2 + 40 * math.sin(tt * 1.5), 690, 1.0, tt, 1)
        else: kadro.ciz(d, "palamut", CW / 2 + 40 * math.sin(tt * 1.5), 700, 0.9, tt, 1 if math.cos(tt * 1.5) > 0 else -1, acik=0.2)
    elif tip == "takim":
        vur = g.get("vurgu", [])
        for i, ad in enumerate(TAKIM):
            col, row = i % 3, i // 3; x0, y0 = 20 + col * 310, 30 + row * 430
            on = i in vur; sc = pop((k - 0.25 * vur.index(i)) / 0.35) if on else 1.0
            d.rounded_rectangle([x0, y0, x0 + 300, y0 + 410], 30, fill=WHITE if on else (226, 228, 234), outline=ORANGE if on else (200, 200, 210), width=10 if on else 4)
            mx, my = x0 + 150, y0 + 175
            if i == 0: rod_icon(d, x0 + 50, y0 + 320, x0 + 260, y0 + 50)
            elif i == 1: reel_icon(d, mx - 20, my + 60, 0.75, rot=tt * 6 if on else 0)
            elif i == 2:
                d.ellipse([mx - 90, my - 90, mx + 90, my + 90], fill=LINE, outline=INK, width=6); d.ellipse([mx - 30, my - 30, mx + 30, my + 30], fill=WHITE, outline=INK, width=5)
            elif i == 3: hook_icon(d, mx + 40, my - 130, 0.95)
            elif i == 4: sinker(d, mx, my, 2.2)
            elif i == 5: float_icon(d, mx, my, 1.4)
            lbl(d, mx, y0 + 355, ad, int(46 * sc), fill=INK if on else (150, 150, 160))
    elif tip in ("samandira", "dip"):
        su = 250 if tip == "samandira" else 140
        d.rectangle([0, su, CW, CH], fill=(120, 200, 225))
        for x in range(0, CW, 60): d.arc([x, su - 14, x + 60, su + 14], 0, 180, fill=WHITE, width=4)
        if tip == "samandira":
            vur = g.get("mod") == "vurus"; dip_ = 0
            if vur: dip_ = 120 * ease((k - 0.4) / 0.3) + 10 * math.sin(tt * 18) * (k > 0.4)
            fx, fy = 480, su + 6 * math.sin(tt * 2.5) + dip_
            d.line([(fx, fy - 90), (330, -20)], fill=(70, 70, 70), width=3)
            d.line([(fx, fy + 110), (fx, 700)], fill=(70, 70, 70), width=3)
            sinker(d, fx, 640, 0.8); hook_icon(d, fx + 10, 700, 0.55, w=8)
            if g.get("yem") == "ekmek": bread(d, fx - 50, 862, 22)
            else: shrimp(d, fx - 115, 852, 0.3)
            if not vur:
                d.line([(800, su + 20), (800, 690)], fill=ORANGE, width=8)
                d.polygon([(800, 700), (780, 660), (820, 660)], fill=ORANGE); d.polygon([(800, su + 10), (780, su + 50), (820, su + 50)], fill=ORANGE)
                d.text((800, 460), "DERİNLİK", font=F(40), fill=INK, anchor="mm", stroke_width=6, stroke_fill=WHITE)
                kadro.ciz(d, "hamsi", 200 + 60 * math.sin(tt), 540, 0.45, tt, 1, acik=0.1)
            else:
                if k > 0.4:
                    for i in range(8):
                        a = i * math.pi / 4; r1 = 60 + 40 * ease((k - 0.4) / 0.4)
                        d.line([(fx + 50 * math.cos(a), su + 30 * math.sin(a)), (fx + r1 * math.cos(a), su + r1 * .6 * math.sin(a))], fill=WHITE, width=7)
                    lbl(d, 480, 120, "VURUŞ!", int(110 * pop((k - 0.4) / 0.3)), fill=RED)
            float_icon(d, fx, fy, 1.1)
        else:
            vur = g.get("mod") == "vurus"
            d.rectangle([0, 760, CW, CH], fill=(214, 190, 140))
            for x in range(20, CW, 70): d.ellipse([x, 790 + (x % 3) * 20, x + 14, 804 + (x % 3) * 20], fill=(180, 150, 100))
            shake = 14 * math.sin(tt * 30) if vur and k > 0.3 else 0
            tipx, tipy = 120 + shake, 60
            d.line([(-40, 260), (tipx, tipy)], fill=(60, 50, 45), width=16)
            d.ellipse([tipx - 14, tipy - 14, tipx + 14, tipy + 14], fill=RED if vur else ORANGE, outline=INK, width=4)
            d.line([(tipx, tipy), (720, 740)], fill=(70, 70, 70), width=4)
            sinker(d, 730, 745, 1.1)
            for n, (ax, ay) in enumerate(((590, 590),) if g.get("tek") else ((470, 430), (590, 590))):
                bx_ = ax - 170
                d.line([(ax, ay), (bx_, ay + 40)], fill=(70, 70, 70), width=3)
                hook_icon(d, bx_, ay + 40, 0.6, w=8); fishpiece(d, bx_ - 35, ay + 175, 0.55)
            kadro.ciz(d, "istavrit", 260 + 40 * math.sin(tt * .8), 420, 0.5, tt, 1, acik=0.1)
            if vur and k > 0.3: lbl(d, 560, 70, "UÇ TİTRİYOR!", 70, fill=RED)
            elif not vur: lbl(d, 600, 70, "KURŞUN DİPTE", 62)
    elif tip == "foto":
        # gerçek fotoğraf (tools/assets/foto/), yavaş yakınlaşma + kredi satırı
        ph = _FOTO.get(g["dosya"])
        if ph is None:
            ph = _FOTO[g["dosya"]] = Image.open(os.path.join(HERE, "assets", "foto", g["dosya"])).convert("RGB")
        z = 1.0 + 0.08 * min(1.0, k / 6.0)
        if g.get("sigdir"):  # geniş fotoğraf: kırpmadan sığdır, kenarlar fotoğrafın zemin rengi
            bgc = ph.getpixel((5, 5)); d.rectangle([0, 0, CW, CH - 150], fill=bgc)
            sc = min(CW / ph.width, (CH - 150) / ph.height) * z
            im = ph.resize((int(ph.width * sc), int(ph.height * sc)), Image.BILINEAR)
            if im.width > CW: im = im.crop(((im.width - CW) // 2, 0, (im.width - CW) // 2 + CW, im.height))
            c.paste(im, ((CW - im.width) // 2, (CH - 150 - im.height) // 2))
        else:
            sc = max(CW / ph.width, (CH - 150) / ph.height) * z
            im = ph.resize((int(ph.width * sc), int(ph.height * sc)), Image.BILINEAR)
            ox, oy = (im.width - CW) // 2, (im.height - (CH - 150)) // 2
            c.paste(im.crop((ox, oy, ox + CW, oy + CH - 150)), (0, 0))
        d.rectangle([0, CH - 150, CW, CH], fill=INK)
        lbl(d, CW / 2, CH - 95, g.get("yazi", ""), 52, fill=WHITE)
        d.text((CW / 2, CH - 35), "Fotoğraf: " + g.get("kredi", ""), font=F(26, "SemiBold"), fill=(190, 200, 215), anchor="mm")
        lbl(d, 120, 50, "GERÇEK", 34, bg=RED)
    elif tip == "capari":
        glow = g.get("mod") == "gece"
        d.rectangle([0, 0, CW, CH], fill=(20, 40, 80) if glow else (120, 200, 225))
        sway = 30 * math.sin(tt * 1.6)
        top, bot = 40, 700
        d.line([(480 + sway * 0.3, top), (480 + sway, bot)], fill=(230, 230, 230) if glow else (70, 70, 70), width=4)
        cols = [(255, 120, 170), (120, 255, 170), (255, 230, 90), (130, 200, 255), (255, 150, 90), (200, 140, 255)]
        for n in range(6):
            f = (n + 1) / 7; x0 = 480 + sway * (0.3 + 0.7 * f); y0 = top + (bot - top) * f
            sd = 1 if n % 2 == 0 else -1
            x1 = x0 + sd * 110; y1 = y0 + 30
            d.line([(x0, y0), (x1, y1)], fill=(230, 230, 230) if glow else (70, 70, 70), width=3)
            col = cols[n]
            if glow:
                for r in (40, 28):
                    d.ellipse([x1 - r, y1 - r, x1 + r, y1 + r], fill=tuple(int(c_ * (0.35 if r == 40 else 0.6)) for c_ in col))
            d.ellipse([x1 - 13, y1 - 13, x1 + 13, y1 + 13], fill=col, outline=INK, width=3)
            for j in range(4):  # tüy
                d.line([(x1, y1 + 10), (x1 + sd * (8 + j * 6), y1 + 60 + 6 * math.sin(tt * 5 + j))], fill=col, width=5)
            hook_icon(d, x1, y1 + 10, 0.3, col=(200, 200, 210), w=6)
        sinker(d, 480 + sway, bot + 50, 1.3)
        if not glow:
            kadro.ciz(d, "istavrit", 790 + 30 * math.sin(tt), 300, 0.5, tt, -1, acik=0.2)
        lbl(d, CW / 2, 840, g.get("yazi", "ÇAPARİ"), 58, bg=BLUE if not glow else ORANGE)
    elif tip == "ekmek":
        # ufalanmış ekmek suya atılır, kefaller toplanır
        d.rectangle([0, 0, CW, 140], fill=(200, 230, 245)); d.rectangle([0, 140, CW, CH], fill=(120, 200, 225))
        for x in range(0, CW, 60): d.arc([x, 126, x + 60, 154], 0, 180, fill=WHITE, width=4)
        rng = np.random.default_rng(7)
        for n in range(26):
            st = n * 0.09; kk = max(0.0, k - st)
            if kk <= 0: continue
            x0 = 300 + rng.random() * 360; y0 = 145 + min(1.0, kk / 3.0) * (380 + rng.random() * 200)
            bread(d, x0 + 12 * math.sin(tt * 2 + n), y0, 9 + rng.random() * 8)
        n_f = 0 if g.get("cok") is None else 0
        for j in range(4 if not g.get("az") else 2):
            gx = [130, 820, 200, 760][j]; gy = [520, 470, 700, 680][j]
            come = ease((k - 0.6 - 0.3 * j) / 1.5)
            x = gx + (480 - gx) * 0.55 * come
            kadro.FK.fish(d, "kefal", x, gy, 0.55, tt + j, 1 if gx < 480 else -1, False, "normal", acik=0.3)
        if g.get("uyari"):
            lbl(d, CW / 2, 830, g["uyari"], 56, bg=RED)
        else:
            lbl(d, CW / 2, 830, g.get("yazi", "ÖNCE EKMEK UFALA"), 56, bg=BLUE)
    elif tip == "suni":
        # spin: maket balık (minnow) + silikon (paddletail), sarım hareketi
        d.rectangle([0, 0, CW, CH], fill=(120, 200, 225))
        sw = math.sin(tt * 6)
        # maket balık
        mx, my = 330 + 30 * math.sin(tt * 1.5), 300
        d.ellipse([mx - 170, my - 60, mx + 150, my + 60], fill=(200, 210, 225), outline=INK, width=6)
        d.polygon([(mx - 160, my), (mx - 240, my - 50 + 10 * sw), (mx - 240, my + 50 + 10 * sw)], fill=(200, 210, 225), outline=INK)
        d.chord([mx - 170, my - 60, mx + 150, my + 60], 180, 360, fill=(40, 90, 150), outline=INK, width=6)
        d.ellipse([mx + 70, my - 22, mx + 106, my + 14], fill=YEL, outline=INK, width=4); d.ellipse([mx + 82, my - 10, mx + 96, my + 4], fill=INK)
        d.polygon([(mx + 145, my + 10), (mx + 230, my + 50), (mx + 140, my + 40)], fill=(230, 235, 240), outline=INK)
        for hx in (mx - 60, mx + 40):
            d.line([(hx, my + 60), (hx, my + 100)], fill=STEEL, width=5); d.arc([hx - 22, my + 90, hx + 22, my + 130], 0, 180, fill=STEEL, width=5)
        d.line([(mx + 230, my + 45), (CW, my - 30)], fill=(70, 70, 70), width=3)
        lbl(d, 330, 470, "MAKET BALIK", 48, bg=BLUE)
        # silikon
        sx, sy = 520 + 30 * math.sin(tt * 1.5 + 1), 640
        pts = [(sx + k * 30, sy + 14 * math.sin(k * 0.6 + tt * 8) * (k / 8)) for k in range(9)]
        d.line(pts, fill=(250, 250, 250), width=58, joint="curve"); d.line(pts, fill=(255, 140, 160), width=12, joint="curve")
        d.ellipse([sx + 225, sy - 45 + 20 * sw, sx + 305, sy + 45 + 20 * sw], fill=(250, 250, 250), outline=INK, width=4)
        d.ellipse([sx - 40, sy - 34, sx + 26, sy + 34], fill=(120, 125, 135), outline=INK, width=4)
        d.line([(sx - 40, sy), (0, sy - 80)], fill=(70, 70, 70), width=3)
        lbl(d, 520, 790, "SİLİKON", 48, bg=BLUE)
        lbl(d, CW / 2, 70, g.get("yazi", "SPİN"), 60, fill=INK)
    elif tip == "mirmir":
        d.rectangle([0, 0, CW, CH], fill=(120, 200, 225))
        d.rectangle([0, 640, CW, CH], fill=(214, 190, 140))
        for x in range(10, CW, 60): d.ellipse([x, 680 + (x % 4) * 30, x + 14, 694 + (x % 4) * 30], fill=(180, 150, 100))
        for n in range(4):  # deniz çayırı
            bx = 80 + n * 260
            for j in range(3): d.line([(bx + j * 14, 650), (bx + j * 14 + 20 * math.sin(tt * 1.5 + j), 470 + j * 30)], fill=(60, 150, 80), width=8)
        worm(d, 560, 640, 0.7, tt)
        dip_ = 25 * max(0, math.sin(tt * 2))
        mirmir(d, 430, 470 + dip_, 1.25, tt, 1, 0.3 * (dip_ > 15))
        if g.get("sürü") or g.get("suru"):
            mirmir(d, 230, 260, 0.7, tt + 1, 1); mirmir(d, 700, 220, 0.6, tt + 2, -1)
        lbl(d, CW / 2, 820, g.get("yazi", "MIRMIR"), 64, bg=BLUE)
    elif tip == "makara":
        a = g.get("adim", 1)
        reel_icon(d, 330, 560, 1.7, open_bail=(a == 1), fill=[0.15, 0.25, 0.55, 0.9][a - 1], rot=tt * 6 if a >= 3 else 0)
        if a == 1:
            rod_icon(d, 330, 620, 930, 160); d.line([(330, 310), (600, 410), (930, 160)], fill=LINE, width=5)
            lbl(d, 640, 820, "İLK HALKADAN GEÇİR", 50, bg=BLUE)
        elif a == 2:
            sx, sy = 760, 650
            d.ellipse([sx - 150, sy - 70, sx + 150, sy + 70], fill=LINE, outline=INK, width=6); d.ellipse([sx - 50, sy - 24, sx + 50, sy + 24], fill=WHITE, outline=INK, width=5)
            ang = -tt * 3
            d.arc([sx - 200, sy - 120, sx + 200, sy + 120], math.degrees(ang) % 360, (math.degrees(ang) + 260) % 360, fill=ORANGE, width=12)
            hx_, hy_ = sx + 200 * math.cos(ang), sy + 120 * math.sin(ang)
            d.ellipse([hx_ - 18, hy_ - 18, hx_ + 18, hy_ + 18], fill=ORANGE)
            d.line([(330, 330), (sx - 60, sy - 40)], fill=LINE, width=5)
            lbl(d, 640, 820, "SAAT YÖNÜNÜN TERSİNE", 50, bg=BLUE); lbl(d, 760, 450, "TEL KOL KAPALI", 40, fill=INK)
        elif a == 3:
            d.line([(330, 330), (900, 640)], fill=LINE, width=5)
            for sg in (-1, 1): d.rounded_rectangle([680 - 50, 520 + sg * 40 - 26, 680 + 50, 520 + sg * 40 + 26], 22, fill=(250, 200, 160), outline=INK, width=5)
            lbl(d, 640, 820, "HAFİF GERGİN SAR", 50, bg=BLUE)
        else:
            # makara kesiti: dolu seviye + 3 mm boşluk
            x0, y0 = 600, 180
            d.rectangle([x0, y0, x0 + 300, y0 + 40], fill=(200, 205, 212), outline=INK, width=6)
            d.rectangle([x0, y0 + 360, x0 + 300, y0 + 400], fill=(200, 205, 212), outline=INK, width=6)
            d.rectangle([x0 + 60, y0 + 40, x0 + 240, y0 + 360], fill=(200, 205, 212), outline=INK, width=4)
            lv = ease(k / 2.0)
            for yy in (y0 + 40, y0 + 360 - 1):
                pass
            d.rectangle([x0 + 30, y0 + 40, x0 + 270, y0 + 40 + 60 * (1 - lv) + 30], fill=PAPER)
            d.rectangle([x0 + 20, y0 + 40 + 60 * (1 - lv) + 30, x0 + 280, y0 + 360], fill=LINE, outline=INK, width=4)
            d.rectangle([x0 + 60, y0 + 40, x0 + 240, y0 + 360], outline=INK, width=4)
            d.line([(x0 + 300, y0 + 40), (x0 + 300, y0 + 70 + 60 * (1 - lv))], fill=RED, width=8)
            lbl(d, x0 + 150, y0 - 60, "≈ 3 mm BOŞ", 54, fill=RED)
            lbl(d, 480, 820, "AĞZINA KADAR DOLDURMA", 50, bg=BLUE)
    elif tip == "dolasik":
        rng = np.random.default_rng(3); n = int(10 + 60 * ease(k / 1.5))
        pts = [(480 + 220 * math.sin(i * 1.7 + rng.random()) * math.cos(i * .3), 430 + 200 * math.sin(i * 2.3 + rng.random())) for i in range(n)]
        if len(pts) > 2: d.line(MK_smooth(pts), fill=LINE, width=7, joint="curve")
        lbl(d, 480, 790, "KUŞ YUVASI!", int(100 * pop(k / 0.4)), fill=RED)
    elif tip == "yazi":
        lines = g.get("deger", "?").split("\n"); fs = 110
        while fs > 40 and max(d.textlength(l, font=F(fs)) for l in lines) > 860: fs -= 4
        sc = pop(k / 0.35)
        for n, l in enumerate(lines):
            lbl(d, CW / 2, CH / 2 - (len(lines) - 1) * fs * 0.65 + n * fs * 1.3, l, int(fs * sc), fill=ORANGE if n == 0 else INK)
    elif tip == "dugum_ozet":
        for n, (ad, ne) in enumerate((("KLİNÇ", "iğne · fırdöndü · suni yem"), ("PALOMAR", "sağlam ve kolay"), ("ÇİFT UNİ", "iki misinayı birleştirir"))):
            y = 140 + n * 260; sc = pop((k - n * 0.4) / 0.35) if k > n * 0.4 else 0
            if sc <= 0: continue
            d.rounded_rectangle([60, y - 100, 900, y + 100], 30, fill=WHITE, outline=ORANGE, width=8)
            lbl(d, 150, y, str(n + 1), 110, fill=ORANGE)
            lbl(d, 540, y - 30, ad, int(80 * sc)); lbl(d, 540, y + 50, ne, 40, fill=(90, 95, 110), w="Bold")
    elif tip == "yemler":
        ADLAR = {"karides": ("KARİDES", 0), "balik": ("BALIK PARÇASI", 1), "midye": ("MİDYE", 2), "kurt": ("DENİZ KURDU", 3), "yengec": ("YENGEÇ", 4)}
        sec = [ADLAR[x] for x in g.get("liste", ["karides", "balik", "midye", "kurt"])]
        for i, (ad, fn) in enumerate(sec):
            col, row = i % 2, i // 2; x0, y0 = 30 + col * 460, 30 + row * 430
            on = k > i * 0.6
            d.rounded_rectangle([x0, y0, x0 + 440, y0 + 410], 30, fill=WHITE if on else (226, 228, 234), outline=ORANGE if on else (200, 200, 210), width=8)
            mx, my = x0 + 220, y0 + 180
            if fn == 0: shrimp(d, mx - 150, my, 0.65)
            elif fn == 1: fishpiece(d, mx, my, 1.2)
            elif fn == 2: mussel(d, mx, my, 1.3)
            elif fn == 4: crab(d, mx, my, 1.0, tt)
            else: worm(d, mx - 150, my, 1.0, tt)
            lbl(d, mx, y0 + 350, ad, 46, fill=INK if on else (150, 150, 160))
    elif tip == "karides":
        prog = ease(k / 2.0)
        shrimp(d, 200, 470, 1.1)
        hook_icon(d, 760, 120, 1.5, w=12)
        # iğne etin içinde (kuyruktan girer): iğnenin alt kısmını karides üstüne çiz
        d.line([(120, 470), (120 + 420 * prog, 470)], fill=(110, 116, 128), width=10)
        lbl(d, 480, 760, "KUYRUKTAN TAK", 64, bg=BLUE); lbl(d, 480, 850, "iğne etin içinde ilerlesin", 40, fill=INK, w="Bold")
    elif tip == "fileto":
        hook_icon(d, 560, 90, 1.6, w=12)
        fishpiece(d, 420, 440, 2.0)
        d.line([(400, 330), (400, 560)], fill=(110, 116, 128), width=10)
        d.line([(560, 160), (560, 330)], fill=STEEL, width=12)
        lbl(d, 230, 270, "DERİ", 54, fill=BLUE); d.line([(260, 300), (330, 350)], fill=BLUE, width=6)
        lbl(d, 480, 760, "DERİSİ KALSIN", 64, bg=BLUE); lbl(d, 480, 850, "iğneye kolay geçecek boyutta kes", 40, fill=INK, w="Bold")
    elif tip == "tasma":
        up = ease(k / 0.5)
        ang = math.radians(25 + 40 * up)
        bx, by = 200, 780
        tx_, ty_ = bx + 700 * math.cos(ang), by - 700 * math.sin(ang)
        d.line([(bx, by), (tx_, ty_)], fill=(60, 50, 45), width=18)
        d.line([(tx_, ty_), (900, 860)], fill=(70, 70, 70), width=4)
        for i in range(3):
            ay = 520 - i * 90
            d.line([(760, ay + 60), (760, ay - 20)], fill=ORANGE, width=14); d.polygon([(760, ay - 50), (730, ay - 10), (790, ay - 10)], fill=ORANGE)
        lbl(d, 480, 100, "TASMA!", int(120 * pop(k / 0.4)), fill=RED)
        lbl(d, 480, 850, "kısa ve kararlı kaldır", 46, fill=INK, w="Bold")
    elif tip == "guvenlik":
        d.polygon([(480, 120), (760, 600), (200, 600)], fill=YEL, outline=INK)
        d.text((480, 430), "!", font=F(260), fill=INK, anchor="mm")
        lbl(d, 480, 720, "ATIŞTAN ÖNCE", 70); lbl(d, 480, 820, "ARKANA BAK!", int(90 * pop(k / 0.4)), fill=RED)
    else:  # soru
        s = 1 + 0.08 * math.sin(tt * 6)
        d.text((CW / 2, 380), "?", font=F(int(360 * s)), fill=ORANGE, anchor="mm", stroke_width=12, stroke_fill=INK)
        lbl(d, CW / 2, 760, "YORUMLARA YAZ!", 76, bg=RED)
    return c


def MK_smooth(pts):
    return gercek.catmull(pts, 8)


# ---------- altyazı ----------
AD = {"eddy": ("EDDY", ORANGE), "palamut": ("PALAMUT", BLUE)}


def altyazi(d, soz, kim, frac):
    f = F(64); maxw = 1000; words = soz.split(); lines, cur = [], []
    for j, w_ in enumerate(words):
        t_ = " ".join(x for _, x in cur + [(j, w_)])
        if cur and d.textlength(t_, font=f) > maxw: lines.append(cur); cur = []
        cur.append((j, w_))
    lines.append(cur)
    Lc = np.cumsum([len(w) + 1 for w in words]) / sum(len(w) + 1 for w in words)
    i_cur = int(np.searchsorted(Lc, min(0.999, max(0, frac))))
    li = next((n for n, L in enumerate(lines) if any(j == i_cur for j, _ in L)), 0)
    li = max(0, min(li, len(lines) - 2)) if len(lines) > 2 else 0
    ad, col = AD[kim]
    MK.kutu_yazi(d, 540, 236, ad, F(40), WHITE, col, pad=18, r=18)
    for n, L in enumerate(lines[li:li + 2]):
        tw = d.textlength(" ".join(w for _, w in L), font=f) + 6 * (len(L) - 1); x = (W - tw) / 2; y = 282 + n * 84
        for j, w_ in L:
            ww = d.textlength(w_, font=f)
            if j == i_cur:
                d.rounded_rectangle([x - 10, y - 6, x + ww + 10, y + 72], 16, fill=col); d.text((x, y), w_, font=f, fill=WHITE)
            else:
                d.text((x, y), w_, font=f, fill=WHITE, stroke_width=5, stroke_fill=INK)
            x += ww + d.textlength(" ", font=f) + 6


def bol(src, sozler, out_prefix, sinirlar=None):
    """Tek kaydı repliklere böl -> dosya listesi."""
    import bol_tek as BT
    w = wave.open(src); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    if sinirlar: st, en = zip(*sinirlar)
    elif len(sozler) == 1:
        _, bas, son = BT.bosluklar(x, sr); st, en = [bas], [son]
    else:
        gaps, bas, son = BT.bosluklar(x, sr)
        sec = BT.sec(gaps, bas, son, [len(s) for s in sozler])
        st = [bas] + [b for a, b in sec]; en = [a for a, b in sec] + [son]
    out = []
    for i, (a, b) in enumerate(zip(st, en)):
        a2, b2 = max(0, a - 0.05), b + 0.1; p = f"{out_prefix}{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a2:.3f}", "-to", f"{b2:.3f}", "-i", src, "-af",
                        f"afade=t=out:st={b2 - a2 - 0.08:.3f}:d=0.08", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", p], check=True)
        print(f"  {os.path.basename(p)} {a:6.2f}-{b:6.2f} ({b - a:.2f} sn, {len(sozler[i])} harf)  {sozler[i][:50]}")
        out.append(p)
    hiz = [len(sozler[i]) / max(0.3, en[i] - st[i]) for i in range(len(out))]
    med = float(np.median(hiz))
    for i, h_ in enumerate(hiz):
        if h_ > med * 1.4 or h_ < med / 1.4:
            print(f"  UYARI: {os.path.basename(out[i])} hızı {h_:.1f} harf/sn (ortanca {med:.1f}) — bölme hatalı olabilir; spec'e sinirlar_ ekle")
    return out


DONGU = 0.35


def sigdir(d, txt, fs, maxw):
    """Yazı maxw'ye sığana kadar puntoyu küçült (sigdir.fs'e yazar)."""
    while fs > 28 and d.textlength(txt, font=F(fs)) > maxw - 50: fs -= 2
    sigdir.fs = fs
    return txt


def main():
    a = sys.argv; spec = json.load(open(a[1], encoding="utf-8")); OUT = a[2]
    KARE = "--kare" in a; os.makedirs(f"{OUT}/ses", exist_ok=True)
    S = spec["satirlar"]
    # görselleri doldur
    g = {"tip": "kapak"}
    for s in S:
        if "gorsel" in s: g = s["gorsel"]
        s["_g"] = dict(g, ders=spec.get("ders", 1))
    files = [None] * len(S)
    if "--sahte" in a:
        for i, s in enumerate(S):
            files[i] = f"{OUT}/ses/{i:02d}.wav"; MK.sessiz_wav(files[i], len(s["soz"]) * 0.066)
    else:
        for kim in ("eddy", "palamut"):
            idx = [i for i, s in enumerate(S) if s["kim"] == kim]
            print(kim, len(idx), "replik")
            if not idx: continue  # bu karakterin repliği yok (ses dosyası gerekmez)
            parts = bol(a[a.index("--" + kim) + 1], [S[i]["soz"] for i in idx], f"{OUT}/ses/{kim}_", spec.get("sinirlar_" + kim))
            for i, p in zip(idx, parts): files[i] = p
    durs = [MK.dur(p) for p in files]; Z = [MK.zarf(p) for p in files]
    T, t = [], 0.3
    for i, du in enumerate(durs):
        T.append((t, du)); nxt = S[i + 1]["kim"] if i + 1 < len(S) else None
        t += du + (0.45 if nxt and nxt != S[i]["kim"] else 0.3)
    ses_son = t + 0.2; END = spec.get("bitis_sn", 1.8); total = ses_son + END  # BÜYÜME DÜZENİ 22.12.2026: kısa bitiş + döngü
    ilk = {}
    print(f"toplam {total:.1f} sn")
    if total > 179: print("UYARI: 3 dakikayı geçiyor!")
    starts = [st for st, _ in T]

    def frame(tt):
        img = frame0(tt)
        if tt > total - DONGU:  # döngü: son anda ilk kareye karış (izleyici başa sarınca kesinti olmaz)
            if "img" not in ilk: ilk["img"] = frame0(0.3)
            img = Image.blend(img, ilk["img"], ease((tt - (total - DONGU)) / DONGU))
        return img

    def frame0(tt):
        img, d = arka(tt)
        i = max(0, int(np.searchsorted(starts, tt, side="right")) - 1); st, du = T[i]
        ac = 0.0
        if st <= tt < st + du:
            fi = int((tt - st) * FPS); ac = float(Z[i][fi]) if fi < len(Z[i]) else 0
        d.rectangle([0, 0, W, 14], fill=WHITE); d.rectangle([0, 0, W * min(1, tt / total), 14], fill=ORANGE)
        if tt >= ses_son:
            k = ease((tt - ses_son) / 0.4)
            ov = Image.new("RGBA", (W, H), (*MK.SEA2, int(225 * k))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            MK.balikci(d, 330, 560, 0.62, tt, 0.15 + 0.15 * math.sin(tt * 8))
            kadro.ciz(d, "palamut", 800, 700, 0.9, tt, -1, acik=0.2 + 0.2 * math.sin(tt * 7))
            if spec.get("sonraki"):  # seri: sıradaki bölüm + abone çağrısı (KURALLAR 2c)
                MK.kutu_yazi(d, 540, 930, spec["sonraki"], F(50, "ExtraBold"), INK, WHITE)
                MK.kutu_yazi(d, 540, 1040, "Beğen, kaçırmamak için ABONE OL!", F(58), WHITE, RED)
            else:
                MK.kutu_yazi(d, 540, 1040, "Beğen ve abone ol!", F(62), WHITE, RED)
            MK.kutu_yazi(d, 540, 1160, "Eddy Balık uygulamasını dene", F(50, "ExtraBold"), INK, YEL)
            d.text((540, 1255), "www.eddybalik.com", font=F(60), fill=WHITE, anchor="mm", stroke_width=5, stroke_fill=INK)
            MK.sponsor_card(img, d, 1400)
            ys = spec.get("yorum_secenekleri")
            if ys:  # 27.12: kolay yorum sorusu bitiş kartında da dursun
                MK.kutu_yazi(d, 540, 64, sigdir(d, f"YORUMA YAZ: 1 = {ys[0]} · 2 = {ys[1]}", 46, 940), F(sigdir.fs), WHITE, RED, pad=22, r=24)
            return img
        ys = spec.get("yorum_secenekleri")
        if ys and tt >= 2.0:  # BÜYÜME DÜZENİ: üst şeritte kolay yorum sorusu (1 / 2)
            MK.kutu_yazi(d, 540, 64, sigdir(d, f"YORUMA YAZ: 1 = {ys[0]} · 2 = {ys[1]}", 46, 940), F(sigdir.fs), WHITE, RED, pad=22, r=24)
        else:
            MK.kutu_yazi(d, 540, 64, spec.get("ust", f"EDDY'NİN BALIK OKULU · DERS {spec.get('ders', 1)}"), F(46), WHITE, INK, pad=22, r=24)
        MK.sponsor_pill(d, 118)
        # kart
        g = S[i]["_g"]; gs = i
        while gs > 0 and S[gs - 1]["_g"] == g: gs -= 1
        c = kart(g, tt, tt - starts[gs], S[i]["kim"])
        img.paste(c, (CX, CY), CARD_MASK); d = ImageDraw.Draw(img)
        d.rounded_rectangle([CX, CY, CX + CW, CY + CH], 36, outline=INK, width=6)
        altyazi(d, S[i]["soz"], S[i]["kim"], (tt - st) / max(du, 0.1) if tt < st + du else 1.0)
        # karakterler
        konusan = S[i]["kim"]
        goz = 0.1 if (tt % 3.7) < 0.12 else 1.0
        MK.balikci(d, 265, 1590 + 5 * math.sin(tt * 2), 0.56, tt, ac if konusan == "eddy" else 0.0, goz)
        bob = 14 * math.sin(tt * 2.2)
        kadro.ciz(d, "palamut", 800 + 20 * math.sin(tt * .9), 1690 + bob, 1.05, tt, -1, acik=ac if konusan == "palamut" else 0.0)
        d = MK.begeni_pill(img, d, 540, CY + 120, MK.begeni_k(spec, T, tt, max(1, len(S) - 2)), tt)  # 31.12: beğeni hatırlatması
        return img

    if KARE:
        for n, tt in enumerate(np.linspace(0.5, total - 0.5, 12)):
            frame(tt).resize((360, 640)).save(f"{OUT}/kare_{n:02d}.jpg")
        im = [Image.open(f"{OUT}/kare_{n:02d}.jpg") for n in range(12)]
        sheet = Image.new("RGB", (360 * 6, 640 * 2))
        for n, m in enumerate(im): sheet.paste(m, ((n % 6) * 360, (n // 6) * 640))
        sheet.save(f"{OUT}/kareler.jpg"); print(f"{OUT}/kareler.jpg"); return
    # ses karışımı
    sr = 48000; mix = np.zeros(int((total + 0.5) * sr))
    for i, (st, du) in enumerate(T):
        w = wave.open(files[i]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        if w.getframerate() != sr: x = np.interp(np.arange(int(len(x) * sr / w.getframerate())) * w.getframerate() / sr, np.arange(len(x)), x)
        a0 = int(st * sr); mix[a0:a0 + len(x)] += x[:len(mix) - a0]
    subprocess.run(["python3", f"{HERE}/ses.py", f"{total + 0.5:.2f}", f"{OUT}/fon.wav"], check=True, capture_output=True)
    fw = wave.open(f"{OUT}/fon.wav"); fx = np.frombuffer(fw.readframes(fw.getnframes()), np.int16).astype(float) / 32768
    if fw.getnchannels() > 1: fx = fx.reshape(-1, fw.getnchannels()).mean(1)
    fx = np.interp(np.arange(len(mix)) * fw.getframerate() / sr, np.arange(len(fx)), fx)
    mix = mix + 0.12 * fx / (np.abs(fx).max() + 1e-6); mix = mix / max(1.0, np.abs(mix).max() / 0.95)
    ww = wave.open(f"{OUT}/mix.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(sr)
    ww.writeframes((mix * 32767).astype(np.int16).tobytes()); ww.close()
    # iki çekirdek: iki parça, sonra birleştir
    N = int(total * FPS); half = N // 2
    pid = os.fork()
    rng = range(0, half) if pid == 0 else range(half, N); part = f"{OUT}/p{0 if pid == 0 else 1}.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          *MK.ENC, part], stdin=subprocess.PIPE)
    for n in rng: p.stdin.write(frame(n / FPS).tobytes())
    p.stdin.close(); p.wait()
    if pid == 0: os._exit(0)
    os.waitpid(pid, 0)
    open(f"{OUT}/liste.txt", "w").write(f"file 'p0.mp4'\nfile 'p1.mp4'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/liste.txt", "-i", f"{OUT}/mix.wav",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", f"{OUT}/{spec['slug']}.mp4"], check=True)
    print(f"{OUT}/{spec['slug']}.mp4 {total:.1f} sn")


if __name__ == "__main__":
    main()
