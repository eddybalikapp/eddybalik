"""Animasyonlu düğüm sahneleri: açık zemin, dokulu yeşil ip, metal iğne (el yok).
make_short.py, adımda "scene" alanı varsa sahne(img, ad, t) çağırır.
Sahne kartı: 960x900, ekranda (60, 470) konumunda.
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
EL = None  # el fotoğrafları kaldırıldı
CW, CH, SS = 960, 900, 2           # kart boyutu, süper örnekleme
CX, CY = 60, 470                   # karttaki konum

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

# ---------- açık stüdyo zemini (hafif vinyet) ----------
_y, _x = np.mgrid[0:CH * SS, 0:CW * SS].astype(np.float32)
_r = np.hypot((_x - CW * SS / 2) / (CW * SS), (_y - CH * SS * 0.45) / (CH * SS))
_g = 246 - 40 * _r ** 2
_n = np.random.default_rng(7).normal(0, 1.2, _g.shape)
TABLE = Image.fromarray(np.clip(np.dstack([_g + _n - 2, _g + _n, _g + _n + 3]), 0, 255).astype(np.uint8))
_cm = Image.new("L", (CW, CH), 0); ImageDraw.Draw(_cm).rounded_rectangle([0, 0, CW - 1, CH - 1], 36, fill=255)
CARD_MASK = _cm

def put_hand(*a, **k):
    """Eller kullanılmıyor (Erdinç isteği)."""
    return

# ---------- yol yardımcıları ----------
def catmull(pts, n=20):
    pts = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = map(np.array, pts[i - 1:i + 3])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(np.array(pts[-2])); return [tuple(map(float, p)) for p in out]

def partial(path, frac):
    if frac >= 1: return path
    if frac <= 0: return path[:1]
    L = [0.0]
    for p, q in zip(path, path[1:]): L.append(L[-1] + math.dist(p, q))
    tgt = L[-1] * frac; out = [path[0]]
    for i in range(1, len(path)):
        if L[i] <= tgt: out.append(path[i])
        else:
            p, q = path[i - 1], path[i]; r = (tgt - L[i - 1]) / max(1e-6, L[i] - L[i - 1])
            out.append((p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r)); break
    return out

def offset(path, d):
    out = []
    for i, p in enumerate(path):
        a = path[max(0, i - 1)]; b = path[min(len(path) - 1, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty) or 1
        out.append((p[0] - ty / l * d, p[1] + tx / l * d))
    return out

# ---------- ip ----------
PAL = {"g": ((18, 82, 34), (46, 160, 64), (90, 200, 100), (150, 232, 140), (24, 104, 40)),
       "b": ((20, 58, 120), (58, 128, 210), (105, 168, 236), (205, 230, 255), (36, 92, 168))}
G_DARK, G_BASE, G_HI, G_STRIPE = (18, 82, 34), (46, 160, 64), (150, 232, 140), (24, 104, 40)
def rope(cv, path, w=15, frac=1.0, shadow=True, col="g"):
    G_DARK, G_BASE, G_MID, G_HI, G_STRIPE = PAL[col]
    p = partial(path, frac)
    if len(p) < 2: return
    P = [(x * SS, y * SS) for x, y in p]; ws = w * SS
    d = ImageDraw.Draw(cv)
    if shadow:
        sh = Image.new("L", (cv.width // 4, cv.height // 4), 0)
        ImageDraw.Draw(sh).line([(x / 4 + 2 * SS, y / 4 + 3 * SS) for x, y in P], fill=150, width=max(1, ws // 4), joint="curve")
        sh = sh.filter(ImageFilter.GaussianBlur(2.5)).resize(cv.size)
        cv.paste(Image.new("RGB", cv.size, (150, 150, 156)), (0, 0), sh)
    d.line(P, fill=G_DARK, width=ws + 4 * SS, joint="curve")
    d.line(P, fill=G_BASE, width=ws, joint="curve")
    d.line(offset(P, -ws * 0.18), fill=G_MID, width=max(2, int(ws * 0.45)), joint="curve")
    d.line(offset(P, -ws * 0.22), fill=G_HI, width=max(2, int(ws * 0.14)), joint="curve")
    # örgü/burgu çizgileri
    step, acc = ws * 0.7, 0.0
    for i in range(1, len(P)):
        a, b = P[i - 1], P[i]; seg = math.dist(a, b)
        if seg == 0: continue
        tx, ty = (b[0] - a[0]) / seg, (b[1] - a[1]) / seg; nx, ny = -ty, tx
        while acc < seg:
            cx, cy = a[0] + tx * acc, a[1] + ty * acc; r = ws * 0.48
            d.line([(cx - nx * r - tx * r * 0.7, cy - ny * r - ty * r * 0.7), (cx + nx * r + tx * r * 0.7, cy + ny * r + ty * r * 0.7)],
                   fill=G_STRIPE, width=max(1, SS))
            acc += step
        acc -= seg
    for q in (P[0], P[-1]):                              # yuvarlak uçlar
        r = ws / 2; d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=G_BASE, outline=G_DARK, width=SS)

def double_rope(cv, path, gap=17, w=13, frac=1.0):
    """İkiye katlanmış misina: path ucu = halka (bight)."""
    a = offset(path, gap / 2); b = offset(path, -gap / 2)
    tip = path[-1]; t0 = path[-2]; ang = math.atan2(tip[1] - t0[1], tip[0] - t0[0])
    arc = [(tip[0] + math.cos(ang + math.pi / 2 - k) * gap / 2, tip[1] + math.sin(ang + math.pi / 2 - k) * gap / 2) for k in np.linspace(0, math.pi, 8)]
    loop = a + arc + b[::-1]
    if frac >= 1: rope(cv, loop, w); return
    n = len(a); fa = partial(a, frac); fb = partial(b, frac)
    rope(cv, fa, w); rope(cv, fb, w)

# ---------- iğne ----------
M_DARK, M_BASE, M_HI = (58, 62, 70), (150, 158, 168), (238, 242, 248)
def hook(cv, eye=(420, 260), s=1.0, part="all"):
    """part: 'back' göz halkasının arka yarısı, 'front' kalan her şey, 'all' hepsi."""
    d = ImageDraw.Draw(cv); ex, ey = eye
    S = lambda x, y: ((ex + x * s) * SS, (ey + y * s) * SS)
    def stroke(pts, w):
        P = [S(*p) for p in pts]
        d.line(P, fill=M_DARK, width=int((w + 5) * s * SS), joint="curve")
        d.line(P, fill=M_BASE, width=int(w * s * SS), joint="curve")
        d.line(offset(P, -w * s * SS * 0.2), fill=M_HI, width=max(2, int(w * s * SS * 0.25)), joint="curve")
    r = 24
    ring = lambda a0, a1: [(math.cos(a) * r, math.sin(a) * r) for a in np.linspace(a0, a1, 24)]
    if part in ("back", "all"): stroke(ring(math.pi, 2 * math.pi), 9)
    if part == "back": return
    if part == "all" or part == "front": stroke(ring(0, math.pi), 9)
    bend = [(math.cos(a) * 62 - 62, 330 + math.sin(a) * 62) for a in np.linspace(0, math.pi, 30)]
    body = [(0, r)] + [(0, y) for y in np.linspace(r + 10, 330, 12)] + bend + [(-124, 250)]
    stroke(body, 12)
    d.polygon([S(-131, 252), S(-117, 252), S(-124, 205)], fill=M_BASE, outline=M_DARK)          # uç
    d.polygon([S(-124, 262), S(-100, 290), S(-118, 275)], fill=M_BASE, outline=M_DARK)          # tırnak

def arrow(cv, p, q, col=(255, 150, 40), w=9):
    d = ImageDraw.Draw(cv); P = (p[0] * SS, p[1] * SS); Q = (q[0] * SS, q[1] * SS)
    d.line([P, Q], fill=col, width=w * SS); ang = math.atan2(Q[1] - P[1], Q[0] - P[0])
    for s_ in (-1, 1): d.line([Q, (Q[0] - 34 * SS * math.cos(ang + s_ * 0.5), Q[1] - 34 * SS * math.sin(ang + s_ * 0.5))], fill=col, width=w * SS)

def knot_blob(cv, c, n=3, w=14, rx=26, ry=13):
    for i in range(n):
        yy = c[1] - (n - 1) * ry * 0.7 + i * ry * 1.4
        pts = [(c[0] + math.cos(a) * rx, yy + math.sin(a) * ry) for a in np.linspace(0.15, 2 * math.pi - 0.15, 30)]
        rope(cv, pts, w, shadow=(i == 0))

# ---------- PALOMAR sahneleri ----------
E = (400, 250)                          # iğne gözü
TOP = (1010, 90)                        # ana misina kadraj dışından gelir

def palomar_1(cv, t):                   # misinayı katla, gözden geçir
    k = ease((t - 0.3) / 2.2)
    hook(cv, E, part="back")
    path = catmull([TOP, (700, 160), (520, 210), (E[0] + 10, E[1]), (E[0] - 60, E[1] + 10), (E[0] - 150, E[1] + 40)])
    double_rope(cv, path, frac=k)
    hook(cv, E, part="front")
    put_hand(cv, "sol", TOP)
    if k > 0.95: arrow(cv, (E[0] - 40, E[1] + 120), (E[0] - 130, E[1] + 70))

def _overhand_path(o):
    """Katlı misinanın gözden sonra yaptığı gevşek basit düğüm + sarkan halka."""
    return catmull([(E[0] - 10, E[1]), (E[0] - 90, E[1] - 40), (E[0] - 140, E[1] - 140), (E[0] - 40, E[1] - 200),
                    (E[0] + 90, E[1] - 150), (E[0] + 120, E[1] - 40), (E[0] + 70 + o[0], E[1] + 120 + o[1]),
                    (E[0] + 150 + o[0], E[1] + 330 + o[1]), (E[0] + 230 + o[0], E[1] + 520 + o[1])])

def palomar_2(cv, t):                   # basit düğüm at, iğneyi içinden geçirmeden
    k = ease((t - 0.3) / 2.2)
    hook(cv, E, part="back")
    main = catmull([TOP, (700, 160), (520, 210), (E[0] + 10, E[1])])
    double_rope(cv, main + [(E[0] - 12, E[1] + 2)])
    double_rope(cv, _overhand_path((-70, -40)), frac=k)
    hook(cv, E, part="front")
    put_hand(cv, "sol", TOP)
    tip = _overhand_path((-70, -40))[-1]
    if k > 0.9: put_hand(cv, "sag", tip, dx=0, dy=0)

def palomar_3(cv, t):                   # halkayı iğnenin üstünden geçir
    k = ease((t - 0.3) / 2.4)
    hook(cv, E, part="back")
    main = catmull([TOP, (700, 160), (520, 210), (E[0] + 10, E[1])])
    double_rope(cv, main + [(E[0] - 12, E[1] + 2)])
    kn = (E[0] + 10, E[1] - 60)
    knot_blob(cv, kn, n=2, rx=36, ry=16)
    hook(cv, E, part="front")
    cx = E[0] + 230 - 292 * k; cy = E[1] + 380
    rx, ry = 120, 190
    ell = [(cx + math.sin(a) * rx, cy - math.cos(a) * ry) for a in np.linspace(0.0, 2 * math.pi, 60)]
    left = catmull([(kn[0] - 14, kn[1] + 10), (cx - 40, cy - ry + 20)]) 
    right = catmull([(kn[0] + 14, kn[1] + 10), (cx + 40, cy - ry + 20)])
    top_i = 0
    loop = catmull([(kn[0] - 10, kn[1] + 12), (cx - rx * 0.7, cy - ry * 0.55), (cx - rx, cy + 20), (cx - rx * 0.5, cy + ry * 0.85),
                    (cx, cy + ry), (cx + rx * 0.5, cy + ry * 0.85), (cx + rx, cy + 20), (cx + rx * 0.7, cy - ry * 0.55), (kn[0] + 10, kn[1] + 12)], n=14)
    double_rope(cv, loop[:len(loop) // 2 + 1], gap=0.01, w=0)  if False else None
    rope(cv, loop, 13); rope(cv, offset(loop, 17), 13)
    put_hand(cv, "sol", TOP)
    put_hand(cv, "sag", (cx - 10, cy + ry + 6))
    if k < 0.9: arrow(cv, (cx + 170, cy + 60), (cx + 60, cy + 60))

def palomar_4(cv, t):                   # ıslat, iki ucu birlikte çek
    k = ease((t - 0.3) / 2.0)
    pull = 30 * k
    hook(cv, (E[0], E[1] + pull), part="back")
    main = catmull([(TOP[0], TOP[1] - pull), (700, 150), (520, 200), (E[0] + 6, E[1] + pull - 14)])
    rope(cv, main, 12)
    tag = catmull([(E[0] + 10, E[1] + pull - 30), (E[0] + 110, E[1] - 20), (E[0] + 260, E[1] - 60 - pull)])
    rope(cv, tag, 11)
    knot_blob(cv, (E[0], E[1] + pull - 22), n=3, rx=30 - 8 * k, ry=12)
    hook(cv, (E[0], E[1] + pull), part="front")
    put_hand(cv, "sol", (TOP[0], TOP[1] - pull))
    put_hand(cv, "sag", (E[0] - 124, E[1] + pull + 400))
    arrow(cv, (700, 300), (820, 220))

def palomar_5(cv, t):                   # fazlalığı kes, hazır
    k = ease(t / 1.2)
    e2 = (560, 230)
    hook(cv, e2, s=1.25, part="back")
    rope(cv, catmull([(1010, 0), (820, 80), (680, 150), (e2[0] + 4, e2[1] - 34)]), 15)
    knot_blob(cv, (e2[0], e2[1] - 30), n=3, rx=30, ry=14, w=14)
    rope(cv, [(e2[0] + 20, e2[1] - 40), (e2[0] + 30 + 60 * (1 - k), e2[1] - 60 - 70 * (1 - k))], 14, shadow=False)
    hook(cv, e2, s=1.25, part="front")
    if k < 0.95:
        d = ImageDraw.Draw(cv); x, y = (e2[0] + 70) * SS, (e2[1] - 90) * SS
        d.line([(x - 40 * SS, y), (x + 40 * SS, y)], fill=(230, 60, 60), width=5 * SS)

SCENES = {f"palomar_{i}": globals()[f"palomar_{i}"] for i in range(1, 6)}

ZOOM = {"klinc": (1.15, (480, 450)), "trilene": (1.15, (480, 450)), "uni": (1.15, (480, 450)), "snell": (1.1, (480, 450)),
        "ciftuni": (1.4, (480, 450)), "kan": (1.45, (480, 460)), "cerrah": (1.4, (480, 380)), "albright": (1.5, (650, 450)),
        "fg": (1.4, (600, 420)), "cilmek": (1.0, (480, 450)), "dropper": (1.2, (480, 450)), "kaymaz": (1.1, (480, 420)), "arbor": (1.15, (520, 420))}

def sahne(img, name, t):
    if name not in SCENES:
        import dugumler  # noqa: F401  (diğer düğümleri SCENES'e ekler)
    cv = TABLE.copy()
    SCENES[name](cv, t)
    z, (fx, fy) = ZOOM.get(name.rsplit("_", 1)[0], (1.0, (CW / 2, CH / 2)))
    if z != 1.0:
        w, h = CW / z, CH / z; x0 = min(max(fx - w / 2, 0), CW - w); y0 = min(max(fy - h / 2, 0), CH - h)
        cv = cv.crop((int(x0 * SS), int(y0 * SS), int((x0 + w) * SS), int((y0 + h) * SS)))
    card = cv.resize((CW, CH), Image.LANCZOS)
    img.paste(card, (CX, CY), CARD_MASK)
