// Oyun ile telefon arasındaki köprü: kayıt, geri tuşu, arka plana geçince duraklatma.
import { App } from '@capacitor/app';
import { Preferences } from '@capacitor/preferences';

let yaziyor;
window.oltaKopru = {
  async yukle() {
    try { const { value } = await Preferences.get({ key: 'kayit' }); return value ? JSON.parse(value) : null; } catch (e) { return null; }
  },
  kaydet(s) {
    const v = JSON.stringify(s); clearTimeout(yaziyor);
    yaziyor = setTimeout(() => Preferences.set({ key: 'kayit', value: v }).catch(() => {}), 60);
  },
  cikis() { App.exitApp(); }
};
App.addListener('backButton', () => { const g = window.oltaGeri; if (!(g && g())) App.exitApp(); });
App.addListener('appStateChange', ({ isActive }) => { if (!isActive && window.oltaArkaPlan) window.oltaArkaPlan(); });
