# Lüfer ile Palamut — kanal kuralları (tek kaynak)

Bütün Lüfer Palamut zamanlanmış görevleri bu dosyayı okuyup uygular. Bir kural değişecekse YALNIZCA burada değiştirilir (Erdinç 9 Aralık 2026'da istedi). Görev talimatı "ne yapılacağını" (hangi gün, kaç video, kaç Zapier çağrısı) söyler; "nasıl yapılacağı" buradadır.

Kanal: @luferpalamut, kanal ID `UCsm4IKpqwT506A5nnq-dHuw`. Ailelere yönelik, Karadeniz ağzıyla konuşan balıkların çizgi film serisi. Eddy Balık ayrı kanaldır, ona dokunma.

## 0. GÜVENLİ DÜZEN (Erdinç 17 Aralık 2026'da onayladı) — bu dosyadaki ve görevlerdeki eski kurallarla çelişirse BU BÖLÜM geçerlidir
Amaç: YouTube'un "birbirine çok benzeyen, seri üretilmiş içerik" (spam) kuralına takılmamak. Az ama farklı video.
- **Yayın günleri:** yalnızca Pazartesi, Çarşamba, Cumartesi; günde 1, haftada en fazla 3 video. Pazar kesiti DURDURULDU. 3. bölümdeki tür tablosu yerine: Pazartesi, Çarşamba, Cumartesi = BALIK FIKRA SAATİ (bkz. 0d; 31 Aralık 2026'dan beri tarif ve "X mi, Y mi?" üretilmez).
- **Aynı şablonu tekrarlama:** üretmeden önce son 3 videoya bak; açılış, hikâye/format yapısı, sahne düzeni ve (varsa) müzik bunlardan en az ikisinde son videodan belirgin farklı olsun. Yalnızca konu ya da isim değiştirilmiş aynı video üretilmez ve yüklenmez.
- **Açıklama:** özet ve soru her videoda o videoya özel yeniden yazılır; kalıp cümle kopyalanmaz. Yalnızca reklam beyanı/sponsor bloğu ve test daveti sabit kalır.
- Gününde yüklenemeyen video için aynı gün ikinci video yüklenmez, sayı telafi edilmez.
- **Çocuk videosunu doğru işaretle:** yüklemeden önce videonun asıl hedefi çocuk mu diye bak. Çocuk şarkısı, sayı/renk öğretme, başlık ya da açıklamada "çocuklar için", doğrudan çocuklara seslenen anlatım → made_for_kids "true" (7. bölümdeki "false" geçersiz). Genel aile/yetişkin mizahı, tarif → "false". Kararsız kalırsan "true". Seçilen değer ve nedeni bildirimde yazılır. "true" olan videoda yorumlar kapalıdır: yorum sorusu konmaz; sponsor bloğundaki reklam beyanı kalır, test daveti ve "Abone ol" satırı konmaz.

## 0b. BÜYÜME DÜZENİ (22 Aralık 2026; Erdinç kanal yönetimini tamamen Claude'a bıraktı) — 2. bölümdeki başlık kartı ve bitiş kurallarıyla çelişirse BU BÖLÜM geçerlidir
Veri (rapor/istatistik.json): videolar ~1.000-1.300 izlenmede duruyor, 25 videoda toplam 2 yorum, kanal ~10 abone. YouTube videoları ilk test kitlesine gösterip genişletmiyor; sebep düşük izlenme oranı ve etkileşim. Benzer büyük kanal (Fikri Kereviz, aile animasyonu, ~2,2 milyon abone) tanıdık karakterler ve sürekli seriyle büyüyor. Bu yüzden:
- **Başlık kartı yok:** ilk kare doğrudan olayın kendisi (luferpalamut/kisa_bolum.py'de TITLE = 0). Bölüm adı ekrana kart olarak gelmez, başlıkta ve açıklamada durur.
- **Kısa bitiş + döngü:** bitiş kartı 1,8 sn (önceden 3,8); son 0,35 sn'de video ilk kareye karışır (motor otomatik yapar). Son replik ilk repliğe bağlanacak şekilde yazılır (2. bölümdeki döngü kuralı).
- **Kolay yorum (1 / 2):** made_for_kids "false" olacak her konuşmalı bölümün JSON'una `"yorum_secenekleri": ["<A>", "<B>"]` eklenir (her biri en fazla 12 harf, bitis.soru ile aynı iki seçenek). Motor son replikten itibaren üstte "YORUMA YAZ: 1 = A · 2 = B" şeridi gösterir. Açıklamadaki soru numaralı yazılır: "💬 Yorumlara 1 ya da 2 yaz: 1 = A, 2 = B". Çocuk videosunda (made_for_kids "true", yorumlar kapalı) bu alan KONMAZ.
- **Tanıdık karakter + seri:** her fıkranın başlığında ya da ilk repliğinde kadrodan tanınan bir karakter adı geçer (Tosun Dayı, Kalkan Dede, Karabatak Kemal…). Tarifler "Sakın Bizi Yemeyun!" serisi olarak sürer (kanalın en istikrarlı türü, 1.065-1.171 izlenme).
- **27 Aralık 2026 raporu (haftalık rapor görevi):** soru yalnızca replikte sorulan bölümlerde yine 0 yorum; 1/2 şeridi henüz hiçbir LP bölümünde denenmedi (22 Aralık'tan beri yeni üretim olmadı). Bu yüzden 3 Ocak partisindeki çocuk videosu olmayan her bölüme `yorum_secenekleri` MUTLAKA konur; motor şeridi son replikte ve bitiş kartında gösterir. Şarkı ve kanal tanıtımı (ortalama 40 izlenmenin altında) yalnızca Erdinç sohbette isterse üretilir. "Yeni Yıl Erken mi Geldi?!" (16 Ara) ve "İstavrit'in Gözlüğü Nerede?!" (21 Ara) neredeyse hiç gösterilmedi (3-5 izlenme): parti bunların açılışını ve kurgusunu örnek almaz; açılış repliği bir karakterin adıyla ve somut bir tehlike/şaşkınlıkla başlar ("Bu Mağara Konuşuyor!" 1.402 izlenme).
- **Sabitlenmiş yorum:** kanal adına yorum yazmak herkese açık paylaşım sayılır; Erdinç sohbette açıkça onaylamadan yapılmaz.
- **Değişmeyenler:** GÜVENLİ DÜZEN (Pzt/Çar/Cmt, haftada 3), çocuk işareti kuralı, sponsor bloğu ve reklam beyanı, test daveti, Karadeniz ağzı.
- **Ölçüm:** 3 Ocak 2027 haftalık raporunda 28 Aralık'tan itibaren bu düzenle yayınlanan bölümler, 14-21 Aralık bölümleriyle karşılaştırılır (izlenme, yorum).

## 0d. BALIK FIKRA SAATİ (Erdinç 31 Aralık 2026: "Tarif yerine hergün farklı bir balık Karadeniz fıkrası anlatsın, topluca gülsünler") — tür ve format konusunda üstteki ve alttaki bütün kurallarla çelişirse BU BÖLÜM geçerlidir
- **Tür:** her yayın gününün (Pzt/Çar/Cmt) videosu bu formattır. Tarif ("Sakın Bizi Yemeyun!") ve "X mi, Y mi?" artık üretilmez; yuklenenler.json'da tur "fikra". Yayın günleri, haftada en fazla 3 video, süre (20-30 sn, ≤35 sn), sponsor bloğu, test daveti, çocuk işareti ve Zapier kuralları AYNEN kalır.
- **Her gün farklı anlatıcı:** fıkrayı kadrodan tek bir balık anlatır (lufer, palamut, hamsi, istavrit, ton, kalkan, mezgit, mutur, barbun, yengec, karabatak). Anlatıcı son 4 videonun hiçbirinin anlatıcısı olmaz; spec'e `"anlatan": "<kod>"` yazılır. Anlatıcının adı başlıkta ya da ilk repliğde geçer (0b'deki tanıdık karakter kuralı).
- **Akış (0c'deki 5 vuruşla birleşir):** (1) Anlatıcı fıkraya olayın en garip anından girer, en fazla 8 kelime ("Dinleyun uşaklar, Tosun Dayı asansöre sıkışmış!"). (2-4) Fıkra tek bir olay olarak anlatılır; bir-iki dinleyen araya kısa tepkiyle girer ("Eee, sonra?", "Hadi ya!"), merak son espriye kadar açık kalır. (5) Son espri (punchline) net ve kısadır; ARDINDAN dinleyenler topluca güler: son 1-2 replik kahkaha + kısa Karadeniz tepkisidir ("Ha ha ha! Uy anam, gülmekten pullarum döküldi!"). Gülme repliği ile ilk replik birbirine bağlanır (döngü: ör. gülen balık "Bir daha anlat!" der).
- **Kadro:** anlatıcı + 2-3 dinleyen (en fazla 4 konuşan). Dinleyenler her gün aynı üçlü olmaz.
- **Fıkra:** Karadeniz fıkrası tadında, balık dünyasına uyarlanmış, aile dostu. Yalnızca konu ya da isim değiştirilmiş eski bir LP fıkrası tekrar edilmez (yuklenenler.json ve fikralar/ okunur). Bilinen bir Temel fıkrası birebir kopyalanmaz: esprinin mantığı balıklara göre yeniden kurulur. Gerçek kişi, siyaset, kavga, bir bölgeyle ya da grupla alay yok.
- **Yorum:** made_for_kids "false" olan videoda `yorum_secenekleri` iki seçenekli kalır (ör. "Güldüm" / "Bir daha"; ya da fıkraya özel iki şık).
- **Bilinen sınır:** motor her replikte tek konuşan çizer; "hep birlikte" gülme, arka arkaya 2 kısa kahkaha repliğiyle (farklı balıklar) yazılır.

## 0c. HİKÂYE ANLATIMI (Erdinç 29 Aralık 2026: "bundan sonraki tüm paylaşımlar hikaye anlatımı şeklinde olsun") — üstteki ve alttaki bütün format, kanca ve senaryo kurallarıyla çelişirse BU BÖLÜM geçerlidir; süre, yayın günü, doğruluk, sponsor, test daveti ve çocuk işareti kuralları AYNEN kalır
29 Aralık 2026'dan sonra ÜRETİLEN her video baştan sona TEK BİR HİKÂYEDİR; ders, liste ya da "bir, iki, üç" diye madde okuma yok. Bilgi, hikâyenin dönüm noktasıdır.
- **İskelet (5 vuruş):** (1) OLAYIN İÇİNDEN başla: ilk cümle en garip ya da en gergin an, en fazla 8 kelime. (2) Kim ne istiyor, kaybederse ne olur. (3) Terslik: işler bozulur, hata yapılır. (4) Dönüm noktası: videonun asıl bilgisi burada, sorunu çözen şey olarak gelir. (5) Sonuç + iki seçenekli soru; son cümle ilk cümleye bağlanır (döngü).
- **Bağlaç testi:** cümleler arasına "ama", "bu yüzden", "derken" konabilmeli; yalnızca "ve sonra" konabiliyorsa hikâye değil listedir, yeniden yaz.
- **Merak açık kalsın:** ilk cümlede açılan sorunun cevabı videonun son üçte birinden önce verilmez. Olay ve sonuç aldatıcı olmaz: başlıkta ve kancada söz verilen şey videoda mutlaka çıkar.
- **Hikâye türleri dönüşümlü (art arda aynısı olmaz, GÜVENLİ DÜZEN):** "Tehlike" (kanca, ağ, gölge → kurnaz kaçış); "Yanlış anlama" (biri bir şeyi yanlış duyar, herkes panikler, gerçek komik çıkar); "İddia/yarış" (iki balık böbürlenir, olay ikisini de şaşırtır); "Sır" (bir karakter bir şey saklar, sonunda ortaya çıkar); "Yardım" (biri zorda, beklenmedik karakter kurtarır).
- **DÜRÜSTLÜK:** karakterler ve olaylar kurgu, bilgi ve tarif gerçektir (kaynaklı). Gerçek kişi ya da gerçek olay hikâyeye karıştırılmaz.

**Fikir ve başlık yöntemi (Erdinç'in 29 Aralık 2026'da verdiği video, youtu.be/o9IYtIk_5e8; bir YouTuber'ın kendi deneyimi, garanti değil):**
- **Fikri veriden seç:** konu seçmeden önce benzer kanallarda, o kanalın kendi normalinin kat kat üstünde izlenmiş videolara bak (WebSearch; varsa ücretsiz Windsor verisi). Aynı fikir birden fazla videoda tutmuşsa güçlü adaydır. vidIQ kredisi satın alınmaz.
- **Duyguyu yaz:** spec'e `"duygu"` alanı eklenir: izleyici başlığı görünce ne hisseder (merak / korku / şaşkınlık / kaçırmama). Tek kelimeyle yazılamıyorsa konu zayıftır, değiştir.
- **Önce başlık + ilk kare, sonra senaryo.** Somut ve doğru bir rakam ya da ayrıntı genel sözden iyidir; rakam uydurulmaz.
- **Duyguyu al, videoyu kopyalama:** başkasının başlığı, senaryosu, görseli aynen ya da kelime değiştirerek alınmaz.
- **Tutanın üstüne git:** kanalın kendi ortalamasını en az 2 kat geçen videonun konusu, sonraki 2 hafta içinde yepyeni bir hikâyeyle sürdürülür (devam ya da aynı konunun başka yüzü). Konu aynı kalabilir; şablon, senaryo ve ilk kare aynı olamaz. Kanalın ana konusu değişmez.
- **Ölçüm:** haftalık raporda hikâyeli videolar öncekilerle karşılaştırılır (izlenme, ort. izleme %, yorum); video sayısı azsa sonucun kesin olmadığı yazılır.

**Bu kanala özel:**
- Fıkra: espri 5. vuruştadır; ondan önce gerçek bir terslik olur. Peş peşe şaka değil, tek olay.
- Tarif ("Sakın Bizi Yemeyun!"): 3 adım balıkların kaçış hikâyesinin içinde söylenir, adım atlanmaz, "ocağı büyükler yaksın" uyarısı kalır; adımlar açıklamada yazılı durur.
- "X mi, Y mi?": iki balığın bilgisi bir iddia ya da yarış olayının içinde çıkar; peş peşe bilgi okuma yok.
- Şarkı (yalnızca Erdinç isterse): sözler baştan sona tek hikâye anlatır; nakaratla açılır. Şarkı fıkra değildir, ayrı tür kalır.
- 20-30 sn, 6-7 replik ve Karadeniz ağzı aynen.

## 1. Genel
- Erdinç'e soru sorma; görevler o izlemezken çalışır.
- Şirket (SOCRadar) hesabı ve oguz.turker@socradar.io ile ilgili hiçbir connector kullanılmaz. Kullanılanlar: Zapier (YouTube bağlantısı `020a0baa-b39e-8d72-b12f-51b3871a1dbc` = Lüfer Palamut; Google AI Studio; Google Drive eddybalikapp@gmail.com), Claude'un Google Drive connector'ı (10 Aralık 2026'dan beri erdincoguzturker@gmail.com; "Lüfer Palamut sesler" klasörü bu hesapla paylaşıldı), vidIQ (yalnızca şarkı müziği), GitHub deposu eddybalikapp/eddybalik.
- Yalnızca ücretsiz araçlar. Bilgi veriliyorsa yalnızca güvenilir kaynakta doğrulanmış bilgi; sayı uydurma.
- Git: `git -c user.name=eddybalikapp -c user.email=eddybalikapp@gmail.com commit`, `git -c push.negotiate=true push`; reddedilirse `pull --rebase` edip tekrar. Senaryolar/kayıtlar `videolar` dalında; videolar `main` dalında YALNIZCA `videos/lufer-palamut/` altında (`git fetch --depth 1 origin +refs/heads/main:refs/remotes/origin/main && git worktree add --detach /tmp/main origin/main`). Shell raw.githubusercontent.com'a erişemez; bu normal.

## 2. İzlenme kuralları (9 Aralık 2026)
- **YALNIZCA SHORTS (Erdinç 10 Aralık 2026):** Shorts videoları çok daha fazla izleniyor; bundan sonra kanala yalnızca dikey Shorts yüklenir: 1080x1920, en fazla 35 sn, başlık " #shorts" ile biter. Yatay/uzun bölüm (macera.py, seslendir.py, `bolumler/`) üretilmez ve yüklenmez; şarkıda fikra.py'nin yatay çıktısı yalnızca kisa_kes.py'ye ara dosyadır, kendisi yüklenmez. Hazır ya da kuyruktaki bir video bu şartlara uymuyorsa yüklenmez, bildirimde belirtilir.
Kanal verisi: soru/çatışma başlıkları ~1.200-1.400 izlenme; saf bilgi videosu 663; kanal tanıtımı 11.
- **İlk replik = en heyecanlı an.** Ortam kurma, karakter tanıtma, selamlaşma yok. Panik, şaşkınlık ya da soruyla aç ("Uy anam, kanca geliyor!", "Bu canavar da ne?!"). Başlık kartı yok (0b). Şarkı nakaratla açılır.
- **Kısa:** 20-30 saniye, 6-7 kısa replik. Son sahne ilk sahneye bağlanacak şekilde yazılır (döngü hissi).
- **Soru iki seçenekli:** `bitis.soru` ve açıklamadaki yorum sorusu iki şıklı ("Lüfer mi 🐟 Palamut mu 🐟?", "Kaçmalı mı, saklanmalı mı?"). Açık uçlu "Yorumlara yaz" sorusu yok.
- **Başlık:** en fazla 40 karakter + " #shorts"; merak uyandıran olay ya da soru. "| Lüfer ile Palamut" ve "Karadeniz Fıkrası Tadında Çizgi Film" ekleri YOK. yuklenenler.json'daki hiçbir başlıkla aynı olmaz.
- Bilgi hiçbir zaman ders gibi tek başına anlatılmaz; hep bir çatışma/yarışma/şaka içinde verilir.
- Konu/espri tekrarı yok: yuklenenler.json'u ve luferpalamut/ altındaki eski senaryoları oku.
- **Günün konusu (Erdinç 16 Aralık 2026, bütün kanalları için istedi):** haftada en az 1 bölüm o haftanın ailelerin konuştuğu gerçek gündemine bağlanır (yılbaşı, kar, karne/sömestr, bayram, hamsi mevsimi gibi). Tür ve gün planı (bkz. 3) değişmez, yalnızca hikâyenin konusu seçilir. Konu yayın gününde hâlâ geçerli olmalı; siyaset, felaket, kavga ve üzücü haber konu olmaz. Uygun konu yoksa normal plana devam edilir. Yayın saatleri ve Zapier bütçesi değişmez.

## 3. Türler ve günler (İstanbul saatine göre)
| Gün | Tür | Not |
|---|---|---|
| Pazartesi, Cuma | AİLE HİKÂYESİ (fıkra) | tek komik olay, net son espri, sonda küçük ders (paylaşmak, dinlemek, denizi temiz tutmak) |
| Salı | TARİF | Kalkan Dede, Mezgit Teyze, Tosun Dayı ya da Barbun Bey kolay bir balık tarifini 3 kısa adımda anlatır; Lüfer, Palamut, Hamsi panikle "Sakın bizi yemeyun!" diye girer (video bu panikle açılır), komik kaçışla biter. Tarif gerçek ve doğru; "ocağı/ateşi büyükler yaksın" uyarısı şart. |
| Çarşamba | AİLE HİKÂYESİ (fıkra) | AYLIK PLAN (Erdinç 13 Aralık 2026): Pazar toplu üretiminde hazırlanır. Şarkı ayrı üretim istediği için (3-4 Zapier işlemi) yalnızca Erdinç sohbette isterse yapılır. |
| Perşembe | "X MI, Y MI?" | iki balık üstünlük taslar, her biri kendisi hakkında doğrulanmış bir bilgi söyler (önce web'de kontrol), sonda "Sen seç: X mi, Y mi?". Başlık "X mi, Y mi? <emoji> #shorts", yuklenenler.json'da olmayan bir çift. Beslenme bilgisi varsa kaynak + "Beslenme kararları için doktorunuza danışın." açıklamaya. |
| Cumartesi | AİLE HİKÂYESİ (fıkra) | AYLIK PLAN: Pazar toplu üretiminde hazırlanır (Pazartesi/Cuma fıkralarıyla aynı konuyu işlemez). |
| Pazar | kuyruktan kesit + toplu üretim + rapor | |

## 4. Dil ve kadro
- Aile dostu, KOYU Karadeniz şivesi: "uşağum", "ula", "uy anam", "hayde", "da" eki, "benum/senun/bizum", "-um/-un" sonları (yapayrum, bilaysun, gideyruk).
- Kadro kodları (karakterler.md): lufer, palamut, hamsi, istavrit, ton (Tosun Dayı), kalkan (Kalkan Dede), mezgit (Mezgit Teyze), mutur (Mutur Mustafa), barbun (Barbun Bey), yengec (Yengeç Yaşar), karabatak (Karabatak Kemal). YALNIZCA bunlar ("marti", "balikci" çizilmez). Bölüm başına en fazla 4 konuşan karakter.

## 5. Senaryo JSON'u
- Konuşmalı: `{"slug","baslik","alt_baslik":"Lüfer ile Palamut","satirlar":[{"kim","soz","olay"?}],"kart_kadro":[[kim,x,y,olcek,yon],...],"bitis":{"ust","alt","kim","soru"}}`. Olaylar (replik satırında): `<kim>_gir`, `<kim>_cik`, `saklan`, `rahat`, `golge`, `hamsi_kac`. Örnekler: fikralar/fikra-05-tosun-dayi.json, fikralar/tanitim-01-kanal.json.
- Yer: fıkra `fikralar/fikra-NN-<slug>.json`, tarif `tarifler/tarif-NN-<slug>.json`, X mi Y mi `bilgiler/bilgi-NN-<slug>.json`, şarkı `sarkilar/sarki-NN-<slug>.json` (numara her türün kendi sırası; klasör yoksa oluştur).

## 6. Üretim
**Konuşmalı (fıkra / tarif / bilgi):**
1. Sahte sesle kontrol: her replik için `ffmpeg anullsrc` ile ≈ harf×0.07 sn sessiz wav; `python3 luferpalamut/kisa_bolum.py <json> /tmp/x/out --sesler <klasor> --kare`. Balonlar okunuyor mu, karakterler üst üste mi, başlık kartında yazı taşıyor mu, tahmini süre ≤30 sn mi; gerekirse düzelt.
2. Seslendirme (TEK çağrı): Zapier `execute_zapier_write_action`, selected_api `GoogleMakerSuiteCLIAPI`, action `generate_audio`, tool_name `google_ai_studio_gemini_generate_audio`, params `{model "gemini-3.8-flash-tts", voiceName "Fenrir", apiVersion "v1beta", prompt}`. prompt = replikler sırayla, aralarında BOŞ SATIR, başka HİÇBİR şey (Gemini talimatı da okur). 429'da diğer Gemini bağlantısını (`022d67e8-a91b-8e5b-9d2e-db01035caf29` veya `0205ccf0-727e-86a7-bd94-4a88dccc16cb`) bir kez dene.
3. Ses url'sini Zapier Google Drive Upload File ile al: selected_api `GoogleDriveCLIAPI`, action `file`, tool_name `google_drive_upload_file`, params `{folder "1ez4JptgphuuwumFc1qj_kAoKnggKFjqJ", file <url>, new_name <ad>, new_extension "wav"}`. Sonra Claude'un Google Drive connector'ında `download_file_content` (dosyayı diske kaydeder) → /tmp/x/ham.wav.
4. Bölme: tek bölüm `python3 luferpalamut/bol_tek.py <json> /tmp/x/ham.wav /tmp/x` (→ /tmp/x/ses); birden çok bölüm `python3 luferpalamut/bol_toplu.py /tmp/x/ham.wav /tmp/x/ses <json'lar sırayla>` (→ /tmp/x/ses/<slug>/ses). Çıktıda her satır doğru karakter ve repliğe mi denk geliyor, süreler makul mü kontrol et. BOLME_TUTMADI → dur, bildir.
5. Render: `python3 luferpalamut/kisa_bolum.py <json> /tmp/x/out --sesler <ses klasörü>` (çıktı <slug>.mp4; sondaki ffmpeg uyarısı zararsız). ffprobe ile 1080x1920 ve ≤35 sn; ilk kareye bak (olay hemen görünüyor mu).

**Şarkı:** anlamlı, tam kafiyeli, basit, tekrarlı, özgün Türkçe sözler (bilinen şarkı yok), küçük bir hikâye ve iyi mesaj. [Chorus] 4 satır (hepsi) İLE BAŞLA, sonra [Verse] 4 satır (sırayla palamut, lufer, hamsi, istavrit). `vidiq_generate_music` (durationSeconds 28, prompt: "Upbeat Turkish children's song, bouncy happy tempo at 100 BPM, bright xylophone, playful ukulele and acoustic guitar, light hand claps, starts immediately with the chorus, verses sung by different cheerful character voices taking turns line by line, chorus sung together by a happy group choir of voices, clear Turkish pronunciation, extremely catchy sing-along melody, warm and cheerful", lyrics = sözler); `vidiq_job_poll` ile bekle. mp3 url'sini Drive Upload File ile aynı klasöre yükle, Claude Drive connector'ıyla indir. Zapier Gemini "Understand Audio" (model gemini-3.5-flash-lite, fileUrl = mp3 url) ile satır zamanları. JSON `{"slug","baslik","alt_baslik":"Lüfer ile Palamut","tekne":false,"tur":"sarki","muzik":{"dosya"},"satirlar":[{"kim","soz","sarki":true,"t":[bas,bit]}]}`. Render: `python3 luferpalamut/fikra.py <json> <out> --sesler <sarki.mp3>`, sonra `python3 luferpalamut/kisa_kes.py <yatay.mp4> 0 <süre> "<Ad>" "<kısa alt satır>" <dikey.mp4> <out>/altyazi.json`.

**Yayına hazırlık:** video main dalında `videos/lufer-palamut/<slug>-dikey.mp4`; JSON videolar dalında. Video url'si: `https://raw.githubusercontent.com/eddybalikapp/eddybalik/main/videos/lufer-palamut/<slug>-dikey.mp4`.

## 7. Yükleme (video başına TAM 1 Zapier çağrısı)
Zapier `execute_zapier_write_action`, selected_api `YouTubeV4CLIAPI`, action `upload_video`, tool_name `youtube_upload_video`, connection_id `020a0baa-b39e-8d72-b12f-51b3871a1dbc`; params: video = url, title, description, tags, privacy_status "public", made_for_kids "false", notify_subscribers "true", default_language "tr", default_audio_language "tr", category_id.
- **Başlık** (bkz. 2): tarif ör. "<Yemek> Tarifi? Sakın Bizi Yemeyun! 🍳 #shorts"; şarkı "<Ad> 🎵🐟 #shorts".
- **Açıklama:** 1-2 cümle merak uyandıran özet + "Aileyle birlikte izlenecek, Karadeniz ağzıyla konuşan balıkların çizgi film macerası." (şarkıda "…balıkların şarkılı macerası. Nakarata sen de eşlik et!") + (tarifte adımların kısa yazılı hali; X mi Y mi'de kaynak ve gerekiyorsa doktor notu) + İKİ SEÇENEKLİ yorum sorusu + şu blok (reklam beyanı zorunlu):
```
🎣 Bu video Tonguç Balıkçılık iş birliğiyle hazırlanmıştır. #reklam #işbirliği #sponsor
Av malzemeleri: LRF, kamış, makine, yem, misina, iğne
🌐 https://www.tongucbalikcilik.com/?utm_source=youtube&utm_medium=video&utm_campaign=luferpalamut
📞 0533 725 29 26
📍 Cumhuriyet Mah., Aşık Veysel Cd. No:51/A, 34290 Küçükçekmece / İstanbul

🔔 Abone ol: @luferpalamut
🧪 Eddy Balık Android uygulamasının test kullanıcısı ol, Google Play'e çıkmasına destek ol: https://play.google.com/apps/testing/com.eddybalik.gunluk

#LüferPalamut #çizgifilm #karadeniz #balık #shorts
```
- **Test daveti (ZORUNLU):** Erdinç 9 Aralık 2026'da istedi: her Lüfer Palamut videosunun açıklamasında yukarıdaki "🧪 Eddy Balık Android uygulamasının test kullanıcısı ol…" satırı bulunur (Play'de yayına çıkana kadar). hazir.json ya da kisalar/kuyruk.json'daki eski kayıtların açıklamasında yoksa yüklemeden ÖNCE "🔔 Abone ol" satırının altına eklenir.
- **Tags:** Lüfer Palamut, lüfer, palamut, çizgi film, shorts, balık, aile, reklam, işbirliği, sponsor, Tonguç Balıkçılık + türe göre (fıkra: karadeniz fıkrası, komik; tarif: balık tarifi, kolay tarif; şarkı: balık şarkısı, çocuk şarkısı; X mi Y mi: balık bilgisi, hangisi) + konuya özel 2-3 tag.
- **category_id:** fıkra ve şarkı "24", tarif "26", X mi Y mi "27".

## 8. Kayıtlar ve kilitler
- `yuklenenler.json` "bolumler": her yüklemede `{tarih, baslik, tur ("fikra"/"tarif"/"sarki"/"bilgi"/"kisa"), dosya, video_id}`. Kanal kontrolü Zapier'le değil bu dosyayla yapılır.
- `hazir.json` "hazirlar": Pazar toplu üretiminin hazırladığı videolar `{tarih, gun, tur, slug, json, video_url, baslik, aciklama, tags, category_id, video_id}`. Günlük görev, tarih == bugün ve video_id null olan kaydı YENİ ÜRETMEDEN aynen yükler (1 çağrı) ve video_id'yi doldurur.
- Erken yükleme (Erdinç 9 Aralık 2026): Erdinç hazır videoları gününden önce yükletirse, yüklenen kayıtlar `hazirlar`dan çıkarılıp `erken_yuklenenler` listesine taşınır (video_id ile) ve `yuklenenler.json`'a yükleme tarihiyle eklenir. Böylece o tarihler boş sayılır ve sonraki Pazar toplu üretimi o günler için yeni bölüm hazırlar. Toplu üretim tekrar kontrolünde `erken_yuklenenler`deki konuları da eski bölüm sayar.
- `kisalar/kuyruk.json` "kisalar": yüklenemeyen ya da kesit videolar; Pazar kesit görevi yükler.
- `rapor/istatistik.json` "anlik": haftalık raporun izlenme anlıkları.
- Kilitler `kilit/` altında: günlük ve Cumartesi `<T>.txt`, Pazar kesiti `kesit-<T>.txt`, toplu üretim `toplu-<T>.txt` (T = İstanbul tarihi). Kilit varsa görev bitirir; yoksa işe başlamadan commit+push eder.

## 9. Zapier kotası, DÖNEM PLANI ve hatalar
- **Gerçek durum (28 Aralık 2026'da Zapier hesabından okundu):** Zapier kullanımı takvim ayının 1'inde değil, her ayın **16'sında** (İstanbul ~02:00) sıfırlanır. 16 Aralık 2026 - 15 Ocak 2027 Pro deneme dönemi (sınır 1000; MCP çağrıları 5 Ocak'a kadar 0 işlem). **16 Ocak 2027'den itibaren ücretsiz plan: dönem başına 100 işlem, MCP çağrısı başına 1.** Erdinç ücretli plana geçmek istemiyor: videolar aşağıdaki plana göre yapılır, kota aşılmaz.
- Zapier'i kullanan otomasyonlar: Lüfer Palamut (seslendirme, Drive, YouTube yükleme, haftalık rapor), Eddy Balık (Pazar toplu seslendirme + Drive, haftalık rapor; yükleme Metricool), Footy Riddle FC (Sal/Per/Cmt YouTube yüklemesi, 1 çağrı; bu dosyaya yazmaz, payı `zapier_ay.py` takvimden hesaplar). Yapay Spor (1 Ocak 2027'den beri her gün 21:47, 1 YouTube yüklemesi; bu dosyaya yazmaz, payını `zapier_ay.py` takvimden hesaplar). "Haftalık Kanal Raporu" Zapier akışı çalışma başına ~9 işlem harcadığı için 28 Aralık 2026'da kapatıldı (iki kanalın haftalık rapor görevleri aynı işi yapıyor).
- **Kota takibi (Erdinç 11 Aralık 2026):** iki kanalın BÜTÜN görevleri ve sohbet oturumları, yaptıkları her Zapier çağrısını (başarılı ya da hatalı) `videolar` dalının kökündeki `zapier_kullanim.json` 'kayitlar' listesine `{tarih (İstanbul), kanal ("luferpalamut"/"eddybalik"/"footyriddle"), gorev, islem (ör. "gemini_tts", "drive_upload", "youtube_upload", "youtube_okuma"), adet}` olarak ekler ve kendi commit'iyle push eder.
- **DÖNEM PLANI (16 Ocak 2027'den itibaren ücretsiz dönem başına, 100 işlem; ayrıntı `zapier_ay.py`).** Deneme döneminde (15 Ocak'a kadar) grup bütçeleri uygulanmaz, yalnızca 850 tavanı vardır.

| Grup | Ne | Bütçe |
|---|---|---|
| lp_yukleme | Lüfer Palamut hazır video yükleme (Pzt/Çar/Cmt, 1 çağrı) | 14 |
| lp_toplu | Lüfer Palamut Pazar toplu üretim (2 çağrı/hafta) | 10 |
| lp_rapor | Lüfer Palamut haftalık rapor (1 çağrı) | 5 |
| eb_toplu | Eddy Balık Pazar toplu üretim (2 çağrı/hafta; yükleme Metricool, Zapier'siz) | 10 |
| eb_rapor | Eddy Balık haftalık rapor (haftada 1 çağrı; 2. çağrı yedekten) | 5 |
| fr_yukleme | Footy Riddle FC yüklemesi (Sal/Per/Cmt, 1 çağrı) | 14 |
| ys_yukleme | Yapay Spor günlük yükleme (her gün, 1 çağrı) | 31 |
| yedek | hazır video yoksa tekli üretim, şarkı, sohbetle istenen özel işler, 429 yedeği | 7 |

Toplam 96; 4 işlem güvenlik payı. (Erdinç 1 Ocak 2027: yedek 27'den 7'ye indi, Yapay Spor eklendi. Düzenli videoların sayısı değişmez; yalnızca ek işler azalır.)
- **ÇAĞRIDAN ÖNCE KONTROL (zorunlu):** her Zapier çağrısından önce depo kökünde `python3 zapier_ay.py <grup> <adet>` çalıştır. `IZIN_YOK` çıkarsa o çağrıyı YAPMA. Kurallar: grup bütçesi dolarsa fazlası 'yedek'ten düşer; dönem toplamı 90'ı geçecekse yeni üretim (seslendirme/Drive) yok; 98'i geçecekse yükleme de yok (hazır video bekler, yeni dönemde (16'sında) yüklenir). Kayıtta 'grup' alanı yazmak serbesttir; yazılmazsa görev adından anlaşılır ("toplu", "rapor", "kesit" kelimeleri ve youtube_upload).
- **Hazır video yoksa:** günlük/Cumartesi görevi tekli üretimi (3 işlem) yalnızca `python3 zapier_ay.py yedek 3` IZIN_VAR derse yapar; yoksa o gün video yüklemez, "aylık plan: bugün yeni üretim yok" diye bildirir. Eddy Balık kuyruk boşsa üretimi (2 işlem) aynı şekilde `yedek 2` ile sorar.
- **Sohbet işleri:** Erdinç'in sohbette istediği ek videolar (Balık Okulu, ders vb.) 'yedek'ten düşer; yedek yetmiyorsa iş yapılmadan önce Erdinç'e kalan bütçe söylenir.
- Tipik maliyet: hazır video yükleme 1; tek bölüm üretim + yükleme 3; şarkı 4; toplu üretim 2 (+1 yedek Gemini).
- "throttled" ya da başka hata: TEKRAR DENEME. Üretilmiş video varsa commit et ve `kisalar/kuyruk.json`'a `{dosya, video_url, baslik, aciklama, tags, category_id, video_id: null}` olarak ekle (Pazar kesiti yükler); bildir ve bitir.

## 10. Bildirim
Her görev sonunda PushNotification (`<routine_summary>`; ilk cümle en önemli bilgi): tür, bölüm adı, karakterler, süre, hazır videodan mı yeni üretimden mi, `https://www.youtube.com/shorts/VIDEO_ID` linki ya da kuyruğa eklendiyse bu, varsa hatalar ve harcanan Zapier işlemi.

## 11. Eddy'nin Balık Okulu (Erdinç 11 Aralık 2026)
Erdinç'in isteğiyle bu kanalda eğitici bir seri de var: balıkçı Eddy (öğretmen) + Palamut (Karadeniz ağzıyla öğrenci). En fazla 3 dk, dikey; 2. maddedeki 35 sn sınırı bu seri için geçerli değil. Motor `tools/make_okul.py`, senaryolar `specs/okul/okul-NN-<slug>.json`, sesler: Eddy = Gemini Charon, Palamut = Gemini Puck (karakter başına ayrı kayıt). yuklenenler.json'da tur "okul". Yayınlananlar: 1 takım ve misina, 2 düğümler, 3 yemli av.
