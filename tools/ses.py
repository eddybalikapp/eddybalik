"""Arka plan sesi: dalga sesi + yumuşak müzik. Tamamen kodla üretilir (telif sorunu yok).
Kullanım: python3 tools/ses.py <süre_sn> <cikti.wav> [tohum]
"""
import sys, wave
import numpy as np

SR = 44100


def lp_fast(x, fc):
    # FFT ile yumuşak alçak geçiren (hızlı)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (fc / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X, len(x))


def dalgalar(n, rng):
    t = np.arange(n) / SR
    # dalga kabarmaları: 6-9 sn arası rastgele periyotlar
    env = np.zeros(n); pos = 0.0
    while pos < t[-1] + 10:
        per = rng.uniform(6, 9); peak = rng.uniform(0.6, 1.0)
        m = (t >= pos) & (t < pos + per)
        ph = (t[m] - pos) / per
        env[m] = peak * (np.sin(np.pi * ph) ** 2) * np.exp(-1.5 * np.clip(ph - 0.45, 0, 1))
        pos += per * rng.uniform(0.75, 0.95)
    env = 0.18 + 0.82 * env
    w = rng.standard_normal(n)
    gurul = lp_fast(w, 350) * env                       # derin uğultu
    kopuk = lp_fast(hp_fast(w, 900), 2500) * (env ** 3) * 0.06         # kıyıya vuran köpük "şşş"
    return gurul / (np.abs(gurul).max() + 1e-9) + kopuk / (np.abs(gurul).max() + 1e-9)


def nota(f, n, rng, kind="pad"):
    t = np.arange(n) / SR
    if kind == "pad":
        s = sum(np.sin(2 * np.pi * f * d * t) for d in (0.997, 1.0, 1.003)) / 3
        s += 0.3 * np.sin(2 * np.pi * 2 * f * t)
        a = np.minimum(1, t / 1.2) * np.minimum(1, (t[-1] - t) / 1.5 + 1e-9)
        return s * a
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 2.2) * np.minimum(1, t / 0.01)


def muzik(n, rng):
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    # Am - F - C - G, akor başı 4 sn
    akorlar = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]
    out = np.zeros(n); L = 4 * SR; k = 0; pos = 0
    while pos < n:
        ak = akorlar[k % 4]; seg = min(L + SR, n - pos)
        for m in ak:
            out[pos:pos + seg] += 0.22 * nota(hz(m), seg, rng, "pad")
        # yumuşak arpej: her 0.5 sn bir nota
        for j in range(8):
            p = pos + j * SR // 2
            if p >= n: break
            m = ak[[0, 1, 2, 1, 0, 2, 1, 2][j]] + 12
            ln = min(2 * SR, n - p)
            out[p:p + ln] += 0.12 * nota(hz(m), ln, rng, "pluck")
        pos += L; k += 1
    return lp_fast(out, 3500)


def uret(sure, yol, tohum=7):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR)
    d = dalgalar(n, rng); m = muzik(n, rng)
    d /= np.abs(d).max() + 1e-9; m /= np.abs(m).max() + 1e-9
    mix = 0.25 * d + 0.75 * m
    t = np.arange(n) / SR
    mix *= np.minimum(1, t / 1.5) * np.minimum(1, (sure - t) / 2.0)
    mix /= np.abs(mix).max() + 1e-9
    mix *= 0.7
    st = np.stack([mix, np.roll(mix, 220) * 0.95 + 0.05 * mix], 1)  # hafif stereo
    pcm = (st * 32767).astype(np.int16)
    with wave.open(yol, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    uret(float(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 7)
