"""Tonguç Balıkçılık tanıtım Short'u (fotoğraflardan, gerçekçi olmayan hareketli tanıtım).
Kullanım: python3 tools/make_promo.py cikti_klasoru
"""
import json, math, os, subprocess, sys, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
SP = json.load(open(os.path.join(HERE, "sponsor.json"), encoding="utf-8"))

FD = "/usr/share/fonts/opentype/inter/"
def F(sz, w="ExtraBold"):
    for p in (FD + f"Inter-{w}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

BG1, BG2 = (8, 30, 46), (12, 78, 96)
ORANGE, WHITE, MUTED, DARK = (255, 150, 40), (255, 255, 255), (170, 195, 208), (6, 22, 34)
ENC = ["-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]
a = np.linspace(0, 1, H)[:, None, None]
BG = Image.fromarray(np.repeat((np.array(BG1) * (1 - a) + np.array(BG2) * a).astype(np.uint8), W, axis=1), "RGB")

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def wrap(d, text, font, maxw):
    lines, cur = [], ""
    for w_ in text.split():
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w_
    lines.append(cur); return lines
def ctext(d, y, text, font, fill=WHITE, maxw=940, gap=12, alpha=1.0):
    col = tuple(int(c * alpha + 20 * (1 - alpha)) for c in fill)
    for ln in wrap(d, text, font, maxw):
        d.text(((W - d.textlength(ln, font=font)) / 2, y), ln, font=font, fill=col); y += font.size + gap
    return y

SHOP = Image.open(os.path.join(HERE, "assets", "tonguc.jpg")).convert("RGB")
AV = Image.open(os.path.join(HERE, "assets", "erdinc.webp")).convert("RGB")
def circ(im, size):
    im = im.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, size * 4, size * 4], fill=255)
    return im, m.resize((size, size), Image.LANCZOS)
def avatar(img, d, cx, cy, size):
    im, m = circ(AV, size)
    d.ellipse([cx - size / 2 - 10, cy - size / 2 - 10, cx + size / 2 + 10, cy + size / 2 + 10], fill=ORANGE)
    img.paste(im, (int(cx - size / 2), int(cy - size / 2)), m)
# Bulanık dükkân arka planı (dikey çerçeveyi doldurmak için)
SHOP_BG = SHOP.resize((int(H * 16 / 9), H), Image.LANCZOS).crop((int((H * 16 / 9 - W) / 2), 0, int((H * 16 / 9 - W) / 2) + W, H))
SHOP_BG = Image.blend(SHOP_BG.filter(ImageFilter.GaussianBlur(28)), Image.new("RGB", (W, H), (6, 20, 30)), 0.55)

def ad_pill(d, y=70):
    txt = f"REKLAM · {SP['ad']} işbirliği"
    f = F(34, "Bold"); tw = d.textlength(txt, font=f)
    d.rounded_rectangle([(W - tw) / 2 - 26, y, (W + tw) / 2 + 26, y + 60], 30, fill=DARK, outline=ORANGE, width=3)
    d.text(((W - tw) / 2, y + 11), txt, font=f, fill=WHITE)

def shop_frame(img, d, y, width, t, zoom_from=1.0, zoom_to=1.12):
    """Dükkân fotoğrafı, çerçeve içinde yavaş yakınlaşma."""
    h = int(width * 9 / 16); z = zoom_from + (zoom_to - zoom_from) * ease(t)
    sw, sh = SHOP.size; cw, ch = sw / z, sh / z
    crop = SHOP.crop((int((sw - cw) / 2), int((sh - ch) * 0.35), int((sw + cw) / 2), int((sh - ch) * 0.35 + ch))).resize((width, h), Image.LANCZOS)
    x = (W - width) // 2
    d.rounded_rectangle([x - 10, y - 10, x + width + 10, y + h + 10], 24, fill=ORANGE)
    img.paste(crop, (x, y)); return y + h

def s_intro(t):
    img = BG.copy(); d = ImageDraw.Draw(img); ad_pill(d)
    avatar(img, d, W / 2, 470, int(330 * (0.9 + 0.1 * ease(t / 0.6))))
    ctext(d, 720, "Avdan önce ilk durağım", F(70), alpha=ease(t / 0.5))
    if t > 0.6: ctext(d, 1000, "TONGUÇ BALIKÇILIK", F(104, "Black"), fill=ORANGE, maxw=1000, alpha=ease((t - 0.6) / 0.5))
    if t > 1.4: ctext(d, 1290, f"{SP['yer']} · İstanbul", F(48, "SemiBold"), fill=MUTED, alpha=ease((t - 1.4) / 0.5))
    return img

def s_shop(t):
    img = SHOP_BG.copy(); d = ImageDraw.Draw(img); ad_pill(d)
    ctext(d, 380, "Av malzemelerinin adresi", F(66), alpha=ease(t / 0.5))
    shop_frame(img, d, 640, 1000, t / 5.5)
    ctext(d, 1260, SP["ad"], F(80, "Black"), fill=ORANGE, alpha=ease((t - 0.6) / 0.5))
    ctext(d, 1370, f"{SP['yer']} / İstanbul", F(50, "SemiBold"), fill=WHITE, alpha=ease((t - 1.0) / 0.5))
    return img

ITEMS = ["LRF", "Kamış", "Makine", "Yem", "Misina", "İğne"]
def s_items(t):
    img = BG.copy(); d = ImageDraw.Draw(img); ad_pill(d)
    ctext(d, 330, "Takımımı buradan tamamlıyorum", F(66), alpha=ease(t / 0.5))
    for i, it in enumerate(ITEMS):
        k = ease((t - 0.5 - i * 0.45) / 0.4)
        if k <= 0: continue
        col, row = i % 2, i // 2
        x0 = 110 + col * 450 + int((1 - k) * (60 if col else -60)); y0 = 640 + row * 250
        d.rounded_rectangle([x0, y0, x0 + 410, y0 + 200], 36, fill=DARK, outline=ORANGE if (i % 3) == 0 else (90, 140, 160), width=4)
        f = F(72, "Black"); tw = d.textlength(it, font=f)
        d.text((x0 + (410 - tw) / 2, y0 + 56), it, font=f, fill=ORANGE if (i % 3) == 0 else WHITE)
    if t > 3.4: ctext(d, 1440, f"{SP['ad']} · {SP['yer']}", F(48, "SemiBold"), fill=MUTED, alpha=ease((t - 3.4) / 0.5))
    return img

def s_me(t):
    img = SHOP_BG.copy(); d = ImageDraw.Draw(img); ad_pill(d)
    shop_frame(img, d, 360, 880, t / 5, 1.12, 1.25)
    avatar(img, d, W / 2, 1000, 300)
    ctext(d, 1210, "Ben malzemelerimi", F(66), alpha=ease(t / 0.5))
    ctext(d, 1295, "buradan alıyorum", F(66), alpha=ease(t / 0.5))
    if t > 0.9: ctext(d, 1440, "Sen de uğra, selamımı söyle 👋".replace(" 👋", ""), F(54, "SemiBold"), fill=ORANGE, alpha=ease((t - 0.9) / 0.5))
    return img

def s_contact(t):
    img = BG.copy(); d = ImageDraw.Draw(img); ad_pill(d)
    shop_frame(img, d, 250, 760, 1.0, 1.0, 1.0)
    y = 740
    d.rounded_rectangle([80, y, 1000, y + 520], 32, fill=DARK, outline=ORANGE, width=4)
    d.text((130, y + 40), SP["ad"], font=F(64, "Black"), fill=ORANGE)
    rows = [("Web", SP["web"]), ("Tel", SP["tel"]), ("Adres", "Cumhuriyet Mah., Aşık Veysel Cd."), ("", "No:51/A, Küçükçekmece / İstanbul")]
    for i, (k, v) in enumerate(rows):
        kk = ease((t - 0.3 - i * 0.3) / 0.4)
        if kk <= 0: continue
        yy = y + 150 + i * 85
        if k: d.text((130, yy + 2), k, font=F(36, "Bold"), fill=MUTED)
        d.text((290, yy), v, font=F(38, "SemiBold"), fill=WHITE)
    if t > 1.6:
        pul = 1 + 0.04 * math.sin(t * 7); bw, bh = 560 * pul, 130 * pul
        d.rounded_rectangle([(W - bw) / 2, 1340, (W + bw) / 2, 1340 + bh], 65, fill=(225, 30, 40))
        f = F(64, "Black"); tw = d.textlength("ABONE OL", font=f)
        d.text(((W - tw) / 2, 1340 + bh / 2 - 40), "ABONE OL", font=f, fill=WHITE)
        ctext(d, 1510, "@eddybalik · Her gün yeni düğüm ve av taktiği", F(40, "SemiBold"), fill=MUTED)
    return img

def render(name, secs, fn):
    tmp = f"{OUT}/{name}.tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", *ENC, "-an", tmp], stdin=subprocess.PIPE)
    for i in range(int(secs * FPS)): p.stdin.write(fn(i / FPS).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise SystemExit("render failed " + name)
    os.replace(tmp, f"{OUT}/{name}.mp4")

SCENES = [("p0", 3.5, s_intro), ("p1", 5.5, s_shop), ("p2", 5.5, s_items), ("p3", 5.0, s_me), ("p4", 5.5, s_contact)]
for n, s, fn in SCENES: render(n, s, fn)
with open(f"{OUT}/list.txt", "w") as f:
    for n, _, _ in SCENES: f.write(f"file '{n}.mp4'\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt", "-c", "copy", f"{OUT}/v.mp4"], check=True)
D = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUT}/v.mp4"]))
sys.path.insert(0, HERE); import ses
ses.uret(D, f"{OUT}/fon.wav", zlib.crc32(b"tonguc-tanitim") % 1000)
final = f"{OUT}/tonguc-tanitim.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/fon.wav",
                "-filter_complex", "[1:a]loudnorm=I=-18:TP=-2:LRA=11[a]", "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", final], check=True)
for i, sec in enumerate([2.5, 7.5, 13.0, 17.5, 23.5]):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(sec), "-i", final, "-frames:v", "1", "-vf", "scale=360:-1", f"{OUT}/kare_{i}.jpg"])
print(final, round(D, 1), "sn")
