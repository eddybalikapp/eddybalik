package com.balikciyolu.app;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Kayıtlı yerleri ve meraları dosyaya yazar, dosyadan geri yükler. */
final class Yedek {
    private static final String[] ALAN = {"yerler", "meralar", "son"};
    private Yedek() {}

    static String metin(SharedPreferences k) throws JSONException {
        JSONObject o = new JSONObject().put("balikciYolu", 1);
        for (String a : ALAN) o.put(a, new JSONArray(k.getString(a, "[]")));
        return o.toString(1);
    }

    /** Dosya bozuksa hiçbir şeyi değiştirmeden hata verir. */
    static void yukle(SharedPreferences k, String metin) throws JSONException {
        JSONObject o = new JSONObject(metin);
        // "turkunYolu": uygulamanın eski adıyla alınmış yedekler de açılır.
        if (!o.has("balikciYolu") && !o.has("turkunYolu")) throw new JSONException("yedek değil");
        JSONArray y = o.getJSONArray("yerler"), m = o.getJSONArray("meralar"), s = o.getJSONArray("son");
        for (int i = 0; i < y.length(); i++) { y.getJSONObject(i).getString("ad"); y.getJSONObject(i).getString("adres"); }
        for (int i = 0; i < m.length(); i++) { m.getJSONObject(i).getString("ad"); m.getJSONObject(i).getString("yer"); }
        for (int i = 0; i < s.length(); i++) s.getString(i);
        k.edit().putString("yerler", y.toString()).putString("meralar", m.toString()).putString("son", s.toString()).apply();
    }

    static void yaz(Context c, Uri u) throws IOException, JSONException {
        try (OutputStream o = c.getContentResolver().openOutputStream(u, "wt")) {
            if (o == null) throw new IOException();
            o.write(metin(c.getSharedPreferences("yol", Activity.MODE_PRIVATE)).getBytes(StandardCharsets.UTF_8));
        }
    }

    static void oku(Context c, Uri u) throws IOException, JSONException {
        StringBuilder b = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getContentResolver().openInputStream(u), StandardCharsets.UTF_8))) {
            for (int x; (x = r.read()) >= 0; ) { b.append((char) x); if (b.length() > 500000) throw new IOException("çok büyük"); }
        }
        yukle(c.getSharedPreferences("yol", Activity.MODE_PRIVATE), b.toString());
    }
}
