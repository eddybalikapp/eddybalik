# Devir: Eddy Balık + Lüfer Palamut işleri kişisel Claude hesabına taşınıyor

Tarih: 2026-12-05. Erdinç'in isteği: bu işler artık **erdincoguzturker@gmail.com** ile açılan Claude hesabından yürüyecek. Şirket (SOCRadar) hesabı ve onun Google Drive / Gmail bağlantıları **kullanılmayacak**.

Yeni hesaptaki Claude: önce bu dosyayı, sonra `RUNBOOK.md`'yi oku. Her şey bu depoda (`eddybalikapp/eddybalik`, **videolar** dalı). `main` dalı Erdinç'in uygulama sitesi; ona yalnızca Lüfer Palamut videoları (`videos/lufer-palamut/`) için dokunulur.

## 1. Yeni hesapta bir kez yapılacak kurulum (Erdinç)
1. claude.ai'de kişisel hesapla giriş yap.
2. **GitHub**'ı bağla (eddybalikapp hesabı) ve Claude GitHub App'in `eddybalikapp/eddybalik` deposunda kurulu olduğunu kontrol et.
3. **Zapier** connector'ını bağla. Zapier içinde YouTube bağlantıları:
   - Eddy Balık kanalı: kanal ID `UCQSX7B8IdK6KU6SXo5TGIzQ` (şirket hesabındaki bağlantı id'si `0217815f-bca2-8dee-b6ab-72802a9d5b76`; aynı Zapier hesabını bağlarsan id aynı kalır, farklı Zapier hesabıysa YouTube'u yeniden bağla ve yeni id'yi kullan).
   - Lüfer Palamut kanalı (@luferpalamut): şirket hesabındaki bağlantı id'si `020a0baa-b39e-8d72-b12f-51b3871a1dbc`.
   - Ücretsiz Zapier planı: ayda 100 işlem. Video başına 1 yükleme çağrısı.
4. Lüfer Palamut seslendirmesi Google Drive klasörü üzerinden akıyordu (klasör `1ez4JptgphuuwumFc1qj_kAoKnggKFjqJ`, "Lüfer Palamut sesler"). Bu klasör şirket Drive'ındaysa kişisel Drive'da yeni bir klasör aç, kişisel Google Drive'ı bağla ve görevlerdeki klasör id'sini değiştir.
5. Aşağıdaki zamanlanmış görevleri yeni hesapta oluştur (Claude'a "DEVIR.md'deki görevleri kur" demen yeterli).
6. Yeni görevler bir kez başarıyla çalıştıktan sonra şirket hesabındaki aynı görevleri kapat. İkisi aynı anda çalışırsa aynı videolar iki kez yüklenir.

## 2. Zamanlanmış görevler (şirket hesabında şu an açık olanlar)
| Görev | Zaman (İstanbul) | Not |
|---|---|---|
| eddybalik günlük Shorts (2 video) | her gün 18:41 | kuyruktan / konu planından 2 video yükler |
| Eddy Balık günlük kanal raporu | her gün 21:13 | sadece okur, rapor verir |
| Lüfer Palamut 2. bölümü yükle | 06.12 18:53 (tek sefer) | main dalındaki hazır video |
| Lüfer Palamut 3. bölümü yükle | 07.12 18:53 (tek sefer) | |
| Lüfer Palamut 4. bölümü yükle | 08.12 18:53 (tek sefer) | |
| Lüfer Palamut yarışma bölümü (2 hatırlatıcı) | 06.12 11:15 / 11:16 | ses + render + yükleme; Drive klasörüne bağlı |

### 2a. Günlük Shorts görevi (yeni hesap için güncel metin)
```
Erdinç'in "Eddy Balık" (@eddybalik) YouTube kanalı için bugün 2 adet Türkçe dikey balıkçılık Shorts videosu yükle (kuyrukta hazır video varsa onları, yoksa üret) ve kanala herkese açık yükle. Kullanıcıya bir şey sorma; kullanıcı izlemiyor.

KURALLAR
- Şirket (SOCRadar) hesabı ve oguz.turker@socradar.io ile ilgili hiçbir connector'ı kullanma. Yalnızca Zapier (YouTube, kanal UCQSX7B8IdK6KU6SXo5TGIzQ) ve GitHub deposu eddybalikapp/eddybalik kullanılır.
- Deponun main dalı Erdinç'in uygulama sitesidir; ona DOKUNMA. Yalnızca "videolar" dalında çalış.
- Yalnızca doğrulanmış bilgi yaz; emin olmadığın sayı/iddia koyma.
- Düğüm videoları animasyon tarzında (tools/dugumler.py, "scene"); gerçek el fotoğrafı kullanma.

ADIMLAR
1. git clone --depth 1 -b videolar https://github.com/eddybalikapp/eddybalik /home/claude/eb-videolar (gerekirse önce depoyu oturuma ekle).
2. DEVIR.md ve RUNBOOK.md'yi oku, RUNBOOK'u adım adım uygula (önce kuyruk.json).
3. Üretim gerekirse: mp4'leri shorts/ altına koy, commit (git -c user.name=eddybalikapp -c user.email=eddybalikapp@gmail.com) ve "git -c push.negotiate=true push". raw.githubusercontent.com linkinin 200 döndüğünü curl -I ile doğrula.
4. Zapier execute_zapier_write_action, selected_api YouTubeV4CLIAPI, action upload_video (tool_name youtube_upload_video): video=raw link, title/description/tags kuyruktan veya spec'ten (sponsor satırı ve sponsor tagları dahil), privacy_status=public, made_for_kids=false, notify_subscribers=true, default_language=tr, default_audio_language=tr, category_id=26. Video başına yalnızca 1 Zapier çağrısı.
5. gecmis.json'a tarih, konu, video_id ekle; kuyruktan yüklenenleri çıkar; 30 günden eski shorts/*.mp4 dosyalarını sil; commit+push.
6. Sonunda kısa Türkçe özet + PushNotification: yüklenen videoların başlığı ve https://www.youtube.com/shorts/VIDEO_ID linkleri, varsa hatalar.
```

### 2b. Günlük kanal raporu
```
Erdinç'in "Eddy Balık" balıkçılık YouTube Shorts kanalı (kanal ID UCQSX7B8IdK6KU6SXo5TGIzQ, @eddybalik) için günlük analiz raporu hazırla ve Türkçe olarak sun. Şirket (SOCRadar) hesabını asla kullanma.
1. Zapier YouTube "get_report": report_type "video_top", report_breakdown "Channel", metrics [views, averageViewDuration, averageViewPercentage, likes, shares, subscribersGained, subscribersLost], dynamic_properties: channel "UCQSX7B8IdK6KU6SXo5TGIzQ", sort_by ["-views"] (eksi işareti şart), max_results "50". Son 7 gün ve son 28 gün (veri 24-48 saat gecikmeli; raporda belirt).
2. Yükleme listesi (playlistItems, playlistId UUQSX7B8IdK6KU6SXo5TGIzQ, YouTube "Make API GET Request"): son 24 saatte yüklenenler.
3. Kısa, telefonda okunacak rapor: son 7 gün toplam izlenme, net abone, en iyi 3 / en zayıf 3 video (izlenme + ortalama izlenme oranı %), mümkünse önceki günle kıyas, veriden çıkan 1-3 somut öneri. %100 üstü izlenme oranı = tekrar izlenme. Rakam uydurma; olgu ile yorumu ayır.
4. Raporu PushNotification ile gönder. Hiçbir değişiklik yapma; sadece okuma.
```

### 2c. Lüfer Palamut tek seferlik görevler
Bu görevlerin tam metinleri şirket hesabındaki görev listesinde duruyor; özet:
- **2./3./4. bölüm yükleme:** `main` dalındaki `videos/lufer-palamut/lufer-palamut-bolum-N.mp4` dosyasını Zapier YouTube upload_video ile @luferpalamut kanalına yükle (public, made_for_kids false, Tonguç Balıkçılık sponsor bloğu `#reklam #işbirliği #sponsor`, `utm_campaign=luferpalamut`, "Abone ol: @luferpalamut"). Önce kanalda zaten var mı kontrol et.
  - Bölüm 2: "Lüfer mi, Palamut mu? 🐟 Farkı 30 Saniyede Öğren | Lüfer ile Palamut #shorts", kategori 27.
  - Bölüm 3: "Haftada 2 Kez Balık! Neden? 🐟 | Lüfer ile Palamut #shorts", kategori 27, kaynak: Sağlık Bakanlığı açıklaması.
  - Bölüm 4: "Aşçı Martı'nın Izgara Balığı 🔥🐟 Kolay Tarif | Lüfer ile Palamut #shorts", kategori 26.
- **Yarışma bölümü ("Denizin Sesi Yarışması"):** senaryo `luferpalamut/fikralar/fikra-02-yarisma.json`. Diyalog satırları için balık başına 1 Gemini TTS çağrısı (lüfer Algenib, palamut Puck, hamsi Fenrir, istavrit Sadaltager; günlük 10 çağrı limiti), ses dosyaları Drive klasörü üzerinden indirilir, `luferpalamut/bol.py` ile bölünür, `fikra.py` ile render edilir. Not: şarkı satırlarının hazır ses dosyaları şirket hesabının bulut oturumundaydı (`/home/claude/f03/...`); yeni hesapta bunlar yok, şarkı satırları yeniden seslendirilmeli.

## 3. Bu konuşmada alınan kararlar (2026-12-05)
- Düğüm videoları **Animated Knots benzeri, kopya olmayan** kendi animasyon tarzımızla yapılır: açık zemin, dokulu yeşil ip (ikinci misina/lider mavi), metal iğne, turuncu oklar. Kod: `tools/gercek.py` (çizim motoru) + `tools/dugumler.py` (düğüm sahneleri). Spec'te `"scene": "<dugum>_<adim>"`.
- **Erdinç'in el fotoğrafları kullanılmaz** (denendi, beğenilmedi; dosyalar depodan silindi, git geçmişinde hâlâ duruyor; Erdinç isterse geçmişten de temizlenebilir).
- 14 düğüm animasyonu üretildi ve `kuyruk.json`'a eklendi: klinç, palomar, uni, snell, trilene, çift uni, kan, cerrah, albright, FG, cerrah ilmeği, çapari (dropper) ilmeği, kaymaz ilmek, makara (arbor). Sonda çizimli "kurşunlu dip takımı" var. Günde 2 yükleme ile yaklaşık 8 gün sürer.
- Yeni düğüm eklemek için: `dugumler.py`'ye `<ad>_1..N` sahne fonksiyonları yaz, gerekirse `gercek.ZOOM`'a yakınlaştırma ekle, `specs/` altına spec yaz, `make_short.py` ile üret, karelere bak.
- Sponsor: Tonguç Balıkçılık (tools/sponsor.json). Açıklamanın sonuna sponsor satırı ve sponsor tagları eklenir.
- Kural: yalnızca doğrulanmış bilgi; kaynakta net olmayan sayı yazılmaz.

## 4. Yükleme yolları (8 Aralık 2026)
- **Eddy Balık → Metricool** (blogId 8492043, ücretsiz plan ayda 20 yayın). Shorts Pzt/Cum/Paz 19:11 (1 video), tanıtım Çarşamba 13:41. Zapier kullanılmaz.
- **Lüfer Palamut → Zapier** (ücretsiz, ayda 100 işlem). Pzt-Cum 15:37 günlük yeni video (Pzt/Cum hikâye, Salı tarif "Sakın bizi yemeyun!", Çarşamba şarkı, Perşembe beslenme bilgisi), Cumartesi 17:37 haftalık bölüm, Pazar 12:47 kuyruktan 1 kesit. Kanal kontrolü Zapier'le değil yuklenenler.json ile yapılır.
- Kanal tanıtımı: luferpalamut/fikralar/tanitim-01-kanal.json (kCAf-MBUKSk). kisa_bolum.py artık JSON'da "kart_kadro" ve "bitis" alanlarını okur.

## 5. Güncel düzen (9 Aralık 2026) — ÖNCE BUNU OKU
- Kanal kuralları tek kaynakta: **Eddy Balık → `KURALLAR.md`**, **Lüfer Palamut → `luferpalamut/KURALLAR.md`**. Zamanlanmış görevlerin talimatları kısadır ve bu dosyaları uygular; kural değişikliği yalnızca bu dosyalarda yapılır. 4. bölümdeki saatler eskidir.
- Lüfer Palamut takvimi (İstanbul): Pzt-Cum 18:43 günlük video (hazır video varsa yalnızca yükler), Cumartesi 17:37 haftalık bölüm, Pazar 15:23 haftalık toplu üretim (konuşmalı bölümler tek seslendirmede, `bol_toplu.py`, `hazir.json`), Pazar 19:13 kuyruktan kesit, Pazar ~20:50 haftalık rapor.
- Eddy Balık takvimi: Shorts Pzt/Cum/Paz 19:11, uygulama tanıtımı Çarşamba 19:27, haftalık rapor Pazar 21:13.
- Lüfer Palamut kanal fragmanı (abone olmayanlara): 57b_R2PAfs0 "Lüfer mi, Palamut mu?".
