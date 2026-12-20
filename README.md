# Eddy ve Sevimli Zombiler
Çocuklar için telefon oyunu. Köye gelen sevimli zombilere Eddy şifalı balık atar, zombiler "Hapşu!" deyip iyileşir. Tek kod (`src/`, `www/`), Capacitor ile Android ve iPhone.

- Paket adı: `com.eddybalik.zombi`
- 30 bölüm, 3 dünya (Sahil Köyü, Mısır Tarlası, Ay Işığı Gölü), her 5. bölümde Kral Zombi
- 6 zombi türü, 5 bonus (Üçlü Balık, Süper Hız, Dondurma, Kalp, Altın), 2 tuzak (Balık Ağı, Yapışkan Bal), dükkânda 4 geliştirme
- Bütün resimler kodla çizilir (`src/ciz.js`), sesler telefonda üretilir (`src/ses.js`). Dışarıdan alınmış resim, müzik ya da karakter yoktur.
- Reklam: Android'de AdMob, çocuklara yönelik ayarlarla (`src/reklam.js`). Kimlikler `src/reklam-kimlik.js` ve `android/app/src/main/AndroidManifest.xml` içinde. Şu an Google'ın deneme kimlikleri var. iPhone sürümünde reklam yok.
- `npm run hazirla`: kodu paketler ve Android/iOS projelerine kopyalar
- `node test/mantik.js`: 30 bölümü otomatik oyuncuyla oynatır, zorluğu ölçer
- `node test/ekran.js`: bütün ekranları resme çizer, düğmeleri dener
- `node araclar/varliklar.js`: simgeleri, açılış ekranlarını ve mağaza görsellerini üretir
- `zombi-oyunu` dalına her gönderimde GitHub Actions derler ve emülatörde dener; çıktılar `zombi-oyunu-cikti` dalındadır
- .aab imzasız çıkar. İmza anahtarı bu depoya **asla** konmaz (depo herkese açık)
- Mağaza metinleri ve yükleme rehberi: `magaza/`
