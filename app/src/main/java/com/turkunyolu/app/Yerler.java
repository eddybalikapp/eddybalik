package com.turkunyolu.app;

import android.content.SharedPreferences;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Kayıtlı yerler; yalnızca bu telefonda saklanır. */
final class Yerler {
    static final class Yer {
        String ad, adres;
        Yer(String ad, String adres) { this.ad = ad; this.adres = adres; }
    }

    private final SharedPreferences kayit;
    /** İlk iki yer her zaman ev ve iştir; adresleri boş olabilir. */
    final List<Yer> liste = new ArrayList<>();

    Yerler(SharedPreferences kayit) {
        this.kayit = kayit;
        try {
            JSONArray a = new JSONArray(kayit.getString("yerler", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                liste.add(new Yer(o.getString("ad"), o.getString("adres")));
            }
        } catch (JSONException e) {
            liste.clear();
        }
        if (liste.size() < 2) {
            liste.clear();
            liste.add(new Yer("Eve git", ""));
            liste.add(new Yer("İşe git", ""));
        }
    }

    static boolean sabit(int i) { return i == 0 || i == 1; }

    void sil(int i) {
        if (sabit(i)) liste.get(i).adres = "";
        else liste.remove(i);
        yaz();
    }

    void yaz() {
        JSONArray a = new JSONArray();
        try {
            for (Yer y : liste) a.put(new JSONObject().put("ad", y.ad).put("adres", y.adres));
        } catch (JSONException e) {
            return;
        }
        kayit.edit().putString("yerler", a.toString()).apply();
    }
}
