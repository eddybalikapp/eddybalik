"""Eddy Balık "Kaptan Eddy" Shorts üretici (sesli anlatım + maskot + kelime kelime altyazı).

Kullanım:
  python3 tools/make_kaptan.py <spec.json> <ham.wav|--sahte> <cikti_klasoru> [--kare]
  ham.wav : Gemini TTS'in tek kaydı (replikler sırayla, aralarında boş satır). Repliklere bölünür.
  --sahte : ses yerine harf*0.065 sn sessizlik (taslak kontrolü için).
Spec: {slug, etiket ("DOĞRU MU, YANLIŞ MI?"), secenekler ["DOĞRU","YANLIŞ"], cevap "YANLIŞ",
       satirlar [{soz, ikon}], outro_ust, outro_alt}
foto (22 Aralık 2026, KURALLAR 2c): satıra "foto": "<tools/assets/foto/ dosyası>" yazılırsa ikon yerine
  ortada gerçek fotoğraf kartı (yavaş yakınlaşma, alt köşede kredi); "deger" varsa fotoğrafın altında sarı etiket.
  Spec 'fotograflar' listesindeki "dosya: yazar, lisans, ..." satırından kredi alınır. Satır 0'da foto varsa
  seçenek düğmeleri kartın altına iner (ilk karede fotoğraf + soru).
ikon: makara, makara_sik, kopan, igne_cikan, yuzde (deger), el_cek, yazi (deger; "\\n" ile 2 satır), balik (deger), dogru (deger), yanlis (deger), soru
Satır 0 = kanca (iddia + soru, seçenek düğmeleri), satır 1 = cevap damgası.
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "luferpalamut"))
W, H, FPS = 1080, 1920, 30
ENC = ["-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]
FD = "/usr/share/fonts/opentype/inter/"


def F(sz, w="Black"):
    return ImageFont.truetype(FD + f"Inter-{w}.otf", sz)


SKY1, SKY2 = (255, 176, 92), (255, 222, 160)
SEA1, SEA2 = (0, 178, 196), (0, 74, 112)
ORANGE, YEL, WHITE, INK = (255, 128, 20), (255, 206, 30), (255, 255, 255), (18, 34, 52)
RED, GREEN = (232, 52, 60), (40, 190, 100)
HOR = 560


def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)


def pop(x):  # 0->1 hafif taşmalı
    x = max(0.0, min(1.0, x)); return 1 + 0.25 * math.sin(x * math.pi) if x < 1 else 1.0


def grad(c1, c2, h):
    a = np.linspace(0, 1, h)[:, None, None]
    return np.repeat((np.array(c1) * (1 - a) + np.array(c2) * a).astype(np.uint8), W, axis=1)


BG = Image.fromarray(np.vstack([grad(SKY2, SKY1, HOR), grad(SEA1, SEA2, H - HOR)]), "RGB")


def arka(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    d.ellipse([760, 300, 960, 500], fill=(255, 240, 200)); d.ellipse([780, 320, 940, 480], fill=(255, 250, 225))
    d.rectangle([0, HOR, W, H], fill=None)
    for k in range(7):  # dalga çizgileri
        y = HOR + 40 + k * 70 + (k * k * 9)
        pts = [(x, y + 10 * math.sin(x / 70 + t * 2.2 + k)) for x in range(-20, W + 40, 30)]
        d.line(pts, fill=(255, 255, 255, 0) if False else tuple(min(255, c + 40) for c in SEA1), width=4)
    return img, d


# ---------- Kaptan Eddy (özgün maskot) ----------
def kaptan(d, cx, cy, s, t, acik, goz=1.0):
    """cx,cy: yüz merkezi. acik: 0-1 ağız açıklığı."""
    S = lambda v: v * s
    # gövde: sarı yağmurluk
    d.rounded_rectangle([cx - S(230), cy + S(150), cx + S(230), cy + S(620)], S(120), fill=YEL, outline=INK, width=int(S(9)))
    d.line([(cx, cy + S(200)), (cx, cy + S(620))], fill=INK, width=int(S(7)))
    for k in range(3): d.ellipse([cx - S(40), cy + S(260 + k * 100), cx - S(16), cy + S(284 + k * 100)], fill=INK)
    d.polygon([(cx - S(90), cy + S(150)), (cx, cy + S(250)), (cx + S(90), cy + S(150))], fill=(240, 240, 240), outline=INK)
    # yüz
    d.ellipse([cx - S(150), cy - S(150), cx + S(150), cy + S(170)], fill=(250, 200, 160), outline=INK, width=int(S(8)))
    # sakal
    d.chord([cx - S(150), cy - S(40), cx + S(150), cy + S(270)], 0, 180, fill=(235, 235, 240), outline=INK, width=int(S(8)))
    # ağız
    am = S(10 + 56 * acik)
    d.ellipse([cx - S(44), cy + S(112) - am / 2, cx + S(44), cy + S(112) + am / 2], fill=(120, 30, 40), outline=INK, width=int(S(6)))
    if acik > 0.25: d.ellipse([cx - S(22), cy + S(112), cx + S(22), cy + S(112) + am / 2 - S(3)], fill=(230, 90, 100))
    for sg in (-1, 1): d.ellipse([cx + sg * S(105) - S(26), cy + S(10), cx + sg * S(105) + S(26), cy + S(50)], fill=(245, 150, 140))
    # bıyık
    for sg in (-1, 1):
        d.chord([cx + sg * S(4) - (S(110) if sg < 0 else 0), cy + S(30), cx + sg * S(4) + (S(110) if sg > 0 else 0), cy + S(92)], 180, 360, fill=(220, 220, 228), outline=INK, width=int(S(5)))
    # burun
    d.ellipse([cx - S(30), cy - S(20), cx + S(30), cy + S(36)], fill=(240, 150, 120), outline=INK, width=int(S(5)))
    # gözler (göz kırpma)
    for sg in (-1, 1):
        ex = cx + sg * S(62); ey = cy - S(55)
        hh = S(26) * goz
        d.ellipse([ex - S(22), ey - hh, ex + S(22), ey + hh], fill=WHITE, outline=INK, width=int(S(5)))
        if goz > 0.3: d.ellipse([ex - S(10), ey - S(10), ex + S(10), ey + S(10)], fill=INK)
        d.line([(ex - S(34), ey - S(42 + 8 * acik)), (ex + S(30), ey - S(52 + 8 * acik))], fill=(120, 120, 130), width=int(S(14)))
    # şapka (sarı denizci şapkası)
    d.chord([cx - S(175), cy - S(250), cx + S(175), cy - S(20)], 180, 360, fill=YEL, outline=INK, width=int(S(9)))
    d.polygon([(cx - S(235), cy - S(125)), (cx + S(235), cy - S(125)), (cx + S(200), cy - S(95)), (cx - S(200), cy - S(95))], fill=(240, 186, 20), outline=INK)
    d.text((cx, cy - S(175)), "EDDY", font=F(int(S(46))), fill=INK, anchor="mm")



SKIN, SKIN_D = (226, 172, 138), (196, 140, 110)
HAT, HAT_D = (72, 90, 124), (48, 60, 88)
VEST, VEST_D = (128, 128, 110), (92, 92, 78)
TEE, NAVY = (206, 210, 214), (30, 38, 70)
HAIR = (34, 26, 30)


def balikci(d, cx, cy, s, t, acik, goz=1.0):
    """Erdinç'e benzeyen balıkçı (tools/assets/erdinc.webp'den: lacivert balıkçı şapkası, koyu çerçeveli
    dikdörtgen gözlük, geniş gülümseme, koyu kısa saç, gri-haki balıkçı yeleği, balık desenli açık gri tişört)."""
    S = lambda v: v * s; L = lambda v: max(1, int(v * s))
    # gövde: tişört + yelek
    d.rounded_rectangle([cx - S(250), cy + S(190), cx + S(250), cy + S(700)], S(110), fill=TEE, outline=INK, width=L(8))
    for k in range(5):  # tişört balık deseni
        fx, fy = cx - S(40) + S(60) * (k % 2), cy + S(300 + 70 * k)
        d.ellipse([fx - S(18), fy - S(8), fx + S(14), fy + S(8)], fill=(150, 160, 170))
        d.polygon([(fx + S(12), fy), (fx + S(24), fy - S(8)), (fx + S(24), fy + S(8))], fill=(150, 160, 170))
    for sg in (-1, 1):  # yelek panelleri
        x0 = cx + sg * S(250); x1 = cx + sg * S(85)
        d.polygon([(x0, cy + S(250)), (cx + sg * S(140), cy + S(190)), (x1, cy + S(230)), (x1, cy + S(700)), (x0, cy + S(700))], fill=VEST, outline=INK)
        px = cx + sg * S(168)
        for k in range(2):
            py = cy + S(330 + k * 150)
            d.rounded_rectangle([px - S(55), py, px + S(55), py + S(100)], S(12), fill=VEST_D, outline=INK, width=L(4))
            d.line([(px - S(55), py + S(26)), (px + S(55), py + S(26))], fill=INK, width=L(4))
    d.chord([cx - S(90), cy + S(150), cx + S(90), cy + S(260)], 0, 180, fill=NAVY)  # yaka
    # boyun
    d.rectangle([cx - S(60), cy + S(130), cx + S(60), cy + S(205)], fill=SKIN_D)
    # kulaklar
    for sg in (-1, 1):
        d.ellipse([cx + sg * S(160) - S(28), cy - S(10), cx + sg * S(160) + S(28), cy + S(70)], fill=SKIN, outline=INK, width=L(5))
    # yüz (geniş, yuvarlak) + hafif sakal gölgesi, sonra dış çizgi
    FB = [cx - S(162), cy - S(150), cx + S(162), cy + S(195)]
    d.ellipse(FB, fill=(214, 162, 132))  # sakal gölgesi (alt yüz)
    d.ellipse([cx - S(162), cy - S(150), cx + S(162), cy + S(110)], fill=SKIN)
    d.ellipse(FB, outline=INK, width=L(8))
    # favoriler
    for sg in (-1, 1):
        d.rectangle([cx + sg * S(150) - S(14), cy - S(80), cx + sg * S(150) + S(14), cy + S(10)], fill=HAIR)
    # gözler + gözlük
    for sg in (-1, 1):
        ex, ey = cx + sg * S(70), cy - S(20)
        if goz > 0.3:
            d.ellipse([ex - S(16), ey - S(12), ex + S(16), ey + S(14)], fill=WHITE)
            d.ellipse([ex - S(9), ey - S(8), ex + S(9), ey + S(10)], fill=INK)
        else:
            d.arc([ex - S(18), ey - S(10), ex + S(18), ey + S(14)], 200, 340, fill=INK, width=L(5))
        d.rounded_rectangle([ex - S(58), ey - S(36), ex + S(52), ey + S(36)], S(16), outline=(35, 28, 30), width=L(11))
    d.line([(cx - S(18), cy - S(26)), (cx + S(18), cy - S(26))], fill=(35, 28, 30), width=L(9))
    for sg in (-1, 1): d.line([(cx + sg * S(122), cy - S(30)), (cx + sg * S(162), cy - S(20))], fill=(35, 28, 30), width=L(9))
    # burun
    d.polygon([(cx - S(4), cy + S(2)), (cx - S(26), cy + S(62)), (cx + S(20), cy + S(64))], fill=SKIN_D)
    d.arc([cx - S(30), cy + S(40), cx + S(26), cy + S(72)], 20, 160, fill=INK, width=L(5))
    # geniş gülümseme (konuşurken açılır)
    mw, mt = S(78), cy + S(96); mh = S(26 + 50 * acik)
    d.chord([cx - mw, mt - S(22), cx + mw, mt + mh], 0, 180, fill=(110, 30, 40), outline=INK, width=L(6))
    d.chord([cx - mw + S(10), mt - S(10), cx + mw - S(10), mt + S(22)], 0, 180, fill=WHITE)  # üst dişler
    if acik > 0.3: d.ellipse([cx - S(30), mt + mh * .45, cx + S(30), mt + mh * .95], fill=(220, 90, 100))
    for sg in (-1, 1): d.arc([cx + sg * mw - S(24), mt - S(30), cx + sg * mw + S(24), mt + S(14)], 0 if sg > 0 else 90, 90 if sg > 0 else 180, fill=INK, width=L(5))
    for sg in (-1, 1): d.ellipse([cx + sg * S(112) - S(24), cy + S(48), cx + sg * S(112) + S(24), cy + S(80)], fill=(236, 150, 130))
    # balıkçı şapkası (lacivert bucket): arka kenar, tepe, ön kenar
    BR = [cx - S(250), cy - S(130), cx + S(250), cy - S(30)]
    d.ellipse(BR, fill=HAT_D, outline=INK, width=L(7))
    d.polygon([(cx - S(178), cy - S(90)), (cx - S(138), cy - S(270)), (cx + S(138), cy - S(270)), (cx + S(178), cy - S(90))], fill=HAT, outline=INK)
    d.chord([cx - S(140), cy - S(330), cx + S(140), cy - S(210)], 180, 360, fill=HAT, outline=INK, width=L(8))
    d.rectangle([cx - S(136), cy - S(272), cx + S(136), cy - S(262)], fill=HAT)
    for sg in (-1, 1): d.line([(cx + sg * S(178), cy - S(90)), (cx + sg * S(138), cy - S(272))], fill=INK, width=L(8))
    d.rectangle([cx - S(163), cy - S(140), cx + S(163), cy - S(100)], fill=HAT_D)
    d.chord(BR, 0, 180, fill=HAT, outline=INK, width=L(7))
    # şapkada sponsor yazısı (gerçek şapkadaki gibi): balık + TONGUÇ / BALIKÇILIK
    fx, fy = cx + S(10), cy - S(262)
    d.ellipse([fx - S(34), fy - S(10), fx + S(22), fy + S(10)], fill=WHITE)
    d.polygon([(fx + S(18), fy), (fx + S(40), fy - S(13)), (fx + S(40), fy + S(13))], fill=WHITE)
    d.text((cx, cy - S(218)), "TONGUÇ", font=F(max(8, int(S(46)))), fill=WHITE, anchor="mm")
    d.text((cx, cy - S(172)), "BALIKÇILIK", font=F(max(8, int(S(36)))), fill=WHITE, anchor="mm")
    # yelekte sponsor arması
    bx, by = cx + S(168), cy + S(262)
    d.rounded_rectangle([bx - S(62), by - S(24), bx + S(62), by + S(24)], S(10), fill=NAVY, outline=WHITE, width=L(3))
    d.text((bx, by), "TONGUÇ", font=F(max(8, int(S(28)))), fill=WHITE, anchor="mm")


SP = json.load(open(os.path.join(HERE, "sponsor.json"), encoding="utf-8"))
SHOP = Image.open(os.path.join(HERE, "assets", "tonguc.jpg")).convert("RGB")


def sponsor_pill(d, y):
    txt = f"{SP['ad']} sponsorluğunda · {SP['etiket']}"
    f = F(34, "Bold"); tw = d.textlength(txt, font=f)
    d.rounded_rectangle([(W - tw) / 2 - 26, y, (W + tw) / 2 + 26, y + 58], 29, fill=WHITE, outline=ORANGE, width=4)
    d.text(((W - tw) / 2, y + 10), txt, font=f, fill=INK)


def sponsor_card(img, d, y):
    th = SHOP.resize((384, 216), Image.LANCZOS)
    d.rounded_rectangle([50, y - 20, 1030, y + 236], 28, fill=WHITE, outline=ORANGE, width=6)
    img.paste(th, (70, y))
    x = 480
    d.text((x, y + 2), "SPONSORUMUZ", font=F(30, "Bold"), fill=ORANGE)
    d.text((x, y + 40), SP["ad"], font=F(50), fill=INK)
    d.text((x, y + 102), "LRF, kamış, makine, yem, misina", font=F(29, "SemiBold"), fill=(60, 70, 85))
    d.text((x, y + 142), SP["web"], font=F(34, "ExtraBold"), fill=(0, 110, 160))
    d.text((x, y + 184), f"{SP['tel']} · {SP['yer']}", font=F(29, "SemiBold"), fill=(60, 70, 85))



def begeni_pill(img, d, cx, y, k, tt):
    """31.12.2026 (Erdinç): beğeni hatırlatması. Bilginin verildiği anda kısa süre beliren 'İşine yaradıysa BEĞEN' etiketi.
    k: 0..1 görünürlük (giriş/çıkış). Başparmak çizimle yapılır (fontta emoji yok)."""
    if k <= 0: return d
    sc = pop(min(1.0, k * 1.6)) if k < 1 else 1.0 + 0.04 * math.sin(tt * 9)
    f = F(int(54 * sc)); txt = "İşine yaradıysa BEĞEN"
    tw = d.textlength(txt, font=f); ih = int(86 * sc); w = tw + ih + 70
    lay = Image.new("RGBA", (int(w) + 20, ih + 50), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([6, 6, w + 6, ih + 38], (ih + 32) // 2, fill=(*WHITE, 255), outline=(*RED, 255), width=7)
    # başparmak: avuç + parmak
    bx, by, u = 36, 22, ih / 86
    ld.rounded_rectangle([bx, by + 34 * u, bx + 18 * u, by + 78 * u], int(5 * u), fill=RED)
    ld.rounded_rectangle([bx + 24 * u, by + 30 * u, bx + 70 * u, by + 78 * u], int(12 * u), fill=RED)
    ld.rounded_rectangle([bx + 30 * u, by + 2 * u, bx + 50 * u, by + 44 * u], int(10 * u), fill=RED)
    ld.text((bx + ih + 14, (ih + 44) / 2), txt, font=f, fill=(*INK, 255), anchor="lm")
    a = int(255 * min(1.0, k)); lay.putalpha(lay.getchannel("A").point(lambda v: min(v, a)))
    img.paste(lay, (int(cx - lay.width / 2), int(y - lay.height / 2)), lay)
    return ImageDraw.Draw(img)


def begeni_k(spec, T, tt, varsayilan):
    """Beğeni etiketinin görünürlüğü: spec 'begeni' false ise hiç; 'begeni_satir' (yoksa varsayılan) satırının başından 0,4 sn sonra 2,6 sn."""
    if spec.get("begeni") is False or not T: return 0.0
    i = spec.get("begeni_satir", varsayilan); i = max(0, min(len(T) - 1, i))
    t0 = T[i][0] + 0.4; t1 = t0 + 2.6
    if tt < t0 or tt > t1: return 0.0
    return min(1.0, (tt - t0) / 0.3, (t1 - tt) / 0.3)


# ---------- ikonlar ----------
def makara(d, x, y, r, aci, sik=False):
    d.ellipse([x - r, y - r, x + r, y + r], fill=(70, 80, 95), outline=INK, width=8)
    d.ellipse([x - r * .72, y - r * .72, x + r * .72, y + r * .72], fill=(230, 240, 90), outline=INK, width=5)
    for k in range(6):
        a = aci + k * math.pi / 3
        d.line([(x + r * .3 * math.cos(a), y + r * .3 * math.sin(a)), (x + r * .7 * math.cos(a), y + r * .7 * math.sin(a))], fill=(190, 200, 70), width=4)
    # fren düğmesi
    kx, ky = x, y - r - 40
    d.rounded_rectangle([kx - 60, ky - 40, kx + 60, ky + 40], 18, fill=ORANGE if not sik else RED, outline=INK, width=6)
    d.text((kx, ky), "FREN", font=F(30), fill=WHITE, anchor="mm")


def ikon(img, d, kind, t, k, val=None):
    """k: satır içi ilerleme 0-1. Orta alan: y 1000-1400 civarı, sağ taraf."""
    x, y = 760, 1180
    if kind in ("makara", "makara_sik"):
        makara(d, x, y, 140, t * (6 if kind == "makara" else 0.5), kind == "makara_sik")
        if kind == "makara_sik":
            d.text((x, y + 200), "SIMSIKI!", font=F(72), fill=RED, anchor="mm", stroke_width=6, stroke_fill=WHITE)
    elif kind == "kopan":
        sp = 30 * ease(k * 2)
        d.line([(560, 950), (x - 10 - sp, y - 20)], fill=(250, 250, 250), width=7)
        d.line([(x + 10 + sp, y + 20), (1040, 1400)], fill=(250, 250, 250), width=7)
        for i in range(8):
            a = i * math.pi / 4 + t
            d.line([(x + 30 * math.cos(a), y + 30 * math.sin(a)), (x + (60 + 30 * ease(k * 3)) * math.cos(a), y + (60 + 30 * ease(k * 3)) * math.sin(a))], fill=YEL, width=8)
        d.text((x, y + 170), "ÇAT!", font=F(90), fill=RED, anchor="mm", stroke_width=6, stroke_fill=WHITE)
    elif kind == "igne_cikan":
        bx = x - 40; by = y + 40
        d.ellipse([bx - 170, by - 80, bx + 120, by + 80], fill=(150, 170, 185), outline=INK, width=7)
        d.polygon([(bx + 110, by), (bx + 200, by - 70), (bx + 200, by + 70)], fill=(150, 170, 185), outline=INK)
        d.ellipse([bx - 130, by - 30, bx - 100, by], fill=INK)
        off = 160 * ease(k * 1.6)
        hx = bx - 175 - off; hy = by + 10 - off * 0.6
        d.arc([hx - 40, hy - 40, hx + 40, hy + 40], 0, 220, fill=(60, 60, 70), width=10)
        d.line([(hx + 40, hy), (hx + 40, hy - 120)], fill=(60, 60, 70), width=10)
        d.line([(hx + 40, hy - 120), (hx + 300, hy - 420)], fill=(250, 250, 250), width=5)
    elif kind == "yuzde":
        r = 170
        d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE, outline=INK, width=8)
        d.pieslice([x - r, y - r, x + r, y + r], -90, -90 + 360 * 0.3 * ease(k * 2), fill=ORANGE, outline=INK, width=4)
        d.text((x, y + r + 60), val or "%20-30", font=F(80), fill=WHITE, anchor="mm", stroke_width=6, stroke_fill=INK)
    elif kind == "el_cek":
        makara(d, x - 60, y + 60, 100, t * 3)
        pull = 60 * math.sin(t * 5)
        d.line([(x - 60, y - 40), (x + 180 + pull, y - 260)], fill=WHITE, width=6)
        hx, hy = x + 190 + pull, y - 270
        d.rounded_rectangle([hx - 50, hy - 40, hx + 70, hy + 50], 30, fill=(250, 200, 160), outline=INK, width=6)
    elif kind == "yazi":  # büyük yazı kartı (deger): sayı, kısa kural, iki seçenek "A / B"
        sc = pop(k * 3); x, y = 540, 960; lines = (val or "?").split("\n"); fs = 92
        while fs > 40 and max(d.textlength(l, font=F(fs)) for l in lines) > 860: fs -= 4
        f = F(int(fs * sc)); hh = len(lines) * int(fs * 1.2)
        w_ = max(d.textlength(l, font=f) for l in lines)
        d.rounded_rectangle([x - w_ / 2 - 40, y - hh / 2 - 30, x + w_ / 2 + 40, y + hh / 2 + 30], 36, fill=WHITE, outline=INK, width=8)
        for n, l in enumerate(lines): d.text((x, y - hh / 2 + fs * 0.6 + n * int(fs * 1.2)), l, font=f, fill=ORANGE if n == 0 else INK, anchor="mm")
    elif kind == "balik":  # yüzen balık (canlı yem, tür, av)
        bx = x + 60 * math.sin(t * 2); by = y + 20 * math.sin(t * 3)
        d.ellipse([bx - 190, by - 85, bx + 120, by + 85], fill=(150, 175, 195), outline=INK, width=8)
        d.polygon([(bx + 110, by), (bx + 210, by - 80 + 15 * math.sin(t * 8)), (bx + 210, by + 80 + 15 * math.sin(t * 8))], fill=(150, 175, 195), outline=INK)
        d.ellipse([bx - 150, by - 35, bx - 110, by + 5], fill=WHITE, outline=INK, width=4); d.ellipse([bx - 138, by - 24, bx - 122, by - 8], fill=INK)
        if val: d.text((x, y + 170), val, font=F(70), fill=WHITE, anchor="mm", stroke_width=6, stroke_fill=INK)
    elif kind == "dogru":
        d.ellipse([x - 150, y - 150, x + 150, y + 150], fill=GREEN, outline=INK, width=8)
        d.line([(x - 70, y), (x - 15, y + 60), (x + 80, y - 60)], fill=WHITE, width=30)
        if val: d.text((x, y + 220), val, font=F(64), fill=WHITE, anchor="mm", stroke_width=6, stroke_fill=INK)
    elif kind == "yanlis":
        d.ellipse([x - 150, y - 150, x + 150, y + 150], fill=RED, outline=INK, width=8)
        d.line([(x - 65, y - 65), (x + 65, y + 65)], fill=WHITE, width=30); d.line([(x + 65, y - 65), (x - 65, y + 65)], fill=WHITE, width=30)
        if val: d.text((x, y + 220), val, font=F(64), fill=WHITE, anchor="mm", stroke_width=6, stroke_fill=INK)
    elif kind == "soru":
        s = 1 + 0.08 * math.sin(t * 6)
        d.text((x, y), "?", font=F(int(300 * s)), fill=WHITE, anchor="mm", stroke_width=10, stroke_fill=INK)


_FOTO = {}


def foto_kart(img, spec, s, t0, k):
    """Gerçek fotoğraf kartı: 960x540 kutuya sığdırılır (y 520-1060), hafif yakınlaşma."""
    ad = s["foto"]
    if ad not in _FOTO: _FOTO[ad] = Image.open(os.path.join(HERE, "assets", "foto", ad)).convert("RGB")
    ph = _FOTO[ad]; BW, BH, cy = 960, 540, 790
    z = 1.0 + 0.06 * ease(k)
    sc = min(BW / ph.width, BH / ph.height); w, h = int(ph.width * sc), int(ph.height * sc)
    cw, ch = int(w / z), int(h / z); ox, oy = (ph.width - ph.width / z) / 2, (ph.height - ph.height / z) / 2
    crop = ph.crop((int(ox), int(oy), int(ox + ph.width / z), int(oy + ph.height / z))).resize((w, h), Image.LANCZOS)
    x0, y0 = (W - w) // 2, cy - h // 2
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0 - 12, y0 - 12, x0 + w + 12, y0 + h + 12], 30, fill=WHITE, outline=INK, width=6)
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w, h], 22, fill=255)
    img.paste(crop, (x0, y0), m); d = ImageDraw.Draw(img)
    kr = next((f.split(":", 1)[1].split(", commons")[0].strip() for f in spec.get("fotograflar", []) if f.startswith(ad + ":")), "")
    if kr:
        f = F(24, "SemiBold"); tw = d.textlength("Foto: " + kr, font=f)
        d.rounded_rectangle([x0 + w - tw - 30, y0 + h - 44, x0 + w - 6, y0 + h - 6], 14, fill=(0, 0, 0))
        d.text((x0 + w - tw - 18, y0 + h - 40), "Foto: " + kr, font=f, fill=WHITE)
    if s.get("deger"):
        lines = s["deger"].split("\n"); sc2 = pop(k * 3); f1, f2 = F(int(72 * sc2)), F(int(46 * sc2), "ExtraBold")
        ww = max(d.textlength(lines[0], font=f1), d.textlength(lines[1], font=f2) if len(lines) > 1 else 0)
        yb = y0 + h + 40; hh = 100 + (60 if len(lines) > 1 else 0)
        d.rounded_rectangle([760 - ww / 2 - 36, yb, 760 + ww / 2 + 36, yb + hh], 30, fill=YEL, outline=INK, width=7)
        d.text((760, yb + 52), lines[0], font=f1, fill=INK, anchor="mm")
        if len(lines) > 1: d.text((760, yb + 120), lines[1], font=f2, fill=INK, anchor="mm")
    return d


def kutu_yazi(d, cx, y, text, font, fill, bg, pad=26, r=28):
    w = d.textlength(text, font=font); h = font.size
    d.rounded_rectangle([cx - w / 2 - pad, y - h / 2 - pad * .7, cx + w / 2 + pad, y + h / 2 + pad * .7], r, fill=bg)
    d.text((cx, y), text, font=font, fill=fill, anchor="mm")


def altyazi(d, words, i_cur, y0):
    """Kelime kelime büyük altyazı: söylenen kelimeler beyaz, o an söylenen turuncu kutuda."""
    f = F(84); maxw = 980; lines, cur = [], []
    for j, w_ in enumerate(words):
        t_ = " ".join(x for _, x in cur + [(j, w_)])
        if cur and d.textlength(t_, font=f) > maxw: lines.append(cur); cur = []
        cur.append((j, w_))
    lines.append(cur)
    # yalnızca o anki kelimenin bulunduğu satır ve bir sonraki (en fazla 2 satır)
    li = next((n for n, L in enumerate(lines) if any(j == i_cur for j, _ in L)), 0)
    goster = lines[li:li + 2]
    for n, L in enumerate(goster):
        tw = d.textlength(" ".join(w for _, w in L), font=f) + 8 * (len(L) - 1); x = (W - tw) / 2; y = y0 + n * 112
        for j, w_ in L:
            ww = d.textlength(w_, font=f)
            if j == i_cur:
                d.rounded_rectangle([x - 12, y - 8, x + ww + 12, y + 92], 18, fill=ORANGE)
                d.text((x, y), w_, font=f, fill=WHITE)
            else:
                d.text((x, y), w_, font=f, fill=WHITE if j < i_cur else (255, 255, 255), stroke_width=5, stroke_fill=INK)
            x += ww + d.textlength(" ", font=f) + 8


def sessiz_wav(p, du):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{du:.2f}", p], check=True)


def zarf(p):
    w = wave.open(p); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    hop = sr // FPS; n = max(1, len(x) // hop)
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1)) if len(x) >= hop else np.zeros(1)
    e = np.clip((e - 0.01) / (np.percentile(e, 90) + 1e-6), 0, 1)
    return np.convolve(e, [0.25, 0.5, 0.25], "same")


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1], encoding="utf-8")); src = sys.argv[2]; OUT = sys.argv[3]
    KARE = "--kare" in sys.argv; os.makedirs(f"{OUT}/ses", exist_ok=True)
    S = spec["satirlar"]
    if src == "--sahte":
        for i, s in enumerate(S): sessiz_wav(f"{OUT}/ses/{i:02d}.wav", len(s["soz"]) * 0.065)
    else:  # tek kaydı böl (Lüfer Palamut bol_tek ile aynı yöntem)
        import bol_tek as BT
        w = wave.open(src); sr = w.getframerate(); ch = w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        if ch > 1: x = x.reshape(-1, ch).mean(1)
        gaps, bas, son = BT.bosluklar(x, sr)
        if "sinirlar" in spec: st, en = zip(*spec["sinirlar"])
        else:
            sec = BT.sec(gaps, bas, son, [len(s["soz"]) for s in S])
            st = [bas] + [b for a, b in sec]; en = [a for a, b in sec] + [son]
        for i, (a, b) in enumerate(zip(st, en)):
            a2, b2 = max(0, a - 0.05), b + 0.1
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a2:.3f}", "-to", f"{b2:.3f}", "-i", src, "-af",
                            f"afade=t=out:st={b2 - a2 - 0.08:.3f}:d=0.08", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", f"{OUT}/ses/{i:02d}.wav"], check=True)
            print(f"{i:02d} {a:6.2f}-{b:6.2f}  {S[i]['soz'][:60]}")
    durs = [dur(f"{OUT}/ses/{i:02d}.wav") for i in range(len(S))]
    Z = [zarf(f"{OUT}/ses/{i:02d}.wav") for i in range(len(S))]
    T, t = [], 0.15
    for i, du in enumerate(durs):
        T.append((t, du)); t += du + (0.9 if i == 0 else 0.25)  # kancadan sonra düşünme molası (geri sayım)
    END = spec.get("bitis_sn", 1.8); ses_son = t; total = t + END  # BÜYÜME DÜZENİ 22.12.2026: kısa bitiş + döngü
    ilk = {}; DONGU = 0.35
    print(f"toplam {total:.1f} sn")

    def frame(tt):
        img = frame0(tt)
        if tt > total - DONGU:  # döngü: son anda ilk kareye karış
            if "img" not in ilk: ilk["img"] = frame0(0.15)
            img = Image.blend(img, ilk["img"], ease((tt - (total - DONGU)) / DONGU))
        return img

    def frame0(tt):
        img, d = arka(tt)
        cur = None; ac = 0.0
        for i, (st, du) in enumerate(T):
            if st <= tt < st + du + (0.9 if i == 0 else 0.25): cur = i
            if st <= tt < st + du:
                fi = int((tt - st) * FPS); ac = float(Z[i][fi]) if fi < len(Z[i]) else 0
        # ilerleme çubuğu
        d.rectangle([0, 0, W, 16], fill=(255, 255, 255)); d.rectangle([0, 0, W * min(1, tt / total), 16], fill=ORANGE)
        if tt >= ses_son:  # bitiş kartı
            k = ease((tt - ses_son) / 0.4)
            ov = Image.new("RGBA", (W, H), (*SEA2, int(225 * k))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            balikci(d, 540, 520, 0.68, tt, 0.15 + 0.15 * math.sin(tt * 8))
            kutu_yazi(d, 540, 1010, "Beğen ve abone ol!", F(62), WHITE, RED)
            kutu_yazi(d, 540, 1135, "Eddy Balık uygulamasını dene", F(50, "ExtraBold"), INK, YEL)
            d.text((540, 1232), "www.eddybalik.com", font=F(60), fill=WHITE, anchor="mm", stroke_width=5, stroke_fill=INK)
            sponsor_card(img, d, 1370)
            ys = spec.get("yorum_secenekleri")
            if ys:  # 27.12: kolay yorum sorusu bitiş kartında da dursun
                txt = f"YORUMA YAZ: 1 = {ys[0]} · 2 = {ys[1]}"; fs = 54
                while fs > 30 and d.textlength(txt, font=F(fs)) > 900: fs -= 2
                kutu_yazi(d, 540, 110, txt, F(fs), WHITE, RED)
            return img
        # etiket
        ys = spec.get("yorum_secenekleri")
        if ys and cur is not None and cur >= len(S) - 1:  # BÜYÜME DÜZENİ: son satırda kolay yorum sorusu (1 / 2)
            txt = f"YORUMA YAZ: 1 = {ys[0]} · 2 = {ys[1]}"; fs = 54
            while fs > 30 and d.textlength(txt, font=F(fs)) > 900: fs -= 2
            kutu_yazi(d, 540, 110, txt, F(fs), WHITE, RED)
        else:
            kutu_yazi(d, 540, 110, spec.get("etiket", "DOĞRU MU, YANLIŞ MI?"), F(54), WHITE, INK)
        sponsor_pill(d, 168)
        s = S[cur] if cur is not None else S[0]; st, du = T[cur] if cur is not None else T[0]
        k = (tt - st) / max(du, 0.1)
        if s.get("foto"): d = foto_kart(img, spec, s, tt, k)
        else: ikon(img, d, s.get("ikon", "soru"), tt, k, s.get("deger"))
        # kanca: seçenek düğmeleri + geri sayım
        if cur == 0:
            show = ease((tt - st - du * 0.55) / 0.3)
            if show > 0:
                for n, (lab, col) in enumerate(zip(spec["secenekler"], (GREEN, RED))):
                    cx = 300 + n * 480; sc = pop((tt - st - du * 0.55) / 0.3)
                    f = F(int(66 * sc)); kutu_yazi(d, cx, 1045 if S[0].get("foto") else 720, lab, f, WHITE, col, pad=34)
            if tt > st + du:
                n = 3 - int((tt - st - du) / 0.3); d.text((540, 960), str(max(1, n)), font=F(220), fill=WHITE, anchor="mm", stroke_width=12, stroke_fill=INK)
        if cur == 1 and tt - st < 1.6:  # cevap damgası
            kk = (tt - st) / 0.35; sc = 2.2 - 1.2 * ease(kk)
            stamp = Image.new("RGBA", (900, 300), (0, 0, 0, 0)); sd = ImageDraw.Draw(stamp)
            sd.rounded_rectangle([20, 20, 880, 280], 40, outline=RED, width=20, fill=(255, 255, 255, 230))
            sd.text((450, 150), spec["cevap"] + "!", font=F(170), fill=RED, anchor="mm")
            stamp = stamp.rotate(-8, expand=True, resample=Image.BICUBIC)
            stamp = stamp.resize((int(stamp.width * sc * 0.8), int(stamp.height * sc * 0.8)))
            a = int(255 * min(1, kk)); stamp.putalpha(stamp.getchannel("A").point(lambda v: min(v, a)))
            img.paste(stamp, (540 - stamp.width // 2, 1150 - stamp.height // 2), stamp); d = ImageDraw.Draw(img)
        # altyazı (kelime kelime, harf oranıyla zamanlanır)
        words = s["soz"].split(); L = np.cumsum([len(w) + 1 for w in words]) / (sum(len(w) + 1 for w in words))
        i_cur = int(np.searchsorted(L, min(0.999, max(0, (tt - st) / du)))) if tt < st + du else len(words) - 1
        altyazi(d, words, i_cur, 262)
        # maskot sol alt
        goz = 0.1 if (tt % 3.3) < 0.12 else 1.0
        balikci(d, 290, 1400 + 6 * math.sin(tt * 2), 0.9, tt, ac, goz)
        d = begeni_pill(img, d, 540, 610, begeni_k(spec, T, tt, max(2, len(S) - 2)), tt)  # 31.12: beğeni hatırlatması
        return img

    if KARE:
        for n, tt in enumerate(np.linspace(0.3, total - 0.3, 9)): frame(tt).resize((360, 640)).save(f"{OUT}/kare_{n}.jpg")
        sys.exit(0)
    # ses: anlatım + hafif fon (tools/ses.py)
    sr = 48000; mix = np.zeros(int((total + 0.5) * sr))
    for i, (st, du) in enumerate(T):
        w = wave.open(f"{OUT}/ses/{i:02d}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        if w.getframerate() != sr: x = np.interp(np.arange(int(len(x) * sr / w.getframerate())) * w.getframerate() / sr, np.arange(len(x)), x)
        a = int(st * sr); mix[a:a + len(x)] += x[:len(mix) - a]
    subprocess.run(["python3", f"{HERE}/ses.py", f"{total + 0.5:.2f}", f"{OUT}/fon.wav"], check=True, capture_output=True)
    fw = wave.open(f"{OUT}/fon.wav"); fx = np.frombuffer(fw.readframes(fw.getnframes()), np.int16).astype(float) / 32768
    if fw.getnchannels() > 1: fx = fx.reshape(-1, fw.getnchannels()).mean(1)
    fx = np.interp(np.arange(len(mix)) * fw.getframerate() / sr, np.arange(len(fx)), fx)
    mix = mix + 0.18 * fx / (np.abs(fx).max() + 1e-6); mix = mix / max(1.0, np.abs(mix).max() / 0.95)
    ww = wave.open(f"{OUT}/mix.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(sr)
    ww.writeframes((mix * 32767).astype(np.int16).tobytes()); ww.close()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", f"{OUT}/mix.wav", *ENC, "-c:a", "aac", "-b:a", "160k", "-shortest", f"{OUT}/{spec['slug']}.mp4"], stdin=subprocess.PIPE)
    for n in range(int(total * FPS)): p.stdin.write(frame(n / FPS).tobytes())
    p.stdin.close(); p.wait(); print(f"{OUT}/{spec['slug']}.mp4 {total:.1f} sn")
