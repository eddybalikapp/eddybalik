package com.balikciyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.speech.RecognizerIntent;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.IOException;
import java.util.ArrayList;
import org.json.JSONException;

/** Kolay yol: adres yaz, kayıtlı yere git, yakındakini ara. */
final class YolEkrani extends Arayuz {
    static final int SES = 1, YEDEK = 4, YUKLE = 5;
    private static final String YANDEX = "ru.yandex.yandexnavi", GOOGLE = "com.google.android.apps.maps";

    private final SharedPreferences kayit;
    private final Yerler yerler;
    private LinearLayout yerKutusu, sonKutusu;
    private EditText adres;
    private TextView harita;

    YolEkrani(Activity a) {
        super(a);
        kayit = a.getSharedPreferences("yol", Activity.MODE_PRIVATE);
        yerler = new Yerler(kayit);
    }

    View kur() {
        LinearLayout kok = sayfa("Nereye gidiyoruz?");
        LinearLayout ust = yatay();
        adres = giris("Adres veya yer adı yaz");
        adres.setId(R.id.adres);
        adres.setImeOptions(EditorInfo.IME_ACTION_GO);
        adres.setOnEditorActionListener((v, i, e) -> { git(); return true; });
        adres.setBackground(kutu(Color.WHITE, 12, 0));
        ust.addView(adres, new LinearLayout.LayoutParams(0, dp(60), 1));
        ImageButton mik = new ImageButton(a);
        mik.setImageResource(R.drawable.i_mik);
        mik.setContentDescription("Sesle söyle");
        mik.setBackground(basilir(KOYU, 12, 2));
        mik.setOnClickListener(v -> dinle());
        LinearLayout.LayoutParams mp = new LinearLayout.LayoutParams(dp(60), dp(60));
        mp.setMarginStart(dp(8));
        ust.addView(mik, mp);
        kok.addView(ust, genis(0, 8));

        TextView git = dugme("Git", SARI, YAZI, 22);
        git.setOnClickListener(v -> git());
        kok.addView(git, genis(0, 18));

        sonKutusu = dikey();
        kok.addView(sonKutusu, genis(0, 0));
        yerKutusu = dikey();
        kok.addView(yerKutusu, genis(0, 0));
        TextView ekle = dugme("Yeni yer ekle", MAVI, Color.WHITE, 18);
        ekle.setBackground(basilir(MAVI, 16, 2));
        ekle.setOnClickListener(v -> duzenle(-1));
        kok.addView(ekle, genis(0, 26));

        kok.addView(baslik("En yakın", 22), genis(0, 12));
        Object[][] y = {
            {"Benzinlik", "benzin istasyonu", R.drawable.i_benzin}, {"Otopark", "otopark", R.drawable.i_otopark},
            {"Lokanta", "lokanta", R.drawable.i_lokanta}, {"Eczane", "eczane", R.drawable.i_eczane},
            {"Hastane", "hastane", R.drawable.i_hastane}, {"Oto tamirci", "oto tamirci", R.drawable.i_tamirci},
            {"Bankamatik", "ATM", R.drawable.i_atm}, {"Market", "market", R.drawable.i_market}};
        for (int i = 0; i < y.length; i += 2) {
            LinearLayout s = yatay();
            s.addView(yakinDugme(y[i]), yarim(0));
            s.addView(yakinDugme(y[i + 1]), yarim(12));
            kok.addView(s, genis(0, 12));
        }

        harita = dugme("", KOYU, Color.WHITE, 17);
        harita.setOnClickListener(v -> haritaSec());
        kok.addView(harita, genis(14, 12));
        haritaYaz();
        kok.addView(yazi("Adresi araba dururken seç. Adreslerin yalnızca bu telefonda kayıtlı kalır.", 15, Color.WHITE, false), genis(0, 0));

        kok.addView(baslik("Kayıtlarını yedekle", 22), genis(26, 6));
        kok.addView(yazi("Telefon değiştirirsen veya uygulamayı silersen adreslerin ve meraların kaybolmasın.", 15, Color.WHITE, false), genis(0, 10));
        LinearLayout yd = yatay();
        TextView al = dugme("Yedekle", KOYU, Color.WHITE, 17), ver = dugme("Geri yükle", KOYU, Color.WHITE, 17);
        al.setOnClickListener(v -> { if (!Pro.acik(a)) { Pro.teklif(a, "Yedekleme Pro'da."); return; } dosya(new Intent(Intent.ACTION_CREATE_DOCUMENT).putExtra(Intent.EXTRA_TITLE, "balikci-yolu-yedek.json"), YEDEK); });
        ver.setOnClickListener(v -> { if (!Pro.acik(a)) { Pro.teklif(a, "Geri yükleme Pro'da."); return; } new AlertDialog.Builder(a).setTitle("Geri yükle")
            .setMessage("Yedekteki adresler ve meralar, şu anki kayıtlarının yerine geçer.")
            .setPositiveButton("Dosyayı seç", (d, w) -> dosya(new Intent(Intent.ACTION_OPEN_DOCUMENT), YUKLE)).setNegativeButton("Vazgeç", null).show(); });
        yd.addView(al, yarim(0));
        yd.addView(ver, yarim(8));
        kok.addView(yd, genis(0, 0));
        kok.addView(Pro.kutu(a), genis(0, 0));
        ciz();
        return kok;
    }

    /** Ana ekrandaki düğmeden gelir. */
    void eveGit() {
        String ev = yerler.liste.get(0).adres;
        if (ev.isEmpty()) duzenle(0); else yol(ev);
    }

    private void dosya(Intent i, int kod) {
        try {
            a.startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE).setType(kod == YEDEK ? "application/json" : "*/*"), kod);
        } catch (ActivityNotFoundException e) {
            bilgi("Telefonda dosya seçici bulunamadı.");
        }
    }

    void yedek(int kod, Uri u) {
        try {
            if (kod == YEDEK) { Yedek.yaz(a, u); bilgi("Yedek kaydedildi."); }
            else { Yedek.oku(a, u); bilgi("Kayıtların geri yüklendi."); a.recreate(); }
        } catch (IOException | JSONException | RuntimeException e) {
            bilgi(kod == YEDEK ? "Yedek kaydedilemedi." : "Bu dosya Balıkçı Yolu yedeği değil. Kayıtların değişmedi.");
        }
    }

    /** WhatsApp veya haritadan "Paylaş" ile gelen yazıdan adresi çıkarır. */
    static String adresi(String s) {
        return s == null ? "" : s.replaceAll("https?://\\S+", " ").replaceAll("\\s*\\n\\s*", ", ").replaceAll("\\s+", " ").replaceAll("^[\\s,]+|[\\s,]+$", "");
    }

    void paylasildi(String s) {
        String y = adresi(s);
        if (!y.isEmpty()) {
            adres.setText(y.length() > 200 ? y.substring(0, 200) : y);
            bilgi("Adres geldi. Doğruysa Git düğmesine bas.");
            return;
        }
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("https://(maps\\.app\\.goo\\.gl|goo\\.gl/maps|(www\\.)?google\\.com(\\.tr)?/maps|maps\\.google\\.com|yandex\\.com(\\.tr)?/(maps|harita))\\S*").matcher(s == null ? "" : s);
        if (!m.find() || !ac(Uri.parse(m.group()), null)) bilgi("Paylaşılan yazıda adres bulamadım.");
    }

    // ---- yol ve arama ----

    private void git() {
        String hedef = adres.getText().toString().trim();
        if (hedef.isEmpty()) {
            bilgi("Önce gideceğin yeri yaz.");
            adres.requestFocus();
        } else {
            yerler.sonEkle(hedef);
            ciz();
            yol(hedef);
        }
    }

    private boolean yandex() { return kayit.getBoolean("yandex", false); }

    void yol(String a) {
        double[] k = MeraEkrani.konum(a);
        if (yandex() && ac(k == null ? Baglanti.yandexAra(a) : Baglanti.yandexYol(k), YANDEX)) return;
        if (ac(Baglanti.googleYol(a), GOOGLE) || ac(Baglanti.webYol(a), null)) return;
        bilgi("Telefonda harita uygulaması bulunamadı.");
    }

    void ara(String ne) {
        if (yandex() && ac(Baglanti.yandexAra(ne), YANDEX)) return;
        if (ac(Baglanti.googleAra(ne), GOOGLE) || ac(Baglanti.webAra(ne), null)) return;
        bilgi("Telefonda harita uygulaması bulunamadı.");
    }

    private boolean ac(Uri u, String paket) {
        try {
            a.startActivity(new Intent(Intent.ACTION_VIEW, u).setPackage(paket));
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    private void dinle() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR")
            .putExtra(RecognizerIntent.EXTRA_PROMPT, "Nereye gideceğini söyle");
        try {
            a.startActivityForResult(i, SES);
        } catch (ActivityNotFoundException e) {
            bilgi("Bu telefonda sesle yazma yok. Adresi elle yaz.");
        }
    }

    void sesGeldi(Intent veri) {
        ArrayList<String> s = veri.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (s != null && !s.isEmpty()) {
            adres.setText(s.get(0));
            adres.setSelection(adres.length());
            bilgi("Doğruysa Git düğmesine bas.");
        }
    }

    private void haritaYaz() {
        harita.setText(yandex() ? "Harita: Yandex Navigasyon" : "Harita: Google Haritalar");
    }

    private void haritaSec() {
        new AlertDialog.Builder(a).setTitle("Hangi harita açılsın?")
            .setSingleChoiceItems(new String[] {"Google Haritalar", "Yandex Navigasyon"}, yandex() ? 1 : 0, (d, n) -> {
                kayit.edit().putBoolean("yandex", n == 1).apply();
                haritaYaz();
                d.dismiss();
            }).setNegativeButton("Vazgeç", null).show();
    }

    // ---- kayıtlı yerler ----

    private void ciz() {
        sonKutusu.removeAllViews();
        if (!yerler.son.isEmpty()) {
            sonKutusu.addView(baslik("Son gidilenler", 18), genis(0, 8));
            for (String s : yerler.son) {
                TextView t = yazi(s, 17, Color.WHITE, true);
                t.setGravity(Gravity.CENTER_VERTICAL);
                t.setMinHeight(dp(50));
                t.setPadding(dp(14), dp(8), dp(14), dp(8));
                t.setBackground(basilir(KOYU, 12, 0));
                t.setOnClickListener(v -> yol(s));
                sonKutusu.addView(t, genis(0, 8));
            }
            TextView sil = yazi("Listeyi temizle", 15, SARI, true);
            sil.setGravity(Gravity.CENTER_VERTICAL);
            sil.setMinHeight(dp(48));
            sil.setOnClickListener(v -> { yerler.sonTemizle(); ciz(); });
            sonKutusu.addView(sil, genis(0, 8));
        }
        yerKutusu.removeAllViews();
        for (int n = 0; n < yerler.liste.size(); n++) {
            final int i = n;
            final Yerler.Yer y = yerler.liste.get(i);
            boolean bos = y.adres.isEmpty();
            LinearLayout satir = yatay();
            satir.setBackground(kutu(KOYU, 16, 3));
            satir.setPadding(dp(3), dp(3), dp(3), dp(3));

            LinearLayout sol = yatay();
            sol.setGravity(Gravity.CENTER_VERTICAL);
            sol.setMinimumHeight(dp(90));
            sol.setPadding(dp(14), dp(10), dp(10), dp(10));
            sol.setBackground(basilir(KOYU, 13, 0));
            TextView ikon = new TextView(a);
            ikon.setBackgroundResource(i == 0 ? R.drawable.i_ev : i == 1 ? R.drawable.i_is : R.drawable.i_yer);
            ikon.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            sol.addView(ikon, new LinearLayout.LayoutParams(dp(44), dp(44)));
            LinearLayout m = dikey();
            m.addView(yazi(y.ad, 25, Color.WHITE, true));
            m.addView(yazi(bos ? "Adresi kaydetmek için dokun" : y.adres, 15, Color.WHITE, false));
            LinearLayout.LayoutParams ml = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1);
            ml.setMarginStart(dp(14));
            sol.addView(m, ml);
            sol.setOnClickListener(v -> { if (bos) duzenle(i); else yol(y.adres); });
            satir.addView(sol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1));

            if (!bos) {
                TextView d = yazi("Değiştir", 15, Color.WHITE, true);
                d.setGravity(Gravity.CENTER);
                d.setContentDescription(y.ad + " adresini değiştir");
                d.setBackground(basilir(MAVI, 13, 0));
                d.setOnClickListener(v -> duzenle(i));
                satir.addView(d, new LinearLayout.LayoutParams(dp(92), ViewGroup.LayoutParams.MATCH_PARENT));
            }
            yerKutusu.addView(satir, genis(0, 12));
        }
    }

    /** i = -1 yeni yer ekler. */
    private void duzenle(int i) {
        boolean sabit = i >= 0 && Yerler.sabit(i);
        Yerler.Yer y = i >= 0 ? yerler.liste.get(i) : null;
        LinearLayout k = dikey();
        k.setPadding(dp(22), dp(10), dp(22), 0);
        EditText ad = giris("Adı (örneğin: Annem)"), ar = giris("Adres: sokak, numara, ilçe, il");
        if (y != null) { ad.setText(y.ad); ar.setText(y.adres); }
        if (!sabit) k.addView(ad, genis(0, 8));
        k.addView(ar, genis(0, 0));
        AlertDialog.Builder b = new AlertDialog.Builder(a)
            .setTitle(i == 0 ? "Evinin adresi" : i == 1 ? "İş yerinin adresi" : i < 0 ? "Yeni yer ekle" : "Yeri değiştir")
            .setView(k).setPositiveButton("Kaydet", null).setNegativeButton("Vazgeç", null);
        if (y != null && !y.adres.isEmpty()) b.setNeutralButton("Sil", (d, w) -> { yerler.sil(i); ciz(); bilgi("Silindi."); });
        AlertDialog d = b.create();
        d.show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String isim = ad.getText().toString().trim(), r = ar.getText().toString().trim();
            if (!sabit && isim.isEmpty()) { ad.setError("Yerin adını yaz"); ad.requestFocus(); return; }
            if (r.isEmpty()) { ar.setError("Adresi yaz"); ar.requestFocus(); return; }
            if (y == null) yerler.liste.add(new Yerler.Yer(isim, r));
            else { if (!sabit) y.ad = isim; y.adres = r; }
            yerler.yaz();
            ciz();
            d.dismiss();
            bilgi("Kaydedildi.");
        });
    }

    private View yakinDugme(Object[] o) {
        TextView t = dugme((String) o[0], Color.WHITE, YAZI, 19);
        t.setMinHeight(dp(104));
        Drawable d = a.getDrawable((int) o[2]).mutate();
        d.setTint(MAVI);
        t.setCompoundDrawablesRelativeWithIntrinsicBounds(null, d, null, null);
        t.setCompoundDrawablePadding(dp(6));
        t.setPadding(dp(8), dp(12), dp(8), dp(10));
        t.setOnClickListener(v -> ara((String) o[1]));
        return t;
    }
}
