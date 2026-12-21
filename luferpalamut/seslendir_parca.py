"""Hazır bir bölüme, satır satır hazırlanmış ses dosyalarını (ör. Gemini TTS parçaları) + kodla üretilmiş fon müziğini bindirir.
Kullanım: python3 luferpalamut/seslendir_parca.py <video.mp4> <replikler.json> <cikti.mp4>
replikler.json: [{"t": 3.3, "ses": "/yol/p2_0.wav"}, ...]  (t = balonun ekrana geldiği saniye, sıralı)
Replik bir öncekine taşarsa kaydırılır; gerekirse video son karede bekletilerek uzatılır.
Videonun kendi sesi (baloncuk/efekt) korunur, fon müziği (tools/ses.py) konuşmada kısılır.
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import ses


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


V, rj, out = sys.argv[1:4]
R = json.load(open(rj, encoding="utf-8"))
sure = dur(V); son = 0.0; yer = []
for r in R:
    st = max(r["t"] + 0.15, son + 0.15); son = st + dur(r["ses"]); yer.append((st, r["ses"]))
    print(f"{st:5.1f}-{son:5.1f}  {os.path.basename(r['ses'])}")
uzat = max(0.0, son + 0.8 - sure); top = sure + uzat
fon = out + "_fon.wav"; ses.uret(top, fon, 21)
inp = ["-i", V, "-i", fon]; fl = []; vs = []
for j, (st, w) in enumerate(yer, 2):
    inp += ["-i", w]; ms = int(st * 1000)
    fl.append(f"[{j}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo,volume=1.3[a{j}]"); vs.append(f"[a{j}]")
fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
fl.append(f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=pad_dur={uzat + 0.1:.2f}[o]")
fl.append("[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.22[f]")
fl.append("[o][f]amix=inputs=2:normalize=0:duration=first[m]")
fl.append("[m][yan]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400[mk]")
fl.append("[mk][ses]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5[out]")
fl.append("[0:v]" + (f"tpad=stop_mode=clone:stop_duration={uzat:.2f}" if uzat > 0 else "null") + "[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[out]",
                "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-t", f"{top:.2f}", out], check=True)
os.remove(fon); print(out, round(top, 1), "sn")
