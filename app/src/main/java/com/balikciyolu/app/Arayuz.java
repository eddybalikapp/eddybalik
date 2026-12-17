package com.balikciyolu.app;

import android.app.Activity;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.text.InputType;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/** Ortak görünüm yardımcıları. */
class Arayuz {
    static final int MAVI = 0xFF0A4DA3, KOYU = 0xFF073A7D, SARI = 0xFFFFD21F, YAZI = 0xFF0B1A2E, KIRMIZI = 0xFFB3141B;
    static final String[] SEVIYE = {"", "Bilgin olsun", "Servise göster", "HEMEN DUR"};

    final Activity a;
    Arayuz(Activity a) { this.a = a; }

    int dp(int n) { return Math.round(n * a.getResources().getDisplayMetrics().density); }
    void bilgi(String s) { Toast.makeText(a, s, Toast.LENGTH_SHORT).show(); }

    LinearLayout dikey() { LinearLayout l = new LinearLayout(a); l.setOrientation(LinearLayout.VERTICAL); return l; }
    LinearLayout yatay() { return new LinearLayout(a); }

    LinearLayout sayfa(String baslik) {
        LinearLayout k = dikey();
        k.setPadding(dp(16), dp(16), dp(16), dp(28));
        k.addView(baslik(baslik, 30), genis(0, 12));
        return k;
    }

    TextView baslik(String s, int sp) {
        TextView t = yazi(s, sp, Color.WHITE, true);
        if (Build.VERSION.SDK_INT >= 28) t.setAccessibilityHeading(true);
        return t;
    }

    TextView yazi(String s, int sp, int renk, boolean kalin) {
        TextView t = new TextView(a);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(renk);
        if (kalin) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    TextView dugme(String s, int zemin, int renk, int sp) {
        TextView t = yazi(s, sp, renk, true);
        t.setGravity(Gravity.CENTER);
        t.setMinHeight(dp(58));
        t.setPadding(dp(12), dp(8), dp(12), dp(8));
        t.setBackground(basilir(zemin, 14, 0));
        return t;
    }

    EditText giris(String ipucu) {
        EditText e = new EditText(a);
        e.setHint(ipucu);
        e.setHintTextColor(0xFF56637A);
        e.setTextColor(YAZI);
        e.setTextSize(18);
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        e.setPadding(dp(14), dp(12), dp(14), dp(12));
        return e;
    }

    GradientDrawable kutu(int renk, int kose, int cizgi) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(renk);
        g.setCornerRadius(dp(kose));
        if (cizgi > 0) g.setStroke(dp(cizgi), Color.WHITE);
        return g;
    }

    Drawable basilir(int renk, int kose, int cizgi) {
        return new RippleDrawable(ColorStateList.valueOf(0x44888888), kutu(renk, kose, cizgi), null);
    }

    /** Yan yana iki seçenekten birini gösteren düğme çifti. */
    LinearLayout ikili(String bir, String iki, boolean ikinci, Runnable birinciSec, Runnable ikinciSec) {
        LinearLayout s = yatay();
        TextView x = dugme(bir, ikinci ? KOYU : Color.WHITE, ikinci ? Color.WHITE : YAZI, 17);
        TextView y = dugme(iki, ikinci ? Color.WHITE : KOYU, ikinci ? YAZI : Color.WHITE, 17);
        x.setSelected(!ikinci);
        y.setSelected(ikinci);
        x.setOnClickListener(v -> birinciSec.run());
        y.setOnClickListener(v -> ikinciSec.run());
        s.addView(x, yarim(0));
        s.addView(y, yarim(8));
        return s;
    }

    /** Türkçesi büyük, aslı küçük; uyarıysa önemini ve ne yapılacağını da yazan kart. */
    LinearLayout kart(String tr, String asil, String aciklama, int seviye) {
        LinearLayout k = dikey();
        k.setPadding(dp(16), dp(14), dp(16), dp(14));
        k.setBackground(kutu(Color.WHITE, 14, 0));
        if (seviye > 0) {
            TextView s = yazi(SEVIYE[seviye], 15, seviye == 2 ? YAZI : Color.WHITE, true);
            s.setBackground(kutu(seviye == 3 ? KIRMIZI : seviye == 2 ? SARI : MAVI, 8, 0));
            s.setPadding(dp(10), dp(4), dp(10), dp(4));
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            p.bottomMargin = dp(8);
            k.addView(s, p);
        }
        k.addView(yazi(tr, 21, YAZI, true));
        if (!aciklama.isEmpty()) k.addView(yazi(aciklama, 17, YAZI, false), genis(4, 0));
        if (!asil.isEmpty()) k.addView(yazi(asil, 15, 0xFF4A576D, false), genis(4, 0));
        return k;
    }

    LinearLayout.LayoutParams genis(int ust, int alt) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        p.setMargins(0, dp(ust), 0, dp(alt));
        return p;
    }
    LinearLayout.LayoutParams yarim(int bas) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1);
        p.setMarginStart(dp(bas));
        return p;
    }
}
