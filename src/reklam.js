// Çocuklara uygun reklamlar: AdMob "çocuklara yönelik" işaretiyle, kişiselleştirilmemiş ve yalnızca genel izleyici (G) içerik.
import { Capacitor } from '@capacitor/core';
import { AdMob, MaxAdContentRating, RewardAdPluginEvents, InterstitialAdPluginEvents } from '@capacitor-community/admob';
import K from './reklam-kimlik.js';

const platform = Capacitor.getPlatform();
const kim = platform === 'android' ? K.android : platform === 'ios' ? K.ios : null;
const acik = !!(kim && kim.acik);
let odulHazir = false, gecisHazir = false;

async function odulYukle() {
  odulHazir = false;
  try { await AdMob.prepareRewardVideoAd({ adId: kim.odullu, npa: true }); odulHazir = true; }
  catch (e) { setTimeout(odulYukle, 45000); }
}
async function gecisYukle() {
  gecisHazir = false;
  try { await AdMob.prepareInterstitial({ adId: kim.gecis, npa: true }); gecisHazir = true; }
  catch (e) { setTimeout(gecisYukle, 60000); }
}

export async function reklamBaslat() {
  if (!acik) return;
  try {
    await AdMob.initialize({ tagForChildDirectedTreatment: true, tagForUnderAgeOfConsent: true, maxAdContentRating: MaxAdContentRating.General });
    odulYukle(); gecisYukle();
  } catch (e) { /* reklamsız devam */ }
}

function bekle(olaylar, sure) {
  return new Promise(coz => {
    const tut = []; let bitti = false;
    const son = (v) => { if (bitti) return; bitti = true; tut.forEach(h => h.then(x => x.remove())); clearTimeout(z); coz(v); };
    for (const [ad, fn] of olaylar) tut.push(AdMob.addListener(ad, (x) => fn(x, son)));
    const z = setTimeout(() => son(null), sure);
  });
}

export const reklam = {
  hazir: () => acik && odulHazir,
  async odullu() {
    if (!acik || !odulHazir) return false;
    odulHazir = false;
    let odul = false;
    const sonuc = bekle([
      [RewardAdPluginEvents.Rewarded, () => { odul = true; }],
      [RewardAdPluginEvents.Dismissed, (x, son) => son('kapandi')],
      [RewardAdPluginEvents.FailedToShow, (x, son) => son('hata')],
    ], 120000);
    try { await AdMob.showRewardVideoAd(); odul = true; } catch (e) { /* olaylara bakılır */ }
    await sonuc;
    odulYukle();
    return odul;
  },
  async gecis() {
    if (!acik || !gecisHazir) return;
    gecisHazir = false;
    const sonuc = bekle([
      [InterstitialAdPluginEvents.Dismissed, (x, son) => son('kapandi')],
      [InterstitialAdPluginEvents.FailedToShow, (x, son) => son('hata')],
    ], 90000);
    try { await AdMob.showInterstitial(); } catch (e) { return gecisYukle(); }
    await sonuc;
    gecisYukle();
  },
};
