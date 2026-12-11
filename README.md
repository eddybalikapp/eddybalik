# Maç Analiz: Skor Tahmin

Süper Lig ve Avrupa'nın 5 büyük ligi için istatistik modeliyle maç tahmini yapan Android uygulaması.

- `scripts/` — günlük veri güncelleme ve Dixon-Coles tahmin modeli (Python)
- `data/app.json` — uygulamanın okuduğu tahmin dosyası (her gün otomatik güncellenir)
- `app/` — Android uygulaması (Kotlin, Jetpack Compose, AdMob)

Zamanlama, `main` dalındaki `.github/workflows/mac-tahmin-veri.yml` dosyasından çalışır.
Uygulama dosyası (.aab), bu dala her kod değişikliği gönderildiğinde **Actions > Uygulamayı derle** altında üretilir.
