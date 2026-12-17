package com.balikciyolu.app;

import static org.junit.Assert.*;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.util.Log;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class CeviriTest {
    private final Context c = InstrumentationRegistry.getInstrumentation().getTargetContext();

    private static Bitmap ciz(String... satirlar) {
        Bitmap b = Bitmap.createBitmap(1200, 200 * satirlar.length, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        k.drawColor(Color.BLACK);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.WHITE);
        p.setTextSize(64);
        for (int i = 0; i < satirlar.length; i++) k.drawText(satirlar[i], 60, 200 * i + 120, p);
        return b;
    }

    private void dene(boolean de, String uyari, String beklenen, String cumle) throws Exception {
        List<Veri.Terim> s = Veri.sozluk(c);
        Cevirici.indir(de);
        assertTrue(Cevirici.hazir(de));
        List<String> okunan = Cevirici.oku(ciz(uyari, cumle), s);
        List<Cevirici.Sonuc> l = Cevirici.cevir(okunan, de, s);
        for (Cevirici.Sonuc x : l) Log.i("CEVIRI", x.asil + " => " + x.tr + " [" + x.seviye + "]");
        assertEquals(beklenen, l.get(0).tr);
        assertTrue(l.size() >= 2);
        assertNotEquals(l.get(1).asil, l.get(1).tr);
    }

    @Test public void ingilizce() throws Exception { dene(false, "Oil pressure too low", "Yağ basıncı çok düşük", "Your trunk was left open overnight"); }
    @Test public void almanca() throws Exception { dene(true, "Reifendruck zu niedrig", "Lastik havası çok az", "Bitte öffnen Sie das Fenster"); }

    @Test public void sozlukEslesme() {
        List<Veri.Terim> s = Veri.sozluk(c);
        assertEquals("Ayarlar", Veri.bul(s, "SETTINGS").tr);
        assertEquals("Motor çok sıcak", Veri.bul(s, "Engine too hot! Please stop").tr);
        assertNull(Veri.bul(s, "Hello world"));
    }

    @Test public void havaDurumu() throws Exception {
        Hava h = Hava.getir(41.249, 29.037);
        Log.i("CEVIRI", "hava " + h.sicaklik + " C, " + h.yon + " " + h.ruzgar + ", sert " + h.sert + ", yagmur " + h.yagmur + ", dalga " + h.dalga + ", durum " + h.durum());
        assertTrue(h.sicaklik > -30 && h.sicaklik < 50);
        h.kod = 0; h.dalga = Double.NaN; h.sert = 20; assertEquals(Hava.UYGUN, h.durum());
        h.sert = 35; assertEquals(Hava.DIKKAT, h.durum());
        h.sert = 10; h.dalga = 1.6; assertEquals(Hava.GITME, h.durum());
    }

    @Test public void yedekGidipGelir() throws Exception {
        android.content.SharedPreferences k = c.getSharedPreferences("test", 0);
        k.edit().clear().putString("meralar", "[{\"ad\":\"Gizli\",\"yer\":\"41.1, 29.1\"}]").commit();
        String m = Yedek.metin(k);
        k.edit().clear().commit();
        Yedek.yukle(k, m);
        assertTrue(k.getString("meralar", "").contains("Gizli"));
        Yedek.yukle(k, m.replace("balikciYolu", "turkunYolu"));
        try { Yedek.yukle(k, "{\"baska\":1}"); fail(); } catch (org.json.JSONException e) { /* beklenen */ }
        assertTrue(k.getString("meralar", "").contains("Gizli"));
    }

    @Test public void paylasilanAdres() {
        assertEquals("Galata Kulesi, Bereketzade, Beyoğlu", YolEkrani.adresi("Galata Kulesi\nBereketzade, Beyoğlu\nhttps://maps.app.goo.gl/abc"));
        assertEquals("", YolEkrani.adresi("https://maps.app.goo.gl/abc"));
    }

    @Test public void meraKonumlari() {
        assertEquals(18, Veri.oku(c, "meralar.txt").size());
        for (String[] p : Veri.oku(c, "meralar.txt")) {
            double[] k = MeraEkrani.konum(p[1] + "," + p[2]);
            assertTrue(p[0], k != null && k[0] > 40.8 && k[0] < 41.4 && k[1] > 28 && k[1] < 30);
        }
        assertNull(MeraEkrani.konum("Rumeli Feneri, Sarıyer"));
    }

    @Test public void simgelerVar() {
        for (String[] p : Veri.oku(c, "isiklar.txt"))
            assertNotEquals(p[0], 0, c.getResources().getIdentifier("l_" + p[0], "drawable", c.getPackageName()));
    }
}
