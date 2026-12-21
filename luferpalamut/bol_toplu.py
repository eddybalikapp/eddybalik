"""Birden fazla bölümün repliklerini TEK Gemini kaydından böler (Zapier işlem tasarrufu).

Kayıt: bütün bölümlerin replikleri sırayla, aralarında boş satır (bölümler arasında ayraç YOK; Gemini ayracı da okur).
Kullanım: python3 luferpalamut/bol_toplu.py <ham.wav> <cikti_klasoru> <b1.json> <b2.json> ...
  -> <cikti>/<slug>/ham/NN.wav ve <cikti>/<slug>/ses/NN.wav (her bölüm kendi klasöründe; kisa_bolum.py --sesler <cikti>/<slug>/ses)
Bölme bol_tek.py ile aynı (sessizlik + harf sayısı DP); sayı tutmazsa BOLME_TUTMADI.
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kayit as K
from bol_tek import bosluklar, sec

if __name__ == "__main__":
    ham, out, eps = sys.argv[1], sys.argv[2], sys.argv[3:]
    bolumler = [json.load(open(p, encoding="utf-8")) for p in eps]
    S, sahip = [], []
    for bi, ep in enumerate(bolumler):
        for i, s in enumerate(ep["satirlar"]):
            S.append(s); sahip.append((bi, i))
    w = wave.open(ham); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    gaps, bas, son = bosluklar(x, sr)
    secilen = sec(gaps, bas, son, [len(s["soz"]) for s in S])
    st = [bas] + [b for a, b in secilen]; en = [a for a, b in secilen] + [son]
    for k, (a, b) in enumerate(zip(st, en)):
        bi, i = sahip[k]; slug = bolumler[bi]["slug"]
        os.makedirs(f"{out}/{slug}/ham", exist_ok=True); os.makedirs(f"{out}/{slug}/ses", exist_ok=True)
        a2, b2 = max(0, a - 0.06), b + 0.1; h = f"{out}/{slug}/ham/{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a2:.3f}", "-to", f"{b2:.3f}", "-i", ham, "-af",
                        f"afade=t=out:st={b2 - a2 - 0.08:.3f}:d=0.08", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", h], check=True)
        d = K.karakter(h, S[k]["kim"], f"{out}/{slug}/ses/{i:02d}.wav")
        print(f"{slug[:14]:14s} {i:02d} {S[k]['kim']:9s} {a:7.2f}-{b:7.2f} ({d:.2f} sn)  {S[k]['soz'][:45]}")
