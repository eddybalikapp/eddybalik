# Lüfer ile Palamut — macera serisi (@luferpalamut)
> 10 Aralık 2026: kanal YALNIZCA dikey Shorts yayınlar (KURALLAR 2). Aşağıdaki yatay macera sistemi (macera.py, seslendir.py) emekli; yeni video için kullanılmaz.

Erdinç'in kararı (5 Aralık 2026): Lüfer ve Palamut iki çizgi kahraman; her bölüm bir macera (ör. büyük balıktan kaçış).
- Ses (5 Aralık akşamı güncel karar): Erdinç'in KENDİ sesi. Replikleri tek kayıtta, aralarında 2 sn susarak okur; kayit.py kaydı böler ve karaktere göre perde verir (Palamut 1.35 ince, Lüfer 0.88 kalın, balıkçı 0.80, avcı 0.72). Kayıt yoksa espeak yedek olarak kalır.
- Karakter kadrosu ve her karakterin ses ayarı: karakterler.md (7 Aralık: Tosun Dayı (ton balığı) dahil 7 yeni karakter; herkesin sesi Erdinç kaydından farklı farklı türetilir, kayit.py SES).
- Konuşma: Laz / Karadeniz aksanı, komik. Erdinç'in örnekleri: "Haçan uyda nasılsın?", "Uy uşağım iyi misin?", "Ula Palamut ne diyorsun?", "Ben Lüfer."
- Yeni macera: python3 luferpalamut/macera.py luferpalamut/bolumler/<bolum>.json /tmp/out --kayit <kayit.aac>  (önce --kare ile kareleri kontrol et). Kayıttaki parça sayısı konuşan beat sayısına eşit olmalı, değilse KAYIT_SAYI_TUTMADI hatası verir.
- Hazır bölüme ses: python3 luferpalamut/seslendir.py <video.mp4> <kayit.aac> luferpalamut/zamanlar/bolum-N.json <cikti.mp4>
- Karakterler: macera.py sadece lufer / palamut / avci çizer (balıkçı sahnesi yok).

## Yeni sistem (7 Aralık 2026): dikey kısa bölüm, genişletilmiş kadro, Gemini + karakter sesleri
- Kadro ve sesler: karakterler.md. Çizimler: kadro.py (önizleme: `python3 luferpalamut/kadro.py kadro.png`).
- Ses (ücretsiz, Erdinç okumaz): bütün replikler TEK Gemini çağrısında (Zapier Google AI Studio "Generate Audio", gemini-3.8-flash-tts, ses Fenrir; prompt'a yalnızca replikler, aralarında boş satır) → Zapier Drive "Upload File" ("Lüfer Palamut sesler" klasörü) → Claude Drive connector download_file_content (diske kaydeder) → `python3 luferpalamut/bol_tek.py <json> <ham.wav> <klasor>` (böler + kayit.karakter efektleri; <klasor>/ses/NN.wav).
- Video: `python3 luferpalamut/kisa_bolum.py <json> <out> --sesler <klasor>/ses [--kare]` → 1080x1920, dudak senkronu, başlık/bitiş kartı, fon müziği. Sahne: JSON olayları (`<kim>_gir`, `<kim>_cik`, `saklan`, `rahat`, `golge`, `hamsi_kac`), isteğe bağlı `"kadro": {kim: [x, y, yön, ölçek]}` ile yerleşim. Özel sahne gerekiyorsa KOREO sözlüğüne fonksiyon eklenir (örnek: koreo_tosun).
- Örnek: fikralar/fikra-05-tosun-dayi.json (Zapier maliyeti: 2 işlem).
- TOPLU ÜRETİM (9 Aralık 2026): haftanın konuşmalı bölümlerinin TÜM replikleri tek Gemini çağrısında okunur, tek Drive yüklemesiyle alınır ve `python3 luferpalamut/bol_toplu.py <ham.wav> <klasor> <b1.json> <b2.json> ...` ile bölünür (her bölüm <klasor>/<slug>/ses). Test: 3 bölüm / 40 replik / 157 sn tek kayıtta doğru bölündü. Hazır videolar luferpalamut/hazir.json'a yazılır; günlük görev yalnızca yükler. Bölme: Gemini replik arasına ~1 sn boşluk koyar; bol_tek.sec önce tam N-1 uzun boşluk arar, bulamazsa DP'ye düşer.
