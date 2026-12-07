"""Hazır (sessiz/baloncuklu) bir bölüme TTS replikleri + kodla üretilmiş fon müziği bindirir.
Kayıt yerine vidIQ voiceover (scriptLines) çıktısı kullanılır: tüm replikler tek mp3, satır başları bilinir.
Kullanım:
  python3 luferpalamut/seslendir_tts.py <video.mp4> <replikler.mp3> <baslar.json> <zamanlar.json> <cikti.mp4>
baslar.json: [0, 2.11, 4.23, ...]  (vidIQ sonucundaki lines[].startSeconds, zamanlar.json ile aynı sırada)
zamanlar.json: [{"t": 1.0, "kim": "palamut", "soz": "..."}, ...]
Her replik kim'e göre perdelenir (kayit.PERDE). Fon: tools/ses.py (dalga + yumuşak müzik), konuşmada kısılır.
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import kayit as K
import ses


def sure_of(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


video, rep, bj, zj, cikti = sys.argv[1:6]
bas = json.load(open(bj)); z = json.load(open(zj, encoding="utf-8"))
assert len(bas) == len(z), "baslar ve zamanlar sayısı tutmuyor"
tmp = cikti + "_is"; os.makedirs(tmp, exist_ok=True)
tum = sure_of(rep); sure = sure_of(video)
sesler, son = [], 0.0
for i, r in enumerate(z):
    s, e = bas[i], (bas[i + 1] if i + 1 < len(bas) else tum)
    ham = f"{tmp}/h{i}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s:.3f}", "-to", f"{e:.3f}", "-i", rep, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", "-ar", "48000", ham], check=True)
    out = f"{tmp}/v{i}.wav"; ln = K.karakter(ham, r["kim"], out)
    st = max(r["t"] + 0.15, son + 0.15); son = st + ln
    sesler.append((st, out)); print(f"{i+1:2d} {r['kim']:8s} {st:5.1f}-{son:5.1f} sn  {r.get('soz','')}")
uzat = max(0.0, son + 0.8 - sure); toplam = sure + uzat
ses.uret(toplam, f"{tmp}/fon.wav", 21)
inp = ["-i", video, "-i", f"{tmp}/fon.wav"]; fl = []; vs = []
for j, (st, w) in enumerate(sesler, 2):
    inp += ["-i", w]; ms = int(st * 1000)
    fl.append(f"[{j}:a]adelay={ms}|{ms},aformat=sample_rates=44100:channel_layouts=stereo[a{j}]"); vs.append(f"[a{j}]")
fl.append("".join(vs) + f"amix=inputs={len(vs)}:normalize=0,asplit=2[ses][yan]")
fl.append(f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.0,apad=pad_dur={uzat + 0.1:.2f}[o]")
fl.append("[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.22[f]")
fl.append("[o][f]amix=inputs=2:normalize=0:duration=first[m]")
fl.append("[m][yan]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400[mk]")
fl.append("[mk][ses]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5[out]")
vf = f"tpad=stop_mode=clone:stop_duration={uzat:.2f}" if uzat > 0 else "null"
fl.append(f"[0:v]{vf}[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "[v]", "-map", "[out]",
                "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-t", f"{toplam:.2f}", cikti], check=True)
print(cikti, round(toplam, 1), "sn")
