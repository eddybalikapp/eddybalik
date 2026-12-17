package com.turkunyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private static final int MAVI = 0xFF0A4DA3, KOYU = 0xFF073A7D, SARI = 0xFFFFD21F, YAZI = 0xFF0B1A2E;
    private static final int SES = 1;
    private static final String YANDEX = "ru.yandex.yandexnavi", GOOGLE = "com.google.android.apps.maps";

    private SharedPreferences kayit;
    private Yerler yerler;
    private LinearLayout yerKutusu;
    private EditText adres;
    private TextView harita;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        kayit = getSharedPreferences("yol", MODE_PRIVATE);
        yerler = new Yerler(kayit);

        LinearLayout kok = dikey();
        kok.setPadding(dp(16), dp(16), dp(16), dp(32));
        TextView baslik = yazi("Nereye gidiyoruz?", 30, Color.WHITE, true);
        if (Build.VERSION.SDK_INT >= 28) baslik.setAccessibilityHeading(true);
        kok.addView(baslik, genis(0, 14));

        LinearLayout ust = yatay();
        adres = giris("Adres veya yer adı yaz");
        adres.setId(R.id.adres);
        adres.setImeOptions(EditorInfo.IME_ACTION_GO);
        adres.setOnEditorActionListener((v, i, e) -> { git(); return true; });
        adres.setBackground(kutu(Color.WHITE, 12, 0));
        ust.addView(adres, new LinearLayout.LayoutParams(0, dp(60), 1));
        ImageButton mik = new ImageButton(this);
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

        yerKutusu = dikey();
        kok.addView(yerKutusu, genis(0, 0));
        TextView ekle = dugme("Yeni yer ekle", MAVI, Color.WHITE, 18);
        ekle.setBackground(basilir(MAVI, 16, 2));
        ekle.setOnClickListener(v -> duzenle(-1));
        kok.addView(ekle, genis(0, 26));

        TextView yakin = yazi("En yakın", 22, Color.WHITE, true);
        if (Build.VERSION.SDK_INT >= 28) yakin.setAccessibilityHeading(true);
        kok.addView(yakin, genis(0, 12));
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

        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(MAVI);
        sv.setFillViewport(true);
        sv.addView(kok);
        sv.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets x = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(x.left, x.top, x.right, x.bottom);
            } else {
                v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            }
            return in;
        });
        setContentView(sv);
        ciz();
    }

    // ---- yol ve arama ----

    private void git() {
        String a = adres.getText().toString().trim();
        if (a.isEmpty()) {
            bilgi("Önce gideceğin yeri yaz.");
            adres.requestFocus();
        } else yol(a);
    }

    private boolean yandex() { return kayit.getBoolean("yandex", false); }

    void yol(String a) {
        if (yandex() && ac(Baglanti.yandexAra(a), YANDEX)) return;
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
            startActivity(new Intent(Intent.ACTION_VIEW, u).setPackage(paket));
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
            startActivityForResult(i, SES);
        } catch (ActivityNotFoundException e) {
            bilgi("Bu telefonda sesle yazma yok. Adresi elle yaz.");
        }
    }

    @Override
    protected void onActivityResult(int kod, int sonuc, Intent veri) {
        super.onActivityResult(kod, sonuc, veri);
        if (kod != SES || sonuc != RESULT_OK || veri == null) return;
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
        new AlertDialog.Builder(this).setTitle("Hangi harita açılsın?")
            .setSingleChoiceItems(new String[] {"Google Haritalar", "Yandex Navigasyon"}, yandex() ? 1 : 0, (d, n) -> {
                kayit.edit().putBoolean("yandex", n == 1).apply();
                haritaYaz();
                d.dismiss();
            }).setNegativeButton("Vazgeç", null).show();
    }

    // ---- kayıtlı yerler ----

    private void ciz() {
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
            TextView ikon = new TextView(this);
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
        AlertDialog.Builder b = new AlertDialog.Builder(this)
            .setTitle(i == 0 ? "Evinin adresi" : i == 1 ? "İş yerinin adresi" : i < 0 ? "Yeni yer ekle" : "Yeri değiştir")
            .setView(k).setPositiveButton("Kaydet", null).setNegativeButton("Vazgeç", null);
        if (y != null && !y.adres.isEmpty()) b.setNeutralButton("Sil", (d, w) -> { yerler.sil(i); ciz(); bilgi("Silindi."); });
        AlertDialog d = b.create();
        d.show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String a = ad.getText().toString().trim(), r = ar.getText().toString().trim();
            if (!sabit && a.isEmpty()) { ad.setError("Yerin adını yaz"); ad.requestFocus(); return; }
            if (r.isEmpty()) { ar.setError("Adresi yaz"); ar.requestFocus(); return; }
            if (y == null) yerler.liste.add(new Yerler.Yer(a, r));
            else { if (!sabit) y.ad = a; y.adres = r; }
            yerler.yaz();
            ciz();
            d.dismiss();
            bilgi("Kaydedildi.");
        });
    }

    // ---- görünüm yardımcıları ----

    private View yakinDugme(Object[] o) {
        TextView t = dugme((String) o[0], Color.WHITE, YAZI, 19);
        t.setMinHeight(dp(104));
        Drawable d = getDrawable((int) o[2]).mutate();
        d.setTint(MAVI);
        t.setCompoundDrawablesRelativeWithIntrinsicBounds(null, d, null, null);
        t.setCompoundDrawablePadding(dp(6));
        t.setPadding(dp(8), dp(12), dp(8), dp(10));
        t.setOnClickListener(v -> ara((String) o[1]));
        return t;
    }

    private TextView dugme(String s, int zemin, int renk, int sp) {
        TextView t = yazi(s, sp, renk, true);
        t.setGravity(Gravity.CENTER);
        t.setMinHeight(dp(58));
        t.setPadding(dp(12), dp(8), dp(12), dp(8));
        t.setBackground(basilir(zemin, 14, 0));
        return t;
    }

    private EditText giris(String ipucu) {
        EditText e = new EditText(this);
        e.setHint(ipucu);
        e.setHintTextColor(0xFF56637A);
        e.setTextColor(YAZI);
        e.setTextSize(18);
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        e.setPadding(dp(14), dp(12), dp(14), dp(12));
        return e;
    }

    private TextView yazi(String s, int sp, int renk, boolean kalin) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(renk);
        if (kalin) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private GradientDrawable kutu(int renk, int kose, int cizgi) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(renk);
        g.setCornerRadius(dp(kose));
        if (cizgi > 0) g.setStroke(dp(cizgi), Color.WHITE);
        return g;
    }

    private Drawable basilir(int renk, int kose, int cizgi) {
        return new RippleDrawable(ColorStateList.valueOf(0x44888888), kutu(renk, kose, cizgi), null);
    }

    private LinearLayout dikey() { LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l; }
    private LinearLayout yatay() { return new LinearLayout(this); }

    private LinearLayout.LayoutParams genis(int ust, int alt) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p.setMargins(0, dp(ust), 0, dp(alt));
        return p;
    }
    private LinearLayout.LayoutParams yarim(int bas) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1);
        p.setMarginStart(dp(bas));
        return p;
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    private void bilgi(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }
}
