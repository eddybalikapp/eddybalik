// AdMob reklam kimlikleri.
// Şu an Google'ın DENEME kimlikleri duruyor: deneme reklamı gösterir, para kazandırmaz.
// AdMob hesabında uygulama ve reklam birimleri açılınca gerçek kimlikler buraya yazılır.
// iPhone'da reklam kapalı: Apple, çocuklara yönelik uygulamalarda üçüncü taraf reklamı istemiyor.
export default {
  android: {
    acik: true,
    uygulama: 'ca-app-pub-3940256099942544~3347511713', // AndroidManifest.xml içinde de aynısı olmalı
    odullu: 'ca-app-pub-3940256099942544/5224354917',
    gecis: 'ca-app-pub-3940256099942544/1033173712',
  },
  ios: {
    acik: false,
    uygulama: 'ca-app-pub-3940256099942544~1458002511',
    odullu: 'ca-app-pub-3940256099942544/1712485313',
    gecis: 'ca-app-pub-3940256099942544/4411468910',
  },
};
