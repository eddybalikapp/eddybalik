# Eddy Balık — kanal kuralları (tek kaynak)

Bütün Eddy Balık zamanlanmış görevleri (Shorts, haftalık uygulama tanıtımı) bu dosyayı okuyup uygular. Bir kural değişecekse YALNIZCA burada değiştirilir (Erdinç 9 Aralık 2026'da istedi). Görev talimatı "ne yapılacağını" söyler; "nasıl yapılacağı" buradadır. Üretim ayrıntıları için RUNBOOK.md'ye bak; RUNBOOK'taki Zapier yükleme adımı ESKİDİR, yükleme Metricool ile yapılır (bkz. 4). Bu dosya RUNBOOK ile çelişirse bu dosya geçerlidir.

Kanal: @eddybalik, kanal ID `UCQSX7B8IdK6KU6SXo5TGIzQ`. Türkçe balıkçılık ipuçları, düğüm animasyonları ve Eddy Balık uygulaması (www.eddybalik.com). Lüfer Palamut ayrı kanaldır, ona dokunma.

## 1. Genel
- Erdinç'e soru sorma; görevler o izlemezken çalışır.
- Şirket (SOCRadar) hesabı ve oguz.turker@socradar.io ile ilgili hiçbir connector kullanılmaz. Kullanılanlar: Metricool ve GitHub deposu eddybalikapp/eddybalik. Zapier KULLANILMAZ (kotası Lüfer Palamut'a ayrıldı; yalnızca haftalık rapor görevi okuma için kullanır).
- `main` dalı Erdinç'in uygulama sitesidir: yalnızca OKU. Bütün yazma işlemleri `videolar` dalında.
- Yalnızca doğrulanmış bilgi; emin olunmayan sayı/iddia yok. Uygulama hakkında yalnızca main dalındaki kodda/sitede gerçekten var olan özellikler anlatılır.
- Düğüm videoları animasyon (tools/dugumler.py, spec'te "scene"); gerçek el fotoğrafı ve yapay zeka klibi yok.
- Git: `git -c user.name=eddybalikapp -c user.email=eddybalikapp@gmail.com commit`, `git -c push.negotiate=true push`; reddedilirse `pull --rebase` edip tekrar.

## 2. İzlenme kuralları (9 Aralık 2026)
Kanal verisi: sorun/fayda anlatan başlıklar 150-220 izlenme; "Yem Serisi #N", teknik düğüm adıyla başlayan başlıklar ve tarih başlıkları 6-30.
- **Başlık:** en fazla 40 karakter + " #shorts". İzleyicinin SORUNU ya da kazancıyla başla, teknik adı sona koy ("İğnen Kaçıyorsa: Klinç Düğümü 🎣", "Yemin Her Atışta Düşüyorsa Şunu Dene 🎣", "Bana 30 Saniye Ver, Düğümün Kopmasın 🎣"). "Yem Serisi #N", "Adım Adım Animasyon" gibi ekler ve tarih başlığı YOK. Başlık gecmis.json ve tanitim/gecmis.json'daki hiçbir başlıkla aynı olmaz.
- **Tekrar yok:** kanalda zaten olan bir düğüm/konu yeniden yüklenmez (Palomar, uni, klinç, çift uni, Albright, FG, misina seçimi, yem türleri, kıyı güvenliği, yeni başlayan hataları…; gecmis.json'a bak). Kuyruktaki bir öğenin konusu kanalda varsa kuyruk.json 'atlananlar' listesine taşınır.
- **Video:** 20-30 sn, dikey 1080x1920, koyu lacivert zemin, okunaklı yazı, sesli anlatım yok. İlk 1 saniyede sorun büyük yazıyla ("İğnen kaçıyor mu?", "Misinan kopuyor mu?"); selamlama/kanal tanıtımı yok. Son kart: "🔔 Abone olup destekleyin!" ve "📱 Eddy Balık uygulamasını dene: www.eddybalik.com". Üretimden sonra kare_*.jpg dosyalarına bakılır.
- **Yorum sorusu iki seçenekli** ("🎣 Sen hangisini kullanıyorsun: KLİNÇ mi, PALOMAR mı? Yorumlara yaz!"); açık uçlu soru yok.

## 3. Açıklama ve etiketler
Açıklama her zaman şu üç satırla başlar (üçüncü satır = test kullanıcısı daveti; Erdinç 9 Aralık 2026'da her videoya eklenmesini istedi, Play'de yayına çıkana kadar ASLA çıkarılmaz):
```
🔔 Abone olup destekleyin! Her gün yeni balıkçılık ipucu ve düğüm videosu: @eddybalik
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
- Tanıtım: `tanitim/gecmis.json` 'tanitimlar' `{tarih, ozellik, baslik, dosya, spec, metricool_id, video_id}`, kilit `tanitim/kilit/<T>.txt`. Video `shorts/`, spec `specs/` altında; örnek spec specs/2026-12-06-tanitim-kontrol-listesi.json + `python3 tools/make_short.py <spec> <klasör>`.
- Kilit varsa görev bitirir; yoksa işe başlamadan commit+push eder (push başarılı olmadan yükleme yok). Kayıtlar her yüklemeden hemen sonra güncellenip push edilir.

## 6. Bildirim
Görev sonunda PushNotification (`<routine_summary>`; ilk cümle en önemli bilgi): başlık, durum (yayınlandı / bekliyor / hata) ve varsa `https://www.youtube.com/shorts/VIDEO_ID`. Kilit yüzünden hiçbir şey yapılmadıysa bildirim gönderme.
