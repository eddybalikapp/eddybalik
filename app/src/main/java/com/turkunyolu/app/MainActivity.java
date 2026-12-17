package com.turkunyolu.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

public class MainActivity extends Activity {
    static final String EVE = "com.turkunyolu.app.EVE_GIT";
    private static final String[] AD = {"Yol", "Meralar", "Çevir", "Işıklar", "Söyle"};
    private static final int[] SIMGE = {R.drawable.t_yol, R.drawable.t_mera, R.drawable.t_cevir, R.drawable.t_isik, R.drawable.t_soyle};

    private Arayuz u;
    private YolEkrani yol;
    private MeraEkrani mera;
    private CevirEkrani cevir;
    private SoyleEkrani soyle;
    private final ScrollView[] sayfa = new ScrollView[5];
    private final TextView[] sekme = new TextView[5];
    private int acik;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        u = new Arayuz(this);
        yol = new YolEkrani(this);
        mera = new MeraEkrani(this, yol);
        cevir = new CevirEkrani(this);
        soyle = new SoyleEkrani(this);
        View[] ic = {yol.kur(), mera.kur(), cevir.kur(), new IsikEkrani(this).kur(), soyle.kur()};

        LinearLayout kok = u.dikey();
        kok.setBackgroundColor(Arayuz.KOYU);
        FrameLayout orta = new FrameLayout(this);
        orta.setBackgroundColor(Arayuz.MAVI);
        LinearLayout alt = u.yatay();
        for (int n = 0; n < 5; n++) {
            final int i = n;
            sayfa[i] = new ScrollView(this);
            sayfa[i].setFillViewport(true);
            sayfa[i].addView(ic[i]);
            orta.addView(sayfa[i]);
            TextView t = sekme[i] = u.yazi(AD[i], 14, Color.WHITE, true);
            t.setGravity(Gravity.CENTER);
            t.setPadding(0, u.dp(8), 0, u.dp(8));
            t.setOnClickListener(v -> sec(i));
            alt.addView(t, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        }
        kok.addView(orta, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1));
        kok.addView(alt);
        kok.setOnApplyWindowInsetsListener((v, in) -> {
            int sol, ust, sag, dip;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets x = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                sol = x.left; ust = x.top; sag = x.right; dip = x.bottom;
            } else {
                sol = in.getSystemWindowInsetLeft(); ust = in.getSystemWindowInsetTop();
                sag = in.getSystemWindowInsetRight(); dip = in.getSystemWindowInsetBottom();
            }
            v.setPadding(sol, 0, sag, dip);
            orta.setPadding(0, ust, 0, 0);
            return in;
        });
        setContentView(kok);
        sec(b == null ? 0 : b.getInt("sekme"));
        if (b == null) eve(getIntent());
    }

    private void sec(int i) {
        acik = i;
        for (int n = 0; n < 5; n++) {
            sayfa[n].setVisibility(n == i ? View.VISIBLE : View.GONE);
            int renk = n == i ? Arayuz.SARI : Color.WHITE;
            sekme[n].setTextColor(renk);
            sekme[n].setSelected(n == i);
            Drawable d = getDrawable(SIMGE[n]).mutate();
            d.setTint(renk);
            d.setBounds(0, 0, u.dp(30), u.dp(30));
            sekme[n].setCompoundDrawables(null, d, null, null);
        }
    }

    private void eve(Intent i) {
        if (i != null && EVE.equals(i.getAction())) { sec(0); yol.eveGit(); }
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); eve(i); }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("sekme", acik); }

    @Override
    protected void onActivityResult(int kod, int sonuc, Intent veri) {
        super.onActivityResult(kod, sonuc, veri);
        if (sonuc != RESULT_OK) return;
        if (kod == YolEkrani.SES) { if (veri != null) yol.sesGeldi(veri); }
        else { sec(2); cevir.geldi(kod, veri); }
    }

    @Override
    protected void onDestroy() {
        mera.kapat();
        cevir.kapat();
        soyle.kapat();
        super.onDestroy();
    }
}
