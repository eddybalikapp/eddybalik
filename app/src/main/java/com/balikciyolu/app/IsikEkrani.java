package com.balikciyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.List;

/** Gösterge ışıkları: resme dokun, ne yapacağını öğren. */
final class IsikEkrani extends Arayuz {
    private static final int GECE = 0xFF101820;
    IsikEkrani(Activity a) { super(a); }

    View kur() {
        LinearLayout k = sayfa("Hangi ışık yandı?");
        k.addView(yazi("Resmine dokun, ne yapacağını söyleyeyim. Kırmızı en önemlisidir.", 17, Color.WHITE, false), genis(0, 14));
        List<String[]> l = Veri.oku(a, "isiklar.txt");
        for (int i = 0; i < l.size(); i += 3) {
            LinearLayout s = yatay();
            for (int j = i; j < i + 3; j++) {
                View v = j < l.size() ? dugmesi(l.get(j)) : new View(a);
                s.addView(v, yarim(j == i ? 0 : 8));
            }
            k.addView(s, genis(0, 8));
        }
        k.addView(yazi("Işıklar arabadan arabaya biraz değişir. Son söz arabanın kullanım kitabındadır. Emin değilsen güvenli yerde dur ve servisi ara.", 15, Color.WHITE, false), genis(8, 0));
        return k;
    }

    private static int renk(String r) {
        switch (r) {
            case "k": return 0xFFFF5A52;
            case "s": return 0xFFFFC21A;
            case "y": return 0xFF4CD471;
            default: return 0xFF6BB1FF;
        }
    }

    private ImageView simge(String[] p, int boy) {
        ImageView v = new ImageView(a);
        int id = a.getResources().getIdentifier("l_" + p[0], "drawable", a.getPackageName());
        Drawable d = a.getDrawable(id).mutate();
        d.setTint(renk(p[2]));
        v.setImageDrawable(d);
        v.setLayoutParams(new LinearLayout.LayoutParams(dp(boy), dp(boy)));
        return v;
    }

    private View dugmesi(String[] p) {
        LinearLayout b = dikey();
        b.setGravity(Gravity.CENTER);
        b.setPadding(dp(4), dp(12), dp(4), dp(12));
        b.setBackground(basilir(GECE, 14, 0));
        b.addView(simge(p, 54));
        TextView t = yazi(p[1], 15, Color.WHITE, true);
        t.setGravity(Gravity.CENTER);
        b.addView(t, genis(6, 0));
        b.setOnClickListener(v -> goster(p));
        return b;
    }

    private void goster(String[] p) {
        int sv = Integer.parseInt(p[3]);
        LinearLayout k = dikey();
        k.setPadding(dp(22), dp(20), dp(22), dp(8));
        LinearLayout ust = yatay();
        ust.setGravity(Gravity.CENTER);
        ust.setPadding(0, dp(14), 0, dp(14));
        ust.setBackground(kutu(GECE, 14, 0));
        ust.addView(simge(p, 92));
        k.addView(ust, genis(0, 12));
        LinearLayout kart = kart(p[1], "", p[4], sv);
        kart.setPadding(0, 0, 0, 0);
        kart.addView(yazi("Ne yapmalısın?", 19, YAZI, true), genis(14, 2));
        kart.addView(yazi(p[5], 18, YAZI, false));
        k.addView(kart, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        ScrollView s = new ScrollView(a);
        s.addView(k);
        new AlertDialog.Builder(a).setView(s).setPositiveButton("Anladım", null).show();
    }
}
