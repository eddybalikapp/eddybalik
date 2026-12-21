"""Erdinç'in ses kaydından karakter sesleri.

Tek kayıtta replikler sırayla okunur, aralarında ~2 sn sessizlik olur.
- bol(kayit, n, klasor): kaydı sessizliklerden n parçaya böler (sayı tutmazsa SystemExit).
- karakter(girdi, kim, cikti): sesi karaktere göre inceltir/kalınlaştırır (hız aynı kalır).
Komut satırı: python3 luferpalamut/kayit.py <kayit> [n]  -> parçaları ve süreleri listeler.
"""
import json, os, re, subprocess, sys

# Her karakterin sesi Erdinç'in TEK kaydından türetilir (7 Aralık 2026 kararı: herkes farklı duyulsun).
#  k   : asetrate katsayısı (>1 ince+küçük gırtlak, <1 kalın+iri gövde). Süre korunur.
#  rb  : ek perde (rubberband, formant korunur) -> aynı "gövde", farklı perde; ses tonunu ayırır.
#  efekt: karakteri belirgin kılan ek ffmpeg filtreleri (titreme, burun sesi, yankı...).
# Palamut 1.35 ve Lüfer 0.88 değerlerini Erdinç 5 Aralık'ta onayladı; onlara dokunma.
SES = {
    # ana kadro
    "lufer":     dict(k=0.88),
    "palamut":   dict(k=1.35),
    "hamsi":     dict(k=1.60, efekt="treble=g=4:f=4000"),                                   # minik, cırtlak, heyecanlı
    "istavrit":  dict(k=1.08, rb=1.10, efekt="equalizer=f=1400:t=q:w=1.2:g=7,highpass=f=250"),  # ukala, burnundan konuşur
    "balikci":   dict(k=0.80),
    "avci":      dict(k=0.72, efekt="aecho=0.8:0.6:60:0.25"),
    "marti":     dict(k=1.22, efekt="equalizer=f=2500:t=q:w=1:g=5"),                      # Aşçı Martı: tiz, keskin
    # yeni kadro (7 Aralık 2026)
    "ton":       dict(k=0.64, efekt="equalizer=f=120:t=q:w=1:g=5,aecho=0.8:0.5:40:0.2"),  # Tosun Dayı: dev, gümbür gümbür
    "kalkan":    dict(k=0.82, rb=0.92, efekt="lowpass=f=5000,vibrato=f=5.5:d=0.18"),      # Kalkan Dede: yaşlı, titrek
    "mezgit":    dict(k=1.28, rb=1.08, efekt="equalizer=f=1800:t=q:w=1:g=6"),             # Mezgit Teyze: ince, cıvıl
    "mutur":     dict(k=1.45, efekt="aecho=0.8:0.7:25:0.25,treble=g=3"),                  # Mutur Mustafa: neşeli, parlak
    "barbun":    dict(k=1.05, rb=0.90, efekt="chorus=0.6:0.9:50:0.4:0.25:2"),            # Barbun Bey: gösterişli, tok
    "yengec":    dict(k=0.90, rb=0.84, efekt="highpass=f=300,lowpass=f=3200,equalizer=f=900:t=q:w=1:g=6"),  # Yengeç Yaşar: kısık, hırıltılı
    "karabatak": dict(k=0.94, rb=0.88, efekt="flanger=delay=2:depth=3:speed=0.3,aecho=0.8:0.6:90:0.3"),    # Karabatak Kemal: sinsi kötü
}
PERDE = {k: v["k"] for k, v in SES.items()}  # eski kodla uyum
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
    s = SES.get(kim, {})
    k = s.get("k", 1.0)
    af = f"aresample={SR},highpass=f=80,lowpass=f=9000,asetrate={int(SR * k)},aresample={SR},atempo={1 / k:.4f}"
    if s.get("rb"): af += f",rubberband=pitch={s['rb']}:formant=preserved"
    if s.get("efekt"): af += "," + s["efekt"]
    af += ",acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=1.4,alimiter=limit=0.95,afade=t=in:d=0.03"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", girdi, "-af", af, "-ac", "1", "-ar", "44100", cikti], check=True)
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", cikti],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


if __name__ == "__main__":
    seg, sure = parcalar(sys.argv[1])
    print(json.dumps({"sure": round(sure, 2), "parca": len(seg),
                      "parcalar": [[round(s, 2), round(e, 2)] for s, e in seg]}, ensure_ascii=False))
