"""Lüfer ile Palamut - genişletilmiş kadro çizimleri (7 Aralık 2026).

ciz(d, kim, x, y, s, t, face=1, acik=None, mood="normal")
  kim : lufer palamut hamsi istavrit  (fikra.fish)  +  ton mezgit barbun (balık kalıbı + aksesuar)
        kalkan mutur yengec karabatak (özel çizim)
  acik: 0..1 ağız açıklığı (sesten). None = kapalı.
Önizleme: python3 luferpalamut/kadro.py <cikti.png>
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fikra as FK

OL = (25, 30, 45)

# --- balık kalıbına eklenen yeni karakterler ---
FK.PAL.update({
    "ton": dict(body=(55, 85, 150), back=(20, 30, 75), belly=(225, 232, 240), fin=(30, 45, 95)),
    "mezgit": dict(body=(185, 190, 205), back=(120, 125, 150), belly=(240, 240, 248), fin=(150, 150, 175)),
    "barbun": dict(body=(225, 95, 95), back=(190, 55, 70), belly=(250, 220, 200), fin=(215, 120, 90)),
})
FK.SHAPE.update({"ton": (250, 1.35), "mezgit": (200, 0.9), "barbun": (180, 1.05)})
AD = {"lufer": "Lüfer", "palamut": "Palamut", "hamsi": "Hamsi", "istavrit": "İstavrit", "ton": "Tosun Dayı",
      "kalkan": "Kalkan Dede", "mezgit": "Mezgit Teyze", "mutur": "Mutur Mustafa", "barbun": "Barbun Bey",
      "yengec": "Yengeç Yaşar", "karabatak": "Karabatak Kemal", "balikci": "Balıkçı", "hepsi": "Hep birlikte"}
RENK = {"lufer": (90, 110, 140), "palamut": (35, 60, 130), "hamsi": (200, 50, 50), "istavrit": (170, 130, 20),
        "ton": (25, 45, 120), "kalkan": (130, 90, 40), "mezgit": (130, 80, 160), "mutur": (40, 120, 170),
        "barbun": (200, 50, 70), "yengec": (220, 110, 20), "karabatak": (40, 40, 50)}


def _mouth(d, mx, my, s, acik, w=20):
    mo = (4 + 26 * (acik or 0)) * s
    d.ellipse([mx - w * s, my - mo / 2 - 3, mx + w * s, my + mo / 2 + 3], fill=(150, 30, 40), outline=OL, width=max(1, int(2 * s)))


def _eye(d, ex, ey, er, face, s, look=None):
    d.ellipse([ex - er, ey - er, ex + er, ey + er], fill="white", outline=(20, 20, 30), width=max(2, int(4 * s)))
    lk = face if look is None else look
    pr = er * 0.46; po = er * 0.25 * lk
    d.ellipse([ex + po - pr, ey - pr, ex + po + pr, ey + pr], fill=(20, 20, 30))
    d.ellipse([ex + po - pr * 0.3, ey - pr * 0.7, ex + po + pr * 0.15, ey - pr * 0.25], fill="white")


def ciz(d, kim, x, y, s, t, face=1, acik=None, mood="normal"):
    if kim in ("lufer", "palamut", "hamsi", "istavrit", "ton", "mezgit", "barbun"):
        FK.fish(d, kim, x, y, s, t, face, False, mood, acik=acik if acik is not None else 0)
        _aksesuar(d, kim, x, y, s * FK.BUYUK, t, face)
    elif kim == "kalkan": kalkan(d, x, y, s, t, face, acik)
    elif kim == "mutur": mutur(d, x, y, s, t, face, acik)
    elif kim == "yengec": yengec(d, x, y, s, t, face, acik)
    elif kim == "karabatak": karabatak(d, x, y, s, t, face, acik)


def _aksesuar(d, kim, cx, cy, s, t, face):
    L, hk = FK.SHAPE[kim]
    def P(x, y): return (cx + face * x * s, cy + y * hk * s)
    if kim == "ton":
        # ton balığına özgü sarı küçük yüzgeççikler (kuyruk sapında)
        for k in range(5):
            bx = -L * 0.35 - k * 26
            for sg in (-1, 1):
                a = P(bx, sg * (44 - k * 6)); b = P(bx - 14, sg * (60 - k * 6)); c = P(bx - 22, sg * (40 - k * 6))
                d.polygon([a, b, c], fill=(250, 210, 40), outline=OL)
        # mavi ter bandı
        d.line([P(L * 0.66, -44), P(L * 0.30, -50)], fill=(40, 150, 230), width=max(6, int(24 * s)))
        d.line([P(L * 0.66, -40), P(L * 0.30, -46)], fill=(255, 255, 255), width=max(2, int(5 * s)))
        # madalya: kurdele + altın disk
        a = P(L * 0.55, 30); b = P(L * 0.35, 30); m = P(L * 0.45, 92)
        d.line([a, m], fill=(220, 40, 40), width=max(3, int(9 * s))); d.line([b, m], fill=(30, 90, 200), width=max(3, int(9 * s)))
        r = 22 * s
        d.ellipse([m[0] - r, m[1] - r, m[0] + r, m[1] + r], fill=(250, 200, 40), outline=(150, 100, 20), width=max(2, int(4 * s)))
        d.text((m[0] - 7 * s, m[1] - 12 * s), "1", fill=(150, 100, 20))
    elif kim == "mezgit":
        # mor örgü bere + ponpon
        hx, hy = P(L * 0.52, -58)
        d.chord([hx - 70 * s, hy - 55 * s, hx + 70 * s, hy + 40 * s], 180, 360, fill=(150, 80, 170), outline=OL, width=max(2, int(4 * s)))
        for k in range(-3, 4):
            d.line([(hx + k * 18 * s, hy - 8 * s), (hx + k * 14 * s, hy - 40 * s)], fill=(120, 60, 140), width=max(1, int(4 * s)))
        d.rectangle([hx - 70 * s, hy - 10 * s, hx + 70 * s, hy + 4 * s], fill=(120, 60, 140))
        pr = 18 * s
        d.ellipse([hx - pr, hy - 70 * s - pr, hx + pr, hy - 70 * s + pr], fill=(240, 190, 240), outline=OL, width=max(2, int(3 * s)))
        # yanakta pembe allık + kirpikler
        c2 = P(L * 0.75, 22); d.ellipse([c2[0] - 14 * s, c2[1] - 8 * s, c2[0] + 14 * s, c2[1] + 8 * s], fill=(240, 150, 170))
        ex, ey = P(L * 0.62, -14)
        for k in range(3):
            a = -1.9 + k * 0.45
            d.line([(ex + 28 * s * math.cos(a) * face, ey + 28 * s * math.sin(a)), (ex + 44 * s * math.cos(a) * face, ey + 44 * s * math.sin(a))], fill=OL, width=max(2, int(4 * s)))
    elif kim == "barbun":
        # bıyık + papyon + bıyık altı çeneden iki barbel (barbunya bıyıkları)
        mx, my = P(L * 0.86, 8)
        for sg in (-1, 1):
            d.arc([mx - 40 * s + sg * 18 * s, my - 16 * s, mx + 10 * s + sg * 18 * s, my + 14 * s], 180 if sg < 0 else 270, 360 if sg < 0 else 90, fill=OL, width=max(3, int(8 * s)))
        b1 = P(L * 0.8, 46)
        for k in (0, 1):
            d.line([b1, (b1[0] + face * (8 + 12 * k) * s, b1[1] + (34 + 6 * math.sin(t * 3 + k)) * s)], fill=(250, 230, 150), width=max(2, int(5 * s)))
        px, py = P(L * 0.5, 56)
        d.polygon([(px, py), (px - 26 * s, py - 18 * s), (px - 26 * s, py + 18 * s)], fill=(30, 30, 40))
        d.polygon([(px, py), (px + 26 * s, py - 18 * s), (px + 26 * s, py + 18 * s)], fill=(30, 30, 40))
        d.ellipse([px - 8 * s, py - 8 * s, px + 8 * s, py + 8 * s], fill=(220, 190, 60))


# --- özel çizimler ---
def kalkan(d, cx, cy, s, t, face=1, acik=None):
    """Kumda yatan yassı kalkan; iki göz üstte, yosun pipo. face: gözlerin baktığı yön (çoğu zaman yanlış yön!)."""
    rx, ry = 200 * s, 70 * s; b = 3 * math.sin(t * 1.5) * s
    # kenar yüzgeç saçağı
    for k in range(40):
        a = 2 * math.pi * k / 40; w = 1 + 0.08 * math.sin(t * 4 + k)
        p1 = (cx + rx * math.cos(a), cy + b + ry * math.sin(a)); p2 = (cx + rx * 1.12 * w * math.cos(a), cy + b + ry * 1.25 * w * math.sin(a))
        d.line([p1, p2], fill=(150, 110, 60), width=max(3, int(10 * s)))
    d.ellipse([cx - rx, cy + b - ry, cx + rx, cy + b + ry], fill=(175, 135, 80), outline=OL, width=max(2, int(5 * s)))
    # benekler (kalkanın sırt yumruları)
    rng = np.random.default_rng(5)
    for _ in range(14):
        a = rng.uniform(0, 2 * math.pi); r = rng.uniform(0.2, 0.8)
        px, py = cx + rx * r * math.cos(a), cy + b + ry * r * math.sin(a); q = rng.uniform(6, 12) * s
        d.ellipse([px - q, py - q * 0.7, px + q, py + q * 0.7], fill=(120, 85, 45))
    # kuyruk
    tx = cx - face * rx * 1.05
    d.polygon([(tx, cy + b), (tx - face * 70 * s, cy + b - 50 * s), (tx - face * 70 * s, cy + b + 50 * s)], fill=(150, 110, 60), outline=OL)
    # iki göz yan yana, üstte (kalkanın tuhaflığı); kaşlar beyaz (dede)
    ex = cx + face * rx * 0.45; ey = cy + b - ry * 0.55; er = 24 * s
    for k in (0, 1):
        exx = ex + face * k * 48 * s; eyy = ey - k * 14 * s
        _eye(d, exx, eyy, er, face, s)
        d.arc([exx - er, eyy - er * 1.9, exx + er, eyy - er * 0.6], 200, 340, fill=(245, 245, 245), width=max(3, int(8 * s)))
    # ağız + yosun pipo
    mx, my = cx + face * rx * 0.88, cy + b + ry * 0.2
    _mouth(d, mx, my, s * 0.8, acik)
    px, py = mx + face * 18 * s, my + 6 * s
    d.line([(px, py), (px + face * 60 * s, py + 10 * s)], fill=(50, 120, 60), width=max(3, int(9 * s)))
    d.rounded_rectangle([px + face * 50 * s - 14 * s, py - 18 * s, px + face * 50 * s + 14 * s, py + 14 * s], 6, fill=(40, 100, 50), outline=OL)
    for k in range(3):  # pipodan baloncuk
        bb = (t * 0.8 + k / 3) % 1
        bx, by = px + face * 50 * s + 10 * math.sin(t * 2 + k) * s, py - 24 * s - bb * 120 * s
        r = (5 + 5 * bb) * s; d.ellipse([bx - r, by - r, bx + r, by + r], outline=(220, 245, 255), width=2)


def mutur(d, cx, cy, s, t, face=1, acik=None):
    """Mutur (Karadeniz'in küçük yunusu): yuvarlak kafa, gagasız; kırmızı cankurtaran simidi + düdük."""
    wig = math.sin(t * 5) * 0.2
    def P(x, y): return (cx + face * x * s, cy + y * s)
    body = [P(170 - 340 * u, -60 * math.sin(math.pi * min(1, u * 1.15) ** 0.8) - 2) for u in np.linspace(0, 1, 30)] + \
           [P(170 - 340 * u, 48 * math.sin(math.pi * min(1, u * 1.15) ** 0.8)) for u in np.linspace(1, 0, 30)]
    # kuyruk (yatay yüzgeç)
    tx = -175
    d.polygon([P(tx + 10, 0), P(tx - 60, -45 + 30 * wig), P(tx - 40, 0), P(tx - 60, 45 + 30 * wig)], fill=(95, 110, 130), outline=OL, width=max(2, int(4 * s)))
    d.polygon(body, fill=(110, 125, 145), outline=OL, width=max(2, int(5 * s)))
    d.polygon([P(150, 10), P(40, 46), P(-100, 34), P(-60, 12)], fill=(215, 222, 230))  # açık karın
    d.polygon([P(-10, -54), P(-50, -110), P(-70, -52)], fill=(95, 110, 130), outline=OL, width=max(2, int(4 * s)))  # sırt yüzgeci
    d.polygon([P(70, 30), P(20, 80 + 10 * math.sin(t * 6)), P(10, 34)], fill=(95, 110, 130), outline=OL)
    _eye(d, *P(120, -18), 22 * s, face, s)
    # gülümseyen ağız
    mx, my = P(150, 18)
    if acik and acik > 0.05: _mouth(d, mx, my, s * 0.8, acik)
    else: d.arc([mx - 30 * s, my - 18 * s, mx + 10 * s, my + 10 * s], 20, 160, fill=OL, width=max(2, int(5 * s)))
    # cankurtaran simidi (gövdeye geçmiş)
    rx_, ry_ = 34 * s, 72 * s; sx, sy = P(-20, -2)
    d.ellipse([sx - rx_, sy - ry_, sx + rx_, sy + ry_], outline=(225, 40, 40), width=max(6, int(22 * s)))
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        d.arc([sx - rx_, sy - ry_, sx + rx_, sy + ry_], math.degrees(a) - 12, math.degrees(a) + 12, fill="white", width=max(6, int(22 * s)))
    # düdük
    wx, wy = P(95, 34)
    d.line([P(110, 20), (wx, wy)], fill=(240, 200, 40), width=max(2, int(4 * s)))
    d.rounded_rectangle([wx - 14 * s, wy - 4 * s, wx + 14 * s, wy + 12 * s], 4, fill=(240, 200, 40), outline=OL)


def yengec(d, cx, cy, s, t, face=1, acik=None):
    """Yengeç Yaşar: turuncu kabuk, sap gözler, baret, kıskacında anahtar. Yan yan yürür."""
    walk = math.sin(t * 8)
    for sg in (-1, 1):  # bacaklar
        for k in range(3):
            bx = cx + sg * (60 + k * 22) * s; by = cy + 20 * s
            kx = bx + sg * 40 * s; ky = by + (30 + 8 * walk * (1 if k % 2 else -1)) * s
            d.line([(bx, by), (kx, ky - 20 * s), (kx + sg * 12 * s, ky + 30 * s)], fill=(200, 90, 20), width=max(3, int(10 * s)), joint="curve")
    d.ellipse([cx - 120 * s, cy - 70 * s, cx + 120 * s, cy + 60 * s], fill=(240, 120, 30), outline=OL, width=max(2, int(5 * s)))
    d.arc([cx - 90 * s, cy - 50 * s, cx + 90 * s, cy + 20 * s], 200, 340, fill=(255, 170, 90), width=max(2, int(6 * s)))
    # kollar ve kıskaçlar
    for sg in (-1, 1):
        ax, ay = cx + sg * 110 * s, cy - 10 * s; kx, ky = cx + sg * 175 * s, cy - 70 * s + 6 * math.sin(t * 3 + sg) * s
        d.line([(ax, ay), (kx, ky)], fill=(220, 100, 25), width=max(4, int(16 * s)))
        op = 0.35 + 0.25 * abs(math.sin(t * 4))
        d.pieslice([kx - 40 * s, ky - 40 * s, kx + 40 * s, ky + 40 * s], -90 + sg * 0 + math.degrees(op) * 0.5, 270 - math.degrees(op) * 0.5 if sg > 0 else 270, fill=(240, 120, 30), outline=OL, width=max(2, int(4 * s)))
        if sg == face:  # anahtar
            d.line([(kx, ky - 30 * s), (kx + sg * 10 * s, ky - 100 * s)], fill=(170, 175, 185), width=max(4, int(12 * s)))
            hx, hy = kx + sg * 10 * s, ky - 110 * s
            d.chord([hx - 22 * s, hy - 22 * s, hx + 22 * s, hy + 22 * s], 220, 140, fill=(170, 175, 185), outline=OL)
    # sap gözler
    for sg in (-1, 1):
        ex, ey = cx + sg * 36 * s, cy - 120 * s
        d.line([(cx + sg * 30 * s, cy - 60 * s), (ex, ey)], fill=(220, 100, 25), width=max(3, int(10 * s)))
        _eye(d, ex, ey, 20 * s, face, s)
    # baret
    d.chord([cx - 70 * s, cy - 170 * s, cx + 70 * s, cy - 100 * s], 180, 360, fill=(250, 210, 40), outline=OL, width=max(2, int(4 * s)))
    d.rectangle([cx - 82 * s, cy - 138 * s, cx + 82 * s, cy - 130 * s], fill=(230, 180, 30), outline=OL)
    _mouth(d, cx, cy + 10 * s, s * 0.9, acik, w=26)


def karabatak(d, cx, cy, s, t, face=1, acik=None):
    """Karabatak Kemal: siyah dalgıç kuşu, uzun boyun, kancalı sarı gaga, dalgıç gözlüğü."""
    fl = math.sin(t * 4)
    def P(x, y): return (cx + face * x * s, cy + y * s)
    # perde ayaklar (arkada)
    for k in (0, 1):
        fx, fy = P(-150 - 10 * k, 30 + 20 * k)
        d.polygon([(fx, fy), (fx - face * 50 * s, fy - 18 * s + 10 * fl * s), (fx - face * 50 * s, fy + 22 * s)], fill=(40, 40, 45), outline=OL)
    d.ellipse([*P(-160, -55), *P(80, 60)] if face > 0 else [*P(80, -55), *P(-160, 60)], fill=(35, 38, 48), outline=OL, width=max(2, int(5 * s)))
    # kanat
    d.chord([*P(-120, -60 - 10 * fl), *P(40, 40)] if face > 0 else [*P(40, -60 - 10 * fl), *P(-120, 40)], 180, 360, fill=(55, 60, 75), outline=OL, width=max(2, int(4 * s)))
    # boyun + kafa
    d.line([P(60, -10), P(110, -80), P(130, -120)], fill=(35, 38, 48), width=max(8, int(40 * s)), joint="curve")
    hx, hy = P(140, -135)
    d.ellipse([hx - 42 * s, hy - 38 * s, hx + 42 * s, hy + 38 * s], fill=(35, 38, 48), outline=OL, width=max(2, int(4 * s)))
    # gaga (alt çene açılır)
    op = (acik or 0) * 22 * s
    bx = hx + face * 36 * s
    d.polygon([(bx, hy - 10 * s), (bx + face * 85 * s, hy - 4 * s), (bx + face * 95 * s, hy + 6 * s), (bx + face * 80 * s, hy + 2 * s), (bx, hy + 2 * s)], fill=(240, 190, 50), outline=OL)
    d.polygon([(bx, hy + 4 * s), (bx + face * 78 * s, hy + 6 * s + op), (bx, hy + 14 * s + op * 0.5)], fill=(220, 160, 40), outline=OL)
    # dalgıç gözlüğü
    gx = hx + face * 6 * s
    d.line([(hx - face * 40 * s, hy - 12 * s), (gx, hy - 12 * s)], fill=(60, 140, 200), width=max(3, int(8 * s)))
    d.rounded_rectangle([gx - 26 * s, hy - 32 * s, gx + 30 * s, hy + 6 * s], 12, fill=(150, 220, 250), outline=(30, 90, 150), width=max(2, int(6 * s)))
    _eye(d, gx + face * 4 * s, hy - 13 * s, 12 * s, face, s)
    # kaş: kötü adam
    d.line([(gx - face * 22 * s, hy - 44 * s), (gx + face * 26 * s, hy - 34 * s)], fill=(20, 20, 25), width=max(3, int(8 * s)))


if __name__ == "__main__":
    W_, H_ = 1600, 1000
    img = Image.new("RGB", (W_, H_), (40, 130, 190)); d = ImageDraw.Draw(img)
    from PIL import ImageFont
    f = FK.F(34, "Bold")
    yer = [("ton", 300, 220, 0.7), ("mezgit", 800, 200, 0.75), ("barbun", 1280, 200, 0.8),
           ("kalkan", 280, 560, 0.75), ("mutur", 800, 560, 0.85), ("yengec", 1300, 600, 0.8), ("karabatak", 700, 850, 0.8)]
    for kim, x, y, s in yer:
        ciz(d, kim, x, y, s, 0.4, 1, acik=0.5)
        tw = d.textlength(AD[kim], font=f); d.text((x - tw / 2, y + 120 * s + 40), AD[kim], font=f, fill="white", stroke_width=5, stroke_fill=(20, 20, 30))
    img.save(sys.argv[1] if len(sys.argv) > 1 else "kadro.png")
