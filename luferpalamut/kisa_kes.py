"""Yatay (1920x1080) uzun bölümden dikey (1080x1920) Shorts kesiti çıkarır.
Kullanım: python3 luferpalamut/kisa_kes.py <kaynak.mp4> <bas_sn> <bit_sn> "<üst başlık>" "<alt satır>" <cikti.mp4> [altyazi.json]
altyazi.json (isteğe bağlı, kaynak videonun zamanıyla): [[bas, bit, "Palamut: metin"], ...] -> videonun altında büyük altyazı.
Düzen: arka plan = aynı görüntünün bulanık, karartılmış büyütmesi; ortada yatay video tam genişlikte (1080x608);
üstte sarı kutuda başlık, altta alt satır + "Abone ol: @luferpalamut". Ses kesitin kendi sesi (kısa giriş/çıkış geçişli).
"""
import json, os, subprocess, sys, tempfile, textwrap

src, a, b, ust, alt, out = sys.argv[1:7]
ALT = json.load(open(sys.argv[7], encoding="utf-8")) if len(sys.argv) > 7 else []
a, b = float(a), float(b); d = b - a
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def esc(s):
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")


tmp = tempfile.mkdtemp(); SUB = ""
for i, (sa, sb, metin) in enumerate(ALT):
    x0, x1 = max(sa, a) - a, min(sb, b) - a
    if x1 - x0 < 0.3: continue
    tf = os.path.join(tmp, f"s{i}.txt"); open(tf, "w", encoding="utf-8").write("\n".join(textwrap.wrap(metin, 34)))
    SUB += (f"drawtext=fontfile={FB}:textfile={tf}:fontsize=48:line_spacing=10:fontcolor=white:box=1:boxcolor=0x0b1830@0.82:"
            f"boxborderw=18:x=(w-tw)/2:y=1295:enable='between(t,{x0:.2f},{x1:.2f})',")
fl = (f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps=30,split[x][y];"
      "[x]scale=-2:1920,crop=1080:1920,boxblur=24:2,eq=brightness=-0.18[bg];"
      "[y]scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2[v0];"
      f"[v0]drawtext=fontfile={FB}:text='{esc(ust)}':fontsize=64:fontcolor=0x1d2a44:box=1:boxcolor=0xffd23f:boxborderw=28:"
      "x=(w-tw)/2:y=470,"
      + SUB +
      f"drawtext=fontfile={FB}:text='{esc(alt)}':fontsize=44:fontcolor=white:borderw=4:bordercolor=0x0b1830:x=(w-tw)/2:y=1650,"
      f"drawtext=fontfile={FB}:text='Abone ol\\: @luferpalamut':fontsize=48:fontcolor=white:box=1:boxcolor=0xd62828:boxborderw=22:"
      f"x=(w-tw)/2:y=1740,fade=t=out:st={d - 0.5:.2f}:d=0.5[v];"
      f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st={d - 0.6:.2f}:d=0.6,loudnorm=I=-15:TP=-1.5[au]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fl, "-map", "[v]", "-map", "[au]",
                "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
                "-ar", "48000", "-movflags", "+faststart", out], check=True)
print(out, round(d, 1), "sn")
