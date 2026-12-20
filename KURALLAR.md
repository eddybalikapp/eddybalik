# Eddy Balık — kanal kuralları (tek kaynak)

Bütün Eddy Balık zamanlanmış görevleri (Shorts, haftalık uygulama tanıtımı) bu dosyayı okuyup uygular. Bir kural değişecekse YALNIZCA burada değiştirilir (Erdinç 9 Aralık 2026'da istedi). Görev talimatı "ne yapılacağını" söyler; "nasıl yapılacağı" buradadır. Üretim ayrıntıları için RUNBOOK.md'ye bak; RUNBOOK'taki Zapier yükleme adımı ESKİDİR, yükleme Metricool ile yapılır (bkz. 4). Bu dosya RUNBOOK ile çelişirse bu dosya geçerlidir.

Kanal: @eddybalik, kanal ID `UCQSX7B8IdK6KU6SXo5TGIzQ`. Türkçe balıkçılık ipuçları, düğüm animasyonları ve Eddy Balık uygulaması (www.eddybalik.com). Lüfer Palamut ayrı kanaldır, ona dokunma.

## 0. GÜVENLİ DÜZEN (Erdinç 17 Aralık 2026'da onayladı) — bu dosyadaki ve görevlerdeki eski kurallarla çelişirse BU BÖLÜM geçerlidir
Amaç: YouTube'un "birbirine çok benzeyen, seri üretilmiş içerik" (spam) kuralına takılmamak. Az ama farklı video.
- **Yayın günleri:** yalnızca Pazartesi, Cuma, Pazar; günde 1, haftada en fazla 3 video. Çarşamba uygulama tanıtımı DURDURULDU: Pazar toplu üretimi tanıtım hazırlamaz (2b ve 4. bölümdeki Çarşamba tanıtımı geçersiz).
- **Aynı şablonu tekrarlama:** üretmeden önce son 3 videoya bak; açılış, hikâye/format yapısı, sahne düzeni ve (varsa) müzik bunlardan en az ikisinde son videodan belirgin farklı olsun. Yalnızca konu ya da isim değiştirilmiş aynı video üretilmez ve yüklenmez.
- **Açıklama:** özet ve soru her videoda o videoya özel yeniden yazılır; kalıp cümle kopyalanmaz. Yalnızca reklam beyanı/sponsor bloğu ve test daveti sabit kalır.
- Gününde yüklenemeyen video için aynı gün ikinci video yüklenmez, sayı telafi edilmez.
- **Erdinç'in kendi emeği:** Erdinç kendi sesini ya da balıkta çektiği görüntüyü verdiyse o hafta en az 1 video bununla yapılır. Vermediyse beklenmez ve varmış gibi gösterilmez.
- **Çocuk işareti:** bu kanal yetişkin balıkçılara yöneliktir, madeForKids false kalır; bir video açıkça çocuklara yapıldıysa true yapılır.

## 1. Genel
- Erdinç'e soru sorma; görevler o izlemezken çalışır.
- Şirket (SOCRadar) hesabı ve oguz.turker@socradar.io ile ilgili hiçbir connector kullanılmaz. Kullanılanlar: Metricool (yükleme), GitHub deposu eddybalikapp/eddybalik, Claude'un Google Drive connector'ı (ses indirme; erdincoguzturker@gmail.com, ses klasörü bu hesapla paylaşıldı) ve Zapier YALNIZCA seslendirme için (bkz. 2b): Pazar toplu üretimi 2 çağrı; tanıtım ve günlük Shorts görevi yalnızca hazır video yoksa 2 çağrı. Her Zapier çağrısı `zapier_kullanim.json`'a yazılır (Lüfer Palamut KURALLAR 9). AYLIK PLAN (Erdinç 13 Aralık 2026): her Zapier çağrısından önce depo kökünde `python3 zapier_ay.py <grup> <adet>` çalıştırılır (Eddy Balık grupları: eb_toplu, eb_rapor; kuyruk boşken tekli üretim ve tanıtım üretimi 'yedek'); IZIN_YOK ise çağrı yapılmaz ve bildirilir (ayrıntı Lüfer Palamut KURALLAR 9). Zapier ücretsiz planı (ayda 100) Lüfer Palamut'la paylaşılır; bunun dışında Zapier çağrısı yok (haftalık rapor okuma hariç). "throttled"/hata: TEKRAR DENEME, bildir.
- `main` dalı Erdinç'in uygulama sitesidir: yalnızca OKU. Bütün yazma işlemleri `videolar` dalında.
- Yalnızca doğrulanmış bilgi; emin olunmayan sayı/iddia yok. Uygulama hakkında yalnızca main dalındaki kodda/sitede gerçekten var olan özellikler anlatılır.
- Yapay zeka video klibi yok. Gerçek fotoğraf (el/temizlik fotoğrafları dahil) KURALLAR 2c'ye göre serbest ve tercih edilir (Erdinç 14 Aralık 2026). Eski tarz sessiz animasyonlar (tools/make_short.py, dugumler.py) 10 Aralık 2026'dan itibaren Shorts için KULLANILMAZ; bkz. 2b.
- Git: `git -c user.name=eddybalikapp -c user.email=eddybalikapp@gmail.com commit`, `git -c push.negotiate=true push`; reddedilirse `pull --rebase` edip tekrar.

## 2. İzlenme kuralları (9 Aralık 2026)
Kanal verisi: sorun/fayda anlatan başlıklar 150-220 izlenme; "Yem Serisi #N", teknik düğüm adıyla başlayan başlıklar ve tarih başlıkları 6-30.
- **Başlık:** en fazla 40 karakter + " #shorts". İzleyicinin SORUNU ya da kazancıyla başla, teknik adı sona koy ("İğnen Kaçıyorsa: Klinç Düğümü 🎣", "Yemin Her Atışta Düşüyorsa Şunu Dene 🎣", "Bana 30 Saniye Ver, Düğümün Kopmasın 🎣"). "Yem Serisi #N", "Adım Adım Animasyon" gibi ekler ve tarih başlığı YOK. Başlık gecmis.json ve tanitim/gecmis.json'daki hiçbir başlıkla aynı olmaz.
- **Tekrar yok:** kanalda zaten olan bir düğüm/konu yeniden yüklenmez (Palomar, uni, klinç, çift uni, Albright, FG, misina seçimi, yem türleri, kıyı güvenliği, yeni başlayan hataları…; gecmis.json'a bak). Kuyruktaki bir öğenin konusu kanalda varsa kuyruk.json 'atlananlar' listesine taşınır.
- **Video:** YENİ TARZ (bkz. 2b): 20-30 sn, dikey 1080x1920, sesli anlatım, Erdinç'e benzeyen balıkçı karakteri, oyunlu format. İlk cümle doğrudan iddia/soru; selamlama/kanal tanıtımı yok. Üretimden sonra kare_*.jpg dosyalarına bakılır.
- **Yorum sorusu iki seçenekli** ("🎣 Sen hangisini kullanıyorsun: KLİNÇ mi, PALOMAR mı? Yorumlara yaz!"); açık uçlu soru yok.

## 2b. Yeni video tarzı (Erdinç 10 Aralık 2026)
Erdinç eski tarzı (koyu lacivert, sessiz animasyon) değiştirmek istedi ve örneği onayladı: specs/kaptan-01-fren-ayari.json, shorts/2026-12-11-fren-ayari.mp4. Eski tarz videolar yayınlanmaz (kuyruktakiler 'atlananlar'a taşındı).
- **Karakter:** Erdinç'e benzeyen balıkçı (profil fotoğrafı tools/assets/erdinc.webp'den çizildi): lacivert balıkçı şapkasında "TONGUÇ BALIKÇILIK" yazısı, koyu çerçeveli gözlük, geniş gülümseme, gri-haki yelekte "TONGUÇ" arması. Konuşurken ağzı sese göre oynar. Karaktere isim verilmez, ekranda Erdinç'in adı yazmaz. Görünüşü yalnızca Erdinç isterse değişir.
- **Sponsor (Erdinç: "Tonguç Balıkçılık'a dair ne varsa koy, sponsorum"):** her videoda şapka ve yelek yazısı, üstte "Tonguç Balıkçılık sponsorluğunda · #işbirliği" etiketi ve bitişte dükkân fotoğraflı sponsor kartı (tools/sponsor.json). Bu yüzden HER açıklamanın sonuna sponsor.json 'aciklama' bloğu (reklam beyanı) ve tags'e 'taglar' eklenir.
- **Görsel:** gün doğumu gökyüzü + turkuaz deniz, kelime kelime ilerleyen büyük altyazı (o anki kelime turuncu kutuda), üstte ilerleme çubuğu, bitiş kartı: abone ol + Eddy Balık uygulaması + sponsor kartı.
- **Formatlar (sırayla dönüşümlü, art arda aynı format olmasın):** "DOĞRU MU, YANLIŞ MI?" (yaygın bir inanış, secenekler ["DOĞRU","YANLIŞ"]); "X MI, Y MI?" (iki takım/yem/düğüm karşılaştırması, secenekler [X, Y], cevap kazanan ya da duruma göre); "BU HATAYI YAPIYOR MUSUN?" (secenekler ["EVET","HAYIR"], cevap "HATA" ya da düzeltme sözcüğü). Konular konu_plani.md'den, gecmis.json'da olmayan; düğümler de bu tarzda sözlü + ikonla anlatılabilir.
- **Senaryo (spec):** `specs/kaptan-NN-<slug>.json` = {slug, baslik, etiket, secenekler, cevap, kaynak, satirlar:[{soz, ikon, deger?}]}. 5-7 satır, toplam ≈330-380 harf (≤30 sn). Satır 1 = iddia/soru (sonunda iki seçenek sorusu); satır 2 cevap sözcüğüyle başlar ("Yanlış!"); son satır iki seçenekli yorum sorusu. Her bilgi güvenilir kaynakta doğrulanır, 'kaynak' alanına yazılır; açıklamada kısaca geçer. Türkçe sade İstanbul Türkçesi, samimi ("sen" diye hitap). İkonlar: makara, makara_sik, kopan, igne_cikan, yuzde, el_cek, yazi (deger, "\n" ile 2 satır), balik, dogru, yanlis, soru. Başlık KURALLAR 2'ye uyar (ör. "Fren Sıkıysa Balık Kaçmaz mı? 🎣 #shorts").
- **Üretim:**
  1. Taslak: `python3 tools/make_kaptan.py <spec> --sahte /tmp/k --kare`; kare_*.jpg'lere bak (yazı taşıyor mu, ikon uygun mu, ≤30 sn).
  2. Seslendirme: Zapier `execute_zapier_write_action`, selected_api `GoogleMakerSuiteCLIAPI`, action `generate_audio`, tool_name `google_ai_studio_gemini_generate_audio`, params {model "gemini-3.8-flash-tts", voiceName "Charon", apiVersion "v1beta", prompt = bütün satırlar sırayla, aralarında BOŞ SATIR, başka hiçbir şey}. Toplu üretimde bütün videoların satırları tek prompt'ta (videolar arasında da yalnızca boş satır). 429'da Lüfer Palamut KURALLAR 6'daki diğer Gemini bağlantısını bir kez dene.
  3. Zapier Google Drive Upload File (selected_api `GoogleDriveCLIAPI`, action `file`, tool_name `google_drive_upload_file`, params {folder "1ez4JptgphuuwumFc1qj_kAoKnggKFjqJ", file <url>, new_name <ad>, new_extension "wav"}), sonra Claude'un Google Drive connector'ında `download_file_content` → ham.wav.
  4. Bölme: tek video `python3 tools/make_kaptan.py <spec> ham.wav <out>` otomatik böler; toplu kayıtta önce `ffmpeg -af silencedetect=noise=-35dB:d=0.25` ile replik sınırlarını bul (replikler arası ≈0.6-0.9 sn; cümle içi duraklar daha kısa; tek kelimelik "Yanlış!" kendi başına kısa bir parça olabilir), toplu wav'ı her video için `ffmpeg -ss/-to` ile kes ve spec'e her satırın [bas, bit] değerlerini 'sinirlar' olarak yaz (o videonun wav'ına göre). Her satır süresi harf sayısıyla orantılı mı kontrol et.
  5. Render: `python3 tools/make_kaptan.py <spec> <wav> <out>` → <out>/<slug>.mp4; ffprobe 1080x1920, ≤30 sn; birkaç kare çıkarıp bak. mp4 → `shorts/<yayın tarihi>-<slug>.mp4`.
- **Kuyruk:** hazır videolar kuyruk.json 'bekleyenler'e {tarih (yayın günü), dosya, spec, title, description (KURALLAR 3 + sponsor bloğu), tags, konu} olarak eklenir. Günlük görev tarih == bugün olanı, yoksa tarihi geçmiş ilk kaydı, yoksa ilk kaydı yükler. Kuyruk boşsa: görevde Google Drive connector araçları (download_file_content) varsa günlük Shorts görevi KURALLAR 2b'ye göre 1 video üretip yükler (en fazla 2 Zapier çağrısı); yoksa hiçbir şey yüklemeden "Eddy Balık kuyruğu boş" diye bildirir. Eski tarz video hiçbir durumda yüklenmez.
- **Onaylı taslaklar (Erdinç 20 Aralık 2026):** kuyruk.json 'taslaklar' listesinde tarihi o partinin bir gününe denk gelen kayıt varsa, o günün videosu yeni konu seçilmeden bu taslakla üretilir: konu, format, seçenekler, title, description ve tags taslaktan alınır; 'satirlar_taslak' başlangıç metnidir, KURALLAR 2b/2c'ye (süre, kanca, fotoğraf) uyacak şekilde düzeltilebilir, her bilgi 'kaynak'ta doğrulanır. Video 'bekleyenler'e eklenince taslak 'taslaklar'dan silinir. Günlük yükleme görevi 'taslaklar'ı kullanmaz.
- **Pazar toplu üretim:** o Pazar (T), Pazartesi (T+1) ve Cuma (T+5) Shorts'ları ile Çarşamba (T+3) uygulama tanıtımı aynı tek seslendirmede üretilir (2 Zapier çağrısı). Tanıtım videosu da bu tarzda (format "UYGULAMADA NE VAR?" ya da balıkçının sorunu + uygulamadaki çözüm; yalnızca main dalında gerçekten var olan özellik) üretilir ve tanitim/gecmis.json'a metricool_id ve video_id null, tarih = T+3 olarak eklenir; Çarşamba tanıtım görevi onu yayınlar.

## 2c. Abone stratejisi ve telifsiz fotoğraf (Erdinç 14 Aralık 2026)
Veri (İstavrit Çaparisi, 66 sn): 957 izlenme ama %56 kaydırıp geçti, ortalama izleme %37,5, 391 izleyiciden 1 abone. Erdinç bu stratejiyle üretilmesini ve 1 hafta sonra karşılaştırılmasını istedi:
- **Kanca (ilk 2 sn):** ilk karede sonuç ya da konunun kendisi (gerçek fotoğraf + büyük soru yazısı); ilk cümle kazancı söyler ("dört adımda tertemiz yap. Kaydet!"). Selamlama, karakter tanıtımı, espriyle açılış yok.
- **Süre:** Eddy'nin Balık Okulu dahil bütün Shorts 25-40 sn (toplam ≈330-480 harf). Uzun konu 2 bölüme bölünür. 3 dk sınırı artık yalnızca yatay/uzun videolar için.
- **Seri + abone çağrısı:** her videonun spec'inde "sonraki": "SIRADAKİ: <sonraki bölüm konusu>" olur; make_okul.py bitiş kartında "Kaçırmamak için ABONE OL!" ile gösterir. Sıradaki bölüm gerçekten üretilecek konudan seçilir.
- **Aranan başlık:** YouTube'da aranan ifade başlığın başında, aynen ("İstavrit Nasıl Temizlenir?", "... Nasıl Takılır?"). KURALLAR 2'deki 40 karakter sınırı geçerli.
- **Telifsiz gerçek fotoğraf ağırlıklı:** her videoda en az 3 farklı gerçek fotoğraf karesi, mümkünse her adımda bir; çizim yalnızca fotoğrafı bulunamayan adımda. Kaynak: Wikimedia Commons, yalnızca CC0 / Public Domain / CC BY (BY-SA, NC, stok siteleri yok). İndirme: `https://upload.wikimedia.org/wikipedia/commons/thumb/<md5[0]>/<md5[:2]>/<Dosya>/1280px-<Dosya>` (md5 = dosya adının md5'i, boşluk yerine _; User-Agent "EddyBalikVideoBot/1.0 (https://www.eddybalik.com; eddybalikapp@gmail.com)"). 960px ve orijinal dosya 429 "robot policy" verir; 1280px çalışır. Fotoğraflar tools/assets/foto/'ya, spec 'fotograflar' listesine "dosya: yazar, lisans, commons File:..." olarak; videoda kredi satırı, açıklamada fotoğraf kredileri.
- **Karşılaştırma:** 21 Aralık 2026'da bu kurallarla yayınlanan Shorts, önceki haftanınkilerle (izlenme, izlemeye devam oranı, ort. izleme, abone) karşılaştırılır; baz değerler `rapor/baz-2026-12-14.json`.

## 2d. Günün konusu (Erdinç 16 Aralık 2026)
Erdinç "ilk saniyede merak + o günün konusu" yaklaşımının bütün kanallarında uygulanmasını istedi. Kanca, süre ve iki seçenekli soru 2, 2b ve 2c'de zaten var; buna eklenen kural:
- 22 Aralık 2026 ve sonrasında YAYINLANACAK videolardan haftada en az 1 Shorts o haftanın gerçek gündemine bağlanır: o ay avlanan tür, hava/deniz durumu, av yasağı ya da boy sınırı, özel gün (yılbaşı vb.). Konu seçilirken WebSearch ile güncel olduğu ve bilgisi doğrulanır (yasaklarda Tarım ve Orman Bakanlığı); uygun konu yoksa normal plana devam edilir, zorlama konu üretilmez.
- Gündem konusu yayın gününde hâlâ geçerli olmalı (video günler önce hazırlanıyor); hava tahmini gibi birkaç günde eskiyen bilgi verilmez.
- 21 Aralık karşılaştırması bozulmasın diye 14-21 Aralık videolarına uygulanmaz. Yayın saatleri ve Zapier bütçesi değişmez.

## 3. Açıklama ve etiketler
Açıklama her zaman şu üç satırla başlar (üçüncü satır = test kullanıcısı daveti; Erdinç 9 Aralık 2026'da her videoya eklenmesini istedi, Play'de yayına çıkana kadar ASLA çıkarılmaz):
```
🔔 Abone olup destekleyin! Yeni balıkçılık ipuçları ve düğüm videoları: @eddybalik
📱 Eddy Balık uygulamasını dene (tahmin ve av günlüğü): https://www.eddybalik.com
🧪 Eddy Balık Android uygulamasının test kullanıcısı ol, Google Play'e çıkmasına destek ol: https://play.google.com/apps/testing/com.eddybalik.gunluk
```
Hazır/kuyruktaki eski kayıtların açıklamasında bu davet satırı yoksa yüklemeden ÖNCE eklenir.
Sonra boş satır, 1-2 cümle özet + "Kaydet!", boş satır, iki seçenekli yorum sorusu, hashtag satırı (#balıkavı … #shorts). Video içinde Tonguç Balıkçılık sponsor rozeti/kartı varsa (tools/make_short.py otomatik ekler) en sona tools/sponsor.json 'aciklama' bloğu (reklam beyanı zorunlu) ve tags'e 'taglar' listesi eklenir. Açıklama 5000 karakteri geçmez.
Tags: Eddy Balık, balık avı, balıkçı, balıkçılık, shorts + konuya özel 3-5 tag (+ sponsor taglar).

## 4. Yükleme: Metricool (blogId "8492043")
- Ücretsiz plan ayda 20 yayın. Plan: Shorts Pzt/Cum/Paz 19:11 + tanıtım Çarşamba 19:27 ≈ ayda 17. Bir çalışmada YouTube'a tam 1 gönderi.
- `createScheduledPost`: blogId "8492043", date = şimdi + 5 dakika (İstanbul, ISO 8601 +03:00; saati çağrıdan HEMEN önce `TZ=Europe/Istanbul date` ile hesapla — gecikme "Publication date cannot be in the past" hatası verir), info: `{autoPublish true, draft false, providers [{"network":"youtube"}], media ["https://raw.githubusercontent.com/eddybalikapp/eddybalik/videolar/<dosya>"], text <açıklama>, publicationDate {dateTime, timezone "Europe/Istanbul"}, youtubeData {title, type "short", privacy "public", tags, category "HOWTO_STYLE", madeForKids false, isAiGeneratedContent false}, descendants [], firstCommentText "", hasNotReadNotes false, mediaAltText [], shortener false, smartLinkData {ids: []}}`.
- Hata alırsan tekrar deneme; bildir.
- ~10 dakika sonra `getScheduledPosts` (brandId 8492043, timezone Europe/Istanbul) ile durum: PUBLISHED ise providers[].id = YouTube video ID.

## 5. Kayıtlar ve kilitler
- Shorts: `kuyruk.json` ('bekleyenler', 'atlananlar'), `gecmis.json` 'yuklenenler' `{tarih, konu, baslik, metricool_id, video_id, yol: "metricool"}`, kilit `kilit/<T>.txt`. 30 günden eski shorts/*.mp4 silinir (kuyrukta bekleyenlere dokunulmaz).
- Tanıtım: `tanitim/gecmis.json` 'tanitimlar' `{tarih, ozellik, baslik, dosya, spec, metricool_id, video_id}`, kilit `tanitim/kilit/<T>.txt`. Video `shorts/`, spec `specs/` altında; 10 Aralık 2026'dan itibaren tanıtım da yeni tarzda (KURALLAR 2b, `tools/make_kaptan.py`); normalde Pazar toplu üretimi hazırlar, hazır kayıt yoksa tanıtım görevi kendisi üretir (2 Zapier çağrısı).
- Kilit varsa görev bitirir; yoksa işe başlamadan commit+push eder (push başarılı olmadan yükleme yok). Kayıtlar her yüklemeden hemen sonra güncellenip push edilir.

## 6. Bildirim
Görev sonunda PushNotification (`<routine_summary>`; ilk cümle en önemli bilgi): başlık, durum (yayınlandı / bekliyor / hata) ve varsa `https://www.youtube.com/shorts/VIDEO_ID`. Kilit yüzünden hiçbir şey yapılmadıysa bildirim gönderme.

## 7. Eddy'nin Balık Okulu (Erdinç 11 Aralık 2026)
Erdinç balıkçı karakterin adını "Eddy" koydu; eğitici seride (tools/make_okul.py, specs/okul/) Eddy adıyla anılır, yanında Lüfer Palamut'tan Palamut öğrenci olarak yer alır. Bu seri 2. maddedeki 20-30 sn sınırına bağlı değildir; 14 Aralık 2026'dan itibaren 25-40 sn (KURALLAR 2c). Eddy Balık'ta ilk bölüm: okul-04-mirmir (mırmır avı). Ders 1-3 Lüfer Palamut kanalında.
- Balık türü videolarında balığın kendisi GERÇEK fotoğrafla gösterilir (Erdinç 11 Aralık 2026): make_okul.py "foto" görseli, fotoğraflar tools/assets/foto/. Kaynak Wikimedia Commons (upload.wikimedia.org izinli; 1280px küçük resim, ayrıntı KURALLAR 2c); yalnızca CC0 / Public Domain / CC BY (BY-SA ve NC kullanılmaz). Videoda ve açıklamada fotoğrafçı + lisans yazılır. Eddy, Palamut ve teknik çizimler çizgi kalır.
- make_okul.py ses bölme: Gemini bazen replik İÇİNDE uzun duraklama yapar (ör. "Evet Palamut, istavrit!"); bölünmüş parçaların süresi harf sayısıyla orantılı değilse (≈14 harf/sn) spec'e "sinirlar_eddy" / "sinirlar_palamut" ile elle sınır yaz. Geniş/beyaz zeminli fotoğraflarda foto görseline "sigdir": true ekle.
