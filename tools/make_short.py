"""eddybalik Shorts üretici.
Kullanım:  python3 tools/make_short.py specs/ORNEK.json cikti_klasoru
Spec alanları: slug, hook_top, hook_big, label, steps[{title, fig, caption?, value?}], outro_line
scene: gercek.py sahnesi (ör. palomar_1) verilirse fig yerine gerçek el + ip sahnesi çizilir
fig türleri: hook, hook_line, hook_knot, hook_bait, line_spool, sinker_rig, fish, big_text (value ile), do, dont
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
spec = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)

FD = "/usr/share/fonts/opentype/inter/"
def F(sz, w="ExtraBold"):
    for p in (FD + f"Inter-{w}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

BG1, BG2 = (8, 30, 46), (12, 78, 96)
INNER = (14, 52, 68)
ORANGE, LINE, HOOK, WHITE, MUTED = (255, 150, 40), (232, 245, 90), (205, 214, 222), (255, 255, 255), (150, 180, 195)
GREEN, RED = (60, 200, 110), (230, 60, 60)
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

def catmull(pts, n=24):
    pts = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = map(np.array, pts[i - 1:i + 3])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(np.array(pts[-2])); return [tuple(p) for p in out]

def partial(path, frac):
    if frac >= 1: return path
    L = [0]
    for p, q in zip(path, path[1:]): L.append(L[-1] + math.dist(p, q))
    tgt = L[-1] * frac; out = [path[0]]
    for i in range(1, len(path)):
        if L[i] <= tgt: out.append(path[i])
        else:
            p, q = path[i - 1], path[i]; r = (tgt - L[i - 1]) / max(1e-6, L[i] - L[i - 1])
            out.append((p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r)); break
    return out

def line(d, path, frac=1.0, width=10, col=LINE):
    p = partial(path, frac)
    if len(p) >= 2: d.line(p, fill=col, width=width, joint="curve")

EYE = (540, 760)
def draw_hook(d, ox=0, oy=0, s=1.0):
    x, y = EYE[0] + ox, EYE[1] + oy
    def P(px, py): return (x + (px - 540) * s, y + (py - 760) * s)
    r = 30 * s
    d.ellipse([x - r, y - r, x + r, y + r], outline=HOOK, width=int(12 * s))
    d.line([P(540, 790), P(540, 1180)], fill=HOOK, width=int(14 * s))
    b0, b1 = P(400, 1100), P(560, 1260)
    d.arc([b0[0], b0[1], b1[0], b1[1]], 0, 180, fill=HOOK, width=int(14 * s))
    d.line([P(407, 1180), P(407, 1060)], fill=HOOK, width=int(14 * s))
    d.polygon([P(400, 1060), P(414, 1060), P(430, 1100), P(414, 1092)], fill=HOOK)

def arrow(d, p, q, col=ORANGE, w=10):
    d.line([p, q], fill=col, width=w); ang = math.atan2(q[1] - p[1], q[0] - p[0])
    for s_ in (-1, 1): d.line([q, (q[0] - 36 * math.cos(ang + s_ * 0.5), q[1] - 36 * math.sin(ang + s_ * 0.5))], fill=col, width=w)

def fig(d, kind, t, value=""):
    k = ease(t / 2.5)
    if kind == "hook":
        draw_hook(d)
    elif kind == "hook_line":
        draw_hook(d); line(d, catmull([(520, 560), (540, 760), (620, 880), (680, 1060), (700, 1250)]), k)
    elif kind == "hook_knot":
        draw_hook(d); line(d, [(540, 560), (540, 690)])
        for i in range(int(1 + 3 * k)):
            yy = 690 + i * 20; d.ellipse([506, yy - 14, 574, yy + 14], outline=LINE, width=9)
    elif kind == "hook_bait":
        draw_hook(d); line(d, [(540, 560), (540, 730)])
        pts = catmull([(410, 1120), (430, 1220), (480, 1270), (540, 1230), (560, 1140), (600, 1100)])
        line(d, pts, k, width=34, col=(214, 120, 120))
    elif kind == "line_spool":
        cx, cy = 540, 980
        d.rounded_rectangle([cx - 200, cy - 230, cx + 200, cy + 230], 40, outline=HOOK, width=12)
        n = int(2 + 14 * k)
        for i in range(n): yy = cy - 190 + i * 26; d.line([(cx - 170, yy), (cx + 170, yy)], fill=LINE, width=8)
        line(d, catmull([(cx + 170, cy - 190), (cx + 300, cy - 300), (cx + 380, cy - 420)]), k)
    elif kind == "sinker_rig":
        line(d, [(540, 560), (540, 1350)], k)
        if k > 0.3: d.ellipse([500, 820, 580, 940], fill=HOOK)
        if k > 0.6:
            for yy in (1020, 1180): line(d, [(540, yy), (680, yy + 40)]); draw_hook(d, 200, yy - 700, 0.35)
    elif kind == "fish":
        cx, cy, sc = 540, 980, 0.6 + 0.4 * k
        d.ellipse([cx - 260 * sc, cy - 110 * sc, cx + 200 * sc, cy + 110 * sc], fill=(120, 170, 190))
        d.polygon([(cx + 180 * sc, cy), (cx + 330 * sc, cy - 120 * sc), (cx + 330 * sc, cy + 120 * sc)], fill=(120, 170, 190))
        d.ellipse([cx - 190 * sc, cy - 40 * sc, cx - 150 * sc, cy], fill=(20, 30, 40))
    elif kind == "big_text":
        f = F(int(150 * (0.8 + 0.2 * k)), "Black")
        ctext(d, 900, value or "?", f, fill=ORANGE, alpha=k)
    elif kind == "list":
        rows = [r for r in value.split("|") if r.strip()]
        y = 640
        for i, r in enumerate(rows):
            a_ = ease((t - 0.3 - i * 0.5) / 0.5)
            if a_ <= 0: continue
            name, _, rest = r.partition(":")
            d.rounded_rectangle([90, y, 990, y + 150], 26, fill=(6, 22, 34), outline=ORANGE if i % 2 == 0 else (90, 140, 160), width=3)
            d.text((120, y + 18), name.strip(), font=F(50), fill=ORANGE)
            for j, ln in enumerate(wrap(d, rest.strip(), F(38, "SemiBold"), 820)[:2]):
                d.text((120, y + 76 + j * 40), ln, font=F(36, "SemiBold"), fill=WHITE)
            y += 175
    elif kind == "live_bait":
        cx, cy, sc = 540, 980, 1.0
        d.ellipse([cx - 260, cy - 110, cx + 200, cy + 110], fill=(150, 180, 200))
        d.polygon([(cx + 180, cy), (cx + 330, cy - 120), (cx + 330, cy + 120)], fill=(150, 180, 200))
        d.ellipse([cx - 190, cy - 40, cx - 150, cy], fill=(20, 30, 40))
        d.polygon([(cx - 40, cy - 105), (cx + 60, cy - 190), (cx + 90, cy - 100)], fill=(130, 160, 180))
        hx, hy = {"dudak": (cx - 255, cy + 10), "sirt": (cx - 20, cy - 95), "goz": (cx - 215, cy - 30)}.get(value or "dudak")
        if k > 0.3:
            d.arc([hx - 40, hy - 70, hx + 40, hy + 10], 0, 180, fill=LINE, width=10)
            d.line([(hx - 40, hy - 30), (hx - 40, hy - 160)], fill=LINE, width=10)
            d.ellipse([hx - 14, hy - 14, hx + 14, hy + 14], outline=ORANGE, width=6)
    elif kind == "jig":
        d.ellipse([300, 900, 400, 1000], fill=HOOK)
        d.line([(400, 950), (720, 950)], fill=HOOK, width=12)
        d.arc([660, 880, 780, 1000], 270, 90, fill=HOOK, width=12)
        L = 80 + 420 * k
        d.rounded_rectangle([400, 915, 400 + L, 985], 34, fill=(230, 120, 60))
        if k > 0.95: d.polygon([(880, 950), (960, 890), (960, 1010)], fill=(230, 120, 60))
    elif kind in ("do", "dont"):
        col = GREEN if kind == "do" else RED; r = 170 * (0.7 + 0.3 * k)
        d.ellipse([540 - r, 980 - r, 540 + r, 980 + r], outline=col, width=22)
        if kind == "do": d.line([(450, 990), (520, 1060), (640, 900)], fill=col, width=26, joint="curve")
        else:
            d.line([(460, 900), (620, 1060)], fill=col, width=26); d.line([(620, 900), (460, 1060)], fill=col, width=26)

av = Image.open(os.path.join(HERE, "assets", "erdinc.webp")).convert("RGB")
SP = json.load(open(os.path.join(HERE, "sponsor.json"), encoding="utf-8"))
SHOP = Image.open(os.path.join(HERE, "assets", "tonguc.jpg")).convert("RGB")
def sponsor_pill(d, y):
    txt = f"{SP['ad']} sponsorluğunda · {SP['etiket']}"
    f = F(34, "Bold"); tw = d.textlength(txt, font=f)
    d.rounded_rectangle([(W - tw) / 2 - 26, y, (W + tw) / 2 + 26, y + 60], 30, fill=(6, 22, 34), outline=ORANGE, width=3)
    d.text(((W - tw) / 2, y + 11), txt, font=f, fill=WHITE)
def sponsor_card(img, d, y):
    th = SHOP.resize((256, 144), Image.LANCZOS)
    d.rounded_rectangle([80, y - 16, 1000, y + 186], 24, fill=(6, 22, 34), outline=ORANGE, width=3)
    img.paste(th, (100, y)); 
    d.text((380, y + 4), "SPONSOR", font=F(30, "Bold"), fill=ORANGE)
    d.text((380, y + 44), SP["ad"], font=F(48), fill=WHITE)
    d.text((380, y + 100), f"{SP['web']} · {SP['tel']}", font=F(30, "SemiBold"), fill=(210, 225, 235))
    d.text((380, y + 138), f"{SP['yer']} · {SP['etiket']}", font=F(26, "SemiBold"), fill=MUTED)
def avatar(size):
    im = av.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, size * 4, size * 4], fill=255)
    return im, m.resize((size, size), Image.LANCZOS)
AV_S, AV_SM = avatar(130); AV_L, AV_LM = avatar(360)

def footer(img, d):
    img.paste(AV_S, (70, 1560), AV_SM); d.ellipse([66, 1556, 204, 1694], outline=ORANGE, width=5)
    d.text((225, 1585), "eddybalık", font=F(40), fill=WHITE)
    d.text((225, 1638), f"{spec.get('label', '')} · Sponsor: {SP['ad']}", font=F(30, "SemiBold"), fill=MUTED)

def render(name, secs, fn):
    tmp = f"{OUT}/{name}.tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", *ENC, "-an", tmp], stdin=subprocess.PIPE)
    for i in range(int(secs * FPS)): p.stdin.write(fn(i / FPS).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise SystemExit("render failed " + name)
    os.replace(tmp, f"{OUT}/{name}.mp4")

def avatar_big(img, d, y0, t):
    sz = int(360 * (0.9 + 0.1 * ease(t / 0.6))); x0 = (W - sz) // 2; yy = y0 + (360 - sz) // 2
    d.ellipse([x0 - 12, yy - 12, x0 + sz + 12, yy + sz + 12], fill=ORANGE)
    img.paste(AV_L.resize((sz, sz)), (x0, yy), AV_LM.resize((sz, sz)))

def intro(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    sponsor_pill(d, 140)
    avatar_big(img, d, 260, t)
    ctext(d, 720, spec["hook_top"], F(72), alpha=ease(t / 0.4))
    if t > 0.5: ctext(d, 1010, spec["hook_big"], F(110, "Black"), fill=ORANGE, maxw=1000, alpha=ease((t - 0.5) / 0.4))
    line(d, catmull([(540, 1290), (560, 1360), (520, 1430), (540, 1480)]), ease(t / 2))
    return img

steps = spec["steps"]; N = len(steps)
def step_fn(n, st):
    def fn(t):
        img = BG.copy(); d = ImageDraw.Draw(img)
        pill = f"{spec.get('pill', 'ADIM')} {n}/{N}" if spec.get("numbered", True) else spec.get("pill", "İPUCU")
        tw = d.textlength(pill, font=F(44))
        d.rounded_rectangle([(W - tw) / 2 - 34, 180, (W + tw) / 2 + 34, 262], 41, fill=ORANGE)
        d.text(((W - tw) / 2, 196), pill, font=F(44), fill=(20, 20, 20))
        ctext(d, 300, st["title"], F(62), alpha=ease(t / 0.4))
        if st.get("scene"):
            import gercek; gercek.sahne(img, st["scene"], t); d = ImageDraw.Draw(img)
        else: fig(d, st.get("fig", "hook"), t, st.get("value", ""))
        if st.get("caption"): ctext(d, 1400, st["caption"], F(44, "SemiBold"), fill=(210, 225, 235), alpha=ease((t - 0.8) / 0.5))
        footer(img, d); return img
    return fn

def outro(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    avatar_big(img, d, 200, t)
    ctext(d, 640, "@eddybalik", F(70, "Black"), fill=ORANGE)
    ctext(d, 750, spec.get("outro_line", "Videoyu kaydet, sahilde lazım olacak"), F(54))
    if t > 0.8:
        pul = 1 + 0.04 * math.sin(t * 7); bw, bh = 560 * pul, 130 * pul
        d.rounded_rectangle([(W - bw) / 2, 960, (W + bw) / 2, 960 + bh], 65, fill=(225, 30, 40))
        f = F(64, "Black"); tw = d.textlength("ABONE OL", font=f)
        d.text(((W - tw) / 2, 960 + bh / 2 - 40), "ABONE OL", font=f, fill=WHITE)
        ctext(d, 1120, "Her gün yeni düğüm ve av taktiği", F(44, "SemiBold"), fill=(200, 220, 230))
    sponsor_card(img, d, 1260)
    return img

STEP_S = float(spec.get("step_seconds", 5.5))
render("s0", 3.5, intro)
names = ["s0"]
for i, st in enumerate(steps, 1): render(f"s{i}", STEP_S, step_fn(i, st)); names.append(f"s{i}")
render("s9", 4, outro); names.append("s9")
with open(f"{OUT}/list.txt", "w") as f:
    for n in names: f.write(f"file '{n}.mp4'\n")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt", "-c", "copy", f"{OUT}/v.mp4"], check=True)
D = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{OUT}/v.mp4"]))
final = f"{OUT}/{spec['slug']}.mp4"
sys.path.insert(0, HERE); import ses, zlib
ses.uret(D, f"{OUT}/fon.wav", zlib.crc32(spec["slug"].encode()) % 1000)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/fon.wav",
                "-filter_complex", "[1:a]loudnorm=I=-18:TP=-2:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", final + ".tmp.mp4"], check=True)
os.replace(final + ".tmp.mp4", final)
for i, sec in enumerate([2.0] + [3.5 + STEP_S * k + 3 for k in range(N)] + [D - 1]):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(sec), "-i", final, "-frames:v", "1", "-vf", "scale=360:-1", f"{OUT}/kare_{i}.jpg"])
print(final, round(D, 1), "sn")
