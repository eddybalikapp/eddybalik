package com.balikciyolu.app;

import android.net.Uri;

/** Harita uygulamalarına giden bağlantılar. */
final class Baglanti {
    private Baglanti() {}

    static Uri googleYol(String adres) { return Uri.parse("google.navigation:mode=d&q=" + Uri.encode(adres)); }
    static Uri googleAra(String ne) { return Uri.parse("geo:0,0?q=" + Uri.encode(ne)); }
    static Uri yandexAra(String ne) { return Uri.parse("yandexnavi://map_search?text=" + Uri.encode(ne)); }

    static Uri yandexYol(double[] k) { return Uri.parse("yandexnavi://build_route_on_map?lat_to=" + k[0] + "&lon_to=" + k[1]); }

    static Uri webYol(String adres) {
        return Uri.parse("https://www.google.com/maps/dir/?api=1&travelmode=driving&dir_action=navigate&destination=" + Uri.encode(adres));
    }
    static Uri webAra(String ne) { return Uri.parse("https://www.google.com/maps/search/?api=1&query=" + Uri.encode(ne)); }
}
