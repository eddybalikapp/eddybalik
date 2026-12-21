"""Lüfer ile Palamut - uzun (yatay, 16:9) fıkra bölümü üretici.
4 balık: Lüfer, Palamut (baş karakter), Hamsi, İstavrit (yan karakter) + sesi duyulan Balıkçı.

Kullanım:
  python3 luferpalamut/fikra.py <fikra.json> <cikti_klasoru> --sesler <klasor> [--kare]
  <klasor>/NN.wav : her satırın (0'dan başlayan sıra no) HAM Gemini sesi. Perde burada verilir.

JSON: {slug, baslik, alt_baslik, satirlar:[{kim, soz, olay?}]}
kim : lufer | palamut | hamsi | istavrit | balikci
olay: hamsi_gir, istavrit_gir, olta_in, hamsi_kac, cizme_gel, cizme_tak, saklan, cizme_cik, cizme2, rahat, son
      (olay satırında hareket önce olur, konuşma ~1 sn sonra başlar)
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 24
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ENC = ["-c:v", "libx264", "-crf", "21", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]

# Gemini sesinden karakter sesi: perde (pitch) ve hız
SES = {"palamut": "rubberband=pitch=1.22", "lufer": "rubberband=pitch=0.84",
       "hamsi": "rubberband=pitch=1.45:tempo=1.25", "istavrit": "rubberband=pitch=1.05:tempo=0.95",
       "balikci": "rubberband=pitch=0.92", "baba": "rubberband=pitch=0.92", "cocuk": "rubberband=pitch=1.15"}
BALIKLAR = ("lufer", "palamut", "hamsi", "istavrit")
RENK = {"lufer": (90, 110, 140), "palamut": (35, 60, 130), "hamsi": (200, 50, 50), "istavrit": (170, 130, 20), "hepsi": (200, 60, 40)}
AD = {"lufer": "Lüfer", "palamut": "Palamut", "hamsi": "Hamsi", "istavrit": "İstavrit", "balikci": "Balıkçı", "baba": "Baba", "cocuk": "Çocuk", "hepsi": "Hep birlikte"}

def F(sz, w="ExtraBold"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{w}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k

# ---------------- arka plan ----------------
SEABED = 930
def _blur(img, r):
    from PIL import ImageFilter
    return img.filter(ImageFilter.GaussianBlur(r))

def make_bg(tekne=True):
    """Kodla üretilen katmanlı su altı arka planı: derinlik, yumuşak ışık huzmeleri, bulanık uzak kayalar/yosunlar,
    gölgeli kayalar, dokulu kum. Telifsiz, her bölümde aynı."""
    rng = np.random.default_rng(11)
    y = np.linspace(0, 1, H)[:, None]
    top, mid, bot = np.array([70, 185, 225]), np.array([25, 120, 185]), np.array([8, 55, 115])
    g = np.where(y < 0.5, top * (1 - y / 0.5) + mid * (y / 0.5), mid * (1 - (y - 0.5) / 0.5) + bot * ((y - 0.5) / 0.5))
    base = np.repeat(g[:, None, :], W, axis=1).reshape(H, W, 3)
    x = np.linspace(-1, 1, W)[None, :]
    base = base * (1 - 0.18 * (x ** 2))[..., None]  # kenarlar biraz koyu (vinyet)
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    # yumuşak ışık huzmeleri
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for i, x0 in enumerate(range(-300, W + 300, 170)):
        w = rng.uniform(40, 110); sk = rng.uniform(150, 330)
        d.polygon([(x0, 0), (x0 + w, 0), (x0 + w + sk, H * 0.9), (x0 + sk - w * 0.6, H * 0.9)], fill=(255, 255, 240, int(rng.uniform(14, 34))))
    img = Image.alpha_composite(img, _blur(ov, 18))
    # uzak katman: bulanık koyu kaya ve yosun siluetleri
    far = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(far)
    for k in range(14):
        cx = rng.uniform(-100, W + 100); r = rng.uniform(90, 220)
        d.ellipse([cx - r * 1.4, SEABED - r * 0.9, cx + r * 1.4, SEABED + r * 0.5], fill=(20, 70, 110, 150))
    for k in range(40):
        bx = rng.uniform(0, W); h = rng.uniform(120, 320)
        pts = [(bx + 18 * math.sin(j * 0.7 + k), SEABED - h * j / 10) for j in range(11)]
        d.line(pts, fill=(25, 95, 95, 140), width=int(rng.uniform(8, 16)))
    img = Image.alpha_composite(img, _blur(far, 7))
    # yüzey parıltısı
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.rectangle([0, 0, W, 58], fill=(200, 240, 255, 150))
    for k in range(0, W, 60): d.arc([k, 40, k + 60, 76], 180, 360, fill=(230, 250, 255, 200), width=4)
    img = Image.alpha_composite(img, _blur(ov, 2))
    img = img.convert("RGB"); d = ImageDraw.Draw(img)
    if tekne:
        d.chord([860, -150, 1560, 120], 0, 180, fill=(120, 70, 40), outline=(60, 35, 20), width=6)
        d.line([(900, 40), (1520, 40)], fill=(230, 230, 230), width=8)
    # kum: dalgalı üst kenar, doku ve kum çizgileri
    sand = np.zeros((H - SEABED + 40, W, 3)); yy = np.linspace(0, 1, sand.shape[0])[:, None]
    col_top, col_bot = np.array([228, 202, 142]), np.array([176, 146, 96])
    sand = (col_top * (1 - yy[..., None]) + col_bot * yy[..., None]).repeat(W, axis=1)
    sand += rng.normal(0, 7, sand.shape[:2])[..., None]
    xx = np.arange(W)[None, :]; yi = np.arange(sand.shape[0])[:, None]
    sand += ((8 * np.sin(xx / 37.0 + yi / 9.0 + np.sin(xx / 150.0) * 3))* (yi > 20))[..., None]
    sand_img = Image.fromarray(np.clip(sand, 0, 255).astype(np.uint8), "RGB")
    mask = Image.new("L", sand_img.size, 0); md = ImageDraw.Draw(mask)
    pts = [(0, sand_img.size[1])] + [(x_, 40 + 14 * math.sin(x_ / 140.0) + 8 * math.sin(x_ / 47.0)) for x_ in range(0, W + 20, 20)] + [(W, sand_img.size[1])]
    md.polygon(pts, fill=255)
    global SANDM
    SANDM = _blur(mask.convert("L"), 1.5)
    img.paste(sand_img, (0, SEABED - 40), SANDM)
    d = ImageDraw.Draw(img)
    # gölgeli kayalar
    def kaya(cx, cy, rx, ry, c):
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        sd.ellipse([cx - rx * 1.1, cy + ry * 0.55, cx + rx * 1.2, cy + ry * 0.95], fill=(40, 30, 20, 110))
        img.paste(_blur(sh, 10), (0, 0), _blur(sh, 10))
        for k in range(10):
            f = k / 10; cc = tuple(int(v * (0.65 + 0.5 * f)) for v in c)
            d.ellipse([cx - rx * (1 - f * 0.5) - rx * 0.15 * f, cy - ry * (1 - f * 0.45) - ry * 0.25 * f,
                       cx + rx * (1 - f * 0.55) - rx * 0.15 * f, cy + ry * (1 - f * 0.6) - ry * 0.25 * f], fill=cc)
    kaya(1750, SEABED - 40, 170, 110, (120, 118, 130))
    kaya(110, SEABED - 10, 120, 70, (130, 120, 115))
    kaya(1500, SEABED + 20, 70, 40, (140, 130, 120))
    for (sx, sy, sc) in ((300, SEABED + 60, (245, 205, 175)), (1180, SEABED + 90, (250, 220, 200)), (1620, SEABED + 70, (235, 190, 160))):
        for k in range(5):
            d.pieslice([sx - 30, sy - 26, sx + 30, sy + 26], 200 + k * 28, 228 + k * 28, fill=sc, outline=(190, 140, 110))
    # deniz yıldızı
    cx, cy = 820, SEABED + 75
    star = [(cx + (34 if i % 2 == 0 else 14) * math.cos(-math.pi / 2 + i * math.pi / 5), cy + (34 if i % 2 == 0 else 14) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
    d.polygon(star, fill=(240, 120, 70), outline=(180, 70, 40))
    return img

def _caustics(n=12, scale=4):
    """Zemindeki dalgalı ışık desenleri (döngülü kareler)."""
    w, h = W // scale, (H - SEABED + 40) // scale
    X, Y = np.meshgrid(np.arange(w), np.arange(h)); out = []
    for k in range(n):
        ph = 2 * np.pi * k / n; v = np.zeros((h, w))
        for a, fx, fy in ((1.0, 0.11, 0.07), (0.8, -0.08, 0.13), (0.6, 0.15, -0.05)):
            v += a * np.sin(fx * X + fy * Y * 2.2 + ph + a * np.sin(0.05 * X - ph))
        v = np.clip((np.abs(v) < 0.35) * 1.0, 0, 1)
        m = Image.fromarray((v * 70).astype(np.uint8), "L").resize((W, h * scale), Image.BILINEAR)
        out.append(_blur(m, 2))
    return out
CAUS = None; SANDM = None

BG = None
rng = np.random.default_rng(7)
BUB = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(4, 11), rng.uniform(30, 80)) for _ in range(34)]
WEEDS = [(x, rng.uniform(140, 280), rng.uniform(0, 6)) for x in list(range(60, 400, 110)) + list(range(1450, W, 120))]

def rock(d):  # saklanılan büyük kaya (balıkların önünde çizilir)
    d.ellipse([200, 700, 820, 1060], fill=(95, 92, 105), outline=(50, 48, 60), width=6)
    d.ellipse([300, 740, 520, 860], fill=(120, 117, 130))
    d.ellipse([560, 760, 700, 850], fill=(112, 108, 122))

def scene_bg(t):
    global CAUS
    img = BG.copy()
    if CAUS is None:
        from PIL import ImageChops
        CAUS = [ImageChops.multiply(c.crop((0, 0) + SANDM.size), SANDM) for c in _caustics()]
    m = CAUS[int(t * 8) % len(CAUS)]
    img.paste((255, 250, 220), (0, SEABED - 40, W, SEABED - 40 + m.size[1]), m)
    d = ImageDraw.Draw(img)
    for x, y, r, v in BUB:
        yy = (y - t * v) % H
        d.ellipse([x - r, yy - r, x + r, yy + r], outline=(205, 238, 255), width=2)
    for x, h, ph in WEEDS:
        pts = [(x + 16 * math.sin(t * 1.8 + ph + j * 0.6) * j / 8, SEABED + 10 - h * j / 8) for j in range(9)]
        d.line(pts, fill=(30, 120, 60), width=19, joint="curve"); d.line(pts, fill=(60, 175, 85), width=11, joint="curve")
    return img, d

# ---------------- karakterler ----------------
PAL = {
    "lufer": dict(body=(150, 170, 190), back=(95, 120, 150), belly=(225, 235, 240), fin=(80, 105, 135)),
    "palamut": dict(body=(40, 70, 140), back=(25, 40, 95), belly=(215, 228, 240), fin=(20, 35, 85)),
    "hamsi": dict(body=(120, 175, 185), back=(40, 95, 120), belly=(235, 240, 245), fin=(70, 120, 140)),
    "istavrit": dict(body=(185, 190, 150), back=(95, 120, 105), belly=(240, 238, 215), fin=(200, 170, 60)),
}
SHAPE = {"lufer": (200, 1.0), "palamut": (200, 1.0), "hamsi": (220, 0.55), "istavrit": (190, 1.15)}

_BODY = {}
def _lerpc(c1, c2, k): return np.array(c1) * (1 - k) + np.array(c2) * k

def _make_body(kind, s, face):
    pal = PAL[kind]; L, hk = SHAPE[kind]; SS = 2
    Wd, Hd = int((2.2 * L) * s * SS) + 8, int(170 * hk * s * SS) + 8
    ox, oy = Wd / 2 - 0.03 * L * s * SS, Hd / 2
    def P(x, y): return (ox + face * x * s * SS, oy + y * hk * s * SS)
    us = np.linspace(0, 1, 60)
    def prof(u): return max(0.12, math.sin(math.pi * min(1, u ** 0.72) ** 0.95)) if u < 0.97 else 0.12
    top = [P(L - u * 1.95 * L, -68 * prof(u)) for u in us]
    bot = [P(L - u * 1.95 * L, 62 * prof(u)) for u in us[::-1]]
    poly = top + bot
    mask = Image.new("L", (Wd, Hd), 0); ImageDraw.Draw(mask).polygon(poly, fill=255)
    # dikey renk geçişi: sırt -> gövde -> karın
    yy = (np.arange(Hd)[:, None] - (oy - 68 * hk * s * SS)) / (130 * hk * s * SS)
    yy = np.clip(yy, 0, 1)
    c = np.where(yy[..., None] < 0.45, _lerpc(pal["back"], pal["body"], yy[..., None] / 0.45),
                 _lerpc(pal["body"], pal["belly"], np.clip((yy[..., None] - 0.45) / 0.3, 0, 1)))
    rgb = np.repeat(c, Wd, axis=1).astype(np.uint8)
    lay = Image.fromarray(rgb, "RGB").convert("RGBA"); d = ImageDraw.Draw(lay)
    w = lambda v: max(2, int(v * s * SS))
    if kind == "palamut":
        for i in range(6):
            x = 110 - i * 48; d.line([P(x, -70), P(x - 46, -14)], fill=(15, 25, 70, 255), width=w(12))
    if kind == "lufer":
        d.line([P(L * 0.55, -10), P(-L * 0.9, -6)], fill=(120, 140, 165, 255), width=w(4))
    if kind == "hamsi":
        d.line([P(L * 0.62, -2), P(-L * 0.9, -2)], fill=(230, 240, 250, 255), width=w(13))
        d.line([P(L * 0.62, -10), P(-L * 0.9, -9)], fill=(70, 120, 150, 255), width=w(3))
    if kind == "istavrit":
        for i in range(12):
            x = L * 0.5 - i * 28; yb = 6 - (8 * max(0, 1 - i / 4))
            xx, y_ = P(x, yb); r = 8 * s * SS
            d.polygon([(xx - r, y_), (xx, y_ - r * 1.1), (xx + r, y_), (xx, y_ + r * 1.1)], fill=(230, 195, 70, 255), outline=(170, 130, 40, 255))
    # pul dokusu
    for i in range(10):
        for j in range(3):
            x = L * 0.4 - i * 30; y_ = -35 + j * 26
            xx, y2 = P(x, y_); r = 11 * s * SS
            d.arc([xx - r, y2 - r, xx + r, y2 + r], 90 - 60 * face, 90 + 60 * face if face > 0 else 270, fill=(255, 255, 255, 16), width=w(2))
    # parlaklık
    hl = Image.new("L", (Wd, Hd), 0); hd = ImageDraw.Draw(hl)
    a1, b1 = P(L * 0.6, -52), P(-L * 0.4, -30)
    hd.ellipse([min(a1[0], b1[0]), a1[1], max(a1[0], b1[0]), b1[1]], fill=90)
    from PIL import ImageFilter
    hl = hl.filter(ImageFilter.GaussianBlur(10 * s * SS))
    lay.paste((255, 255, 255), (0, 0), hl)
    # karın tarafında hafif gölge
    sh = Image.new("L", (Wd, Hd), 0); ImageDraw.Draw(sh).polygon(bot + [P(-L * 0.9, 30), P(L * 0.9, 30)], fill=50)
    lay.paste((0, 0, 30), (0, 0), sh.filter(ImageFilter.GaussianBlur(8 * s * SS)))
    lay.putalpha(mask)
    ImageDraw.Draw(lay).line(poly + [poly[0]], fill=(25, 30, 45, 255), width=w(4), joint="curve")
    lay = lay.resize((Wd // SS, Hd // SS), Image.LANCZOS)
    return lay, ox / SS, oy / SS

def body_layer(d, kind, cx, cy, s, face):
    key = (kind, round(s, 2), face)
    if key not in _BODY:
        if len(_BODY) > 400: _BODY.clear()
        _BODY[key] = _make_body(kind, round(s, 2), face)
    lay, ox, oy = _BODY[key]
    d._image.paste(lay, (int(cx - ox), int(cy - oy)), lay) if hasattr(d, "_image") else None

BUYUK = 1.12  # karakterler bir tık büyük
def fish(d, kind, cx, cy, s, t, face=1, talk=False, mood="normal", acik=None):
    s = s * BUYUK
    pal = PAL[kind]; L, hk = SHAPE[kind]
    fast = mood == "hiz"
    wig = math.sin(t * (16 if fast else 6)) * (0.35 if fast else 0.18)
    def P(x, y): return (cx + face * x * s, cy + y * hk * s)
    def Q(x, y): return (cx + face * x * s, cy + y * s)   # yükseklik ölçeksiz
    tx = -L * 0.95
    dk = tuple(max(0, int(c * 0.6)) for c in pal["fin"]); ol = (25, 30, 45); lw = max(2, int(4 * s))
    # kuyruk: yuvarlak hatlı çatal kuyruk
    tail = [P(tx + 25, 0)] + [P(tx - 20 - 60 * math.sin(a_), -(85 * math.cos(a_)) + 40 * wig * (1 - math.cos(a_))) for a_ in np.linspace(0.15, 1.2, 8)] + \
           [P(tx - 35, 0)] + [P(tx - 20 - 60 * math.sin(a_), (85 * math.cos(a_)) + 40 * wig * (1 - math.cos(a_))) for a_ in np.linspace(1.2, 0.15, 8)]
    d.polygon(tail, fill=pal["fin"], outline=ol, width=lw)
    d.line([P(tx + 10, 0), P(tx - 60, -50 + 25 * wig)], fill=dk, width=max(1, int(3 * s)))
    d.line([P(tx + 10, 0), P(tx - 60, 50 + 25 * wig)], fill=dk, width=max(1, int(3 * s)))
    # sırt ve karın yüzgeçleri (kavisli)
    fl = 4 * math.sin(t * 5)
    d.polygon([P(-40, -60)] + [P(-40 + 120 * k, -60 - 70 * math.sin(math.pi * k ** 0.8) + fl * k) for k in np.linspace(0, 1, 9)], fill=pal["fin"], outline=ol, width=lw)
    d.polygon([P(-30, 52)] + [P(-30 + 80 * k, 52 + 45 * math.sin(math.pi * k ** 0.8)) for k in np.linspace(0, 1, 7)], fill=pal["fin"], outline=ol, width=lw)
    # gövde: önbellekli yumuşak, renk geçişli katman
    body_layer(d, kind, cx, cy, s, face)
    # göğüs yüzgeci (gövdenin üstünde, kıpır kıpır)
    pf = 12 * math.sin(t * 7)
    d.polygon([P(L * 0.36, 20)] + [P(L * 0.36 - 95 * k, 20 + 26 * math.sin(math.pi * k) * (1 if k < 0.5 else 1.3) + pf * k) for k in np.linspace(0, 1, 9)] + [P(L * 0.36, 34)], fill=pal["fin"], outline=ol, width=max(1, lw - 1))
    # göz
    er = (34 if kind in ("hamsi", "istavrit") else 26) * s
    ex, ey = P(L * 0.62, -14)
    d.ellipse([ex - er, ey - er, ex + er, ey + er], fill="white", outline=(20, 20, 30), width=max(2, int(4 * s)))
    pr = er * 0.46; po = er * 0.25 * face
    d.ellipse([ex + po - pr, ey - pr, ex + po + pr, ey + pr], fill=(20, 20, 30))
    d.ellipse([ex + po - pr * 0.3, ey - pr * 0.7, ex + po + pr * 0.15, ey - pr * 0.25], fill="white")
    if mood == "kork":
        d.line([P(L * 0.5, -60), P(L * 0.72, -68)], fill=(20, 20, 30), width=max(3, int(7 * s)))
    elif kind == "lufer":
        d.line([P(L * 0.45, -48), P(L * 0.75, -36)], fill=(20, 20, 30), width=max(3, int(8 * s)))
    # ağız
    mo = (abs(math.sin(t * 17)) * 20 + 2 if talk else 4) * s
    if acik is not None: mo = (4 + 26 * acik) * s  # sese göre ağız (0-1)
    mx, my = P(L * 0.92, 18)
    d.ellipse([mx - 20 * s, my - mo / 2 - 3, mx + 20 * s, my + mo / 2 + 3], fill=(150, 30, 40))
    if kind == "lufer":
        for i in range(3):
            xx = mx - 14 * s + i * 14 * s
            d.polygon([(xx, my - mo / 2 - 3), (xx + 7 * s, my - mo / 2 - 3), (xx + 3.5 * s, my - mo / 2 + 8 * s)], fill="white")
        hx, hy = P(L * 0.45, -66)  # Karadeniz kasketi
        d.chord([hx - 62 * s, hy - 48 * s, hx + 62 * s, hy + 40 * s], 180, 360, fill=(70, 60, 50))
        d.polygon([(hx + face * 40 * s, hy - 4 * s), (hx + face * 105 * s, hy + 2 * s), (hx + face * 40 * s, hy + 6 * s)], fill=(55, 45, 38))
    if kind == "palamut":
        c2 = P(L * 0.78, 22); d.ellipse([c2[0] - 14 * s, c2[1] - 9 * s, c2[0] + 14 * s, c2[1] + 9 * s], fill=(225, 80, 90))
    if kind == "hamsi":  # kırmızı ter bandı, uçuşan uçlar
        bx, by = P(L * 0.42, -40)
        d.line([P(L * 0.62, -52), P(L * 0.22, -50)], fill=(220, 40, 40), width=max(6, int(22 * s)))
        d.line([P(L * 0.2, -50), P(L * 0.2 - 60, -70 + 20 * math.sin(t * 20)), ], fill=(220, 40, 40), width=max(4, int(12 * s)))
        d.line([P(L * 0.2, -46), P(L * 0.2 - 55, -30 + 20 * math.cos(t * 20)), ], fill=(220, 40, 40), width=max(4, int(12 * s)))
    if kind == "istavrit":  # yuvarlak gözlük + papyon
        g = er + 8 * s
        d.ellipse([ex - g, ey - g, ex + g, ey + g], outline=(30, 30, 40), width=max(3, int(7 * s)))
        d.line([(ex + face * g, ey), P(L * 0.95, -20)], fill=(30, 30, 40), width=max(3, int(6 * s)))
        d.line([(ex - face * g, ey), P(L * 0.35, -22)], fill=(30, 30, 40), width=max(3, int(6 * s)))
        px, py = P(L * 0.55, 52)
        d.polygon([(px, py), (px - 26 * s, py - 18 * s), (px - 26 * s, py + 18 * s)], fill=(200, 40, 60))
        d.polygon([(px, py), (px + 26 * s, py - 18 * s), (px + 26 * s, py + 18 * s)], fill=(200, 40, 60))
        d.ellipse([px - 8 * s, py - 8 * s, px + 8 * s, py + 8 * s], fill=(160, 25, 45))
    if fast:  # hız çizgileri
        for k in range(4):
            y = cy - 50 * s + k * 34 * s; x0 = cx - face * (L + 40) * s
            d.line([(x0, y), (x0 - face * (120 + 40 * k) * s, y)], fill=(235, 245, 255), width=max(2, int(6 * s)))

def boot(d, x, y, s=1.0, ang=0.0):
    pts = [(-40, -110), (40, -110), (40, 10), (110, 25), (115, 60), (-40, 60)]
    c, si = math.cos(ang), math.sin(ang)
    R = [(x + (px * c - py * si) * s, y + (px * si + py * c) * s) for px, py in pts]
    d.polygon(R, fill=(120, 75, 40), outline=(50, 30, 15))
    a = [(x + (px * c - py * si) * s, y + (px * si + py * c) * s) for px, py in [(-40, 40), (115, 40)]]
    d.line(a, fill=(60, 40, 20), width=max(3, int(10 * s)))

def olta(d, y, t, shiny=True):
    if y < -40: return
    x = 1150 + 6 * math.sin(t * 1.3)
    d.line([(1150, 60), (x, y)], fill=(235, 235, 235), width=3)
    d.arc([x - 22, y - 4, x + 22, y + 46], 0, 180, fill=(70, 70, 80), width=6)  # iğne
    d.line([(x + 22, y + 21), (x + 22, y + 8)], fill=(70, 70, 80), width=6)
    if shiny:  # kaşık (sahte yem)
        d.ellipse([x - 22, y - 70, x + 22, y - 6], fill=(220, 225, 235), outline=(120, 125, 140), width=4)
        g = int(150 + 100 * abs(math.sin(t * 4)))
        d.ellipse([x - 10, y - 58, x + 2, y - 36], fill=(255, 255, g))
        for k in range(4):
            a = t * 2 + k * math.pi / 2
            d.line([(x + 30 * math.cos(a), y - 38 + 30 * math.sin(a)), (x + 48 * math.cos(a), y - 38 + 48 * math.sin(a))], fill=(255, 250, 200), width=4)

def bubble(d, x, y, text, tx, ty, who):
    f = F(40, "Bold"); fn = F(28, "ExtraBold"); maxw = 640
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        tt = (cur + " " + w_).strip()
        if d.textlength(tt, font=f) <= maxw: cur = tt
        else: lines.append(cur); cur = w_
    lines.append(cur)
    tw = max(max(d.textlength(l, font=f) for l in lines), d.textlength(who, font=fn)); th = len(lines) * 50 + 40
    x0 = max(24, min(W - 24 - tw - 50, x - tw / 2 - 25)); y0 = max(80, min(H - th - 70, y - th - 30))
    below = ty < y0
    if below:
        d.polygon([(max(x0 + 30, min(x0 + tw + 20, tx)) - 22, y0 + 4), (max(x0 + 30, min(x0 + tw + 20, tx)) + 22, y0 + 4), (tx, ty)], fill="white", outline=(20, 20, 30))
    else:
        bx = max(x0 + 30, min(x0 + tw + 20, tx))
        d.polygon([(bx - 22, y0 + th + 30), (bx + 22, y0 + th + 30), (tx, ty)], fill="white", outline=(20, 20, 30))
    d.rounded_rectangle([x0, y0, x0 + tw + 50, y0 + th + 34], 26, fill="white", outline=(20, 20, 30), width=5)
    d.text((x0 + 25, y0 + 12), who, font=fn, fill=(200, 60, 40))
    for i, l in enumerate(lines): d.text((x0 + 25, y0 + 48 + i * 50), l, font=f, fill=(20, 20, 30))

def outline_text(d, cx, y, text, f, fill, sw=8):
    tw = d.textlength(text, font=f); d.text((cx - tw / 2, y), text, font=f, fill=fill, stroke_width=sw, stroke_fill=(20, 20, 30))

# ---------------- zaman çizelgesi ----------------
BPM = 100; BAR = 4 * 60 / BPM
def build(ep, durs, title_s=5.0, end_s=7.0):
    T, t, s0, prev = [], title_s, None, False
    for s, du in zip(ep["satirlar"], durs):
        pre = 1.1 if s.get("olay") else 0.35
        if not s.get("sarki"): s0 = None
        if s.get("sarki"):
            if s0 is None: s0 = t + pre + BAR  # her şarkı bloğu: 1 ölçü giriş müziği
            st = s0 + math.ceil((t + 0.25 - s0) / BAR - 1e-6) * BAR if t + 0.25 > s0 else s0
            T.append((st, du)); t = st + du
            continue
        T.append((t + pre, du)); t += pre + du
    return T, t + 0.8 + end_s, t + 0.8

def song_blocks(ep, T):
    S, out, cur = ep["satirlar"], [], []
    for i, s in enumerate(S):
        if s.get("sarki"): cur.append(i)
        elif cur: out.append(cur); cur = []
    if cur: out.append(cur)
    res = []
    for idx in out:
        a = T[idx[0]][0] - BAR; b = T[idx[-1]][0] + T[idx[-1]][1]
        res.append((a, a + math.ceil((b - a) / BAR + 0.25) * BAR))
    return res

def song_span(ep, T):
    B = song_blocks(ep, T)
    return (B[0][0], B[-1][1]) if B else None

def beat_track(dur, out, seed=3):
    """Neşeli 100 bpm ritim: davul, bas, ukulele benzeri akor (kodla üretilir, telifsiz)."""
    import wave
    SR = 44100; n = int(dur * SR); x = np.zeros(n); rng = np.random.default_rng(seed)
    beat = 60 / BPM; t = np.arange(n) / SR
    def add(sig, at):
        i = int(at * SR); j = min(n, i + len(sig))
        if i < n: x[i:j] += sig[:j - i]
    tt = np.arange(int(0.25 * SR)) / SR
    kick = np.sin(2 * np.pi * (55 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
    sn = rng.standard_normal(len(tt)) * np.exp(-tt * 22) * 0.45 + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 20) * 0.3
    hat = rng.standard_normal(int(0.05 * SR)); hat = np.diff(np.concatenate([[0], hat])) * np.exp(-np.arange(len(hat)) / SR * 70) * 0.12
    chords = [(261.6, 329.6, 392.0), (196.0, 246.9, 293.7), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6)]  # C G Am F
    tp = np.arange(int(0.6 * SR)) / SR
    def pluck(f): return (np.sin(2 * np.pi * f * tp) + 0.4 * np.sin(4 * np.pi * f * tp)) * np.exp(-tp * 6) * 0.16
    def bass(f): return np.sin(2 * np.pi * f / 2 * tp) * np.exp(-tp * 4) * 0.5
    k = 0
    while k * beat < dur:
        at = k * beat; ch = chords[(k // 4) % 4]
        if k % 2 == 0: add(kick, at)
        else: add(sn, at)
        add(hat, at); add(hat, at + beat / 2)
        add(bass(ch[0]), at)
        for m, f in enumerate(ch): add(pluck(f), at + beat / 2 + m * 0.03)
        k += 1
    x = x / (np.abs(x).max() + 1e-9) * 0.8
    w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

def pier(img, t, talker):
    """Sol üstte su üstü penceresi: iskele, çocuk ve babası."""
    pw, ph, px, py = 640, 330, 30, 80
    p = Image.new("RGB", (pw, ph), (150, 205, 240)); d = ImageDraw.Draw(p)
    d.ellipse([480, 20, 560, 100], fill=(255, 220, 90))
    d.rectangle([0, 230, pw, ph], fill=(40, 120, 190))
    for k in range(0, pw, 40): d.arc([k, 222, k + 40, 240], 0, 180, fill=(230, 245, 255), width=3)
    d.rectangle([60, 200, 520, 222], fill=(150, 100, 60), outline=(90, 60, 35), width=3)
    for x in (90, 250, 410, 500): d.rectangle([x, 222, x + 14, ph], fill=(120, 80, 45))
    def kisi(x, h, shirt, talk):
        y0 = 200 - h; hb = 12 * math.sin(t * 9) if talk else 0
        d.rectangle([x - 18, y0 + h * 0.45, x + 18, 200 - h * 0.35], fill=shirt)
        d.line([(x - 8, 200 - h * 0.35), (x - 10, 200)], fill=(40, 50, 90), width=10)
        d.line([(x + 8, 200 - h * 0.35), (x + 10, 200)], fill=(40, 50, 90), width=10)
        r = h * 0.17; cy = y0 + r + 2
        d.ellipse([x - r, cy - r, x + r, cy + r], fill=(240, 200, 165), outline=(80, 50, 30), width=2)
        d.ellipse([x + r * 0.2, cy - r * 0.3, x + r * 0.45, cy - r * 0.05], fill=(20, 20, 30))
        mo = 4 + (abs(math.sin(t * 15)) * 8 if talk else 0)
        d.ellipse([x + r * 0.3, cy + r * 0.3, x + r * 0.7, cy + r * 0.3 + mo], fill=(150, 40, 40))
        d.line([(x + 18, y0 + h * 0.5), (x + 34, y0 + h * 0.62 + hb)], fill=shirt, width=9)
        return x, cy - r
    k = kisi(220, 110, (230, 80, 60), talker == "cocuk")
    b = kisi(330, 170, (60, 110, 160), talker == "baba")
    d.rounded_rectangle([0, 0, pw - 1, ph - 1], 24, outline=(20, 20, 30), width=6)
    m = Image.new("L", (pw, ph), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, pw - 1, ph - 1], 24, fill=255)
    img.paste(p, (px, py), m)
    return {"cocuk": (px + k[0], py + k[1]), "baba": (px + b[0], py + b[1])}

def make_scene(ep, T, total, end_at):
    S = ep["satirlar"]
    ev = {s["olay"]: T[i][0] - 1.1 for i, s in enumerate(S) if s.get("olay")}
    E = lambda k: ev.get(k, 1e9)
    HOME = {"lufer": (460, 640, 1, 1.15), "palamut": (1060, 700, -1, 1.05), "istavrit": (1540, 540, -1, 0.95), "hamsi": (760, 320, 1, 0.85)}
    HIDE = {"lufer": (360, 770, 1, 0.75), "palamut": (560, 800, 1, 0.70), "istavrit": (720, 780, -1, 0.65), "hamsi": (470, 700, 1, 0.6)}
    def mv(a, b, k): k = ease(k); return (lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[2] if k > 0.5 else a[2], lerp(a[3], b[3], k))
    SONG = {"lufer": (330, 600, 1, 0.95), "palamut": (790, 650, 1, 0.9), "hamsi": (1200, 540, -1, 0.8), "istavrit": (1600, 600, -1, 0.85)}
    SP = song_span(ep, T); BL = song_blocks(ep, T)
    STAGE = "sahne" in ev
    AUD = {"lufer": (300, 780, 1, 0.8), "palamut": (640, 820, 1, 0.75), "hamsi": (1280, 760, -1, 0.6), "istavrit": (1640, 720, -1, 0.8)}
    CENTER = (960, 520, 1, 1.15)
    def singer_at(t):
        for i, (st, du) in enumerate(T):
            if S[i].get("sarki") and st <= t < st + du: return S[i]["kim"]
        return None

    def solo_at(t):
        for i, (st, du) in enumerate(T):
            s_ = S[i]
            if s_.get("solo") and st - 1.6 < t < st + du + 0.4: return s_["solo"], st, du
        return None, 0, 0

    def pos(kim, t):
        p = pos0(kim, t)
        if STAGE and E("sahne") < t < E("sahne_bit") + 1.5:
            k = ease((t - E("sahne")) / 1.3) - ease((t - E("sahne_bit")) / 1.3)
            who, st, du = solo_at(t); tgt = AUD[kim]
            if who == kim or who == "hepsi":
                kk = ease((t - st + 1.6) / 1.0) - ease((t - st - du) / 0.4)
                c = CENTER if who == kim else (360 + 400 * BALIKLAR.index(kim), 580, 1 if kim in ("lufer", "palamut") else -1, 0.9)
                tgt = mv(AUD[kim], c, kk)
                ph = ((t - st) * BPM / 60) % 1
                if st < t < st + du: tgt = (tgt[0], tgt[1] - 20 * abs(math.sin(math.pi * ph)), tgt[2], tgt[3])
            return lerp(p[0], tgt[0], k), lerp(p[1], tgt[1], k), (tgt[2] if k > 0.5 else p[2]), lerp(p[3], tgt[3], k), p[4]
        if SP and not STAGE and SP[0] - 1.5 < t < SP[1] + 1.5:
            k = ease((t - SP[0] + 1.5) / 1.3) - ease((t - SP[1]) / 1.3)
            sx, sy, sf, ss = SONG[kim]; beats = (t - SP[0]) * BPM / 60; ph = beats % 1
            if SP[0] < t < SP[1]:  # dans: ritimde zıpla, sağa sola salın, 2 ölçüde bir dön
                i_ = BALIKLAR.index(kim) if kim in BALIKLAR else 0
                sing = singer_at(t); lead = sing == kim or sing == "hepsi"
                bob = -(40 if lead else 22) * abs(math.sin(math.pi * ph))
                sway = 28 * math.sin(math.pi * beats / 2 + i_ * 0.9)
                turn = (beats % 8) >= 7  # 8. vuruşta kendi etrafında dön
                face = -sf if turn else sf
                sc = ss * (1 + 0.06 * abs(math.sin(math.pi * ph)) if lead else 1)
            else:
                bob = sway = 0; face = sf; sc = ss
            return lerp(p[0], sx + sway, k), lerp(p[1], sy + bob, k), (face if k > 0.5 else p[2]), lerp(p[3], sc, k), p[4]
        return p

    def pos0(kim, t):
        h, hd = HOME[kim], HIDE[kim]
        hide_k = ease((t - E("saklan")) / 1.2) - ease((t - E("rahat")) / 1.5)
        if kim == "istavrit":
            off = (2300, 560, -1, 0.95); base = mv(off, h, (t - E("istavrit_gir")) / 2.5)
        elif kim == "hamsi":
            off_l, off_r = (-300, 380, 1, 0.85), (2250, 330, 1, 0.85)
            if t < E("hamsi_gir"): base = off_l
            elif t < E("hamsi_kac"): base = mv(off_l, h, (t - E("hamsi_gir")) / 0.6)
            elif t < E("cizme_gel"): base = mv(h, off_r, (t - E("hamsi_kac")) / 0.5)
            elif t < E("cizme2"): base = mv((-300, 520, 1, 0.85), (780, 470, 1, 0.85), (t - E("cizme_gel")) / 0.7)
            elif t > E("rahat"): base = mv(hd, h, (t - E("rahat")) / 1.5)
            else:  # yedek çizmeyle yukarı çıkıp geri gelir
                k = t - E("cizme2"); up = (1150, -200, 1, 0.55)
                base = mv(hd, up, k / 0.9) if k < 1.6 else mv(up, hd, (k - 1.6) / 0.9)
                return base[0], base[1] + 6 * math.sin(t * 9), base[2], base[3], abs(math.sin(min(k, 3.2) / 3.2 * math.pi)) > 0.15
        elif kim == "palamut" and E("cizme_gel") < t < E("saklan") + 1.2:  # çizmeyi tutmaya iğneye yaklaşır
            near = (980, 560, 1, 1.0)
            base = mv(h, near, (t - T[28][0]) / 1.0) if t < E("saklan") else near
            if t < T[28][0]: base = h
        else: base = h
        if hide_k > 0 and not (kim == "hamsi" and E("cizme2") < t) and not (kim == "istavrit" and t < E("istavrit_gir")):
            x = mv(base, hd, hide_k)
            if t > E("rahat"): x = mv(hd, h, ease((t - E("rahat")) / 1.5))
            base = x
        fast = kim == "hamsi" and any(0 < t - E(k) < 0.8 for k in ("hamsi_gir", "hamsi_kac", "cizme_gel", "cizme2"))
        jit = 10 * math.sin(t * 7.0) if kim == "hamsi" else 14 * math.sin(t * 2.0 + len(kim))
        return base[0], base[1] + jit, base[2], base[3], fast

    def hook_y(t):
        if t < E("olta_in"): return -100
        if t < E("saklan"): return lerp(-100, 400, ease((t - E("olta_in")) / 2.2))
        k = (t - E("saklan") - 1.0)
        return 400 if k < 0 else 400 - 600 * ease(k / 2.5) + 10 * math.sin(t * 25) * (k < 2.5)

    def frame(t):
        img, d = scene_bg(t)
        hy = hook_y(t)
        # çizmeler
        hp = pos("hamsi", t)
        b1 = None
        if E("cizme_gel") < t:
            if t < E("cizme_gel") + 0.7: b1 = (hp[0] + 40, hp[1] + 90, 0.0)
            elif t < E("cizme_tak"): b1 = (1000, SEABED - 60, 0.0)
            else:
                k = ease((t - E("cizme_tak")) / 1.2); b1 = (lerp(1000, 1150, k), lerp(SEABED - 60, hy + 150, k), 0.15 * math.sin(t * 3))
            if b1 and b1[1] > -200: boot(d, b1[0], b1[1], 0.8, b1[2])
            if t < E("cizme2"): boot(d, 820, SEABED - 50, 0.75, -0.2) if t > E("cizme_gel") + 0.7 else boot(d, hp[0] - 60, hp[1] + 95, 0.75)
            elif t < E("cizme2") + 1.6: boot(d, hp[0] + 30, hp[1] + 90, 0.75)
        olta(d, hy, t, shiny=t < E("cizme_tak"))
        # konuşan kim
        talk = None; cur = None
        for i, (st, du) in enumerate(T):
            if st <= t < st + du + 0.5: cur = i
            if st <= t < st + du: talk = ep["satirlar"][i]["kim"]
        in_song = any(a <= t < b for a, b in BL)
        if STAGE and E("sahne") < t < E("sahne_bit") + 1.0:  # spot ışığı ve jüri masası
            who, st, du = solo_at(t)
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
            od.rectangle([0, 0, W, H], fill=(0, 10, 30, 70))
            if who and who != "hepsi": od.polygon([(880, 0), (1040, 0), (1260, 760), (660, 760)], fill=(255, 250, 200, 60))
            img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            d.rounded_rectangle([1520, 790, 1860, 900], 14, fill=(150, 40, 50), outline=(20, 20, 30), width=5)
            outline_text(d, 1690, 820, "JÜRİ", F(44, "Black"), (255, 220, 90), 0)
        P = {}
        for kim in ("istavrit", "lufer", "palamut", "hamsi"):
            x, y, fc, sc, fast = pos(kim, t); P[kim] = (x, y, sc)
            if -400 < x < W + 400 and y > -300:
                mood = "hiz" if fast else ("kork" if kim == "lufer" and E("olta_in") < t < E("cizme_tak") else "normal")
                if kim == "hamsi" and E("hamsi_kac") < t < E("hamsi_kac") + 0.3: mood = "kork"
                fish(d, kim, x, y, sc, t, fc, talk == kim or (talk == "hepsi" and kim in BALIKLAR), mood)
        if E("saklan") - 0.2 < t < E("rahat") + 1.6: rock(d)
        PP = pier(img, t, talk) if E("iskele") < t < E("iskele_kapa") + 1.0 else {}
        if in_song:  # nota ve karaoke
            for k in range(7):
                nx = (200 + k * 260 + 40 * math.sin(t + k)) % W; ny = 360 - ((t * 60 + k * 70) % 260)
                d.ellipse([nx, ny, nx + 26, ny + 20], fill=(255, 230, 90)); d.line([(nx + 24, ny + 10), (nx + 24, ny - 40)], fill=(255, 230, 90), width=5)
            ttl = ep.get("sahne_baslik", "BALIK ŞARKISI")
            d.rounded_rectangle([W / 2 - 300, 96, W / 2 + 300, 170], 30, fill=(255, 205, 40), outline=(20, 20, 30), width=5)
            outline_text(d, W / 2, 108, ttl, F(46, "Black"), (20, 20, 30), 0)
            if cur is not None and ep["satirlar"][cur].get("sarki"):
                s = ep["satirlar"][cur]; f = F(48, "ExtraBold")
                words, lines, c = s["soz"].split(), [], ""
                for w_ in words:
                    tt = (c + " " + w_).strip()
                    if d.textlength(tt, font=f) <= 1500: c = tt
                    else: lines.append(c); c = w_
                lines.append(c)
                h = 70 + 62 * len(lines); y0 = H - h - 30
                d.rounded_rectangle([140, y0, W - 140, H - 30], 30, fill=(255, 255, 255), outline=(20, 20, 30), width=6)
                d.text((180, y0 + 14), AD[s["kim"]], font=F(34, "Black"), fill=RENK.get(s["kim"], (200, 60, 40)))
                for j, l in enumerate(lines): outline_text(d, W / 2, y0 + 56 + j * 62, l, f, (20, 20, 30), 0)
            cur = None
        if cur is not None and ep["satirlar"][cur].get("puan"):
            hedef, puan = ep["satirlar"][cur]["puan"]; st, du = T[cur]
            if t > st + du * 0.55:
                a = min(1, (t - st - du * 0.55) / 0.3); cx = 960 if hedef == "hepsi" else P[hedef][0]; cy = 300
                sz = int(80 + 40 * a)
                d.rounded_rectangle([cx - sz, cy - sz * 0.8, cx + sz, cy + sz * 0.8], 22, fill=(255, 255, 255), outline=(20, 20, 30), width=6)
                outline_text(d, cx, cy - sz * 0.55, puan, F(int(sz * 0.9), "Black"), (220, 50, 40), 0)
        if cur is not None:
            s = ep["satirlar"][cur]
            if s["kim"] in PP:
                tx, ty = PP[s["kim"]]; bx, by = tx + 260, 470; ty = 80 + 330
            elif s["kim"] in ("cocuk", "baba"): bx, by, tx, ty = 330, 470, 250, 420
            elif s["kim"] == "balikci": bx, by, tx, ty = 1210, 330, 1210, 110
            else:
                x, y, sc = P[s["kim"]]
                hidden = E("saklan") < T[cur][0] < E("rahat")
                tx, ty = x, (680 if hidden else y - 110 * sc - 30)
                bx, by = x, ty - 20
            bubble(d, bx, by + (140 if s["kim"] in ("cocuk", "baba") else 0), s["soz"], tx, ty, AD[s["kim"]])
        # başlık / bitiş kartları
        if t < 5.0:
            a = min(1, t / 0.6) * min(1, (5.0 - t) / 0.5)
            ov = Image.new("RGBA", (W, H), (10, 40, 90, int(170 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            outline_text(d, W / 2, 300, ep.get("alt_baslik", "Lüfer ile Palamut"), F(110, "Black"), (255, 205, 40), 10)
            outline_text(d, W / 2, 460, ep["baslik"], F(84), (255, 255, 255), 8)
            for k, kim in enumerate(("lufer", "palamut", "hamsi", "istavrit")):
                fish(d, kim, 420 + k * 360, 780, 0.55 if kim != "hamsi" else 0.4, t + k, 1, False)
                outline_text(d, 420 + k * 360, 880, AD[kim], F(40), (255, 255, 255), 5)
        if t > end_at:
            a = min(1, (t - end_at) / 0.8)
            ov = Image.new("RGBA", (W, H), (10, 40, 90, int(200 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            outline_text(d, W / 2, 230, "En sevdiğin balık hangisi?", F(90), (255, 255, 255), 9)
            outline_text(d, W / 2, 360, "Yorumlara yaz!", F(90, "Black"), (255, 205, 40), 9)
            for k, kim in enumerate(("lufer", "palamut", "hamsi", "istavrit")):
                fish(d, kim, 420 + k * 360, 640, 0.55 if kim != "hamsi" else 0.4, t + k, 1, False)
            d.rounded_rectangle([W / 2 - 330, 800, W / 2 + 330, 900], 30, fill=(220, 40, 40), outline=(20, 20, 30), width=5)
            outline_text(d, W / 2, 818, "ABONE OL  @luferpalamut", F(46, "Black"), (255, 255, 255), 0)
            outline_text(d, W / 2, 960, "Tonguç Balıkçılık iş birliğiyle", F(34, "Bold"), (230, 245, 255), 4)
        return img
    return frame

def sesleri_hazirla(ep, ses_dir, out):
    os.makedirs(f"{out}/ses", exist_ok=True); files, durs = [], []
    def dur(f):
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True); return float(r.stdout)
    for i, s in enumerate(ep["satirlar"]):
        dst = f"{out}/ses/{i:02d}.wav"
        if s["kim"] == "hepsi":  # 4 balık aynı anda: önce aynı uzunluğa getir, sonra karıştır
            ks = [k for k in BALIKLAR if os.path.exists(f"{ses_dir}/{i:02d}_{k}.wav")]  # sesi olan balıklar (2-4)
            srcs = [f"{ses_dir}/{i:02d}_{k}.wav" for k in ks]; ds = [dur(x) for x in srcs]; tgt = sorted(ds)[len(ds) // 2]
            ins, fl = [], []
            for j, (x, k, dd) in enumerate(zip(srcs, ks, ds)):
                ins += ["-i", x]; fl.append(f"[{j}:a]{SES[k]}:tempo={dd / tgt:.4f},highpass=f=70,aresample=44100[a{j}]".replace("rubberband=pitch=1.45:tempo=1.25:tempo", "rubberband=pitch=1.45:tempo").replace("rubberband=pitch=1.05:tempo=0.95:tempo", "rubberband=pitch=1.05:tempo"))
            fl.append("".join(f"[a{j}]" for j in range(len(ks))) + f"amix=inputs={len(ks)}:normalize=0,volume={2.4 / len(ks):.2f},acompressor=threshold=-18dB:ratio=3[o]")
            subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[o]", "-ac", "1", dst], check=True)
        else:
            src = f"{ses_dir}/{i:02d}.wav"
            af = SES[s["kim"]] + ",highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", af, "-ar", "44100", "-ac", "1", dst], check=True)
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst], capture_output=True, text=True)
        files.append(dst); durs.append(float(r.stdout))
    return files, durs

if __name__ == "__main__":
    ep = json.load(open(sys.argv[1], encoding="utf-8")); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
    ses_dir = sys.argv[sys.argv.index("--sesler") + 1]
    BG = make_bg(ep.get("tekne", True))
    MZ = ep.get("muzik")  # hazır şarkı (ör. vidIQ/Lyria): {"dosya": mp3, "basla": sn}; satırlarda "t": [bas, bit]
    if MZ:
        SB = 5.0 + BAR  # başlık kartı + 1 ölçü
        T = [(SB + s["t"][0], s["t"][1] - s["t"][0]) for s in ep["satirlar"]]
        mz_dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ses_dir], capture_output=True, text=True).stdout)
        end_at = SB + mz_dur + 0.5; total = end_at + 7.0; files = []
    else:
        files, durs = sesleri_hazirla(ep, ses_dir, OUT)
        T, total, end_at = build(ep, durs)
    AD = {"palamut": "Palamut", "lufer": "Lüfer", "hamsi": "Hamsi", "istavrit": "İstavrit", "balikci": "Balıkçı", "hepsi": "Hepsi"}
    json.dump([[round(st, 2), round(st + du, 2), AD.get(s["kim"], s["kim"].title()) + ": " + s["soz"]] for (st, du), s in zip(T, ep["satirlar"])],
              open(f"{OUT}/altyazi.json", "w", encoding="utf-8"), ensure_ascii=False)  # kisa_kes.py dikey Shorts altyazısı için
    frame = make_scene(ep, T, total, end_at)
    if "--kare" in sys.argv:
        pts = [2.0] + [st + du * 0.5 for st, du in T] + [total - 2]
        for k in sorted(set(int(a) for a in sys.argv[sys.argv.index("--kare") + 1].split(","))) if len(sys.argv) > sys.argv.index("--kare") + 1 and sys.argv[sys.argv.index("--kare") + 1][0].isdigit() else range(len(pts)):
            frame(pts[k]).resize((960, 540)).save(f"{OUT}/kare_{k:02d}.jpg", quality=85)
        print("kareler", round(total, 1)); sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", *ENC, "-an", f"{OUT}/v.mp4"], stdin=subprocess.PIPE)
    for i in range(int(total * FPS)): p.stdin.write(frame(i / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0
    sys.path.insert(0, os.path.join(ROOT, "tools")); import ses
    if MZ:  # şarkı kendi müziğiyle gelir: başlıkta hafif fon, sonra şarkı, sonda tekrar fon
        ses.uret(total, f"{OUT}/fon.wav", 21)
        cond = f"between(t,{SB - 0.8:.2f},{end_at:.2f})"
        fl = [f"[0:a]volume='if({cond},0,0.25)':eval=frame,aformat=sample_rates=44100:channel_layouts=stereo[m]",
              f"[1:a]adelay={int(SB*1000)}|{int(SB*1000)},aformat=sample_rates=44100:channel_layouts=stereo,apad[s]",
              "[m][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5[out]"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/fon.wav", "-i", ses_dir, "-filter_complex", ";".join(fl),
                        "-map", "[out]", "-ar", "48000", f"{OUT}/mix.wav"], check=True)
        final = f"{OUT}/{ep['slug']}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
        print(final, round(total, 1), "sn"); sys.exit()
    ses.uret(total, f"{OUT}/fon.wav", 21)
    BL = song_blocks(ep, T)
    if BL:
        inputs = ["-i", f"{OUT}/fon.wav"]; cond = "+".join(f"between(t,{a-0.5:.2f},{b+0.5:.2f})" for a, b in BL)
        fl = [f"[0:a]volume='if({cond},0.04,0.28)':eval=frame,aformat=sample_rates=44100:channel_layouts=stereo[m0]"]
        for j, (a, b) in enumerate(BL, 1):
            beat_track(b - a, f"{OUT}/ritim{j}.wav", seed=j); inputs += ["-i", f"{OUT}/ritim{j}.wav"]
            fl.append(f"[{j}:a]adelay={int(a*1000)}|{int(a*1000)},volume=0.55,aformat=sample_rates=44100:channel_layouts=stereo,apad[r{j}]")
        fl.append("[m0]" + "".join(f"[r{j}]" for j in range(1, len(BL) + 1)) + f"amix=inputs={len(BL)+1}:normalize=0:duration=first[m]")
        off = len(BL) + 1
    else:
        inputs = ["-i", f"{OUT}/fon.wav"]; fl = ["[0:a]volume=0.28,aformat=sample_rates=44100:channel_layouts=stereo[m]"]; off = 1
    vs = []
    for j, ((st, du), wav) in enumerate(zip(T, files), off):
        inputs += ["-i", wav]; fl.append(f"[{j}:a]adelay={int(st * 1000)}|{int(st * 1000)},aformat=sample_rates=44100:channel_layouts=stereo[a{j}]"); vs.append(f"[a{j}]")
    fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
    fl.append("[yan]apad[yanp]"); fl.append("[m][yanp]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[mk]")
    fl.append("[mk][ses]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5[out]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", f"{OUT}/mix.wav"], check=True)
    final = f"{OUT}/{ep['slug']}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", final], check=True)
    print(final, round(total, 1), "sn")
