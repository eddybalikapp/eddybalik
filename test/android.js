// Emülatörde gerçek uygulamayı dener: kayıt, bildirim, geri tuşu, yeniden açılış, ekran görüntüleri
const {_android}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');
const PKG='com.eddybalik.songun',sh=c=>execSync(`adb shell ${JSON.stringify(c)}`).toString(),bekle=ms=>new Promise(r=>setTimeout(r,ms));
const cek=n=>fs.writeFileSync(`cikti/${n}.png`,execSync('adb exec-out screencap -p',{maxBuffer:1e8}));
const iso=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ok=(k,m)=>{console.log(k?'TAMAM':'BASARISIZ',m);if(!k)process.exitCode=1};
(async()=>{fs.mkdirSync('cikti',{recursive:true});
const ac=async()=>{sh(`am start -W -n ${PKG}/.MainActivity`);await bekle(6000);const[d]=await _android.devices();d.setDefaultTimeout(60000);const w=await d.webView({pkg:PKG});return{d,p:await w.page()}};
sh('settings put global hide_error_dialogs 1');sh('am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS');sh(`cmd locale set-app-locales ${PKG} --locales tr-TR`);
const demo=s=>{sh('settings put global sysui_demo_allowed 1');const k='am broadcast -a com.android.systemui.demo -e command ';if(!s)return sh(k+'exit');sh(k+'enter');sh(k+'clock -e hhmm 0900');sh(k+'notifications -e visible false');sh(k+'battery -e level 100 -e plugged false')};demo(1);
let{d,p}=await ac();await p.waitForSelector('.chips');cek('bos');
const add=async(chip,ad,t,tek,tut)=>{await p.evaluate(([chip,ad,t,tek,tut])=>{const g=i=>document.getElementById(i);const b=[...document.querySelectorAll('.chips button')].find(x=>x.textContent==chip);(b||g('new')).click();if(ad)g('ad').value=ad;if(t)g('tarih').value=t;if(tek!=null)g('tekrar').value=tek;if(tut)g('tutar').value=tut},[chip,ad,t,tek,tut]);};
const kaydet=async()=>{await p.evaluate(()=>document.querySelector('button[type=submit]').click());await bekle(1500)};
await add('Trafik sigortası',null,iso(3),null,'9.800');await bekle(4000);cek('form');await kaydet();
ok(/permissioncontroller|GrantPermissions/.test(sh('dumpsys activity activities')),'bildirim izni soruldu');cek('izin');
{sh('uiautomator dump /sdcard/u.xml');const m=sh('cat /sdcard/u.xml').match(/permission_allow_button"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);ok(!!m,'izin düğmesi bulundu');if(m)sh(`input tap ${(+m[1]+ +m[3])>>1} ${(+m[2]+ +m[4])>>1}`);await bekle(2000)}
await add('Fatura','Elektrik faturası',iso(6),1,'640');await kaydet();
await add('Abonelik','Dizi aboneliği',iso(12),1,'229,99');await kaydet();
await add('MTV taksidi',null,null,null,'2.450');await kaydet();
await add('Araç muayenesi',null,iso(74),null,'3.288');await kaydet();
await add('Garanti bitişi','Çamaşır makinesi garantisi',iso(140),null,null);await kaydet();
await bekle(5000);await p.evaluate(()=>scrollTo(0,0));await bekle(800);cek('liste');
await p.evaluate(()=>document.querySelector('.list').scrollIntoView());await p.evaluate(()=>scrollBy(0,-90));await bekle(800);cek('liste2');
const al=sh('dumpsys alarm');const n=(al.match(/songun/g)||[]).length;ok(n>5,`alarm kayıtları: ${n}`);
fs.writeFileSync('cikti/bekleyen.txt',await p.evaluate(async()=>(await Capacitor.Plugins.LocalNotifications.getPending()).notifications.map(n=>new Date(n.schedule.at).toISOString()+' | '+n.title+' | '+n.body).join('\n')));
await p.evaluate(()=>document.getElementById('dene').click());await bekle(4000);
demo(0);ok(/Bildirimler çalışıyor/.test(sh('dumpsys notification --noredact')),'deneme bildirimi geldi');sh('cmd statusbar expand-notifications');await bekle(1500);cek('bildirim');sh('cmd statusbar collapse');await bekle(800);
await p.evaluate(()=>document.getElementById('set').scrollIntoView());await bekle(800);cek('ayarlar');
await p.evaluate(()=>document.querySelector('[data-ed]').click());await bekle(700);sh('input keyevent 4');await bekle(1000);
ok(await p.evaluate(()=>!document.getElementById('dlg').open),'geri tuşu pencereyi kapattı');
// zamanlı bildirim: saati ileri al
sh(`am force-stop com.android.settings`);await d.close().catch(()=>{});
({d,p}=await ac());ok((await p.evaluate(()=>document.querySelectorAll('.it').length))==6,'yeniden açılınca 6 kayıt duruyor');await d.close().catch(()=>{});
sh('input keyevent 3');await bekle(1500);sh('service call notification 1');
const h=new Date();h.setDate(h.getDate()+3);h.setHours(8,59,50);const z=n=>String(n).padStart(2,'0');
execSync('adb root');await bekle(3000);sh('settings put global auto_time 0');sh(`date ${z(h.getMonth()+1)}${z(h.getDate())}${z(h.getHours())}${z(h.getMinutes())}${h.getFullYear()}.${z(h.getSeconds())}`);
let geldi=false;for(let i=0;i<24&&!geldi;i++){await bekle(15000);geldi=/Bugün son gün/.test(sh('dumpsys notification --noredact'))}
ok(geldi,'sigorta günü 09:00 bildirimi uygulama kapalıyken geldi');sh('cmd statusbar expand-notifications');await bekle(1500);cek('zamanli');
sh('cmd uimode night yes');sh('cmd statusbar collapse');({d,p}=await ac());await bekle(2500);if(await p.evaluate(()=>document.getElementById('dlg').open))sh('input keyevent 4');demo(1);await bekle(1500);await p.evaluate(()=>scrollTo(0,0));await bekle(800);cek('koyu');
ok(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor=='rgb(27, 22, 8)'),'koyu temaya geçti');
process.exit()})().catch(e=>{console.error(e);try{cek('hata')}catch{}process.exit(1)});
