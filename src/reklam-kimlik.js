// AdMob reklam kimlikleri.
// Android: eddybalikapp@gmail.com AdMob hesabındaki gerçek kimlikler (20 Aralık 2026).
// iPhone: Google'ın deneme kimlikleri, ama iPhone'da reklam zaten kapalı.
// iPhone'da reklam kapalı: Apple, çocuklara yönelik uygulamalarda üçüncü taraf reklamı istemiyor.
export default {
  android: {
    acik: true,
    uygulama: 'ca-app-pub-9860366832171541~4470186759', // AndroidManifest.xml içinde de aynısı olmalı
    odullu: 'ca-app-pub-9860366832171541/8082128705', // "ekstra_can" (ödüllü)
    gecis: 'ca-app-pub-9860366832171541/9698976059', // "bolum_arasi" (geçiş)
  },
  ios: {
    acik: false,
    uygulama: 'ca-app-pub-3940256099942544~1458002511',
    odullu: 'ca-app-pub-3940256099942544/1712485313',
    gecis: 'ca-app-pub-3940256099942544/4411468910',
  },
};
