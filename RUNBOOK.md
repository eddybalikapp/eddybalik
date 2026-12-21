# Günlük eddybalik Shorts görevi
KİLİT (HER ŞEYDEN ÖNCE — çift yüklemeyi önler; görev iki Claude hesabında birden açık kalmış olabilir):
  a. `git pull` ile videolar dalının en güncel halini al. Bugünün İstanbul tarihi T (TZ=Europe/Istanbul date +%F).
  b. `kilit/T.txt` varsa VEYA gecmis.json 'yuklenenler' içinde tarih==T ve video_id dolu bir kayıt varsa: bugün yükleme zaten yapılmış/başlamış demektir. HİÇBİR ŞEY YÜKLEME, Zapier'i çağırma; "bugün zaten yüklenmiş, atlandı" diye bildir ve bitir.
  c. Yoksa `kilit/T.txt` dosyasını oluştur (içine saat ve "kilit" yaz), commit et ve HEMEN push et. Push reddedilirse (başka çalışma önce yazmış): `git pull`, b'yi tekrar kontrol et; kilit oradaysa dur. Push başarılı olmadan yükleme yapma.
  d. Her video yüklendikten hemen sonra gecmis.json'u güncelleyip push et (sona bırakma).
0. ÖNCE kuyruk.json: 'bekleyenler' listesinde video varsa üretim yapma; listenin ilk 2 öğesini (hazır mp4) sırayla yükle, yüklenenleri listeden çıkar, gecmis.json'a ekle. Kuyruk boşsa 1. adımdan devam et.
1. `konu_plani.md` içinden gecmis.json'da olmayan konuları seç: 1 tane düğüm/teknik konu + 1 tane 'Tavsiye:' serisinden konu (günde 1+1 karışık). Tavsiye videolarında spec'e "pill": "İPUCU" (hata listelerinde "HATA") koy, fig olarak big_text/do/dont kullan; specs/tavsiye/ altındaki örneklere bak.
2. Her konu için web'den kısa doğrulama yap; yalnızca emin olunan bilgiyi yaz. Kesin olmayan sayı/iddia yazma.
3. `specs/<tarih>-<slug>.json` yaz (örnek: specs/ornek-iyi-dugum-kurallari.json). 3-5 adım, başlık kısa (en fazla ~45 karakter), Türkçe.
   DÜĞÜM videoları: fig yerine "scene" kullan (tools/dugumler.py + gercek.py, açık zeminli animasyon; örn. specs/2026-12-05-klinc-animasyon.json). Gerçek el fotoğrafı KULLANMA (Erdinç istemedi).
   fig türleri: hook, hook_line, hook_knot, hook_bait, line_spool, sinker_rig, fish, big_text(value), do, dont.
4. `python3 tools/make_short.py specs/X.json /tmp/out_X` çalıştır, kare_*.jpg dosyalarına bak; taşan/okunmayan yazı varsa düzelt.
5. mp4'ü `shorts/<tarih>-<slug>.mp4` olarak videolar dalına commit+push et.
6. Zapier YouTube upload_video: video = https://raw.githubusercontent.com/eddybalikapp/eddybalik/videolar/shorts/<dosya>.mp4,
   privacy_status=public, made_for_kids=false, default_language=tr, default_audio_language=tr, category_id=26, tags spec'ten.
   SPONSOR: description'ın sonuna tools/sponsor.json 'aciklama' satırını ekle; tags'e sponsor.json 'taglar' listesini ekle.
   Video içinde sponsor rozeti ve kartı otomatik çıkar (make_short.py).
   Yapay zeka klibi (assets/amator_ai_klip.mp4) KULLANMA (ek Zapier işlemi gerektirir).
7. gecmis.json'a ekle, commit+push. 30 günden eski shorts/*.mp4 dosyalarını sil.
