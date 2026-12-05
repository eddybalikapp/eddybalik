"""Düğüm sahneleri (palomar dışındakiler). gercek.SCENES sözlüğüne kayıt olur.
Her sahne fn(cv, t): cv = 2x süper örneklemeli kart (960x900 mantıksal koordinat).
"""
import math
import numpy as np
from PIL import ImageDraw
from gercek import (SCENES, SS, ease, catmull, partial, offset, rope, hook, arrow, knot_blob)

def K(t, a=0.3, b=2.2): return ease((t - a) / b)
def V(p): return np.array(p, dtype=float)

def R(cv, pts, col="g", w=15, frac=1.0, shadow=True, n=10):
    rope(cv, catmull(pts, n) if len(pts) > 2 else list(pts), w=w, frac=frac, shadow=shadow, col=col)

def coil(A, B, n, r, side=1):
    """A->B ekseni etrafında n tur. Dönüş: yol noktaları, öndeki parçalar."""
    A, B = V(A), V(B); L = np.linalg.norm(B - A); t = (B - A) / L; nr = np.array([-t[1], t[0]]) * side
    pitch = L / max(n, 1); pts, fr = [], []
    for i in range(n):
        c1 = A + t * (i * pitch); c2 = A + t * (i * pitch + pitch / 2)
        p, q = c1 + nr * r, c2 - nr * r
        pts += [tuple(p), tuple(q)]; fr.append((tuple(p), tuple((c1 + c2) / 2 + t * pitch * 0.05), tuple(q)))
    return pts, fr

def wrapped(cv, before, A, B, n, r, after, col="g", w=13, axis=None, kw=1.0, side=1):
    """before + n tur (A->B) + after yolu; eksen çizimi (axis fn) sarımların arasına girer."""
    m = int(round(n * kw)); pts, fr = coil(A, B, n, r, side)
    path = list(before) + pts[:2 * m] + (list(after) if m == n else [])
    R(cv, path, col, w, n=6)
    if axis: axis()
    for f in fr[:m]: R(cv, list(f), col, w, shadow=False, n=4)

# ================= İĞNEYE BAĞLANANLAR =================
E = (470, 520); HS = 0.9
def HB(cv, e=E): hook(cv, e, HS, part="back")
def HF(cv, e=E): hook(cv, e, HS, part="front")
STAND = [(470, -30), (470, 498)]
EXIT = [(472, 525), (492, 548), (540, 535)]

# ---- Geliştirilmiş klinç ----
def klinc_1(cv, t):
    k = K(t); HB(cv)
    R(cv, STAND + EXIT[:2] + [(560, 500), (600, 380), (620, 220)], frac=0.55 + 0.45 * k)
    HF(cv)
    arrow(cv, (700, 380), (640, 260))

def _klinc_axis(cv): return lambda: R(cv, STAND, n=2)

def klinc_2(cv, t, kw=None):
    k = K(t, 0.3, 3.0) if kw is None else kw; HB(cv)
    wrapped(cv, EXIT + [(560, 500)], (470, 455), (470, 220), 6, 22, [(500, 200), (560, 190)], axis=_klinc_axis(cv), kw=k)
    HF(cv)

def klinc_3(cv, t):
    k = K(t); HB(cv)
    back = [(500, 200), (575, 220), (600, 360), (560, 470), (490, 482), (430, 478), (380, 462)]
    wrapped(cv, EXIT + [(560, 500)], (470, 455), (470, 220), 6, 22, partial(catmull(back, 8), 0.25 + 0.75 * k), axis=_klinc_axis(cv))
    HF(cv)
    if k > 0.6: arrow(cv, (330, 520), (410, 480))

def klinc_4(cv, t):
    k = K(t); HB(cv)
    back = [(500, 200), (575, 220), (600, 360), (560, 470), (490, 482), (430, 478), (395, 440), (430, 380), (500, 360), (580, 330), (660, 300)]
    wrapped(cv, EXIT + [(560, 500)], (470, 455), (470, 220), 6, 22, partial(catmull(back, 8), 0.55 + 0.45 * k), axis=_klinc_axis(cv))
    HF(cv)
    arrow(cv, (420, 300), (520, 330))

def klinc_5(cv, t):
    k = K(t, 0.2, 1.8); HB(cv)
    top = 220 + (395 - 220) * k
    wrapped(cv, EXIT[:2] + [(520, 520)], (470, 492), (470, top), 6, 22 - 6 * k, [(500, top - 8), (540 - 20 * k, top - 20 - 60 * (1 - k))], axis=_klinc_axis(cv))
    HF(cv)

# ---- Trilene ----
def _eye_turns(cv, n=2):
    for i in range(n):
        o = i * 9
        R(cv, [(470 + o, 496), (452 + o, 520), (470 + o, 545), (492 + o, 525), (480 + o, 500)], w=12, n=6)

def trilene_1(cv, t):
    k = K(t); HB(cv)
    R(cv, STAND, n=2); _eye_turns(cv, 1 + int(k > 0.5))
    R(cv, [(492, 525), (540, 520), (590, 430), (620, 300)], frac=k, w=13)
    HF(cv)
    arrow(cv, (380, 640), (440, 570))

def trilene_2(cv, t):
    k = K(t, 0.3, 3.0); HB(cv); _eye_turns(cv, 2)
    wrapped(cv, [(500, 525), (550, 510)], (470, 455), (470, 230), 5, 22, [(500, 210), (560, 200)], axis=lambda: R(cv, STAND, n=2), kw=k)
    HF(cv)

def trilene_3(cv, t):
    k = K(t); HB(cv); _eye_turns(cv, 2)
    back = [(500, 210), (575, 230), (595, 380), (540, 500), (480, 520), (420, 528), (370, 540)]
    wrapped(cv, [(500, 525), (550, 510)], (470, 455), (470, 230), 5, 22, partial(catmull(back, 8), 0.2 + 0.8 * k), axis=lambda: R(cv, STAND, n=2))
    HF(cv)
    arrow(cv, (600, 600), (520, 540))

def trilene_4(cv, t):
    k = K(t, 0.2, 1.8); HB(cv); _eye_turns(cv, 2)
    top = 230 + (400 - 230) * k
    wrapped(cv, [(500, 525), (520, 505)], (470, 488), (470, top), 5, 22 - 6 * k, [(495, top - 8), (530, top - 20 - 60 * (1 - k))], axis=lambda: R(cv, STAND, n=2))
    HF(cv)

# ---- Uni ----
U2 = 490
def uni_1(cv, t):
    k = K(t); HB(cv)
    R(cv, STAND, n=2)
    R(cv, EXIT[:2] + [(U2 + 6, 520), (U2, 460), (U2, 300), (U2, 140)], frac=0.3 + 0.7 * k, w=13)
    HF(cv)

def _uni_loop(k):
    """Ucun yaptığı halka: yukarı çıkar, sağa kıvrılıp aşağı iner."""
    return [(U2, 460), (U2, 260), (U2 + 10, 150), (U2 + 90, 120), (U2 + 160, 190), (U2 + 160, 320), (U2 + 110, 420), (U2 + 20, 440)]

def uni_2(cv, t):
    k = K(t); HB(cv); R(cv, STAND, n=2)
    R(cv, EXIT[:2] + [(U2 + 6, 520)] + _uni_loop(1), frac=0.3 + 0.7 * k, w=13, n=8)
    HF(cv)

def uni_3(cv, t):
    k = K(t, 0.3, 3.0); HB(cv)
    axis = lambda: (R(cv, STAND, n=2), R(cv, [(U2, 520), (U2, 260), (U2 + 10, 150), (U2 + 90, 120), (U2 + 160, 190)], w=13, n=8))
    wrapped(cv, [(U2 + 160, 190), (U2 + 160, 320), (U2 + 110, 420), (U2 + 50, 435)], (480, 420), (480, 240), 6, 30,
            [(520, 225), (600, 215)], axis=axis, kw=k)
    R(cv, EXIT[:2] + [(U2 + 6, 520), (U2, 500)], w=13)
    HF(cv)

def uni_4(cv, t):
    k = K(t, 0.2, 2.4); HB(cv)
    y0 = 420 + (490 - 420) * k; y1 = 240 + (420 - 240) * k
    axis = lambda: R(cv, STAND, n=2)
    wrapped(cv, [(U2 + 20, y0 + 10)], (480, y0), (480, y1), 6, 30 - 10 * k, [(520, y1 - 12), (590 - 50 * k, y1 - 30 - 40 * (1 - k))], axis=axis)
    R(cv, EXIT[:2] + [(U2 + 6, 520), (U2, y0)], w=13)
    HF(cv)
    arrow(cv, (420, 260), (420, 400))

# ---- Snell (iğne sapına) ----
SE = (470, 330)
def snell_1(cv, t):
    k = K(t); HB(cv, SE)
    R(cv, [(430, -30), (455, 200), (466, 312), (474, 352), (482, 420), (484, 560), (482, 640)], frac=0.4 + 0.6 * k, w=13)
    HF(cv, SE)

def snell_2(cv, t):
    k = K(t); HB(cv, SE)
    R(cv, [(430, -30), (455, 200), (466, 312), (474, 352), (482, 420), (484, 560), (484, 650), (420, 690), (400, 600), (430, 520), (455, 470)],
      frac=0.5 + 0.5 * k, w=13, n=8)
    HF(cv, SE)

def snell_3(cv, t):
    k = K(t, 0.3, 3.0)
    def axis():
        HB(cv, SE)
        R(cv, [(430, -30), (455, 200), (466, 312), (474, 352), (482, 420), (484, 600), (484, 650)], w=13)
        HF(cv, SE)
    R(cv, [(484, 650), (420, 690), (400, 600), (430, 520), (455, 470)], w=13, n=8)
    wrapped(cv, [(455, 470)], (475, 420), (475, 620), 7, 26, [(470, 660), (420, 700)], axis=axis, kw=k)

def snell_4(cv, t):
    k = K(t, 0.2, 2.2)
    a0 = 420 - 60 * k; a1 = 620 - 60 * k
    def axis():
        HB(cv, SE)
        R(cv, [(430, -30 - 60 * k), (455, 200), (466, 312), (474, 352), (482, 420), (484, 600), (484, 650 - 120 * k)], w=13)
        HF(cv, SE)
    wrapped(cv, [(455, a0 - 20)], (475, a0), (475, a1), 7, 26 - 6 * k, [(470, a1 + 30), (440 + 30 * k, a1 + 60 - 30 * k)], axis=axis)
    arrow(cv, (360, 300), (420, 120))

# ================= MİSİNA–MİSİNA =================
Y = 450
def _lines(cv, gx=(-30, 620), bx=(990, 340), dy=12, frac=1.0):
    R(cv, [(gx[0], Y - dy), (gx[1], Y - dy)], "g", 13, frac=frac)
    R(cv, [(bx[0], Y + dy), (bx[1], Y + dy)], "b", 15, frac=frac)

# ---- Çift uni ----
def ciftuni_1(cv, t):
    k = K(t); _lines(cv, gx=(-30, 380 + 240 * k), bx=(990, 580 - 240 * k))
    arrow(cv, (180, 560), (300, 560)); arrow(cv, (780, 340), (660, 340))

def _cu_green(cv, kw=1.0, x0=560, x1=760, r=30, tight=0.0):
    axis = lambda: (R(cv, [(-30, Y - 12), (x0, Y - 12)], "g", 13, n=2), R(cv, [(990, Y + 12), (340, Y + 12)], "b", 15, n=2))
    loop = [(x0, Y - 12), (x1 + 40, Y - 30), (x1 + 60, Y - 120), (x1 - 40, Y - 140), (x1 - 40, Y - 60)]
    if tight: loop = [(x0, Y - 12), (x0 + 20, Y - 30)]
    wrapped(cv, loop, (x0 + 20 if tight else x1 - 30, Y), (x1 if tight else x0 + 10, Y), 5, r, [(x0 - 10, Y - 40), (x0 - 40, Y - 70)], axis=axis, kw=kw, side=-1)

def ciftuni_2(cv, t):
    _cu_green(cv, K(t, 0.3, 3.0))

def _cu_blue(cv, kw=1.0, x0=400, x1=200, r=30, tight=False):
    loop = [(x0, Y + 12), (x1 - 40, Y + 30), (x1 - 60, Y + 120), (x1 + 40, Y + 140), (x1 + 40, Y + 60)]
    wrapped(cv, loop, (x1 + 30, Y), (x0 - 10, Y), 5, r, [(x0 + 10, Y + 40), (x0 + 40, Y + 70)], col="b", w=14, kw=kw, side=-1)

def ciftuni_3(cv, t):
    _cu_green(cv); _cu_blue(cv, K(t, 0.3, 3.0))

def ciftuni_4(cv, t):
    k = K(t, 0.2, 2.4)
    g0, g1 = 560 - 70 * k, 760 - 70 * k; b0, b1 = 400 + 70 * k, 200 + 70 * k
    _cu_green(cv, x0=g0, x1=g1, r=30 - 8 * k); _cu_blue(cv, x0=b0, x1=b1, r=30 - 8 * k)
    arrow(cv, (330, 620), (190, 620)); arrow(cv, (630, 620), (770, 620))

# ---- Kan düğümü (blood knot) ----
def kan_1(cv, t):
    k = K(t); R(cv, [(-30, Y), (300 + 380 * k, Y - 30 * k)], "g", 13); R(cv, [(990, Y + 20), (660 - 380 * k, Y + 20 + 30 * k)], "b", 14)

def _kan_g(cv, kw=1.0, axisfn=None, tuck=1.0, comp=0.0):
    x0, x1 = 480 + 30 * comp, 720 - 100 * comp
    axis = axisfn or (lambda: R(cv, [(990, Y + 20), (240, Y + 20)], "b", 14, n=2))
    tail = partial(catmull([(x1 + 20, Y - 30), (x1 + 40, Y - 70), (x1 - 40, Y - 70), (x0 - 10, Y - 40), (x0 - 10, Y - 10), (x0 - 10, Y + 60)], 8), tuck)
    wrapped(cv, [(-30, Y), (x0 - 30, Y)], (x0, Y + 20), (x1, Y + 20), 5, 26 - 8 * comp, tail if tuck > 0 else [], axis=axis, kw=kw)

def kan_2(cv, t): _kan_g(cv, K(t, 0.3, 3.0), tuck=0.0)
def kan_3(cv, t):
    k = K(t); _kan_g(cv, tuck=0.2 + 0.8 * k); arrow(cv, (480, 640), (470, 540))

def _kan_b(cv, kw=1.0, comp=0.0, tuck=1.0):
    x0, x1 = 470 - 30 * comp, 230 + 100 * comp
    tail = partial(catmull([(x1 - 20, Y + 50), (x1 - 40, Y + 90), (x1 + 40, Y + 90), (x0 + 10, Y + 60), (x0 + 10, Y + 20), (x0 + 10, Y - 60)], 8), tuck)
    wrapped(cv, [(990, Y + 20), (x0 + 30, Y + 20)], (x0, Y), (x1, Y), 5, 26 - 8 * comp, tail if tuck > 0 else [], col="b", w=14, kw=kw)

def kan_4(cv, t):
    k = K(t, 0.3, 3.0)
    _kan_g(cv, axisfn=lambda: None); _kan_b(cv, kw=min(1, k * 1.3), tuck=max(0.0, (k - 0.75) * 4))

def kan_5(cv, t):
    k = K(t, 0.2, 2.0)
    _kan_g(cv, axisfn=lambda: None, comp=k); _kan_b(cv, comp=k)
    arrow(cv, (330, 600), (200, 600)); arrow(cv, (630, 600), (760, 600))

# ---- Cerrah düğümü (surgeon's knot) ----
def cerrah_1(cv, t):
    k = K(t); R(cv, [(-30, Y - 9), (620 * k + 200 * (1 - k), Y - 9)], "g", 13); R(cv, [(990, Y + 9), (300 * k + 760 * (1 - k), Y + 9)], "b", 14)

def _cerrah_loop(cv, k=1.0, passes=0.0, tight=0.0):
    sc = 1 - 0.75 * tight; cx, cy = 480, Y - 150 * sc
    rx, ry = 150 * sc, 130 * sc
    for col, o, w in (("g", -9, 13), ("b", 9, 14)):
        lead = [(-30, Y + o)] if col == "g" else [(990, Y + o)]
        lp = [(cx - rx, Y + o), (cx - rx * 1.1, cy), (cx, cy - ry), (cx + rx * 1.1, cy), (cx + rx * 0.4, Y + o - 10 * sc)]
        if col == "b": lp = [(cx + rx, Y + o), (cx + rx * 1.1, cy + o), (cx, cy - ry + o), (cx - rx * 1.1, cy + o), (cx - rx * 0.4, Y + o - 10 * sc)]
        p = lead + lp
        if passes > 0:
            p += [(cx, cy + 20 * sc + o), (cx + 50 * sc * (1 if col == "g" else -1), cy - 40 * sc + o), (cx - 40 * sc * (1 if col == "g" else -1), cy + 10 * sc + o)][:1 + int(passes * 2)]
        R(cv, p, col, w, frac=k if passes == 0 else 1, n=8)

def cerrah_2(cv, t): _cerrah_loop(cv, 0.4 + 0.6 * K(t))
def cerrah_3(cv, t):
    k = K(t, 0.3, 3.0); _cerrah_loop(cv, passes=k)
    arrow(cv, (480, 520), (480, 360))
def cerrah_4(cv, t):
    k = K(t, 0.2, 2.0); _cerrah_loop(cv, passes=1, tight=k)
    arrow(cv, (330, 560), (190, 560)); arrow(cv, (630, 560), (770, 560))

# ---- Albright ----
def _alb_bight(cv, x=620):
    R(cv, [(990, Y - 30), (x, Y - 30), (x - 40, Y), (x, Y + 30), (900, Y + 30)], "b", 16, n=8)

def albright_1(cv, t):
    k = K(t); R(cv, [(990, Y - 30), (620, Y - 30), (580, Y), (620, Y + 30), (900, Y + 30)], "b", 16, frac=0.3 + 0.7 * k, n=8)

def albright_2(cv, t):
    k = K(t); _alb_bight(cv)
    R(cv, [(-30, Y + 40), (300, Y + 30), (560, Y), (700, Y - 10), (800, Y - 70)], "g", 12, frac=0.3 + 0.7 * k, n=8)
    arrow(cv, (420, 600), (560, 520))

def _alb_wrap(cv, kw=1.0, out=0.0, comp=0.0):
    x0, x1 = 820 - 40 * comp, 640
    axis = lambda: (_alb_bight(cv), R(cv, [(-30, Y + 40), (300, Y + 30), (560, Y), (x0, Y - 5)], "g", 12, n=6))
    tail = partial(catmull([(x1 - 30, Y + 10), (x1 - 40, Y + 55), (x1 - 70, Y + 100)], 6), out) if out > 0 else []
    wrapped(cv, [(x0, Y - 5), (x0 + 40, Y - 60)], (x0, Y), (x1, Y), 10, 44, tail, axis=axis, kw=kw, w=11)

def albright_3(cv, t): _alb_wrap(cv, K(t, 0.3, 3.4))
def albright_4(cv, t):
    k = K(t); _alb_wrap(cv, out=0.2 + 0.8 * k); arrow(cv, (520, 640), (580, 560))
def albright_5(cv, t):
    k = K(t, 0.2, 2.0); _alb_wrap(cv, comp=k, out=1)
    arrow(cv, (520, 600), (380, 600)); arrow(cv, (780, 600), (920, 600))

# ---- FG ----
def fg_1(cv, t):
    k = K(t)
    R(cv, [(-30, Y), (990, Y)], "b", 16, n=2)
    R(cv, [(480, -30), (480 - 60 * (1 - k), Y - 200 * (1 - k)), (520, Y + 20), (600, Y + 300)], "g", 10, frac=0.4 + 0.6 * k, n=8)

def _fg(cv, n, kw=1.0, comp=0.0, locks=0.0):
    pitch = 26 - 8 * comp; x = 500; pts = [(480, -30), (500, Y - 80)]
    for i in range(int(n * kw)):
        x += pitch / 2; s = 1 if i % 2 == 0 else -1
        pts += [(x, Y - 30 * s), (x + pitch / 4, Y + 30 * s)]
    R(cv, pts, "g", 10, n=4)
    R(cv, [(-30, Y), (990, Y)], "b", 16, n=2)
    x = 500
    for i in range(int(n * kw)):
        x += pitch / 2
        if i % 2 == 0: R(cv, [(x, Y - 30), (x + pitch / 8, Y), (x + pitch / 4, Y + 30)], "g", 10, shadow=False, n=3)
    if locks > 0:
        for j in range(int(1 + 3 * locks)):
            xx = 500 - 20 - j * 22
            R(cv, [(xx, Y - 30), (xx - 6, Y), (xx - 12, Y + 30)], "g", 10, shadow=False, n=3)

def fg_2(cv, t): _fg(cv, 6, K(t, 0.3, 3.0)); arrow(cv, (520, 640), (660, 640))
def fg_3(cv, t): _fg(cv, 20, 0.3 + 0.7 * K(t, 0.3, 3.0))
def fg_4(cv, t): _fg(cv, 20, locks=K(t)); arrow(cv, (420, 640), (300, 640))
def fg_5(cv, t):
    k = K(t, 0.2, 2.0); _fg(cv, 20, comp=k, locks=1)
    if k > 0.6:
        d = ImageDraw.Draw(cv); x = 1010 * SS; d.rectangle([980 * SS, 0, 960 * SS + 60, cv.height], fill=None)

# ================= İLMEKLER =================
def _overhand_bight(cx, cy, s=1.0):
    return [(cx - 120 * s, cy + 60 * s), (cx - 140 * s, cy - 60 * s), (cx, cy - 130 * s), (cx + 140 * s, cy - 60 * s), (cx + 60 * s, cy + 40 * s), (cx - 20 * s, cy + 10 * s)]

# ---- Cerrah ilmeği (surgeon's loop) ----
def cilmek_1(cv, t):
    k = K(t)
    R(cv, [(480, -30), (480, 300), (480, 300 + 380 * k)], "g", 13) if k < 0.05 else None
    from gercek import double_rope
    double_rope(cv, gap=24, w=12, path=catmull([(480, -30), (480, 200), (480, 400), (480, 450 + 250 * k)], 8))

def cilmek_2(cv, t, passes=1):
    k = K(t); from gercek import double_rope
    p = catmull([(480, -30), (480, 240), (520, 330), (640, 320), (660, 220), (560, 170), (470, 260), (470, 400), (500, 520 + 120 * k)], 8)
    double_rope(cv, gap=24, w=12, path=partial(p, 0.6 + 0.4 * k))

def cilmek_3(cv, t):
    k = K(t); from gercek import double_rope
    p = catmull([(480, -30), (480, 240), (520, 330), (640, 320), (660, 220), (560, 170), (470, 260), (520, 330), (650, 330), (650, 230), (560, 200), (480, 300), (480, 420), (500, 640)], 8)
    double_rope(cv, gap=24, w=12, path=partial(p, 0.55 + 0.45 * k))
    arrow(cv, (760, 420), (680, 330))

def cilmek_4(cv, t):
    k = K(t, 0.2, 2.0); from gercek import double_rope
    double_rope(cv, gap=24, w=12, path=catmull([(480, -30), (480, 200), (485, 300)], 6))
    knot_blob(cv, (485, 320), n=3, rx=34 - 6 * k, ry=14)
    double_rope(cv, gap=24, w=12, path=catmull([(485, 340), (480, 520), (470, 640 + 100 * k), (440, 820)], 8))
    R(cv, [(470, 330), (560, 360), (600, 400 + 40 * (1 - k))], "g", 13)
    arrow(cv, (340, 560), (340, 720)); arrow(cv, (340, 260), (340, 100))

# ---- Dropper loop (köstek / çapari ilmeği) ----
def dropper_1(cv, t):
    k = K(t)
    R(cv, [(-30, 420), (300, 420), (360, 380), (430, 220 + 100 * (1 - k)), (530, 220 + 100 * (1 - k)), (600, 380), (660, 420), (990, 420)], "g", 13, n=10)

def _dropper_twists(cv, n_tw):
    pts = [(-30, 420), (300, 420)]
    for i in range(n_tw):
        x = 330 + i * 300 / max(1, n_tw)
        pts += [(x, 400), (x + 150 / max(1, n_tw), 440)]
    pts += [(640, 420), (990, 420)]
    return pts

def dropper_2(cv, t):
    k = K(t, 0.3, 3.0); n = 1 + int(5 * k)
    pts = [(-30, 420), (300, 420)]
    for i in range(n):
        x = 320 + i * 54
        pts += [(x, 395), (x + 27, 445)]
    pts += [(pts[-1][0] + 30, 420), (990, 420)]
    R(cv, pts, "g", 13, n=6)
    mid = pts[len(pts) // 2]
    R(cv, [(mid[0] - 40, 400), (mid[0] - 60, 220), (mid[0] + 60, 220), (mid[0] + 40, 400)], "g", 13, n=8)
    arrow(cv, (300, 620), (420, 520))

def dropper_3(cv, t):
    k = K(t)
    pts = [(-30, 420), (300, 420)]
    for i in range(6):
        x = 320 + i * 54
        if i == 3: continue
        pts += [(x, 395), (x + 27, 445)]
    pts += [(670, 420), (990, 420)]
    R(cv, pts, "g", 13, n=6)
    R(cv, [(470, 400), (430, 260 + 300 * k), (500, 300 + 360 * k), (540, 400)], "g", 13, n=8)
    arrow(cv, (650, 250), (540, 380))

def dropper_4(cv, t):
    k = K(t, 0.2, 2.0)
    R(cv, [(-30, 420), (990, 420)], "g", 13, n=2)
    knot_blob(cv, (480, 420), n=1, rx=120 - 50 * k, ry=18)
    knot_blob(cv, (480, 420), n=1, rx=90 - 40 * k, ry=14)
    R(cv, [(450, 440), (430, 640), (480, 760), (530, 640), (510, 440)], "g", 13, n=8)
    arrow(cv, (220, 300), (80, 300)); arrow(cv, (740, 300), (880, 300))

# ---- Kaymaz ilmek (non-slip loop, Kreh) ----
LE = (480, 640)                      # yem gözü (halka)
def _lure_eye(cv, part="all"):
    d = ImageDraw.Draw(cv); r = 26
    from gercek import M_DARK, M_BASE
    a0, a1 = (180, 360) if part == "back" else (0, 180) if part == "front" else (0, 360)
    for w, c in ((14, M_DARK), (9, M_BASE)):
        d.arc([(LE[0] - r) * SS, (LE[1] - r) * SS, (LE[0] + r) * SS, (LE[1] + r) * SS], a0, a1, fill=c, width=w * SS)
    if part != "back":
        d.rounded_rectangle([(LE[0] - 60) * SS, (LE[1] + 22) * SS, (LE[0] + 60) * SS, (LE[1] + 300) * SS], 50 * SS, fill=(235, 150, 60), outline=(150, 80, 30), width=3 * SS)

def kaymaz_1(cv, t):
    k = K(t)
    R(cv, [(480, -30), (480, 200), (420, 300), (480, 380), (560, 300), (500, 240), (470, 320), (500, 420 + 120 * k)], "g", 13, n=8)
    _lure_eye(cv)

def kaymaz_2(cv, t):
    k = K(t); _lure_eye(cv, "back")
    R(cv, [(480, -30), (480, 200), (420, 300), (480, 380), (560, 300), (500, 240), (470, 320), (476, 520), (480, 640), (500, 664), (520, 600), (520, 420), (500, 300)],
      "g", 13, n=8, frac=0.6 + 0.4 * k)
    _lure_eye(cv, "front")
    arrow(cv, (600, 520), (560, 380))

def kaymaz_3(cv, t):
    k = K(t, 0.3, 3.0); _lure_eye(cv, "back")
    R(cv, [(470, 320), (476, 520), (480, 640), (500, 664), (520, 600), (520, 420), (500, 300)], "g", 13, n=8)
    wrapped(cv, [(480, -30), (480, 200), (420, 300), (480, 380), (560, 300), (500, 240), (500, 300), (530, 270)], (480, 260), (480, 80), 5, 24, [(500, 70), (560, 60)],
            axis=lambda: None, kw=k)
    _lure_eye(cv, "front")

def kaymaz_4(cv, t):
    k = K(t); _lure_eye(cv, "back")
    R(cv, [(480, -30), (480, 60)], "g", 13, n=2)
    R(cv, [(470, 320), (476, 520), (480, 640), (500, 664), (520, 600), (520, 420), (500, 300)], "g", 13, n=8)
    wrapped(cv, [(480, 300), (420, 300), (480, 380), (560, 300), (500, 240), (500, 300), (530, 270)], (480, 260), (480, 80), 5, 24,
            partial(catmull([(500, 70), (560, 90), (580, 200), (520, 290), (450, 300)], 8), 0.2 + 0.8 * k), axis=lambda: R(cv, [(480, -30), (480, 300)], "g", 13, n=2))
    _lure_eye(cv, "front")

def kaymaz_5(cv, t):
    k = K(t, 0.2, 2.0); _lure_eye(cv, "back")
    top = 300 + 120 * k
    R(cv, [(480, -30), (480, top)], "g", 13, n=2)
    knot_blob(cv, (480, top + 10), n=3, rx=24, ry=12)
    R(cv, [(480, top + 30), (472, 540), (480, 640), (500, 664), (520, 600), (500, top + 30)], "g", 13, n=8)
    _lure_eye(cv, "front")
    arrow(cv, (360, 520), (360, 700)); arrow(cv, (600, 700), (600, 520))

# ---- Makara düğümü (arbor) ----
SP = (480, 520)
def _spool(cv):
    d = ImageDraw.Draw(cv); x, y = SP
    for r, c in ((190, (120, 126, 136)), (176, (196, 202, 210)), (70, (150, 156, 166)), (58, (215, 220, 228))):
        d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=c)
    d.ellipse([(x - 12) * SS, (y - 12) * SS, (x + 12) * SS, (y + 12) * SS], fill=(90, 96, 106))

def _around(k=1.0):
    pts = [(990, 120), (700, 300), (SP[0] + 30, SP[1] - 70)]
    for a in np.linspace(-math.pi / 2 + 0.4, 1.5 * math.pi - 0.2, 24): pts.append((SP[0] + math.cos(a) * 74, SP[1] + math.sin(a) * 74))
    return pts

def arbor_1(cv, t):
    k = K(t); _spool(cv); R(cv, _around() + [(SP[0] - 60, SP[1] - 120), (SP[0] - 80, SP[1] - 220)], frac=0.3 + 0.7 * k, n=4)

def arbor_2(cv, t):
    k = K(t); _spool(cv)
    R(cv, _around() + [(SP[0] - 40, SP[1] - 110), (610, 330), (680, 250), (600, 230), (590, 320), (560, 380)], frac=0.6 + 0.4 * k, n=4)
    arrow(cv, (760, 420), (660, 330))

def arbor_3(cv, t):
    k = K(t); _spool(cv)
    R(cv, _around() + [(SP[0] - 40, SP[1] - 110), (610, 330), (680, 250), (600, 230), (590, 320), (520, 360), (470, 330), (440, 380), (500, 400), (480, 340), (450, 300)],
      frac=0.75 + 0.25 * k, n=4)
    knot_blob(cv, (600, 300), n=1, rx=26, ry=12)
    arrow(cv, (380, 260), (440, 330))

def arbor_4(cv, t):
    k = K(t, 0.2, 2.2); _spool(cv)
    kx, ky = 610 - (610 - (SP[0] + 50)) * k, 330 - (330 - (SP[1] - 55)) * k
    R(cv, [(990, 120), (700, 300), (kx, ky)] + [(SP[0] + math.cos(a) * 74, SP[1] + math.sin(a) * 74) for a in np.linspace(-0.9, 1.5 * math.pi - 0.3, 22)] + [(kx - 10, ky + 6)], n=3)
    knot_blob(cv, (kx, ky), n=2, rx=22, ry=11)
    R(cv, [(kx - 20, ky - 10), (kx - 40 - 20 * (1 - k), ky - 50 * (1 - k) - 10)], w=13, shadow=False)
    arrow(cv, (700, 220), (820, 150))

# ---------- kayıt ----------
for _n, _f in list(globals().items()):
    if callable(_f) and _n.split("_")[-1].isdigit() and not _n.startswith("_"):
        SCENES[_n] = _f
