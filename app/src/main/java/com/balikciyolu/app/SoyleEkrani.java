package com.balikciyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.speech.tts.TextToSpeech;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.Locale;

/** Hazır cümleler: dokun, telefon yabancı dilde söylesin. */
final class SoyleEkrani extends Arayuz {
    private TextToSpeech ses;
    private boolean acik, ingilizce;
    private LinearLayout dil;

    SoyleEkrani(Activity a) { super(a); }

    void kapat() { if (ses != null) ses.shutdown(); ses = null; }

    View kur() {
        ingilizce = a.getSharedPreferences("yol", 0).getBoolean("soyleEn", false);
        ses = new TextToSpeech(a.getApplicationContext(), d -> acik = d == TextToSpeech.SUCCESS);
        LinearLayout k = sayfa("Benim yerime söyle");
        k.addView(yazi("Cümleye dokun, telefon karşındakine söylesin.", 17, Color.WHITE, false), genis(0, 14));
        dil = dikey();
        k.addView(dil, genis(0, 8));
        dilCiz();
        for (String[] p : Veri.oku(a, "cumleler.txt")) {
            if (p.length == 1) { k.addView(baslik(p[0].substring(1), 21), genis(14, 10)); continue; }
            TextView t = yazi(p[0], 18, YAZI, true);
            t.setGravity(Gravity.CENTER_VERTICAL);
            t.setMinHeight(dp(60));
            t.setPadding(dp(16), dp(10), dp(16), dp(10));
            t.setBackground(basilir(Color.WHITE, 14, 0));
            t.setOnClickListener(v -> goster(p));
            k.addView(t, genis(0, 8));
        }
        return k;
    }

    private void dilCiz() {
        dil.removeAllViews();
        dil.addView(ikili("Almanca söyle", "İngilizce söyle", ingilizce, () -> sec(false), () -> sec(true)), genis(0, 0));
    }

    private void sec(boolean en) {
        ingilizce = en;
        a.getSharedPreferences("yol", 0).edit().putBoolean("soyleEn", en).apply();
        dilCiz();
    }

    private void goster(String[] p) {
        String s = p[ingilizce ? 1 : 2];
        LinearLayout k = dikey();
        k.setPadding(dp(22), dp(22), dp(22), dp(8));
        k.addView(yazi(s, 30, YAZI, true));
        k.addView(yazi(p[0], 17, 0xFF4A576D, false), genis(12, 0));
        AlertDialog d = new AlertDialog.Builder(a).setView(k).setPositiveButton("Tekrar söyle", null).setNegativeButton("Kapat", null).create();
        d.setOnDismissListener(x -> { if (ses != null) ses.stop(); });
        d.show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> konus(s));
        konus(s);
    }

    private void konus(String s) {
        Locale l = ingilizce ? Locale.UK : Locale.GERMANY;
        if (!acik || ses == null || ses.setLanguage(l) < 0) {
            bilgi("Telefonda bu dilin sesi yok. Ekranı karşındakine göster.");
            return;
        }
        ses.setSpeechRate(0.9f);
        ses.speak(s, TextToSpeech.QUEUE_FLUSH, null, "cumle");
    }
}
