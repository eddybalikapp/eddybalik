package com.balikciyolu.app;

import android.content.Context;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** assets içindeki sözlük, ışık ve cümle dosyaları. */
final class Veri {
    static final int MENU = 0, BILGI = 1, SERVIS = 2, DUR = 3;

    static final class Terim {
        final String en, de, tr, aciklama;
        final int seviye;
        Terim(String[] p) { en = p[0]; de = p[1]; tr = p[2]; aciklama = p[3]; seviye = Integer.parseInt(p[4].trim()); }
    }

    private Veri() {}

    static List<String[]> oku(Context c, String dosya) {
        List<String[]> l = new ArrayList<>();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getAssets().open(dosya), StandardCharsets.UTF_8))) {
            for (String s; (s = r.readLine()) != null; ) if (!s.isEmpty() && s.charAt(0) != '#') l.add(s.split("\\|", -1));
        } catch (IOException e) {
            throw new IllegalStateException(dosya, e);
        }
        return l;
    }

    static List<Terim> sozluk(Context c) {
        List<Terim> l = new ArrayList<>();
        for (String[] p : oku(c, "sozluk.txt")) l.add(new Terim(p));
        return l;
    }

    static String sade(String s) {
        return s.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{Nd}]+", " ").trim();
    }

    /** Önce birebir, sonra yazının içinde geçen en uzun çok kelimeli uyarı. */
    static Terim bul(List<Terim> sozluk, String yazi) {
        String s = sade(yazi);
        if (s.isEmpty()) return null;
        for (Terim t : sozluk) if (s.equals(t.en) || s.equals(t.de)) return t;
        Terim en = null;
        int uzun = 0;
        for (Terim t : sozluk) {
            if (t.seviye == MENU) continue;
            for (String k : new String[] {t.en, t.de})
                if (k.indexOf(' ') > 0 && k.length() > uzun && (" " + s + " ").contains(" " + k + " ")) { en = t; uzun = k.length(); }
        }
        return en;
    }
}
