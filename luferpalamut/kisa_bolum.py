"""Lüfer ile Palamut - DİKEY kısa bölüm (1080x1920, Shorts) üretici, genişletilmiş kadro ile.

Kullanım:
  python3 luferpalamut/kisa_bolum.py <fikra.json> <cikti_klasoru> --sesler <klasor> [--kare]
  <klasor>/NN.wav : her satırın KARAKTER SESİ (kayit.karakter ile perdelenmiş hali).
Ağızlar sesin yüksekliğine göre açılıp kapanır (dudak senkronu).
Sahne düzeni: KOREO[slug] varsa ona özel, yoksa koreo_genel (JSON olaylarından otomatik; ayrıntı koreo_genel belgesinde).
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import fikra as FK
import kadro as KD

W, H, FPS = 1080, 1920, 24
FK.W, FK.H, FK.SEABED = W, H, 1660
SEABED = FK.SEABED
rng = np.random.default_rng(7)
FK.BUB = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(4, 11), rng.uniform(30, 80)) for _ in range(26)]
FK.WEEDS = [(x, rng.uniform(160, 320), rng.uniform(0, 6)) for x in (40, 130, 960, 1050)]
ENC = ["-c:v", "libx264", "-crf", "21", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS)]
TITLE, END = 0.0, 1.8  # BÜYÜME DÜZENİ 22.12.2026: başlık kartı yok (ilk kare olayın kendisi), kısa bitiş + döngü
DONGU = 0.35


def ease(x): return FK.ease(x)
def lerp(a, b, k): return a + (b - a) * k
def mv(a, b, k):
    k = ease(k); return (lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[2] if k > 0.5 else a[2], lerp(a[3], b[3], k))


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


def zarf(p):
    """Sesin kare başına açıklık değeri (0-1)."""
    w = wave.open(p); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    hop = sr // FPS; n = len(x) // hop
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1))
    e = np.clip((e - 0.015) / (np.percentile(e, 90) + 1e-6), 0, 1)
    return np.convolve(e, [0.25, 0.5, 0.25], "same")


def zaman(ep, durs):
    T, t = [], TITLE
    for s, du in zip(ep["satirlar"], durs):
        pre = 0.9 if s.get("olay") else 0.3
        T.append((t + pre, du)); t += pre + du
    return T, t + 0.6 + END, t + 0.6


def kaya(d):
    """Saklanılan kaya (karakterlerin önünde)."""
    for (x0, y0, x1, y1, c) in ((-40, 1420, 420, 1800, (88, 86, 100)), (300, 1450, 740, 1800, (100, 97, 112)), (120, 1395, 560, 1700, (110, 106, 120))):
        d.ellipse([x0, y0, x1, y1], fill=c, outline=(50, 48, 60), width=7)
    d.ellipse([190, 1420, 400, 1490], fill=(135, 131, 146)); d.ellipse([430, 1475, 600, 1530], fill=(125, 121, 136))
    for k in range(6):  # yosun ve deniz kestanesi lekeleri
        x = 60 + k * 120
        d.line([(x, 1450), (x + 14 * math.sin(k), 1400 - 12 * (k % 2))], fill=(50, 140, 70), width=11)


def balon(d, x, y, text, tx, ty, who, renk):
    """Dikey video için büyük konuşma balonu."""
    f = FK.F(54, "Bold"); fn = FK.F(36, "Black"); maxw = 820
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        tt = (cur + " " + w_).strip()
        if d.textlength(tt, font=f) <= maxw: cur = tt
        else: lines.append(cur); cur = w_
    lines.append(cur)
    tw = max(max(d.textlength(l, font=f) for l in lines), d.textlength(who, font=fn)); th = len(lines) * 66 + 50
    x0 = max(24, min(W - 24 - tw - 56, x - tw / 2 - 28)); y0 = max(90, min(H - th - 90, y - th - 40))
    bx = max(x0 + 40, min(x0 + tw + 16, tx))
    if ty > y0 + th: d.polygon([(bx - 26, y0 + th + 30), (bx + 26, y0 + th + 30), (tx, ty)], fill="white", outline=(20, 20, 30))
    d.rounded_rectangle([x0, y0, x0 + tw + 56, y0 + th + 34], 30, fill="white", outline=(20, 20, 30), width=6)
    d.text((x0 + 28, y0 + 14), who, font=fn, fill=renk)
    for i, l in enumerate(lines): d.text((x0 + 28, y0 + 60 + i * 66), l, font=f, fill=(20, 20, 30))


def kestane(d, x, y, s, t):
    for k in range(3):
        cx, cy = x + (k - 1) * 70 * s, y + (8 if k == 1 else 0) * s - 6 * math.sin(t * 3 + k) * s
        r = 26 * s
        for a in range(16):
            ang = a * math.pi / 8
            d.line([(cx, cy), (cx + 1.8 * r * math.cos(ang), cy + 1.8 * r * math.sin(ang))], fill=(70, 30, 90), width=max(2, int(4 * s)))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(110, 50, 130), outline=(40, 20, 50), width=3)


# ---------------- bölüme özel koreografi ----------------
def koreo_tosun(ep, T):
    S = ep["satirlar"]
    ev = {s["olay"]: T[i][0] - 0.9 for i, s in enumerate(S) if s.get("olay")}
    E = lambda k: ev.get(k, 1e9)
    HOME = {"lufer": (290, 700, 1, 0.85), "palamut": (790, 1040, -1, 0.85), "hamsi": (780, 500, -1, 0.68),
            "mezgit": (300, 1300, 1, 0.8), "ton": (700, 1000, -1, 1.1), "kalkan": (870, 1700, 1, 0.85)}
    SON = {"lufer": (270, 560, 1, 0.8), "palamut": (270, 960, 1, 0.72), "hamsi": (800, 640, -1, 0.62),
           "mezgit": (270, 1330, 1, 0.75), "ton": (700, 1000, -1, 1.1), "kalkan": (870, 1700, 1, 0.85)}
    HIDE = {"lufer": (170, 1420, 1, 0.68), "palamut": (440, 1440, 1, 0.66), "mezgit": (300, 1380, 1, 0.62), "hamsi": (610, 1400, 1, 0.5)}
    OFF = {"mezgit": (-380, 800, 1, 0.8), "ton": (1750, 1000, -1, 1.1)}
    sakla = lambda t: ease((t - E("saklan")) / 1.0) - ease((t - E("rahat")) / 1.4)

    def yer(kim, t):
        fast = False
        if kim == "kalkan": return HOME["kalkan"] + (False,)
        if kim == "ton":
            if t < E("ton_gir"): return OFF["ton"] + (False,)
            p = mv(OFF["ton"], HOME["ton"], (t - E("ton_gir")) / 1.6)
            return p[0], p[1] + 8 * math.sin(t * 1.6), p[2], p[3], 0 < t - E("ton_gir") < 1.2
        if kim == "mezgit":
            if t < E("mezgit_gir"): return OFF["mezgit"] + (False,)
            base = mv(OFF["mezgit"], HOME["mezgit"], (t - E("mezgit_gir")) / 0.9)
            fast = 0 < t - E("mezgit_gir") < 0.8
        elif kim == "hamsi" and E("hamsi_kac") <= t < E("hamsi_kac") + 2.6:
            k = t - E("hamsi_kac")  # panikle sağa sola fırlar, sonra kayaya
            xs = [780, 170, 910, 200, 540]; i = min(3, int(k / 0.55)); f = (k % 0.55) / 0.55
            if k < 2.2:
                x = lerp(xs[i], xs[i + 1], ease(f)); y = 820 + 80 * math.sin(k * 7)
                return x, y, 1 if xs[i + 1] > xs[i] else -1, 0.62, True
            base = mv((540, 900, 1, 0.62), HIDE["hamsi"], (k - 2.2) / 0.4); return base + (True,)
        else:
            base = HOME[kim]
        if t > E("rahat"):
            p = mv(HIDE.get(kim, base), SON[kim], (t - E("rahat")) / 1.4)
            return p[0], p[1] + 10 * math.sin(t * 2 + len(kim)), p[2], p[3], False
        h = sakla(t)
        if h > 0 and kim in HIDE and not (kim == "hamsi" and t < E("hamsi_kac") + 2.6):
            base = mv(base, HIDE[kim], h)
        return base[0], base[1] + 10 * math.sin(t * 2 + len(kim)), base[2], base[3], fast

    def ek(img, d, t, P):
        """Gölge, kaya, kestane."""
        if E("golge") - 0.2 < t < E("ton_gir") + 1.2:
            k = ease((t - E("golge")) / 1.0) * (1 - ease((t - E("ton_gir") - 0.2) / 1.0))
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
            od.rectangle([0, 0, W, H], fill=(0, 10, 40, int(110 * k)))
            gx = lerp(1600, 700, ease((t - E("golge")) / (E("ton_gir") - E("golge") + 1.0)))
            od.ellipse([gx - 400, 840, gx + 400, 1170], fill=(0, 5, 20, int(170 * k)))
            od.polygon([(gx + 370, 1005), (gx + 580, 850), (gx + 580, 1160)], fill=(0, 5, 20, int(170 * k)))
            img.paste(ov, (0, 0), ov)
        if E("saklan") - 0.2 < t < E("rahat") + 1.4: kaya(ImageDraw.Draw(img))
        i_k = next((i for i, s in enumerate(S) if "kestane" in s["soz"]), None)
        if i_k is not None and t > T[i_k][0]:
            a = min(1, (t - T[i_k][0]) / 0.5); kestane(ImageDraw.Draw(img), 660, 1330, 1.1 * a + 0.01, t)

    def mood(kim, t):
        if E("golge") < t < E("ton_gir") + 0.3 and kim in ("lufer", "palamut", "mezgit", "hamsi"): return "kork"
        return "normal"
    gizli = lambda i: E("saklan") <= T[i][0] < E("rahat")
    return yer, ek, mood, gizli, ["kalkan", "lufer", "palamut", "mezgit", "hamsi", "ton"]


def koreo_genel(ep, T):
    """JSON'dan otomatik sahne. İsteğe bağlı ep["kadro"] = {kim: [x, y, yon, olcek]}.
    Olaylar: <kim>_gir (ekrana girer), <kim>_cik (çıkar), saklan / rahat (kaya arkası), golge (karartma + büyük gölge),
    hamsi_kac (Hamsi panikle fırlar). Kumdakiler (kalkan, yengec) saklanmaz."""
    S = ep["satirlar"]
    ev = {s["olay"]: T[i][0] - 0.9 for i, s in enumerate(S) if s.get("olay")}
    E = lambda k: ev.get(k, 1e9)
    kims = list(dict.fromkeys([s["kim"] for s in S if s["kim"] not in ("hepsi", "balikci")] + list(ep.get("kadro", {}))))
    OLC = {"ton": 1.05, "hamsi": 0.65, "mutur": 0.8, "karabatak": 0.75, "kalkan": 0.85, "yengec": 0.8}
    KUM = {"kalkan": (870, 1700, 1), "yengec": (250, 1640, 1)}
    SLOT = [(290, 700, 1), (790, 1020, -1), (300, 1300, 1), (790, 500, -1), (760, 1330, -1), (540, 860, 1)]
    HIDE = [(170, 1420), (440, 1440), (300, 1380), (610, 1400), (520, 1450)]
    HOME, j = {}, 0
    for k in kims:
        if k in ep.get("kadro", {}): HOME[k] = tuple(ep["kadro"][k])
        elif k in KUM: HOME[k] = KUM[k] + (OLC.get(k, 0.82),)
        else: HOME[k] = SLOT[j % len(SLOT)] + (OLC.get(k, 0.82),); j += 1
    G = lambda k: ev.get(k + "_gir", -1e9)  # giriş olayı yoksa baştan sahnede
    gizlenen = [k for k in kims if k not in KUM and G(k) < E("saklan")]
    HID = {k: HIDE[i % len(HIDE)] + (1, HOME[k][3] * 0.78) for i, k in enumerate(gizlenen)}
    OFF = {k: ((-420 if HOME[k][0] < 540 else W + 420), HOME[k][1], 1 if HOME[k][0] < 540 else -1, HOME[k][3]) for k in kims}
    sakla = lambda t: ease((t - E("saklan")) / 1.0) - ease((t - E("rahat")) / 1.4)
    gelis = sorted(v for k, v in ev.items() if k.endswith("_gir"))

    def yer(kim, t):
        h = HOME[kim]; fast = False
        if kim in KUM: return h + (False,)
        if t < G(kim): return OFF[kim] + (False,)
        if kim == "hamsi" and E("hamsi_kac") <= t < E("hamsi_kac") + 2.6:
            k = t - E("hamsi_kac"); xs = [h[0], 170, 910, 200, 540]; i = min(3, int(k / 0.55)); f = (k % 0.55) / 0.55
            if k < 2.2: return lerp(xs[i], xs[i + 1], ease(f)), 820 + 80 * math.sin(k * 7), 1 if xs[i + 1] > xs[i] else -1, h[3], True
            b = mv((540, 900, 1, h[3]), HID.get(kim, h), (k - 2.2) / 0.4); return b + (True,)
        base = h
        if G(kim) > -1e8 and t < G(kim) + 1.2:
            base = mv(OFF[kim], h, (t - G(kim)) / 1.1); fast = True
        if t > E(kim + "_cik"):
            base = mv(h, OFF[kim], (t - E(kim + "_cik")) / 1.0); fast = t - E(kim + "_cik") < 1.0
            base = (base[0], base[1], -OFF[kim][2], base[3])
        if kim in HID and t > G(kim):
            hk = sakla(t)
            if hk > 0 and not (kim == "hamsi" and E("hamsi_kac") <= t < E("hamsi_kac") + 2.6): base = mv(base, HID[kim], hk)
        return base[0], base[1] + 10 * math.sin(t * 2 + len(kim)), base[2], base[3], fast

    def ek(img, d, t, P):
        g = E("golge")
        if g - 0.2 < t < 1e8:
            bit = next((v for v in gelis if v > g), g + 3.0)
            k = ease((t - g) / 1.0) * (1 - ease((t - bit - 0.2) / 1.0))
            if k > 0.01:
                ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
                od.rectangle([0, 0, W, H], fill=(0, 10, 40, int(110 * k)))
                gx = lerp(1600, 700, ease((t - g) / (bit - g + 1.0)))
                od.ellipse([gx - 400, 840, gx + 400, 1170], fill=(0, 5, 20, int(170 * k)))
                od.polygon([(gx + 370, 1005), (gx + 580, 850), (gx + 580, 1160)], fill=(0, 5, 20, int(170 * k)))
                img.paste(ov, (0, 0), ov)
        if E("saklan") - 0.2 < t < E("rahat") + 1.4: kaya(ImageDraw.Draw(img))

    def mood(kim, t):
        g = E("golge"); bit = next((v for v in gelis if v > g), g + 3.0)
        return "kork" if g < t < bit + 0.3 else "normal"
    gizli = lambda i: S[i]["kim"] in HID and E("saklan") <= T[i][0] < E("rahat")
    sira = [k for k in kims if k in KUM] + sorted([k for k in kims if k not in KUM], key=lambda k: HOME[k][3])
    return yer, ek, mood, gizli, sira


KOREO = {"fikra-05-tosun-dayi": koreo_tosun}


def make_frame(ep, T, total, end_at, Z):
    yer, ek, mood, gizli, sira = KOREO.get(ep["slug"], koreo_genel)(ep, T)
    S = ep["satirlar"]
    kadro_ad = list(dict.fromkeys(s["kim"] for s in S))

    def frame(t):
        img, d = FK.scene_bg(t)
        if ep.get("kar"):  # isteğe bağlı: yüzeyden suya düşüp eriyen kar taneleri (JSON "kar": true)
            for j in range(46):
                hiz = 120 + (j * 37) % 90; y = 30 + ((t * hiz + j * 211) % 820)
                x = (j * 233 + 40 * math.sin(t * 1.3 + j)) % W
                a = max(0.0, 1 - y / 850); r = 6 + (j % 4) * 3 * a
                if a > 0.05: d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, int(230 * a)))
        cur = None; talk = None; ac = 0.0
        for i, (st, du) in enumerate(T):
            if st <= t < st + du + 0.45: cur = i
            if st <= t < st + du:
                talk = S[i]["kim"]; fi = int((t - st) * FPS); ac = float(Z[i][fi]) if fi < len(Z[i]) else 0.0
        P = {}
        for kim in sira:
            x, y, fc, sc, fast = yer(kim, t); P[kim] = (x, y, sc)
            if -500 < x < W + 500:
                m = "hiz" if fast else mood(kim, t)
                KD.ciz(d, kim, x, y, sc, t, fc, acik=(ac if talk == kim else 0.0), mood=m)
        ek(img, d, t, P); d = ImageDraw.Draw(img)
        if cur is not None and TITLE < t < end_at:
            s = S[cur]; x, y, sc = P[s["kim"]]
            if s["kim"] == "kalkan": tx, ty = x + 120, y - 90
            elif gizli(cur): tx, ty = x, 1360
            else: tx, ty = x + 40, y - 120 * sc - 30
            balon(d, tx, ty - 40, s["soz"], tx, ty, KD.AD[s["kim"]], KD.RENK.get(s["kim"], (200, 60, 40)))
        # başlık kartı
        if t < TITLE:
            a = min(1, t / 0.4) * min(1, (TITLE - t) / 0.4)
            ov = Image.new("RGBA", (W, H), (10, 40, 90, int(175 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            FK.outline_text(d, W / 2, 380, ep.get("alt_baslik", "Lüfer ile Palamut"), FK.F(92, "Black"), (255, 205, 40), 9)
            FK.outline_text(d, W / 2, 520, ep["baslik"], FK.F(78), (255, 255, 255), 8)
            # JSON "kart_kadro": [[kim, x, y, olcek, yon], ...] (yoksa eski varsayılan)
            for kk in ep.get("kart_kadro", [["ton", 560, 920, 1.0, -1], ["palamut", 280, 1290, 0.7, 1], ["mezgit", 800, 1320, 0.65, -1], ["kalkan", 540, 1640, 0.8, 1]]):
                KD.ciz(d, kk[0], kk[1], kk[2], kk[3], t, kk[4], acik=0.3 + 0.3 * abs(math.sin(t * 5)))
        # bitiş kartı
        if t > end_at:
            a = min(1, (t - end_at) / 0.6)
            ov = Image.new("RGBA", (W, H), (10, 40, 90, int(205 * a))); img.paste(ov, (0, 0), ov); d = ImageDraw.Draw(img)
            # JSON "bitis": {"ust", "alt", "kim", "soru"} (yoksa eski varsayılan)
            B = ep.get("bitis", {})
            FK.outline_text(d, W / 2, 330, B.get("ust", "Duyduğun her lafa"), FK.F(80), (255, 255, 255), 8)
            FK.outline_text(d, W / 2, 440, B.get("alt", "inanma uşağum!"), FK.F(88, "Black"), (255, 205, 40), 8)
            bk = B.get("kim", "kalkan")
            KD.ciz(d, bk, 540, 800, 0.95 if bk in ("kalkan", "hamsi") else 0.8, t, 1)
            FK.outline_text(d, W / 2, 1010, B.get("soru", "Sen hangi karakteri sevdin?"), FK.F(54), (255, 255, 255), 6)
            FK.outline_text(d, W / 2, 1085, "Yorumlara yaz!", FK.F(64, "Black"), (255, 205, 40), 6)
            d.rounded_rectangle([W / 2 - 380, 1240, W / 2 + 380, 1350], 34, fill=(220, 40, 40), outline=(20, 20, 30), width=6)
            FK.outline_text(d, W / 2, 1262, "ABONE OL  @luferpalamut", FK.F(52, "Black"), (255, 255, 255), 0)
            FK.outline_text(d, W / 2, 1420, "Tonguç Balıkçılık iş birliğiyle", FK.F(38, "Bold"), (230, 245, 255), 4)
        # BÜYÜME DÜZENİ: son replikten itibaren üstte kolay yorum sorusu (çocuk videosunda JSON'a yorum_secenekleri konmaz)
        ys = ep.get("yorum_secenekleri")
        if ys and T and t >= T[-1][0]:  # son replik + bitiş kartı (27.12: soru son karede de dursun)
            txt = f"YORUMA YAZ: 1 = {ys[0]} · 2 = {ys[1]}"; fs = 52
            while fs > 30 and d.textlength(txt, font=FK.F(fs, "Black")) > 920: fs -= 2
            tw = d.textlength(txt, font=FK.F(fs, "Black"))
            d.rounded_rectangle([W / 2 - tw / 2 - 30, 70, W / 2 + tw / 2 + 30, 70 + fs + 40], 28, fill=(220, 40, 40), outline=(20, 20, 30), width=5)
            FK.outline_text(d, W / 2, 88, txt, FK.F(fs, "Black"), (255, 255, 255), 0)
        return img

    ilk = {}

    def dongulu(t):  # döngü: son anda ilk kareye karış (başa sarınca kesinti olmaz)
        img = frame(t)
        if t > total - DONGU:
            if "img" not in ilk: ilk["img"] = frame(0.05)
            img = Image.blend(img.convert("RGB"), ilk["img"].convert("RGB"), ease((t - (total - DONGU)) / DONGU))
        return img
    return dongulu


if __name__ == "__main__":
    ep = json.load(open(sys.argv[1], encoding="utf-8")); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
    ses_dir = sys.argv[sys.argv.index("--sesler") + 1]
    files = [f"{ses_dir}/{i:02d}.wav" for i in range(len(ep["satirlar"]))]
    durs = [dur(f) for f in files]; Z = [zarf(f) for f in files]
    T, total, end_at = zaman(ep, durs)
    FK.BG = FK.make_bg(False)
    frame = make_frame(ep, T, total, end_at, Z)
    json.dump([[round(st, 2), round(st + du, 2), KD.AD[s["kim"]] + ": " + s["soz"]] for (st, du), s in zip(T, ep["satirlar"])],
              open(f"{OUT}/altyazi.json", "w", encoding="utf-8"), ensure_ascii=False)
    if "--kare" in sys.argv:
        pts = [1.3] + [st + du * 0.5 for st, du in T] + [total - 1]
        for k, tt in enumerate(pts): frame(tt).resize((540, 960)).save(f"{OUT}/kare_{k:02d}.jpg", quality=85)
        print("kareler", round(total, 1)); sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", *ENC, "-an", f"{OUT}/v.mp4"], stdin=subprocess.PIPE)
    for i in range(int(total * FPS)): p.stdin.write(frame(i / FPS).convert("RGB").tobytes())
    p.stdin.close(); assert p.wait() == 0
    sys.path.insert(0, os.path.join(ROOT, "tools")); import ses
    ses.uret(total, f"{OUT}/fon.wav", 21)
    inputs = ["-i", f"{OUT}/fon.wav"]; fl = ["[0:a]volume=0.28,aformat=sample_rates=44100:channel_layouts=stereo[m]"]; vs = []
    for j, ((st, du), wav) in enumerate(zip(T, files), 1):
        inputs += ["-i", wav]; fl.append(f"[{j}:a]adelay={int(st * 1000)}|{int(st * 1000)},aformat=sample_rates=44100:channel_layouts=stereo[a{j}]"); vs.append(f"[a{j}]")
    fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
    fl.append("[yan]apad[yanp]"); fl.append("[m][yanp]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[mk]")
    fl.append("[mk][ses]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5[out]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", f"{OUT}/mix.wav"], check=True)
    final = f"{OUT}/{ep['slug']}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/v.mp4", "-i", f"{OUT}/mix.wav", "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", final], check=True)
    print(final, round(total, 1), "sn")
