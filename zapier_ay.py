#!/usr/bin/env python3
"""Zapier aylık bütçe kontrolü (Erdinç 13 Aralık 2026).
Kullanım: python3 zapier_ay.py [<grup> <adet>]
Ayın kayıtlı toplamını, grup harcamalarını ve kalan bütçeyi yazar.
<grup> <adet> verilirse son satır IZIN_VAR ya da IZIN_YOK olur (çağrı yapmadan önce sor)."""
import json, sys, datetime, zoneinfo, os
KOK = os.path.dirname(os.path.abspath(__file__))
BUTCE = {  # ayda en fazla işlem (toplam 100)
    "lp_toplu": 12,    # Lüfer Palamut Pazar toplu üretim (4-5 Pazar x 2, +yedek)
    "lp_yukleme": 30,  # Lüfer Palamut hazır video yüklemeleri (Pzt-Cmt, günde 1)
    "lp_kesit": 5,     # Lüfer Palamut Pazar kesiti
    "lp_rapor": 5,     # Lüfer Palamut haftalık rapor
    "eb_toplu": 12,    # Eddy Balık Pazar toplu üretim
    "eb_rapor": 10,    # Eddy Balık haftalık rapor (haftada en fazla 2)
    "yedek": 26,       # hazır video yoksa tekli üretim, şarkı, sohbetle istenen işler, 429 yedeği
}
def grup(k):
    g, kanal = k.get("gorev", "").lower(), k.get("kanal")
    if "grup" in k: return k["grup"]
    p = "lp_" if kanal == "luferpalamut" else "eb_"
    if "rapor" in g: return p + "rapor"
    if "toplu" in g: return p + "toplu"
    if kanal == "luferpalamut" and "kesit" in g: return "lp_kesit"
    if kanal == "luferpalamut" and k.get("islem") == "youtube_upload": return "lp_yukleme"
    return "yedek"
ay = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Istanbul")).strftime("%Y-%m")
kay = [k for k in json.load(open(os.path.join(KOK, "zapier_kullanim.json")))["kayitlar"] if k["tarih"].startswith(ay)]
har = {g: 0 for g in BUTCE}
for k in kay: har[grup(k)] = har.get(grup(k), 0) + k["adet"]
top = sum(har.values())
print(f"{ay} toplam {top}/100 (kayıtlı)")
for g in BUTCE: print(f"  {g}: {har[g]}/{BUTCE[g]}")
if len(sys.argv) == 3:
    g, n = sys.argv[1], int(sys.argv[2])
    ok_grup = har[g] + n <= BUTCE[g] or (har["yedek"] + n <= BUTCE["yedek"])
    sinir = 95 if g.endswith("yukleme") or g.endswith("kesit") else 85
    ok = ok_grup and top + n <= sinir
    print("IZIN_VAR" if ok else f"IZIN_YOK (grup {har[g]}/{BUTCE[g]}, toplam {top}+{n} > {sinir} ya da yedek dolu)")
