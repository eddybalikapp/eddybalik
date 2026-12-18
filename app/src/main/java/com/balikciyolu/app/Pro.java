package com.balikciyolu.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.widget.LinearLayout;
import android.widget.Toast;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.util.ArrayList;
import java.util.List;

/**
 * Balıkçı Yolu Pro: Google Play üzerinden tek seferlik satın alma.
 * Satın alma bilgisi Google Play'de tutulur; telefonda yalnızca internetsiz açılış için hatırlanır.
 */
final class Pro {
    static final String URUN = "balikci_yolu_pro";
    private static final String[] OZELLIK = {
        "Sınırsız kendi meran",
        "Meranın havası, rüzgârı ve dalgası",
        "Araba ekranını fotoğrafla çevirme",
        "Kayıtlarını yedekleme ve geri yükleme"};

    private static Pro tek;

    private final Context c;
    private final SharedPreferences kayit;
    private final Handler ana = new Handler(Looper.getMainLooper());
    private final BillingClient istemci;
    private ProductDetails urun;
    private Activity ekran;
    private boolean bagli;

    private Pro(Context c) {
        this.c = c.getApplicationContext();
        kayit = this.c.getSharedPreferences("pro", Context.MODE_PRIVATE);
        istemci = BillingClient.newBuilder(this.c)
            .setListener((sonuc, liste) -> { if (sonuc.getResponseCode() == BillingClient.BillingResponseCode.OK && liste != null) isle(liste, true); })
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build();
        baglan();
    }

    static Pro al(Activity a) {
        if (tek == null) tek = new Pro(a);
        tek.ekran = a;
        return tek;
    }

    static boolean acik(Activity a) { return al(a).kayit.getBoolean("acik", false); }

    private void baglan() {
        if (bagli) return;
        istemci.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                bagli = true;
                yenile();
                fiyatiAl();
            }
            @Override public void onBillingServiceDisconnected() { bagli = false; }
        });
    }

    /** Daha önce alınmış Pro'yu Google Play'den sorar. */
    void yenile() {
        if (!bagli) { baglan(); return; }
        istemci.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, liste) -> { if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) isle(liste, false); });
    }

    private void fiyatiAl() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        l.add(QueryProductDetailsParams.Product.newBuilder().setProductId(URUN).setProductType(BillingClient.ProductType.INAPP).build());
        istemci.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (r, sonuc) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && !sonuc.getProductDetailsList().isEmpty())
                urun = sonuc.getProductDetailsList().get(0);
        });
    }

    String fiyat() {
        ProductDetails.OneTimePurchaseOfferDetails d = urun == null ? null : urun.getOneTimePurchaseOfferDetails();
        return d == null ? "" : d.getFormattedPrice();
    }

    /** Google Play'in verdiği listeye göre Pro'yu açar ya da kapatır (iade edilmişse kapanır). */
    private void isle(List<Purchase> liste, boolean yeni) {
        boolean var = false, bekliyor = false;
        for (Purchase p : liste) {
            if (!p.getProducts().contains(URUN)) continue;
            if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                var = true;
                if (!p.isAcknowledged())
                    istemci.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> {});
            } else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) bekliyor = true;
        }
        boolean once = kayit.getBoolean("acik", false), son = var || (yeni && once);
        // Yeni gelen bildirim yalnızca o anki satın alımları taşır; Pro'yu kapatma kararı tam sorgudan gelir.
        kayit.edit().putBoolean("acik", son).apply();
        boolean beklemede = bekliyor && !var;
        ana.post(() -> {
            if (beklemede && yeni) mesaj("Ödemen onay bekliyor. Onaylanınca Pro kendiliğinden açılır.");
            if (son != once && ekran != null && !ekran.isFinishing()) {
                if (son) mesaj("Balıkçı Yolu Pro açıldı. Teşekkürler!");
                ekran.recreate();
            }
        });
    }

    private void mesaj(String s) { Toast.makeText(c, s, Toast.LENGTH_LONG).show(); }

    void satinAl(Activity a) {
        if (!bagli) { baglan(); mesaj("Google Play'e bağlanılıyor. Birkaç saniye sonra tekrar dene."); return; }
        if (urun == null) { fiyatiAl(); mesaj("Pro şu an alınamıyor. İnternetini kontrol edip biraz sonra tekrar dene."); return; }
        List<BillingFlowParams.ProductDetailsParams> l = new ArrayList<>();
        l.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(urun).build());
        BillingResult r = istemci.launchBillingFlow(a, BillingFlowParams.newBuilder().setProductDetailsParamsList(l).build());
        if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) yenile();
        else if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) mesaj("Satın alma açılamadı. Biraz sonra tekrar dene.");
    }

    /** Kilitli bir özelliğe dokunulunca Pro'yu anlatan pencere. */
    static void teklif(Activity a, String neden) {
        Pro p = al(a);
        Arayuz u = new Arayuz(a);
        LinearLayout k = u.dikey();
        k.setPadding(u.dp(22), u.dp(8), u.dp(22), 0);
        k.addView(u.yazi(neden, 18, Arayuz.YAZI, true), u.genis(0, 12));
        k.addView(u.yazi("Pro ile açılanlar:", 16, Arayuz.YAZI, false), u.genis(0, 4));
        for (String s : OZELLIK) k.addView(u.yazi("• " + s, 16, Arayuz.YAZI, false));
        String f = p.fiyat();
        k.addView(u.yazi(f.isEmpty() ? "Tek seferlik ödeme, abonelik yok." : "Tek seferlik " + f + ", abonelik yok.", 16, Arayuz.MAVI, true), u.genis(12, 4));
        k.addView(u.yazi("Yol tarifi, uyarı ışıkları ve hazır cümleler her zaman ücretsiz.", 14, 0xFF4A576D, false), u.genis(4, 0));
        new AlertDialog.Builder(a).setTitle("Balıkçı Yolu Pro").setView(k)
            .setPositiveButton("Pro'yu al", (d, w) -> p.satinAl(a))
            .setNeutralButton("Satın almamı geri yükle", (d, w) -> { p.yenile(); p.mesaj("Google Play kontrol ediliyor…"); })
            .setNegativeButton("Şimdi değil", null).show();
    }

    /** Yol sayfasının altındaki Pro kutusu. */
    static LinearLayout kutu(Activity a) {
        Arayuz u = new Arayuz(a);
        LinearLayout k = u.dikey();
        boolean var = acik(a);
        k.addView(u.baslik("Balıkçı Yolu Pro", 22), u.genis(26, 6));
        k.addView(u.yazi(var ? "Pro açık. Bütün özellikler kullanılabilir." : "Sınırsız mera, mera havası, ekran çevirisi ve yedekleme.", 15, Color.WHITE, false), u.genis(0, 10));
        if (!var) {
            android.widget.TextView b = u.dugme("Pro'yu gör", Arayuz.SARI, Arayuz.YAZI, 18);
            b.setOnClickListener(v -> teklif(a, "Balıkçı Yolu'nun bütün özelliklerini aç."));
            k.addView(b, u.genis(0, 0));
        }
        return k;
    }
}
