package com.balikciyolu.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    static final String EVE = "com.balikciyolu.app.EVE_GIT";
    private static final String SEKME = "com.balikciyolu.app.SEKME_";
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
        Pro.al(this);
        yol = new YolEkrani(this);

        LinearLayout kok = u.dikey();
        kok.setBackgroundColor(Arayuz.KOYU);
        FrameLayout orta = new FrameLayout(this);
        orta.setBackgroundColor(Arayuz.MAVI);
        LinearLayout alt = u.yatay();
        for (int n = 0; n < 5; n++) {
            final int i = n;
            sayfa[i] = new ScrollView(this);
            sayfa[i].setFillViewport(true);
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
        if (b == null) gelen(getIntent());
        kisayollar();
    }

    /** Uygulama hızlı açılsın diye her bölüm ilk kez açıldığında kurulur. */
    private View kur(int i) {
        switch (i) {
            case 0: return yol.kur();
            case 1: return (mera = new MeraEkrani(this, yol)).kur();
            case 2: return (cevir = new CevirEkrani(this)).kur();
            case 3: return new IsikEkrani(this).kur();
            default: return (soyle = new SoyleEkrani(this)).kur();
        }
    }

    /** Uygulama simgesine uzun basınca çıkan kısayollar. */
    private void kisayollar() {
        ShortcutManager m = getSystemService(ShortcutManager.class);
        if (m == null) return;
        String[] ad = {"Eve git", "Balık meraları", "Ekranı çevir"}, is = {EVE, SEKME + 1, SEKME + 2};
        int[] simge = {R.drawable.k_ev, R.drawable.k_mera, R.drawable.k_cevir};
        List<ShortcutInfo> l = new ArrayList<>();
        for (int i = 0; i < 3; i++)
            l.add(new ShortcutInfo.Builder(this, "k" + i).setShortLabel(ad[i]).setIcon(Icon.createWithResource(this, simge[i]))
                .setIntent(new Intent(this, MainActivity.class).setAction(is[i])).build());
        try { m.setDynamicShortcuts(l); } catch (IllegalStateException | IllegalArgumentException e) { /* kısayol desteklenmiyor */ }
    }

    private void sec(int i) {
        acik = i;
        if (sayfa[i].getChildCount() == 0) sayfa[i].addView(kur(i));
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

    private void gelen(Intent i) {
        String is = i == null || i.getAction() == null ? "" : i.getAction();
        if (is.equals(EVE)) { sec(0); sayfa[0].scrollTo(0, 0); yol.eveGit(); }
        else if (is.equals(SEKME + 1)) sec(1);
        else if (is.equals(SEKME + 2)) sec(2);
        else if (is.equals(Intent.ACTION_SEND)) { sec(0); sayfa[0].scrollTo(0, 0); yol.paylasildi(i.getStringExtra(Intent.EXTRA_TEXT)); }
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); gelen(i); }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("sekme", acik); }

    @Override
    protected void onActivityResult(int kod, int sonuc, Intent veri) {
        super.onActivityResult(kod, sonuc, veri);
        if (sonuc != RESULT_OK) return;
        if (kod == YolEkrani.SES) { sec(0); if (veri != null) yol.sesGeldi(veri); }
        else if (kod == YolEkrani.YEDEK || kod == YolEkrani.YUKLE) { if (veri != null && veri.getData() != null) yol.yedek(kod, veri.getData()); }
        else { sec(2); cevir.geldi(kod, veri); }
    }

    @Override
    protected void onResume() { super.onResume(); Pro.al(this).yenile(); }

    @Override
    protected void onDestroy() {
        if (mera != null) mera.kapat();
        if (cevir != null) cevir.kapat();
        if (soyle != null) soyle.kapat();
        super.onDestroy();
    }
}
