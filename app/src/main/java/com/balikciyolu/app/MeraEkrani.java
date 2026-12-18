package com.balikciyolu.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Balık meraları: haritada ve listede göster, yol tarifi ver, kendi meranı ekle. */
final class MeraEkrani extends Arayuz {
    static final class Mera {
        final String ad, yer, bolge, not;
        final boolean benim;
        Mera(String ad, String yer, String bolge, String not, boolean benim) {
            this.ad = ad; this.yer = yer; this.bolge = bolge; this.not = not; this.benim = benim;
        }
    }

    private final YolEkrani yol;
    private final SharedPreferences kayit;
    private final List<Mera> hazir = new ArrayList<>(), benim = new ArrayList<>(), haritada = new ArrayList<>();
    private LinearLayout liste;
    private WebView harita;
    private boolean yuklendi, kapandi;
    private final ExecutorService is = Executors.newSingleThreadExecutor();
    private final Handler ana = new Handler(Looper.getMainLooper());

    MeraEkrani(Activity a, YolEkrani yol) {
        super(a);
        this.yol = yol;
        kayit = a.getSharedPreferences("yol", 0);
        for (String[] p : Veri.oku(a, "meralar.txt")) hazir.add(new Mera(p[0], p[1] + "," + p[2], p[3], p[4], false));
        try {
            JSONArray l = new JSONArray(kayit.getString("meralar", "[]"));
            for (int i = 0; i < l.length(); i++) benim.add(benimki(l.getJSONObject(i).getString("ad"), l.getJSONObject(i).getString("yer")));
        } catch (JSONException e) {
            benim.clear();
        }
    }

    private static Mera benimki(String ad, String yer) { return new Mera(ad, yer, "", yer, true); }

    /** "41.02, 28.97" biçimindeyse {enlem, boylam}, adresse null. */
    static double[] konum(String s) {
        if (!s.trim().matches("-?\\d{1,2}\\.\\d+\\s*,\\s*-?\\d{1,3}\\.\\d+")) return null;
        String[] p = s.trim().split("\\s*,\\s*");
        double x = Double.parseDouble(p[0]), y = Double.parseDouble(p[1]);
        return Math.abs(x) <= 90 && Math.abs(y) <= 180 ? new double[] {x, y} : null;
    }

    View kur() {
        LinearLayout k = sayfa("Balık meraları");
        k.addView(yazi("Havasını görmek için meranın adına dokun. Kendi meranı eklemek için haritada yerine dokun.", 17, Color.WHITE, false), genis(0, 14));
        haritaKur();
        LinearLayout.LayoutParams p = genis(0, 12);
        p.height = dp(340);
        k.addView(harita, p);
        TextView ekle = dugme("Kendi meranı ekle", MAVI, Color.WHITE, 18);
        ekle.setBackground(basilir(MAVI, 16, 2));
        ekle.setOnClickListener(v -> duzenle(-1, ""));
        k.addView(ekle, genis(0, 12));
        liste = dikey();
        k.addView(liste, genis(0, 0));
        k.addView(yazi("Konumlar yaklaşıktır. Yola çıkmadan varış noktasına, havaya ve oradaki av yasaklarına bak. Kendi meraların yalnızca bu telefonda kalır.", 15, Color.WHITE, false), genis(10, 0));
        ciz();
        return k;
    }

    void kapat() { kapandi = true; is.shutdownNow(); harita.destroy(); }

    private static final String[] DURUM = {"Hava uygun görünüyor", "Dikkatli ol", "Gitme, tehlikeli olabilir"};

    private void havaGoster(Mera m) {
        if (!Pro.acik(a)) { Pro.teklif(a, m.ad + " için hava, rüzgâr ve dalga Pro'da."); return; }
        LinearLayout k = dikey();
        k.setPadding(dp(22), dp(8), dp(22), 0);
        double[] p = konum(m.yer);
        TextView t = yazi(p == null ? "Hava durumu yalnızca haritadan eklenen meralarda görünür." : "Hava durumu alınıyor…", 18, YAZI, false);
        k.addView(t);
        new AlertDialog.Builder(a).setTitle(m.ad).setView(k).setPositiveButton("Yol tarifi", (d, w) -> yol.yol(m.yer)).setNegativeButton("Kapat", null).show();
        if (p == null) return;
        is.execute(() -> {
            Hava h = null;
            try { h = Hava.getir(p[0], p[1]); } catch (IOException | JSONException | RuntimeException e) { android.util.Log.w("HAVA", "alınamadı: " + e.getClass().getSimpleName()); }
            final Hava s = h;
            ana.post(() -> {
                if (kapandi) return;
                if (s == null) { t.setText("Hava durumu alınamadı. İnternetini kontrol et veya biraz sonra tekrar dene."); return; }
                int d = s.durum();
                TextView b = yazi(DURUM[d], 19, d == Hava.DIKKAT ? YAZI : Color.WHITE, true);
                b.setPadding(dp(12), dp(8), dp(12), dp(8));
                b.setBackground(kutu(d == Hava.GITME ? KIRMIZI : d == Hava.DIKKAT ? SARI : 0xFF14733F, 10, 0));
                k.addView(b, 0, genis(0, 12));
                t.setText("Şu an " + s.sicaklik + " derece, rüzgâr " + s.yon + " saatte " + s.ruzgar + " km.\n\nÖnümüzdeki 6 saatte:\n• En sert rüzgâr saatte " + s.sert + " km"
                    + (s.yagmur < 0 ? "" : "\n• Yağış ihtimali yüzde " + s.yagmur)
                    + (Double.isNaN(s.dalga) ? "\n• Dalga bilgisi yok" : "\n• Dalga en çok " + String.format(new java.util.Locale("tr"), "%.1f", s.dalga) + " metre")
                    + (s.firtina() ? "\n• Gök gürültülü fırtına bekleniyor" : ""));
                k.addView(yazi("Tahmindir, denize çıkmak için yeterli değildir. Meteoroloji uyarılarına da bak. Veri: Open-Meteo.com", 14, 0xFF4A576D, false), genis(12, 0));
            });
        });
    }

    @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility"})
    private void haritaKur() {
        harita = new WebView(a);
        harita.getSettings().setJavaScriptEnabled(true); // yalnızca uygulamanın içindeki harita sayfası açılır
        harita.setContentDescription("Mera haritası");
        harita.setOnTouchListener((v, e) -> {
            if (e.getAction() == MotionEvent.ACTION_DOWN) v.getParent().requestDisallowInterceptTouchEvent(true);
            return false;
        });
        harita.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String u) { yuklendi = true; isaretle(); }

            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String s = "mera".equals(u.getScheme()) ? u.getSchemeSpecificPart() : "";
                if (s.startsWith("yol/")) {
                    int i = Integer.parseInt(s.substring(4));
                    if (i < haritada.size()) yol.yol(haritada.get(i).yer);
                } else if (s.startsWith("ekle/")) duzenle(-1, s.substring(5).replace(",", ", "));
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!"tile.openstreetmap.org".equals(r.getUrl().getHost())) return null;
                // Harita sunucusu, hangi uygulamanın istediğini bilmek ister.
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(r.getUrl().toString()).openConnection();
                    c.setRequestProperty("User-Agent", "BalikciYolu/3.0 (Android; com.balikciyolu.app)");
                    c.setConnectTimeout(10000);
                    c.setReadTimeout(15000);
                    if (c.getResponseCode() == 200) return new WebResourceResponse("image/png", null, c.getInputStream());
                    c.disconnect();
                } catch (IOException e) {
                    // internet yok: numaralar yine görünür
                }
                return new WebResourceResponse("image/png", null, new java.io.ByteArrayInputStream(new byte[0]));
            }
        });
        harita.loadUrl("file:///android_asset/harita/harita.html");
    }

    private void isaretle() {
        if (!yuklendi) return;
        haritada.clear();
        JSONArray l = new JSONArray();
        try {
            for (Mera m : benim) nokta(l, m, 0);
            for (int i = 0; i < hazir.size(); i++) nokta(l, hazir.get(i), i + 1);
        } catch (JSONException e) {
            return;
        }
        harita.evaluateJavascript("ciz(" + l + ")", null);
    }

    private void nokta(JSONArray l, Mera m, int no) throws JSONException {
        double[] p = konum(m.yer);
        if (p == null) return;
        haritada.add(m);
        l.put(new JSONObject().put("ad", m.ad).put("a", p[0]).put("b", p[1]).put("no", no).put("benim", m.benim));
    }

    private void ciz() {
        liste.removeAllViews();
        if (!benim.isEmpty()) liste.addView(baslik("Benim meralarım", 21), genis(8, 8));
        for (int i = 0; i < benim.size(); i++) { final int n = i; satir(benim.get(i), "★", () -> duzenle(n, "")); }
        String bolge = "";
        for (int i = 0; i < hazir.size(); i++) {
            Mera m = hazir.get(i);
            if (!m.bolge.equals(bolge)) liste.addView(baslik(bolge = m.bolge, 21), genis(12, 8));
            satir(m, String.valueOf(i + 1), null);
        }
        isaretle();
    }

    private void satir(Mera m, String no, Runnable degistir) {
        LinearLayout s = yatay();
        s.setGravity(Gravity.CENTER_VERTICAL);
        s.setPadding(dp(14), dp(10), dp(10), dp(10));
        s.setBackground(kutu(Color.WHITE, 14, 0));
        LinearLayout y = dikey();
        y.addView(yazi(no + "  " + m.ad, 19, YAZI, true));
        y.addView(yazi(m.not, 15, 0xFF4A576D, false), genis(2, 0));
        if (degistir != null) {
            TextView d = yazi("Değiştir", 15, MAVI, true);
            d.setGravity(Gravity.CENTER_VERTICAL);
            d.setMinHeight(dp(48));
            d.setContentDescription(m.ad + " merasını değiştir");
            d.setOnClickListener(v -> degistir.run());
            y.addView(d);
        }
        y.setOnClickListener(v -> havaGoster(m));
        s.addView(y, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        TextView g = dugme("Yol tarifi", MAVI, Color.WHITE, 16);
        g.setContentDescription(m.ad + " için yol tarifi");
        g.setOnClickListener(v -> yol.yol(m.yer));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        p.setMarginStart(dp(8));
        s.addView(g, p);
        liste.addView(s, genis(0, 8));
    }

    /** i = -1 yeni mera ekler. */
    private void duzenle(int i, String konum) {
        if (i < 0 && !benim.isEmpty() && !Pro.acik(a)) { Pro.teklif(a, "Ücretsiz sürümde 1 kendi meran olabilir. Daha fazlası için Pro."); return; }
        Mera m = i >= 0 ? benim.get(i) : null;
        LinearLayout k = dikey();
        k.setPadding(dp(22), dp(10), dp(22), 0);
        EditText ad = giris("Meranın adı"), yer = giris("Adres veya konum: 41.0249, 29.0157");
        if (m != null) { ad.setText(m.ad); yer.setText(m.yer); } else yer.setText(konum);
        k.addView(ad, genis(0, 8));
        k.addView(yer, genis(0, 0));
        AlertDialog.Builder b = new AlertDialog.Builder(a).setTitle(m == null ? "Kendi meranı ekle" : "Merayı değiştir")
            .setView(k).setPositiveButton("Kaydet", null).setNegativeButton("Vazgeç", null);
        if (m != null) b.setNeutralButton("Sil", (d, w) -> { benim.remove(i); yaz(); bilgi("Silindi."); });
        AlertDialog d = b.create();
        d.show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String n = ad.getText().toString().trim(), y = yer.getText().toString().trim();
            if (n.isEmpty()) { ad.setError("Meranın adını yaz"); ad.requestFocus(); return; }
            if (y.isEmpty()) { yer.setError("Adresi veya konumu yaz"); yer.requestFocus(); return; }
            if (m == null) benim.add(benimki(n, y)); else benim.set(i, benimki(n, y));
            yaz();
            d.dismiss();
            bilgi("Kaydedildi.");
        });
    }

    private void yaz() {
        JSONArray l = new JSONArray();
        try {
            for (Mera m : benim) l.put(new JSONObject().put("ad", m.ad).put("yer", m.yer));
        } catch (JSONException e) {
            return;
        }
        kayit.edit().putString("meralar", l.toString()).apply();
        ciz();
    }
}
