#!/usr/bin/env python3
"""Zapier dönem bütçesi kontrolü (Erdinç 13 Aralık 2026; 28 Aralık 2026'da Zapier'in gerçek
fatura dönemine göre yenilendi).
Kullanım: python3 zapier_ay.py [<grup> <adet>]
Dönemin kayıtlı toplamını, grup harcamalarını ve kalan bütçeyi yazar.
<grup> <adet> verilirse son satır IZIN_VAR ya da IZIN_YOK olur (çağrı yapmadan önce sor).

ZAPIER HESABININ GERÇEK DURUMU (28 Aralık 2026'da Zapier'den okundu):
- Kullanım her ayın 16'sında (İstanbul, ~02:00) sıfırlanır; takvim ayının 1'inde DEĞİL.
- 16 Aralık 2026 - 15 Ocak 2027: Pro deneme dönemi, sınır 1000 işlem. MCP çağrıları
  5 Ocak 2027'ye kadar 0 işlem, sonra çağrı başına 1.
- 16 Ocak 2027'den itibaren: ücretsiz plan, dönem başına 100 işlem, MCP çağrısı başına 1.
- Footy Riddle FC görevi (Sal/Per/Cmt, çağrı başına 1 yükleme) bu dosyaya yazmaz; payı
  takvimden hesaplanıp toplama eklenir.
- Yapay Spor görevi 1 Ocak 2027'den beri her gün 21:47'de Zapier'le 1 yükleme yapar; o da bu
  dosyaya yazmaz, payı takvimden hesaplanır. Yer açmak için yedek 27'den 7'ye indi
  (Erdinç 1 Ocak 2027).
- "Haftalık Kanal Raporu" Zapier akışı (çalışma başına ~9 işlem) 28 Aralık 2026'da kapatıldı."""
import json, sys, datetime, zoneinfo, os
KOK = os.path.dirname(os.path.abspath(__file__))
IST = zoneinfo.ZoneInfo("Europe/Istanbul")
SIFIR_GUN = 16                       # dönem her ayın 16'sında başlar
DENEME_BITIS = datetime.date(2027, 1, 16)
BUTCE = {  # ücretsiz dönemde en fazla işlem (toplam 100)
    "lp_yukleme": 14,  # Lüfer Palamut hazır video yükleme (Pzt/Çar/Cmt, haftada 3)
    "lp_toplu": 10,    # Lüfer Palamut Pazar toplu üretim (2 çağrı/hafta)
    "lp_rapor": 5,     # Lüfer Palamut haftalık rapor (1 çağrı/hafta)
    "lp_kesit": 0,     # Pazar kesiti görevi yok; olursa 'yedek'ten düşer
    "eb_toplu": 10,    # Eddy Balık Pazar toplu üretim (2 çağrı/hafta)
    "eb_rapor": 5,     # Eddy Balık haftalık rapor (haftada 1 çağrı; 2. çağrı yedekten)
    "fr_yukleme": 14,  # Footy Riddle FC yüklemeleri (Sal/Per/Cmt) - takvimden sayılır
    "ys_yukleme": 31,  # Yapay Spor günlük yükleme (her gün) - takvimden sayılır
    "yedek": 7,        # hazır video yoksa tekli üretim, şarkı, sohbet işleri, 429 yedeği
}                      # toplam 96; 4 işlem güvenlik payı
YS_BAS = datetime.date(2027, 1, 1)   # Yapay Spor'un Zapier'e geçtiği gün
def grup(k):
    g, kanal = k.get("gorev", "").lower(), k.get("kanal")
    if "grup" in k: return k["grup"]
    if kanal == "footyriddle": return "fr_yukleme"
    if kanal == "yapayspor": return "ys_yukleme"
    p = "lp_" if kanal == "luferpalamut" else "eb_"
    if "rapor" in g: return p + "rapor"
    if "toplu" in g: return p + "toplu"
    if kanal == "luferpalamut" and "kesit" in g: return "lp_kesit"
    if kanal == "luferpalamut" and k.get("islem") == "youtube_upload": return "lp_yukleme"
    return "yedek"
simdi = datetime.datetime.now(IST) if not os.environ.get("ZT") else datetime.datetime.fromisoformat(os.environ["ZT"]).replace(tzinfo=IST)
bugun = simdi.date()
if bugun.day >= SIFIR_GUN: bas = bugun.replace(day=SIFIR_GUN)
else:
    onceki = bugun.replace(day=1) - datetime.timedelta(days=1)
    bas = onceki.replace(day=SIFIR_GUN)
son = (bas.replace(day=28) + datetime.timedelta(days=10)).replace(day=SIFIR_GUN - 1)
deneme = bas < DENEME_BITIS
SINIR = 1000 if deneme else 100
kay = [k for k in json.load(open(os.path.join(KOK, "zapier_kullanim.json")))["kayitlar"]
       if bas.isoformat() <= k["tarih"] <= bugun.isoformat()]
har = {g: 0 for g in BUTCE}
for k in kay: har[grup(k)] = har.get(grup(k), 0) + k["adet"]
# Footy Riddle: dosyaya yazmaz; dönemdeki Sal/Per/Cmt sayısı (bugünkü 20:37 çalışması geçtiyse dahil)
fr, d = 0, bas
while d <= bugun:
    if d.weekday() in (1, 3, 5) and (d < bugun or simdi.hour >= 21): fr += 1
    d += datetime.timedelta(days=1)
if not any(grup(k) == "fr_yukleme" for k in kay): har["fr_yukleme"] = fr
# Yapay Spor: dosyaya yazmaz; dönemde geçen her gün 1 yükleme (bugünkü 21:47 çalışması 23'ten sonra dahil)
ys, d = 0, max(bas, YS_BAS)
while d <= bugun:
    if d < bugun or simdi.hour >= 23: ys += 1
    d += datetime.timedelta(days=1)
if not any(grup(k) == "ys_yukleme" for k in kay): har["ys_yukleme"] = ys
top = sum(har.values())
print(f"Zapier dönemi {bas} → {son} ({'deneme, sınır 1000' if deneme else 'ücretsiz, sınır 100'}): toplam {top}/{SINIR} (kayıtlı + Footy Riddle ve Yapay Spor tahmini)")
print(f"Yapay Spor hariç toplam: {top - har['ys_yukleme']} (Eddy Balık günlük görevindeki 60 sınırı için buna bak)")
for g in BUTCE: print(f"  {g}: {har[g]}/{BUTCE[g]}")
if len(sys.argv) == 3:
    g, n = sys.argv[1], int(sys.argv[2])
    if deneme:  # deneme döneminde 1000'lik sınır var; grup bütçeleri uygulanmaz
        ok = top + n <= 850
        print("IZIN_VAR" if ok else f"IZIN_YOK (deneme dönemi toplam {top}+{n} > 850)")
    else:
        ok_grup = har.get(g, 0) + n <= BUTCE.get(g, 0) or (har["yedek"] + n <= BUTCE["yedek"])
        sinir = 98 if g.endswith("yukleme") or g.endswith("kesit") else 90
        ok = ok_grup and top + n <= sinir
        print("IZIN_VAR" if ok else f"IZIN_YOK (grup {har.get(g,0)}/{BUTCE.get(g,0)}, toplam {top}+{n} > {sinir} ya da yedek dolu)")
