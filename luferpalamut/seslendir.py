"""Hazır (sessiz/baloncuklu) bir bölüme Erdinç'in kaydını bindirir.
Kullanım: python3 luferpalamut/seslendir.py <video.mp4> <kayit> <zamanlar.json> <cikti.mp4>
zamanlar.json: [{"t": 5.4, "kim": "palamut", "soz": "Ooo, parlak bir şey!"}, ...]
  t = baloncuğun ekrana geldiği saniye. Replikler kayıtta bu sırayla okunmuş olmalı.
Bir replik bir sonrakinin başlangıcına taşarsa sonraki replik kaydırılır; video gerekirse
son karede bekletilerek uzatılır. Videodaki eski ses (müzik/efekt) konuşma sırasında kısılır.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kayit as K

video, kay, zj, cikti = sys.argv[1:5]
z = json.load(open(zj, encoding="utf-8"))
tmp = cikti + "_is"; os.makedirs(tmp, exist_ok=True)
parca = K.bol(kay, len(z), f"{tmp}/parcalar")
sure = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
                            capture_output=True, text=True).stdout)
sesler, son = [], 0.0
for i, (r, p) in enumerate(zip(z, parca)):
    out = f"{tmp}/v{i}.wav"; ln = K.karakter(p, r["kim"], out)
    st = max(r["t"] + 0.15, son + 0.2); son = st + ln
    sesler.append((st, out)); print(f"{i+1:2d} {r['kim']:8s} {st:5.1f}-{son:5.1f} sn  {r.get('soz','')}")
uzat = max(0.0, son + 0.8 - sure)
inp = ["-i", video]; fl = []; vs = []
for j, (st, w) in enumerate(sesler, 1):
    inp += ["-i", w]; ms = int(st * 1000)
    fl.append(f"[{j}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo[a{j}]"); vs.append(f"[a{j}]")
fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
fl.append(f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.8,apad=pad_dur={uzat + 0.1:.2f}[m]")
fl.append("[m][yan]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[mk]")
fl.append("[mk][ses]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5[out]")
vf = f"tpad=stop_mode=clone:stop_duration={uzat:.2f}" if uzat > 0 else "null"
fl.append(f"[0:v]{vf}[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[out]",
                "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-t", f"{sure + uzat:.2f}", cikti], check=True)
print(cikti, round(sure + uzat, 1), "sn")
