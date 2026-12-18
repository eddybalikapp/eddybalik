package com.balikciyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.core.content.FileProvider;
import java.io.File;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** "Arabam ne diyor?": ekranın fotoğrafını Türkçeye çevirir, sözlükte arar. */
final class CevirEkrani extends Arayuz {
    static final int KAMERA = 2, GALERI = 3;

    private final List<Veri.Terim> sozluk;
    private final ExecutorService is = Executors.newSingleThreadExecutor();
    private final Handler ana = new Handler(Looper.getMainLooper());
    private LinearLayout dil, sonuc, liste;
    private boolean kapandi;
    private int sira;

    CevirEkrani(Activity a) { super(a); sozluk = Veri.sozluk(a); }

    void kapat() { kapandi = true; is.shutdownNow(); }

    private boolean almanca() { return a.getSharedPreferences("yol", 0).getBoolean("almanca", false); }
    private void almanca(boolean v) { a.getSharedPreferences("yol", 0).edit().putBoolean("almanca", v).apply(); dilCiz(); }

    View kur() {
        LinearLayout k = sayfa("Arabam ne diyor?");
        k.addView(yazi("Araba park hâlindeyken ekranın fotoğrafını çek, Türkçesini göstereyim.", 17, Color.WHITE, false), genis(0, 14));
        k.addView(yazi("Arabanın dili", 16, Color.WHITE, true), genis(0, 6));
        dil = dikey();
        k.addView(dil, genis(0, 12));
        dilCiz();
        TextView cek = dugme("Fotoğraf çek", SARI, YAZI, 22);
        cek.setMinHeight(dp(76));
        cek.setOnClickListener(v -> cek());
        k.addView(cek, genis(0, 10));
        TextView sec = dugme("Galeriden seç", KOYU, Color.WHITE, 18);
        sec.setBackground(basilir(KOYU, 14, 2));
        sec.setOnClickListener(v -> sec());
        k.addView(sec, genis(0, 18));
        sonuc = dikey();
        k.addView(sonuc, genis(0, 0));

        k.addView(baslik("Sözlükte ara", 22), genis(8, 10));
        EditText ara = giris("Ekranda yazanı yaz: Settings");
        ara.setBackground(kutu(Color.WHITE, 12, 0));
        ara.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int x, int y, int z) {}
            @Override public void onTextChanged(CharSequence s, int x, int y, int z) {}
            @Override public void afterTextChanged(Editable e) { listele(e.toString()); }
        });
        k.addView(ara, genis(0, 12));
        liste = dikey();
        k.addView(liste, genis(0, 0));
        listele("");
        return k;
    }

    private void dilCiz() {
        dil.removeAllViews();
        dil.addView(ikili("İngilizce", "Almanca", almanca(), () -> almanca(false), () -> almanca(true)), genis(0, 0));
    }

    private void listele(String aranan) {
        liste.removeAllViews();
        String s = Veri.sade(aranan);
        int n = 0;
        for (Veri.Terim t : sozluk) {
            if (s.isEmpty() ? t.seviye != Veri.DUR : !(t.en.contains(s) || t.de.contains(s) || Veri.sade(t.tr).contains(s))) continue;
            if (n++ == 12) break;
            liste.addView(kart(t.tr, t.en + "  /  " + t.de, t.aciklama, t.seviye), genis(0, 10));
        }
        if (n == 0) liste.addView(yazi("Sözlükte yok. Fotoğrafını çekersen çevirmeyi denerim.", 17, Color.WHITE, false));
    }

    private File foto() { return new File(new File(a.getCacheDir(), "foto"), "ekran.jpg"); }

    private void cek() {
        if (!Pro.acik(a)) { Pro.teklif(a, "Ekran fotoğrafını çevirmek Pro'da. Aşağıdaki sözlük ücretsiz."); return; }
        File f = foto();
        f.getParentFile().mkdirs();
        f.delete();
        Uri u = FileProvider.getUriForFile(a, a.getPackageName() + ".dosya", f);
        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u)
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try { a.startActivityForResult(i, KAMERA); } catch (ActivityNotFoundException e) { bilgi("Telefonda kamera uygulaması bulunamadı."); }
    }

    private void sec() {
        if (!Pro.acik(a)) { Pro.teklif(a, "Ekran fotoğrafını çevirmek Pro'da. Aşağıdaki sözlük ücretsiz."); return; }
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
        try { a.startActivityForResult(i, GALERI); } catch (ActivityNotFoundException e) { bilgi("Telefonda galeri bulunamadı."); }
    }

    void geldi(int kod, Intent veri) {
        Uri u = kod == KAMERA ? Uri.fromFile(foto()) : veri == null ? null : veri.getData();
        if (u != null) hazirla(u);
    }

    /** Çeviri dosyası yoksa önce indirme izni sorar. */
    private void hazirla(Uri u) {
        boolean de = almanca();
        int no = ++sira;
        bekle("Fotoğraf okunuyor…");
        calistir(no, () -> {
            Bitmap b = Cevirici.resim(a, u);
            List<String> yazilar = Cevirici.oku(b, sozluk);
            boolean hazir = Cevirici.hazir(de);
            ana(no, () -> {
                if (yazilar.isEmpty()) { hata(b, "Fotoğrafta yazı bulamadım. Biraz yaklaş, ekranın parlamadığı bir açıdan tekrar çek."); return; }
                if (hazir) { cevir(no, b, yazilar, de); return; }
                new AlertDialog.Builder(a).setTitle("Çeviri dosyası gerekiyor")
                    .setMessage("Bir kez, yaklaşık " + (de ? "60" : "30") + " MB dosya inecek. Sonra çeviri internetsiz de çalışır. Wi-Fi'a bağlıysan daha iyi olur.")
                    .setPositiveButton("İndir", (d, w) -> indir(no, b, yazilar, de))
                    .setNegativeButton("Vazgeç", (d, w) -> hata(b, "Çeviri dosyası inmeden fotoğraf çevrilemiyor. Aşağıdaki sözlük yine çalışır."))
                    .setCancelable(false).show();
            });
        });
    }

    private void indir(int no, Bitmap b, List<String> yazilar, boolean de) {
        bekle("Çeviri dosyası iniyor, birkaç dakika sürebilir…");
        is.execute(() -> {
            try {
                Cevirici.indir(de);
                ana(no, () -> cevir(no, b, yazilar, de));
            } catch (Exception e) {
                ana(no, () -> hata(b, "Çeviri dosyası inemedi. İnterneti kontrol edip tekrar dene."));
            }
        });
    }

    private void cevir(int no, Bitmap b, List<String> yazilar, boolean de) {
        bekle("Türkçeye çevriliyor…");
        calistir(no, () -> {
            List<Cevirici.Sonuc> l = Cevirici.cevir(yazilar, de, sozluk);
            ana(no, () -> {
                sonuc.removeAllViews();
                sonuc.addView(baslik("Türkçesi", 22), genis(0, 10));
                resim(b);
                for (Cevirici.Sonuc s : l) sonuc.addView(kart(s.tr, s.asil, s.aciklama, s.seviye), genis(0, 10));
                sonuc.addView(yazi("Çeviri: Google Translate. Otomatik çeviri hata yapabilir. Emin olmadığın uyarıda güvenli yerde dur ve servise sor.", 15, Color.WHITE, false), genis(0, 18));
            });
        });
    }

    private interface Is { void yap() throws Exception; }

    private void calistir(int no, Is i) {
        is.execute(() -> {
            try { i.yap(); } catch (Exception | OutOfMemoryError e) {
                ana(no, () -> hata(null, "Fotoğraf çevrilemedi. Tekrar dene."));
            }
        });
    }

    /** Ekran kapanmadıysa ve daha yeni bir fotoğraf gelmediyse çalıştırır. */
    private void ana(int no, Runnable r) { ana.post(() -> { if (!kapandi && no == sira) r.run(); }); }

    private void bekle(String s) {
        sonuc.removeAllViews();
        sonuc.addView(new ProgressBar(a), genis(0, 6));
        TextView t = yazi(s, 17, Color.WHITE, true);
        t.setGravity(android.view.Gravity.CENTER);
        sonuc.addView(t, genis(0, 18));
    }

    private void hata(Bitmap b, String s) {
        sonuc.removeAllViews();
        if (b != null) resim(b);
        sonuc.addView(kart(s, "", "", 0), genis(0, 18));
    }

    private void resim(Bitmap b) {
        ImageView i = new ImageView(a);
        i.setAdjustViewBounds(true);
        i.setMaxHeight(dp(220));
        i.setImageBitmap(b);
        i.setContentDescription("Çektiğin fotoğraf");
        sonuc.addView(i, genis(0, 12));
    }
}
