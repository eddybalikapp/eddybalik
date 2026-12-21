"""Tek Gemini kaydını (bütün replikler sırayla, aralarında boş satır) repliklere böler ve karakter seslerini uygular.

Kullanım: python3 luferpalamut/bol_tek.py <fikra.json> <ham.wav> <cikti_klasoru>
  -> <cikti>/ham/NN.wav (bölünmüş ham) ve <cikti>/ses/NN.wav (kayit.karakter ile perdelenmiş; kisa_bolum.py --sesler bunu kullanır)
Bölme: N-1 sessizlik aralığı, replik uzunluklarıyla (harf sayısı) en iyi örtüşecek şekilde seçilir.
Sayı tutmazsa BOLME_TUTMADI hatası verir.
"""
import itertools, json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kayit as K


def bosluklar(x, sr):
    hop = int(sr * 0.01); n = len(x) // hop
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1))
    thr = max(0.006, np.percentile(e, 95) * 0.05); sil = e < thr
    g, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            g.append((i / 100, j / 100)); i = j
        else: i += 1
    ses = np.where(~sil)[0]
    return g, (ses[0] / 100 if len(ses) else 0), (ses[-1] / 100 + 0.01 if len(ses) else n / 100)


def sec(gaps, bas, son, uz):
    """uz: replik harf sayıları. Beklenen sınırlara en yakın, uzun boşlukları tercih eden seçim (DP)."""
    N = len(uz); top = sum(uz); kum = np.cumsum(uz)[:-1] / top
    hedef = [bas + (son - bas) * k for k in kum]
    G = [g for g in gaps if bas < g[0] and g[1] < son and g[1] - g[0] >= 0.2]
    if len(G) < N - 1: raise SystemExit(f"BOLME_TUTMADI: {N} replik için {len(G)} boşluk var")
    # Gemini replik aralarına (boş satır) ~1 sn sessizlik koyar; cümle içi duraklamalar genelde <0.5 sn.
    # Uzun boşlukların sayısı tam N-1 ise doğrudan onları kullan (9 Aralık 2026 toplu testinde DP 2 sınırı kaydırdı).
    for esik in (0.7, 0.6, 0.8, 0.5):
        uzun = [g for g in G if g[1] - g[0] >= esik]
        if len(uzun) == N - 1: return uzun
    INF = 1e18; M = len(G)
    cost = lambda k, j: abs((G[j][0] + G[j][1]) / 2 - hedef[k]) * 2.0 - (G[j][1] - G[j][0])
    D = np.full((N - 1, M), INF); B = np.zeros((N - 1, M), int)
    for j in range(M): D[0, j] = cost(0, j)
    for k in range(1, N - 1):
        best, bi = INF, -1
        for j in range(M):
            if j > 0 and D[k - 1, j - 1] < best: best, bi = D[k - 1, j - 1], j - 1
            if bi >= 0: D[k, j] = best + cost(k, j); B[k, j] = bi
    j = int(np.argmin(D[N - 2])); yol = [j]
    for k in range(N - 2, 0, -1): j = B[k, j]; yol.append(j)
    return [G[j] for j in reversed(yol)]


if __name__ == "__main__":
    ep = json.load(open(sys.argv[1], encoding="utf-8")); ham = sys.argv[2]; out = sys.argv[3]
    os.makedirs(f"{out}/ham", exist_ok=True); os.makedirs(f"{out}/ses", exist_ok=True)
    w = wave.open(ham); sr = w.getframerate(); ch = w.getnchannels()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    S = ep["satirlar"]; gaps, bas, son = bosluklar(x, sr)
    secilen = sec(gaps, bas, son, [len(s["soz"]) for s in S])
    st = [bas] + [b for a, b in secilen]; en = [a for a, b in secilen] + [son]
    for i, (a, b) in enumerate(zip(st, en)):
        a2, b2 = max(0, a - 0.06), b + 0.1; h = f"{out}/ham/{i:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a2:.3f}", "-to", f"{b2:.3f}", "-i", ham, "-af",
                        f"afade=t=out:st={b2 - a2 - 0.08:.3f}:d=0.08", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", h], check=True)
        d = K.karakter(h, S[i]["kim"], f"{out}/ses/{i:02d}.wav")
        print(f"{i:02d} {S[i]['kim']:9s} {a:6.2f}-{b:6.2f} ({d:.2f} sn)  {S[i]['soz'][:50]}")
