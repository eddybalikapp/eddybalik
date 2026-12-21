# Olta Ustası

Oltayla balık tutma oyunu. Oyuncu bir balıkçı seçer, LRF, spin, surf, çapari ya da jig takımıyla liman, kayalık, kumsal veya açık denizde avlanır. Zehirli ve yenmeyen balıkları (trakonya, iskorpit, aslan balığı, iğneli vatoz, balon balığı) tanıtır. Capacitor ile Android.

- Paket adı: `com.oltaustasi.app`
- Oyunun kendisi: `www/index.html` ve `www/oyun.js` (bütün resimler kodla çizilir, sesler telefonda üretilir)
- `src/kopru.js`: telefon köprüsü (kayıt, geri tuşu, arka plana geçince duraklatma)
- Yazı tipleri (Baloo 2, Nunito, SIL OFL) `www/` içinde; oyun internetsiz çalışır, internet izni yoktur
- `npm run hazirla`: köprüyü paketler ve Android projesine kopyalar
- `python3 araclar/varliklar.py --ekran`: simgeleri, açılış ekranlarını, mağaza görsellerini ve ekran görüntülerini üretir
- `olta-ustasi` dalına her gönderimde GitHub Actions derler ve emülatörde dener; çıktılar `olta-ustasi-cikti` dalındadır
- .aab imzasız çıkar. İmza anahtarı bu depoya **asla** konmaz (depo herkese açık)
- Reklam: bu sürümde yok. AdMob eklenince gizlilik politikası ve veri güvenliği formu güncellenecek
- Mağaza metinleri ve yükleme rehberi: `magaza/google-play.md`
