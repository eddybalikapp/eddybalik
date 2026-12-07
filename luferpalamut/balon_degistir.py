"""Hazır bir bölümdeki konuşma balonlarının metnini değiştirir (eski balonun üstüne yenisini çizer).
Kullanım: python3 luferpalamut/balon_degistir.py <video.mp4> <balonlar.json> <cikti_sessiz.mp4>
balonlar.json: [{"bas": 0.8, "merkez": [cx, cy] (isteğe bağlı; bilgi kartlarını ayırmak için), "bit": 2.5, "soz": "Yeni metin", "genislik_min": 0, "genislik_max": 9999}, ...]
Zaman pencereleri ±0.1 sn esnektir; çakışırsa en son başlayan kayıt seçilir. Her karede beyaz balon kutuları bulunur (min. 150x40 px); kutu, zamanı (ve genişliği) tutan kaydın metniyle yeniden çizilir.
Balonun alt kenarı sabit kalır (kuyruk yerinde), gerekirse balon yukarı ve yanlara büyür. Ses kopyalanır.
"""
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

video, bj, cikti = sys.argv[1:4]
B = json.load(open(bj, encoding="utf-8"))
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 46)
W, H = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                "-of", "csv=p=0", video], capture_output=True, text=True).stdout.strip().split(","))
fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                      "-of", "csv=p=0", video], capture_output=True, text=True).stdout.strip()
fpsf = eval(fps)


def sar(soz, maxw=W - 60):
    satirlar, cur = [], ""
    for k in soz.split():
        t = (cur + " " + k).strip()
        if FONT.getlength(t) + 60 > maxw and cur: satirlar.append(cur); cur = k
        else: cur = t
    satirlar.append(cur)
    if len(satirlar) > 1 and maxw == W - 60:  # dengeli kır: son satır tek kelime kalmasın
        hedef = FONT.getlength(soz) / len(satirlar) + 60
        while hedef < maxw:
            dene = sar(soz, hedef)
            if len(dene) == len(satirlar): return dene
            hedef += 20
    return satirlar


def ciz(img, box, soz):
    x0, y0, x1, y1 = box; cx = (x0 + x1) / 2
    sat = sar(soz); lh = 58
    tw = max(FONT.getlength(s) for s in sat)
    bw = max(x1 - x0 + 16, tw + 64); bh = max(y1 - y0 + 12, len(sat) * lh + 44)
    nx0 = max(6, min(cx - bw / 2, W - 6 - bw)); nx1 = nx0 + bw
    ny1 = y1 + 6; ny0 = ny1 - bh
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([nx0, ny0, nx1, ny1], radius=30, fill="white", outline=(20, 20, 24), width=5)
    ty = ny0 + (bh - len(sat) * lh) / 2 - 4
    for i, s in enumerate(sat):
        d.text(((nx0 + nx1) / 2, ty + i * lh + lh / 2), s, font=FONT, fill=(20, 20, 24), anchor="mm")


dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", fps,
                        "-i", "-", "-i", video, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "20",
                        "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "copy", cikti], stdin=subprocess.PIPE)
n = 0; sayac = {}
while True:
    raw = dec.stdout.read(W * H * 3)
    if len(raw) < W * H * 3: break
    t = n / fpsf; n += 1
    a = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
    adaylar = sorted([b for b in B if b["bas"] - 0.1 <= t < b["bit"] + 0.1], key=lambda b: -b["bas"])  # en son başlayan önce
    if adaylar:
        lab, _ = ndimage.label(a.min(axis=2) > 243)
        kutular = []
        for li, s in enumerate(ndimage.find_objects(lab), 1):
            w = s[1].stop - s[1].start
            if w <= 150: continue
            m = lab[s] == li; rw = m.sum(axis=1); ys = np.where(rw >= 0.7 * rw.max())[0]
            y0 = s[0].start + ys.min(); y1 = s[0].start + ys.max() + 1  # kuyruksuz dikdörtgen
            if 40 < y1 - y0 < 300: kutular.append((s[1].start, y0, s[1].stop, y1))
        if kutular:
            img = Image.fromarray(a.copy())
            for k in kutular:
                w = k[2] - k[0]
                cx, cy = (k[0] + k[2]) / 2, (k[1] + k[3]) / 2
                uy = [b for b in adaylar if b.get("genislik_min", 0) <= w <= b.get("genislik_max", 9999)
                      and ("merkez" not in b or (abs(b["merkez"][0] - cx) < 90 and abs(b["merkez"][1] - cy) < 90))]
                if uy: ciz(img, k, uy[0]["soz"]); sayac[uy[0]["soz"]] = sayac.get(uy[0]["soz"], 0) + 1
            a = np.asarray(img)
    enc.stdin.write(a.tobytes())
enc.stdin.close(); enc.wait(); dec.wait()
for s, c in sayac.items(): print(f"{c:4d} kare  {s}")
