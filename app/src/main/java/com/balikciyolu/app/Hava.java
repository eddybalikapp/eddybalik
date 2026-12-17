package com.balikciyolu.app;

import android.os.SystemClock;
import android.util.Log;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Meranın havası, rüzgârı ve dalgası (Open-Meteo). Arka planda çağrılır. */
final class Hava {
    static final int UYGUN = 0, DIKKAT = 1, GITME = 2;
    int sicaklik, ruzgar, sert, yagmur, kod;
    String yon = "";
    /** Bilinmiyorsa NaN. */
    double dalga = Double.NaN;

    static Hava getir(double x, double y) throws IOException, JSONException {
        String k = String.format(Locale.ROOT, "latitude=%.3f&longitude=%.3f", x, y);
        Hava h = coz(new JSONObject(indir("https://api.open-meteo.com/v1/forecast?" + k
            + "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m"
            + "&hourly=wind_gusts_10m,precipitation_probability,weather_code&forecast_hours=6&wind_speed_unit=kmh&timezone=auto")));
        try {
            JSONObject d = new JSONObject(indir("https://marine-api.open-meteo.com/v1/marine?" + k + "&hourly=wave_height&forecast_hours=6&timezone=auto"));
            h.dalga = enCok(d.getJSONObject("hourly").getJSONArray("wave_height"));
        } catch (IOException | JSONException e) {
            // dalga bilgisi her noktada yok
        }
        return h;
    }

    static Hava coz(JSONObject o) throws JSONException {
        Hava h = new Hava();
        JSONObject c = o.getJSONObject("current"), s = o.getJSONObject("hourly");
        h.sicaklik = (int) Math.round(c.getDouble("temperature_2m"));
        h.ruzgar = (int) Math.round(c.getDouble("wind_speed_10m"));
        String[] y = {"kuzeyden", "kuzeydoğudan", "doğudan", "güneydoğudan", "güneyden", "güneybatıdan", "batıdan", "kuzeybatıdan"};
        h.yon = y[(int) Math.round(c.getDouble("wind_direction_10m") / 45) % 8];
        double g = enCok(s.getJSONArray("wind_gusts_10m")), p = enCok(s.getJSONArray("precipitation_probability"));
        if (Double.isNaN(g)) throw new JSONException("rüzgâr yok");
        h.sert = (int) Math.round(g);
        h.yagmur = Double.isNaN(p) ? -1 : (int) Math.round(p);
        h.kod = Math.max(c.getInt("weather_code"), (int) enCok(s.getJSONArray("weather_code")));
        return h;
    }

    private static double enCok(JSONArray a) {
        double m = Double.NaN;
        for (int i = 0; i < a.length(); i++) if (!a.isNull(i)) { double v = a.optDouble(i); if (Double.isNaN(m) || v > m) m = v; }
        return m;
    }

    boolean firtina() { return kod >= 95; }

    int durum() {
        if (firtina() || sert >= 50 || dalga >= 1.5) return GITME;
        if (sert >= 35 || dalga >= 0.8) return DIKKAT;
        return UYGUN;
    }

    /** Sunucu bazen geç veya hatalı cevap verir; vazgeçmeden önce üç kez dene. */
    private static String indir(String u) throws IOException {
        for (int deneme = 1; ; deneme++) {
            try {
                return birKez(u);
            } catch (IOException e) {
                Log.w("HAVA", "deneme " + deneme + ": " + e.getClass().getSimpleName() + (e.getMessage() == null ? "" : " " + e.getMessage().replaceAll("[?].*", "")));
                if (deneme == 3) throw e;
                SystemClock.sleep(700L * deneme);
            }
        }
    }

    private static String birKez(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(6000);
        c.setReadTimeout(8000);
        c.setRequestProperty("User-Agent", "BalikciYolu/3.0 (Android; com.balikciyolu.app)");
        int kod = c.getResponseCode();
        if (kod != 200) { c.disconnect(); throw new IOException("sunucu " + kod); }
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.UTF_8))) {
            StringBuilder b = new StringBuilder();
            for (String s; (s = r.readLine()) != null; ) b.append(s);
            return b.toString();
        } finally {
            c.disconnect();
        }
    }
}
