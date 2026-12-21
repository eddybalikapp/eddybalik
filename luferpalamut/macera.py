"""Lüfer ile Palamut - macera bölümü üretici.
Kullanım: python3 luferpalamut/macera.py luferpalamut/bolumler/X.json cikti_klasoru
Bölüm JSON: {slug, baslik, alt_baslik, kotu (avcı adı), beats:[{tip, kim?, soz?, sure?}]}
tip: baslik | konus | golge | kovala | saklan | rahat | son
kim: lufer | palamut | avci   (konuşan karakter; ses espeak-ng ile, karikatür perdesiyle)
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ep = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
ENC = ["-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]

def F(sz, w="ExtraBold"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{w}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

# ---------- arka plan ----------
def make_bg(seed=3):
    a = np.linspace(0, 1, H)[:, None, None]
    top, bot = np.array([40, 140, 205]), np.array([10, 55, 120])
    img = Image.fromarray(np.repeat((top * (1 - a) + bot * a).astype(np.uint8), W, axis=1), "RGB").convert("RGBA")
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for i, x in enumerate(range(-200, W + 200, 170)):  # ışık huzmeleri
        d.polygon([(x, 0), (x + 70, 0), (x + 260, H), (x + 150, H)], fill=(255, 255, 255, 18 if i % 2 else 10))
    img = Image.alpha_composite(img, ov).convert("RGB")
    return img
BG = make_bg()
rng = np.random.default_rng(5)
BUB = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(4, 10), rng.uniform(40, 90)) for _ in range(28)]
WEEDS = [(x, rng.uniform(160, 300), rng.uniform(0, 6)) for x in range(30, W + 200, 130)]

def scene_bg(t, scroll=0.0):
    img = BG.copy(); d = ImageDraw.Draw(img)
    for x, y, r, v in BUB:
        yy = (y - t * v) % H; xx = (x - scroll * 0.3) % W
        d.ellipse([xx - r, yy - r, xx + r, yy + r], outline=(200, 235, 255), width=2)
    sy = H - 190
    d.rectangle([0, sy, W, H], fill=(214, 186, 128))
    for k in range(0, W + 120, 120):
        xx = (k - scroll) % (W + 120) - 60
        d.ellipse([xx - 80, sy - 26, xx + 80, sy + 26], fill=(214, 186, 128))
    for x, h, ph in WEEDS:
        xx = (x - scroll * 1.0) % (W + 200) - 100
        pts = [(xx + 18 * math.sin(t * 2 + ph + j * 0.6) * j / 8, sy + 10 - h * j / 8) for j in range(9)]
        d.line(pts, fill=(40, 150, 70), width=16, joint="curve")
    return img, d

# ---------- karakterler ----------
LUF = dict(body=(150, 170, 190), back=(95, 120, 150), belly=(225, 235, 240), fin=(80, 105, 135))
PAL = dict(body=(40, 70, 140), back=(25, 40, 95), belly=(215, 228, 240), fin=(20, 35, 85))
AVC = dict(body=(30, 45, 80), back=(18, 28, 55), belly=(170, 185, 205), fin=(240, 200, 40))

def fish(d, cx, cy, s, pal, t, kind, mood="normal", talk=False, face=1):
    """kind: lufer / palamut / avci. face=1 sağa bakar."""
    wig = math.sin(t * (14 if mood == "kac" else 6)) * (0.35 if mood == "kac" else 0.18)
    def P(x, y): return (cx + face * x * s, cy + y * s)
    L = 200
    # kuyruk
    tx = -L * 0.95
    d.polygon([P(tx + 30, 0), P(tx - 70, -75 + 40 * wig), P(tx - 40, 0), P(tx - 70, 75 + 40 * wig)], fill=pal["fin"])
    # sırt ve karın yüzgeci
    d.polygon([P(-20, -62), P(40, -120), P(70, -55)], fill=pal["fin"])
    d.polygon([P(-30, 55), P(10, 95), P(40, 50)], fill=pal["fin"])
    if kind == "avci":  # orkinosun sarı yüzgeççikleri
        for i in range(5):
            x = -90 - i * 22
            d.polygon([P(x, -45 + i * 4), P(x - 12, -62 + i * 4), P(x - 18, -42 + i * 4)], fill=(240, 200, 40))
            d.polygon([P(x, 45 - i * 4), P(x - 12, 62 - i * 4), P(x - 18, 42 - i * 4)], fill=(240, 200, 40))
    # gövde
    bx = [P(x, y) for x, y in [(L, 0), (L * 0.75, -50), (L * 0.2, -68), (-L * 0.5, -55), (-L * 0.95, -12),
                                (-L * 0.95, 12), (-L * 0.5, 50), (L * 0.2, 64), (L * 0.75, 45)]]
    d.polygon(bx, fill=pal["body"])
    d.polygon([P(x, y) for x, y in [(L * 0.85, 10), (L * 0.2, 60), (-L * 0.5, 46), (-L * 0.9, 10), (L * 0.2, 22)]], fill=pal["belly"])
    if kind == "palamut":  # sırttaki eğik koyu çizgiler
        for i in range(5):
            x = 90 - i * 50
            d.line([P(x, -60), P(x - 45, -20)], fill=pal["back"], width=max(3, int(10 * s)))
    else:
        d.polygon([P(x, y) for x, y in [(L * 0.75, -50), (L * 0.2, -68), (-L * 0.5, -55), (-L * 0.2, -40), (L * 0.6, -36)]], fill=pal["back"])
    # göz
    ex, ey = P(L * 0.62, -14); r = 26 * s
    d.ellipse([ex - r, ey - r, ex + r, ey + r], fill="white", outline=(20, 20, 30), width=max(2, int(4 * s)))
    pr = 12 * s; po = (6 * s * face) if mood != "kork" else 0
    d.ellipse([ex + po - pr, ey - pr, ex + po + pr, ey + pr], fill=(20, 20, 30))
    if mood == "kork":  # korku: kocaman göz, kaşlar yukarı
        d.line([P(L * 0.5, -55), P(L * 0.72, -62)], fill=(20, 20, 30), width=max(3, int(7 * s)))
    elif kind in ("lufer", "avci"):  # çatık kaş
        d.line([P(L * 0.45, -48), P(L * 0.75, -36)], fill=(20, 20, 30), width=max(3, int(8 * s)))
    # ağız
    mo = (abs(math.sin(t * 18)) * 18 if talk else 4) * s
    if kind == "avci": mo = (30 + 20 * abs(math.sin(t * 5))) * s
    mx, my = P(L * 0.92, 18)
    d.ellipse([mx - 22 * s, my - mo / 2 - 3, mx + 22 * s, my + mo / 2 + 3], fill=(150, 30, 40))
    if kind in ("lufer", "avci"):  # dişler
        for i in range(3):
            xx = mx - 14 * s + i * 14 * s
            d.polygon([(xx, my - mo / 2 - 3), (xx + 7 * s, my - mo / 2 - 3), (xx + 3.5 * s, my - mo / 2 + 8 * s)], fill="white")
    if kind == "palamut":  # al yanak
        cx2, cy2 = P(L * 0.78, 22); d.ellipse([cx2 - 14 * s, cy2 - 9 * s, cx2 + 14 * s, cy2 + 9 * s], fill=(225, 80, 90))
    if kind == "lufer":  # Karadeniz kasketi
        hx, hy = P(L * 0.45, -66)
        d.chord([hx - 62 * s, hy - 48 * s, hx + 62 * s, hy + 40 * s], 180, 360, fill=(70, 60, 50))
        d.polygon([(hx + face * 40 * s, hy - 4 * s), (hx + face * 105 * s, hy + 2 * s), (hx + face * 40 * s, hy + 6 * s)], fill=(55, 45, 38))

def bubble(d, x, y, text, tail_x, tail_y, alpha=1.0, color=(255, 255, 255), below=False):
    f = F(48, "Bold"); maxw = 760
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        tt = (cur + " " + w_).strip()
        if d.textlength(tt, font=f) <= maxw: cur = tt
        else: lines.append(cur); cur = w_
    lines.append(cur)
    tw = max(d.textlength(l, font=f) for l in lines); th = len(lines) * 60
    x0 = max(30, min(W - 30 - tw - 60, x - tw / 2 - 30))
    if below:
        y0 = y
        d.polygon([(tail_x - 26, y0 + 6), (tail_x + 26, y0 + 6), (tail_x, tail_y)], fill=color, outline=(20, 20, 30))
        d.rounded_rectangle([x0, y0, x0 + tw + 60, y0 + th + 40], 30, fill=color, outline=(20, 20, 30), width=5)
        d.rectangle([tail_x - 23, y0 + 2, tail_x + 23, y0 + 10], fill=color)
    else:
        y0 = y - th - 40
        d.polygon([(tail_x - 26, y0 + th + 34), (tail_x + 26, y0 + th + 34), (tail_x, tail_y)], fill=color, outline=(20, 20, 30))
        d.rounded_rectangle([x0, y0, x0 + tw + 60, y0 + th + 40], 30, fill=color, outline=(20, 20, 30), width=5)
        d.rectangle([tail_x - 23, y0 + th + 30, tail_x + 23, y0 + th + 38], fill=color)
    for i, l in enumerate(lines):
        d.text((x0 + 30, y0 + 20 + i * 60), l, font=f, fill=(20, 20, 30))

def chip(d, y, text, sz=46, fill=(255, 205, 40), fg=(20, 20, 30)):
    f = F(sz); tw = d.textlength(text, font=f)
    d.rounded_rectangle([(W - tw) / 2 - 34, y, (W + tw) / 2 + 34, y + sz + 36], 26, fill=fill, outline=(20, 20, 30), width=4)
    d.text(((W - tw) / 2, y + 16), text, font=f, fill=fg)

def outline_text(d, y, text, f, fill):
    tw = d.textlength(text, font=f); x = (W - tw) / 2
    d.text((x, y), text, font=f, fill=fill, stroke_width=8, stroke_fill=(20, 20, 30))

# ---------- sesler ----------
VOICE = {"lufer": dict(p=30, s=165, k=1.12), "palamut": dict(p=70, s=175, k=1.32), "avci": dict(p=5, s=125, k=0.78)}
def say(i, kim, text):
    v = VOICE[kim]; raw = f"{OUT}/v{i}_raw.wav"; out = f"{OUT}/v{i}.wav"
    subprocess.run(["espeak-ng", "-v", "tr", "-p", str(v["p"]), "-s", str(v["s"]), "-w", raw, text], check=True)
    sr = 22050; k = v["k"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                    f"asetrate={int(sr * k)},aresample=44100,atempo={1 / k:.4f},volume=1.6", "-ac", "1", out], check=True)
    with wave.open(out) as w: return out, w.getnframes() / w.getframerate()

# ---------- sahneler ----------
LP, PP = (330, 900), (720, 1150)   # lüfer ve palamutun normal yerleri
def bob(t, ph): return 18 * math.sin(t * 2.2 + ph)

def draw_beat(b, t, T):
    tip = b["tip"]; kim = b.get("kim"); soz = b.get("soz", "")
    talk_l, talk_p = kim == "lufer", kim == "palamut"
    scroll = 0.0
    if tip == "kovala": scroll = t * 900
    img, d = scene_bg(t + b["_t0"], scroll)
    lx, ly = LP; px, py = PP; mood = "normal"
    if tip == "baslik":
        k = ease(t / 1.2); lx = -250 + (LP[0] + 250) * k; px = W + 250 - (W + 250 - PP[0]) * k
        fish(d, lx, ly + bob(t, 0), 1.25, LUF, t, "lufer", talk=talk_l)
        fish(d, px, py + bob(t, 2), 1.15, PAL, t, "palamut", talk=talk_p, face=-1 if k < 1 else 1)
        outline_text(d, 230, ep["baslik"], F(92, "Black"), (255, 255, 255))
        outline_text(d, 345, ep.get("alt_baslik", ""), F(70, "Black"), (255, 205, 40))
    elif tip in ("konus", "rahat"):
        fish(d, lx, ly + bob(t, 0), 1.25, LUF, t, "lufer", talk=talk_l)
        fish(d, px, py + bob(t, 2), 1.15, PAL, t, "palamut", talk=talk_p)
    elif tip == "golge":
        k = ease(t / max(1, T - 0.5))
        # büyüyen dev gölge arkadan
        s = 1.4 + 1.8 * k
        ov = img.copy(); fish(ImageDraw.Draw(ov), -350 + 650 * k, 520, s, AVC, t, "avci")
        img = Image.blend(img, ov, 0.85 * k); d = ImageDraw.Draw(img)
        mood = "kork" if t > 1.0 else "normal"
        fish(d, lx, ly + bob(t, 0) + 200, 1.25, LUF, t, "lufer", mood=mood, talk=talk_l, face=-1 if t > 1.0 else 1)
        fish(d, px, py + bob(t, 2) + 200, 1.15, PAL, t, "palamut", mood=mood, talk=talk_p, face=-1 if t > 1.0 else 1)
        lx, ly, px, py = lx, ly + 200, px, py + 200
    elif tip == "kovala":
        shake = 10 * math.sin(t * 40)
        ax = 100 + 50 * math.sin(t * 1.5)
        fish(d, ax, 1330 + 30 * math.sin(t * 3), 2.4, AVC, t, "avci", talk=kim == "avci")
        lx, ly = 760 + 30 * math.sin(t * 3), 560 + shake; px, py = 840 + 20 * math.sin(t * 3 + 1), 880 - shake
        fish(d, lx, ly, 1.1, LUF, t, "lufer", mood="kac", talk=talk_l)
        fish(d, px, py, 1.0, PAL, t, "palamut", mood="kac", talk=talk_p)
        for i in range(10):  # hız çizgileri
            y = 400 + i * 120; x = (W - (t * 2200 + i * 260) % (W + 400))
            d.line([(x, y), (x + 220, y)], fill=(220, 240, 255), width=6)
    elif tip == "saklan":
        # avcı yukarıdan geçer, ikisi kayanın arkasında
        ax = -500 + (W + 1000) * (t / T)
        fish(d, ax, 520, 2.4, AVC, t, "avci", talk=kim == "avci")
        lx, ly, px, py = 380, 1350, 660, 1375
        fish(d, lx, ly, 0.9, LUF, t, "lufer", mood="kork", talk=talk_l)
        fish(d, px, py, 0.8, PAL, t, "palamut", mood="kork", talk=talk_p)
        d.chord([90, 1380, 1000, 1900], 180, 360, fill=(110, 105, 100), outline=(70, 65, 60), width=8)
        d.ellipse([300, 1450, 420, 1520], fill=(130, 125, 118))
    elif tip == "son":
        fish(d, LP[0], LP[1] - 120 + bob(t, 0), 1.0, LUF, t, "lufer")
        fish(d, PP[0], PP[1] - 250 + bob(t, 2), 0.95, PAL, t, "palamut")
        outline_text(d, 1050, ep.get("son_soz", "Devamı yarın!"), F(70, "Black"), (255, 255, 255))
        pul = 1 + 0.04 * math.sin(t * 7); bw, bh = 700 * pul, 120 * pul
        d.rounded_rectangle([(W - bw) / 2, 1200, (W + bw) / 2, 1200 + bh], 60, fill=(225, 30, 40), outline=(20, 20, 30), width=5)
        f = F(54, "Black"); tx = "ABONE OL @luferpalamut"; tw = d.textlength(tx, font=f)
        d.text(((W - tw) / 2, 1200 + bh / 2 - 34), tx, font=f, fill="white")
        chip(d, 1390, "Malzemeler: Tonguç Balıkçılık", 36, fill=(255, 255, 255))
    # konuşma balonu
    if soz and tip != "son":
        a = ease(t / 0.25)
        if kim == "lufer": tx_, ty_ = lx + 120, ly - 150
        elif kim == "palamut": tx_, ty_ = px + 110, py - 140
        else: tx_, ty_ = (ax + 470, 1260) if tip == "kovala" else (min(W - 120, max(120, -500 + (W + 1000) * (t / T) + 250)), 360)
        by = (ty_ - 90) if (tip == "kovala" and kim == "avci") else max(260, ty_ - 30)
        if kim == "palamut" and tip in ("konus", "rahat", "baslik"):
            bubble(d, px, py + 160, soz, px + 60, py + 70, a, below=True)
        else:
            bubble(d, tx_, by, soz, max(80, min(W - 80, tx_)), ty_, a,
                   color=(255, 225, 225) if kim == "avci" else (255, 255, 255))
    if ep.get("etiket"):
        f = F(30, "Bold"); d.text((40, 60), ep["etiket"], font=f, fill=(230, 245, 255))
    return img

def render(name, secs, fn):
    tmp = f"{OUT}/{name}.tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", *ENC, "-an", tmp], stdin=subprocess.PIPE)
    for i in range(int(round(secs * FPS))): p.stdin.write(fn(i / FPS).tobytes())
    p.stdin.close()
    if p.wait() != 0: raise SystemExit("render hata " + name)
    os.replace(tmp, f"{OUT}/{name}.mp4")

if __name__ == "__main__":
    only_frames = "--kare" in sys.argv
    kayit = sys.argv[sys.argv.index("--kayit") + 1] if "--kayit" in sys.argv else ep.get("kayit")
    beats = ep["beats"]; t0 = 0.0; voices = []
    konusan = [i for i, b in enumerate(beats) if b.get("soz") and b.get("kim")]
    hazir = {}
    if kayit:  # Erdinç'in kaydı: replik sırası = konuşan beat sırası
        sys.path.insert(0, HERE); import kayit as K
        for j, (i, p) in enumerate(zip(konusan, K.bol(kayit, len(konusan), f"{OUT}/parcalar"))):
            out = f"{OUT}/v{i}.wav"; hazir[i] = (out, K.karakter(p, beats[i]["kim"], out))
    for i, b in enumerate(beats):
        dur = b.get("sure", 2.0)
        if b.get("soz") and b.get("kim"):
            wav, ln = hazir[i] if i in hazir else say(i, b["kim"], b.get("ses", b["soz"]))
            voices.append((t0 + 0.25, wav)); dur = max(dur, ln + 0.7)
        b["_t0"], b["_T"] = t0, dur; t0 += dur
    total = t0
    if only_frames:
        for i, b in enumerate(beats):
            draw_beat(b, b["_T"] * 0.6, b["_T"]).resize((540, 960)).save(f"{OUT}/kare_{i}.jpg", quality=88)
        print("kareler hazir", round(total, 1)); sys.exit()
    names = []
    for i, b in enumerate(beats):
        render(f"b{i}", b["_T"], lambda t, b=b: draw_beat(b, t, b["_T"])); names.append(f"b{i}")
    with open(f"{OUT}/list.txt", "w") as f:
        for n in names: f.write(f"file '{n}.mp4'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/list.txt", "-c", "copy", f"{OUT}/v.mp4"], check=True)
    # müzik + sesler
    sys.path.insert(0, os.path.join(ROOT, "tools")); import ses
    ses.uret(total, f"{OUT}/fon.wav", 11)
    # konuşma varken müzik kısılır (sidechain ducking)
    inputs = ["-i", f"{OUT}/fon.wav"]; fl = ["[0:a]volume=0.30,aformat=sample_rates=44100:channel_layouts=stereo[m]"]; vs = []
    for j, (st, wav) in enumerate(voices, 1):
        inputs += ["-i", wav]; fl.append(f"[{j}:a]adelay={int(st * 1000)}|{int(st * 1000)},aformat=sample_rates=44100:channel_layouts=stereo[a{j}]"); vs.append(f"[a{j}]")
    fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
    fl.append("[m][yan]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[mk]")
    fl.append("[mk][ses]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5[out]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", f"{OUT}/mix.wav"], check=True)
    final = f"{OUT}/{ep['slug']}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", final + ".tmp.mp4"], check=True)
    os.replace(final + ".tmp.mp4", final)
    print(final, round(total, 1), "sn")
