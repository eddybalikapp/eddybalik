"""Erdinç'in ses kaydından karakter sesleri.

Tek kayıtta replikler sırayla okunur, aralarında ~2 sn sessizlik olur.
- bol(kayit, n, klasor): kaydı sessizliklerden n parçaya böler (sayı tutmazsa SystemExit).
- karakter(girdi, kim, cikti): sesi karaktere göre inceltir/kalınlaştırır (hız aynı kalır).
Komut satırı: python3 luferpalamut/kayit.py <kayit> [n]  -> parçaları ve süreleri listeler.
"""
import json, os, re, subprocess, sys

# perde katsayısı (>1 ince, <1 kalın). Palamut ve Lüfer değerlerini Erdinç 5 Aralık'ta onayladı.
PERDE = {"palamut": 1.35, "lufer": 0.88, "balikci": 0.80, "avci": 0.72}
SR = 48000


def parcalar(kayit, esik_db=-35, min_sessiz=0.6):
    """Konuşma parçalarını (başlangıç, bitiş) olarak döndürür."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", kayit, "-af",
                        f"silencedetect=noise={esik_db}dB:d={min_sessiz}", "-f", "null", "-"],
                       capture_output=True, text=True)
    sure = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", kayit],
                                capture_output=True, text=True).stdout.strip())
    bas = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    son = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    seg, t = [], 0.0
    for s, e in zip(bas, son + [sure] * (len(bas) - len(son))):
        if s - t > 0.25: seg.append((t, s))
        t = e
    if sure - t > 0.25: seg.append((t, sure))
    return seg, sure


def bol(kayit, n, klasor):
    """Kaydı n parçaya böler. Önce 0.6 sn sessizlikle dener, tutmazsa eşiği ayarlar."""
    os.makedirs(klasor, exist_ok=True)
    denenen = []
    for d in (0.6, 0.8, 1.0, 1.2, 1.5, 0.45, 0.35):
        for db in (-35, -30, -40):
            seg, sure = parcalar(kayit, db, d)
            denenen.append((d, db, len(seg)))
            if len(seg) == n:
                out = []
                for i, (s, e) in enumerate(seg):
                    s2, e2 = max(0, s - 0.08), min(sure, e + 0.12)
                    p = f"{klasor}/parca_{i:02d}.wav"
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s2:.3f}", "-to", f"{e2:.3f}", "-i", kayit,
                                    "-ac", "1", "-ar", str(SR), p], check=True)
                    out.append(p)
                return out
    raise SystemExit(f"KAYIT_SAYI_TUTMADI: {n} replik bekleniyordu; bulunan parça sayıları {sorted({x[2] for x in denenen})}. "
                     "Erdinç'ten replikleri aralarında 2 sn susarak yeniden okumasını iste.")


def karakter(girdi, kim, cikti):
    k = PERDE.get(kim, 1.0)
    af = (f"highpass=f=80,lowpass=f=9000,asetrate={int(SR * k)},aresample={SR},atempo={1 / k:.4f},"
          "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=1.4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", girdi, "-af", af, "-ac", "1", "-ar", "44100", cikti], check=True)
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", cikti],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


if __name__ == "__main__":
    seg, sure = parcalar(sys.argv[1])
    print(json.dumps({"sure": round(sure, 2), "parca": len(seg),
                      "parcalar": [[round(s, 2), round(e, 2)] for s, e in seg]}, ensure_ascii=False))
