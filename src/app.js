import{Capacitor}from'@capacitor/core';
import{App}from'@capacitor/app';
import{Preferences}from'@capacitor/preferences';
import{LocalNotifications}from'@capacitor/local-notifications';
import{Filesystem,Directory,Encoding}from'@capacitor/filesystem';
import{Share}from'@capacitor/share';

const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const TEK=[[0,'Tekrar yok'],[1,'Her ay'],[3,'3 ayda bir'],[6,'6 ayda bir'],[12,'Her yıl'],[24,'2 yılda bir'],[60,'5 yılda bir'],[120,'10 yılda bir']];
const ONCE=[[0,'Aynı gün'],[1,'1 gün önce'],[3,'3 gün önce'],[7,'1 hafta önce'],[15,'15 gün önce'],[30,'30 gün önce'],[60,'60 gün önce']];
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},bugun=()=>D(iso(new Date()));
const kalan=s=>Math.round((D(s)-bugun())/864e5);
const gunEk=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
// ay ekle: ayın son gününe taşma, asıl günü (capa) koru
const ayEk=(s,n,capa)=>{const d=D(s),t=new Date(d.getFullYear(),d.getMonth()+n,1),son=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(capa||d.getDate(),son));return iso(t)};
const sonraki=x=>{let t=x.tarih;do t=ayEk(t,x.tekrar,x.capa);while(kalan(t)<0);return t};
const yazi=n=>n<0?`${-n} gün geçti`:n==0?'Bugün son gün':n==1?'Yarın son gün':`${n} gün kaldı`;
const tl=n=>Math.round(n).toLocaleString('tr-TR')+' TL';
const mtv=()=>{const y=bugun().getFullYear();return[`${y}-01-31`,`${y}-07-31`,`${y+1}-01-31`].find(t=>kalan(t)>=0)};
const SAB=[
 ['Araç muayenesi',24,30,'Tarih ruhsatında ya da muayene raporunda yazar. Bir gün bile gecikse bir aylık fark eklenir.'],
 ['MTV taksidi',6,7,'Taksitlerin son günü 31 Ocak ve 31 Temmuz. Tarihi senin için yazdım.',mtv],
 ['Trafik sigortası',12,15,'Poliçenin bitiş tarihini yaz. 15 gün önceden teklif toplamaya başla.'],
 ['Abonelik',1,3,'Bir sonraki çekim gününü yaz. Kullanmıyorsan o günden önce iptal et.'],
 ['Ücretsiz deneme',0,1,'Denemenin biteceği günü yaz. Bir gün önce iptal et ki para çekilmesin.'],
 ['Fatura',1,3,'Faturadaki son ödeme tarihini yaz.'],
 ['Kira',1,1,''],
 ['Kredi kartı',1,3,'Ekstredeki son ödeme tarihini yaz.'],
 ['Ürün iadesi',0,3,'İnternetten aldığın üründe cayma süresi teslimden sonra 14 gün. Teslim günü bugünse tarih hazır; değilse düzelt.',()=>gunEk(iso(bugun()),14)],
 ['Garanti bitişi',0,30,'Garanti belgesindeki bitiş tarihini yaz. Fişin yerini nota ekle.'],
 ['Pasaport',0,60,'Birçok ülke girişte en az 6 ay geçerli pasaport ister. Yolculuktan önce kontrol et.'],
 ['Ehliyet',0,60,'Tarih ehliyetinin üzerinde yazar.'],
 ['DASK',12,15,'Poliçenin bitiş tarihini yaz.']];
let rows=[],hazir=false,cur=null,undo=null,tt,saat=9,izin='prompt';

// her değişiklik tüm listeyi sırayla telefona yazar, sonra bildirimleri yeniler
let sira=Promise.resolve();
const sakla=liste=>(sira=sira.catch(()=>{}).then(async()=>{await Preferences.set({key:'kayitlar',value:JSON.stringify(liste)});rows=liste;ciz();planla()}));
const yaz=x=>sakla(rows.filter(r=>r.id!=x.id).concat(x));
const sil=id=>sakla(rows.filter(r=>r.id!=id));
const dene=async(p,m,u)=>{try{await p();toast(m,u)}catch(e){toast('Kaydedilemedi. Telefonda boş yer kaldığını kontrol et.')}};
const toast=(m,u)=>{const t=$('toast');t.firstChild.textContent=m;undo=u||null;t.lastChild.hidden=!u;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,u?8000:5000)};
$('toast').lastChild.onclick=()=>{const u=undo;$('toast').hidden=true;u&&dene(u,'Geri alındı.')};

const satir=x=>{const d=D(x.tarih),k=kalan(x.tarih),ek=[yazi(k)];if(x.tutar)ek.push(tl(x.tutar));if(x.tekrar)ek.push((TEK.find(t=>t[0]==x.tekrar)||[0,''])[1].toLocaleLowerCase('tr'));
 return`<div class="it ${k<0?'late':''}"><div class="d"><b>${d.getDate()}</b>${AY[d.getMonth()].slice(0,3)}${d.getFullYear()!=bugun().getFullYear()?" '"+pad(d.getFullYear()%100):''}</div><button class="m" data-ed="${esc(x.id)}"><b>${esc(x.ad)}</b><span>${esc(ek.join(', '))}</span></button><button class="ok" data-ok="${esc(x.id)}" aria-label="${esc(x.ad)} yapıldı"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L18 6"/></svg></button></div>`};
const ciz=()=>{if(!hazir)return;$('new').hidden=false;
 const a=rows.filter(x=>!x.bitti&&/^\d{4}-\d\d-\d\d$/.test(x.tarih)).sort((p,q)=>p.tarih<q.tarih?-1:p.tarih>q.tarih?1:0),b=bugun();
 let h='';
 if(!a.length){h=`<section class="leaf empty"><div class="top"><span>${AY[b.getMonth()]}</span><span>${b.getFullYear()}</span></div><div class="n">${b.getDate()}</div><div class="t">İlk tarihini ekle</div><div class="k">Yaklaşan ilk son gün burada büyük yazacak.</div></section>`}
 else{const x=a[0],d=D(x.tarih);
 h=`<section class="leaf"><div class="top"><span>${AY[d.getMonth()]} ${d.getFullYear()}</span><span>${GUN[d.getDay()]}</span></div><div class="n">${d.getDate()}</div><div class="t">${esc(x.ad)}</div><div class="k">${esc(yazi(kalan(x.tarih))+(x.tutar?', '+tl(x.tutar):''))}</div><div class="a"><button data-ok="${esc(x.id)}">Yapıldı</button><button class="g" data-ed="${esc(x.id)}">Aç</button></div></section>`;
 const ay=a.filter(x=>kalan(x.tarih)<=30).reduce((s,x)=>s+(+x.tutar||0),0),yil=a.reduce((s,x)=>s+(x.tekrar&&x.tekrar<=12?(+x.tutar||0)*12/x.tekrar:0),0);
 if(ay||yil)h+=`<section class="sum"><div><b>${tl(ay)}</b><span>30 gün içinde ödenecek</span></div><div><b>${tl(yil)}</b><span>tekrarlayanların bir yılı</span></div></section>`;
 const G=[['Günü geçenler',k=>k<0],['Bu hafta',k=>k>=0&&k<=7],['Bu ay',k=>k>7&&k<=30],['Daha sonra',k=>k>30]];
 for(const[ad,f]of G){const s=a.filter(x=>f(kalan(x.tarih)));if(s.length)h+=`<h2>${ad}<span>${s.length}</span></h2><div class="list">${s.map(satir).join('')}</div>`}
 }
 const var_=new Set(a.map(x=>x.ad)),s=SAB.map((t,i)=>[t,i]).filter(([t])=>!var_.has(t[0])||['Abonelik','Ücretsiz deneme','Fatura','Kredi kartı','Ürün iadesi','Garanti bitişi'].includes(t[0]));
 h+=`<h2>${a.length?'Bunlar da aklında olsun':'Hangisiyle başlayalım?'}</h2><div class="chips">${s.map(([t,i])=>`<button data-s="${i}">${t[0]}</button>`).join('')}</div>`;
 if(izin=='denied'&&a.length)h=`<div class="warn"><p><b>Bildirimler kapalı.</b> Son günleri haber veremem. Telefonunun Ayarlar bölümünde Son Gün için bildirimleri aç.</p></div>`+h;
 $('app').innerHTML=h};

$('tekrar').innerHTML=TEK.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');
$('once').innerHTML=ONCE.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('');
const MIN=[['1 hafta sonra',t=>gunEk(t,7)],['14 gün sonra',t=>gunEk(t,14)],['1 ay sonra',t=>ayEk(t,1)],['1 yıl sonra',t=>ayEk(t,12)]];
$('mini').innerHTML=MIN.map((m,i)=>`<button type="button" class="g" data-m="${i}">${m[0]}</button>`).join('');
$('mini').onclick=e=>{const m=e.target.dataset.m;if(m)$('tarih').value=MIN[m][1](iso(bugun()))};
const ipucu=m=>{$('tip').textContent=m||'';$('tip').hidden=!m};
const hata=m=>{$('err').textContent=m||'';$('err').hidden=!m};
const ac=(x,s)=>{cur=x||null;hata();$('f').reset();$('ft').textContent=x?'Düzenle':'Yeni tarih';$('del').hidden=!x;
 const v=x||(s?{ad:s[0],tekrar:s[1],once:s[2],tarih:s[4]?s[4]():''}:{tekrar:0,once:3,ad:'',tarih:''});
 $('ad').value=v.ad;$('tarih').value=v.tarih;$('tekrar').value=v.tekrar;$('once').value=v.once;$('tutar').value=v.tutar?String(v.tutar).replace('.',','):'';$('not').value=v.not||'';
 ipucu(s?.[3]||(x&&SAB.find(t=>t[0]==x.ad)?.[3]));$('dlg').showModal();$('dlg').scrollTop=0};
const para=s=>{s=s.trim().replace(/\s|TL|₺/gi,'');if(!s)return 0;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return/^\d+(\.\d+)?$/.test(s)?+s:NaN};
$('f').onsubmit=e=>{e.preventDefault();const ad=$('ad').value.trim(),tarih=$('tarih').value,tutar=para($('tutar').value);
 if(!ad)return hata('Ne için olduğunu yaz.');if(!tarih)return hata('Son günü seç.');if(isNaN(tutar))return hata('Tutarı yalnızca rakamla yaz.');
 const eski=cur,x={id:cur?.id||'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ad,tarih,tekrar:+$('tekrar').value,once:+$('once').value,tutar,not:$('not').value.trim(),capa:eski&&eski.tarih==tarih?eski.capa:D(tarih).getDate(),bitti:false};
 $('dlg').close();dene(()=>yaz(x),eski?'Değişiklik kaydedildi.':'Eklendi.',eski?()=>yaz(eski):null).then(izinIste)};
$('del').onclick=()=>{const x=cur;$('dlg').close();dene(()=>sil(x.id),`${x.ad} silindi.`,()=>yaz(x))};
$('close').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()};
$('new').onclick=()=>ac();
$('app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const bul=i=>rows.find(r=>r.id==i);
 if(b.dataset.s)ac(null,SAB[b.dataset.s]);
 else if(b.dataset.ed)ac(bul(b.dataset.ed));
 else if(b.dataset.ok){const x=bul(b.dataset.ok);if(!x)return;const y=x.tekrar?{...x,tarih:sonraki(x)}:{...x,bitti:true},d=D(y.tarih);
  dene(()=>yaz(y),x.tekrar?`Tamam. Sıradaki: ${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`:`${x.ad} tamamlandı.`,()=>yaz(x))}};


// ---- bildirimler ----
const gunSaat=s=>{const d=D(s);d.setHours(saat,0,0,0);return d};
const ios=Capacitor.getPlatform()=='ios';
const bildirimler=()=>{const l=[],simdi=Date.now()+5000,koy=(x,g,body)=>{const at=gunSaat(g);if(+at>simdi)l.push({x,at,body})};
 for(const x of rows.filter(r=>!r.bitti)){let t=x.tarih;const kac=!x.tekrar?1:x.tekrar<=3?(ios?3:12):2;
  for(let i=0;i<kac;i++){const d=D(t),ne=x.tutar?` Tutar: ${tl(x.tutar)}.`:'';
   if(x.once)koy(x,gunEk(t,-x.once),`${x.once} gün kaldı. Son gün ${d.getDate()} ${AY[d.getMonth()]} ${GUN[d.getDay()]}.${ne}`);
   koy(x,t,`Bugün son gün.${ne}`);
   if(!i)koy(x,gunEk(t,1),'Son gün dündü. Hallettiysen "Yapıldı" de.');
   if(x.tekrar)t=ayEk(t,x.tekrar,x.capa)}}
 return l.sort((a,b)=>a.at-b.at).slice(0,ios?60:300).map((n,i)=>({id:i+1,title:n.x.ad,body:n.body,channelId:'son-gun',isExactNotification:false,schedule:{at:n.at,allowWhileIdle:true},extra:{id:n.x.id}}))};
let plan=Promise.resolve();
const planla=()=>(plan=plan.catch(()=>{}).then(async()=>{if(izin!='granted')return;
 const p=await LocalNotifications.getPending();if(p.notifications.length)await LocalNotifications.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
 const l=bildirimler();if(l.length)await LocalNotifications.schedule({notifications:l})}).catch(e=>console.error('bildirim',e)));
const izinBak=async()=>{const o=izin;izin=(await LocalNotifications.checkPermissions().catch(()=>({display:'denied'}))).display;if(o!=izin)ciz()};
const izinIste=async()=>{await izinBak();if(izin=='prompt'||izin=='prompt-with-rationale'){izin=(await LocalNotifications.requestPermissions().catch(()=>({display:'denied'}))).display;ciz()}planla()};
$('saat').innerHTML=Array.from({length:16},(_,i)=>i+7).map(h=>`<option value="${h}">${pad(h)}:00</option>`).join('');
$('saat').onchange=async e=>{saat=+e.target.value;await Preferences.set({key:'saat',value:String(saat)});planla()};
$('dene').onclick=async()=>{await izinIste();if(izin!='granted')return toast('Önce telefon ayarlarından Son Gün bildirimlerini aç.');
 try{await LocalNotifications.schedule({notifications:[{id:999999,title:'Son Gün',body:'Bildirimler çalışıyor.',channelId:'son-gun',isExactNotification:false}]});toast('Gönderildi. Bildirim çubuğuna bak.')}catch{toast('Bildirim gönderilemedi.')}};

// ---- yedek ----
$('yedek').onclick=async()=>{if(!rows.length)return toast('Yedeklenecek kayıt yok.');
 try{const f=await Filesystem.writeFile({path:`son-gun-yedek-${iso(bugun())}.json`,data:JSON.stringify({uygulama:'son-gun',surum:1,kayitlar:rows},null,1),directory:Directory.Cache,encoding:Encoding.UTF8});
  await Share.share({title:'Son Gün yedeği',files:[f.uri]})}catch(e){if(!/cancel/i.test(e?.message||''))toast('Yedek alınamadı.')}};
$('yukle').onclick=()=>$('dosya').click();
const gecerli=x=>x&&typeof x.id=='string'&&/^\w{1,40}$/.test(x.id)&&typeof x.ad=='string'&&x.ad.trim()&&/^\d{4}-\d\d-\d\d$/.test(x.tarih)&&iso(D(x.tarih))==x.tarih;
$('dosya').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const l=(JSON.parse(await f.text()).kayitlar||[]).filter(gecerli).map(x=>({id:x.id,ad:x.ad.slice(0,60),tarih:x.tarih,tekrar:TEK.some(t=>t[0]===x.tekrar)?x.tekrar:0,once:ONCE.some(t=>t[0]===x.once)?x.once:3,tutar:+x.tutar>0?+x.tutar:0,not:String(x.not||'').slice(0,300),capa:x.capa>=1&&x.capa<=31?Math.floor(x.capa):D(x.tarih).getDate(),bitti:!!x.bitti}));
  if(!l.length)throw 0;const eski=rows,m=new Map(rows.map(r=>[r.id,r]));l.forEach(x=>m.set(x.id,x));await dene(()=>sakla([...m.values()]),`${l.length} kayıt geri yüklendi.`,()=>sakla(eski));izinIste()}
 catch{toast('Bu dosya bir Son Gün yedeği değil.')}};

// ---- açılış ----
(async()=>{const[k,s]=await Promise.all([Preferences.get({key:'kayitlar'}),Preferences.get({key:'saat'})]);
 try{rows=JSON.parse(k.value)||[]}catch{rows=[]}if(s.value)saat=+s.value;$('saat').value=saat;
 await izinBak();hazir=true;ciz();
 if(Capacitor.getPlatform()=='android')await LocalNotifications.createChannel({id:'son-gun',name:'Son gün uyarıları',importance:4,visibility:0}).catch(()=>{});
 planla();
 LocalNotifications.addListener('localNotificationActionPerformed',e=>{const x=rows.find(r=>r.id==e.notification?.extra?.id&&!r.bitti);if(x){if($('dlg').open)$('dlg').close();ac(x)}});
 App.addListener('backButton',()=>{if($('dlg').open)$('dlg').close();else App.exitApp()}).catch?.(()=>{});
 App.addListener('resume',async()=>{await izinBak();ciz();planla()})})();
