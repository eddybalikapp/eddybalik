# Lüfer ile Palamut — macera serisi (@luferpalamut)
Erdinç'in kararı (5 Aralık 2026): Lüfer ve Palamut iki çizgi kahraman; her bölüm bir macera (ör. büyük balıktan kaçış).
- Ses (5 Aralık akşamı güncel karar): Erdinç'in KENDİ sesi. Replikleri tek kayıtta, aralarında 2 sn susarak okur; kayit.py kaydı böler ve karaktere göre perde verir (Palamut 1.35 ince, Lüfer 0.88 kalın, balıkçı 0.80, avcı 0.72). Kayıt yoksa espeak yedek olarak kalır.
- Karakter kadrosu ve her karakterin ses ayarı: karakterler.md (7 Aralık: Tosun Dayı (ton balığı) dahil 7 yeni karakter; herkesin sesi Erdinç kaydından farklı farklı türetilir, kayit.py SES).
- Konuşma: Laz / Karadeniz aksanı, komik. Erdinç'in örnekleri: "Haçan uyda nasılsın?", "Uy uşağım iyi misin?", "Ula Palamut ne diyorsun?", "Ben Lüfer."
- Yeni macera: python3 luferpalamut/macera.py luferpalamut/bolumler/<bolum>.json /tmp/out --kayit <kayit.aac>  (önce --kare ile kareleri kontrol et). Kayıttaki parça sayısı konuşan beat sayısına eşit olmalı, değilse KAYIT_SAYI_TUTMADI hatası verir.
- Hazır bölüme ses: python3 luferpalamut/seslendir.py <video.mp4> <kayit.aac> luferpalamut/zamanlar/bolum-N.json <cikti.mp4>
- Karakterler: macera.py sadece lufer / palamut / avci çizer (balıkçı sahnesi yok).
