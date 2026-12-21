{
/* ================= SABİTLER & VERİ ================= */
const W=960,H=540,WY=200;
const $=i=>document.getElementById(i);
const cv=$('cv'),c=cv.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=u=>1-(1-u)*(1-u);

const BAITS={
 silikonMini:{ad:'Mini silikon',d:'2 inç yumuşak silikon, jig kafalı',mode:'move',sink:45,col:'#ff6fb5'},
 karides:{ad:'Karides',d:'Doğal yem, dipte bekletilir',mode:'still',sink:75,col:'#f4a07a'},
 kasikMini:{ad:'Mini kaşık',d:'3–5 g parlak kaşık',mode:'move',sink:90,flutter:1,col:'#dfe6ea'},
 maket:{ad:'Maket balık',d:'Dalıcı maket, sararak oynatılır',mode:'move',sink:45,col:'#5fb0ff'},
 kasik:{ad:'Kaşık (20 g)',d:'Uzağa gider, parlayarak döner',mode:'move',sink:120,flutter:1,col:'#e8eef2'},
 silikonBuyuk:{ad:'Büyük silikon',d:'4–5 inç shad, kurşun kafa',mode:'move',sink:70,col:'#9be15d'},
 mamun:{ad:'Mamun',d:'Deniz kurdu; kurşunla dibe iner',mode:'still',sink:150,col:'#c85a3c'},
 sardalya:{ad:'Sardalya fileto',d:'Yağlı, kokulu doğal yem',mode:'still',sink:140,col:'#b9c8d6'},
 tuyCapari:{ad:'Tüylü çapari',d:'Çok iğneli, tüylü takım',mode:'move',sink:120,flutter:1,col:'#ffd23f'},
 yemliCapari:{ad:'Yemli çapari',d:'İğnelere küçük karides takılır',mode:'any',sink:110,flutter:1,col:'#ffe08a'},
 slowJig:{ad:'Slow jig 150 g',d:'Yavaş, yalpalayarak düşer',mode:'move',sink:170,flutter:1,col:'#ff8a3d'},
 speedJig:{ad:'Speed jig 200 g',d:'Hızlı zıplatılır, avcıları kızdırır',mode:'move',sink:210,flutter:1,col:'#7bd3ff'},
 inchiku:{ad:'Inchiku',d:'Kurşun kafa + ahtapot etek',mode:'move',sink:180,flutter:1,col:'#ff4f6d'}
};
const DISC={
 lrf:{ad:'LRF',d:'Hafif takım, küçük yemler. Liman ve kayalık. Kısa atış.',baits:['silikonMini','karides','kasikMini'],range:.5,v:0},
 spin:{ad:'Spin',d:'Suni yemi atıp sararak oynat. Avcı balıklar için.',baits:['maket','kasik','silikonBuyuk'],range:.8,v:0},
 surf:{ad:'Surf',d:'Kumsaldan uzağa at, doğal yemle dipte bekle.',baits:['mamun','karides','sardalya'],range:1,v:0},
 capari:{ad:'Çapari',d:'Sürü balıkları için dikey oynatılan çok iğneli takım.',baits:['tuyCapari','yemliCapari'],range:.42,v:1},
 jig:{ad:'Jig',d:'Ağır metal yemi dibe indir, zıplatarak çek. Derin su ister.',baits:['slowJig','speedJig','inchiku'],range:.28,v:1}
};
const SPOTS={
 liman:{ad:'Gece Limanı',d:'Lamba altı, iskele ayakları. Sığ ve taşlı dip.',night:1,feet:184,minX:205,good:['lrf','capari'],
  bed:x=>468+Math.sin(x*.031)*7,sky:['#050918','#1b2350'],water:['#0f5163','#02151c'],sand:'#4d4a3a',
  fish:{istavrit:5,isparoz:4,zargana:2,levrek:2,karagoz:2,trakonya:2,iskorpit:3,aslan:1,balon:1,cipura:1}},
 kayalik:{ad:'Kayalık Burun',d:'Akıntılı kayalar, köpüklü su. Avcı balık merası.',feet:168,minX:235,good:['spin','lrf'],
  bed:x=>482+Math.sin(x*.021)*16,sky:['#3f9ddc','#d6f1ff'],water:['#1e94ad','#053544'],sand:'#7d7a5e',
  fish:{levrek:4,lufer:4,karagoz:3,isparoz:2,iskorpit:3,aslan:2,zargana:2,akya:1,cipura:1,balon:1}},
 kumsal:{ad:'Uzun Kumsal',d:'Gün batımı, kumlu dip. Uzak atış ister.',feet:191,minX:300,good:['surf'],
  bed:x=>x<360?WY+(x-150)*.55:WY+115+(x-360)/(W-360)*190,sky:['#ff7f57','#ffe2b3'],water:['#2aa6b4','#073f4c'],sand:'#e6c98e',
  fish:{mirmir:5,cipura:3,karagoz:2,trakonya:4,vatoz:2,kalkan:1,levrek:1,isparoz:1}},
 acik:{ad:'Açık Deniz',d:'Tekneyle derin su. Jig ve çapari merası.',boat:1,feet:0,minX:60,good:['jig','capari'],
  bed:x=>532,sky:['#337fcf','#c4e6ff'],water:['#1566a8','#021c38'],sand:'#34434d',
  fish:{istavrit:3,uskumru:4,palamut:3,sinarit:2,fangri:2,lufer:2,iskorpit:2,balon:2,akya:1}}
};

const FISH={
 istavrit:{ad:'İstavrit',lat:'Trachurus mediterraneus',k:'ok',w:[.05,.35],len:[26,42],dp:[.12,.6],tier:1,val:60,spd:75,fight:1.1,
  disc:['lrf','capari'],bait:['silikonMini','kasikMini','tuyCapari','yemliCapari'],
  lk:{sh:'slim',h:.2,top:'#3d6c84',mid:'#b8ced6',bot:'#eef4f5',pat:'scute'},
  info:'Sürüyle dolaşır. Gece liman ışığına gelen küçük canlıları avlar; çapariye ve küçük silikona bayılır.'},
 uskumru:{ad:'Uskumru',lat:'Scomber scombrus',k:'ok',w:[.15,.6],len:[34,50],dp:[.15,.55],tier:1,val:70,spd:95,fight:1.3,jump:1,
  disc:['capari','spin'],bait:['tuyCapari','yemliCapari','kasik'],
  lk:{sh:'slim',h:.18,top:'#1f6f7a',mid:'#a9d3d0',bot:'#f2f6f4',pat:'uskumru'},
  info:'Hızlı yüzen bir sürü balığıdır. Parlak çapari tüyleri ve dönen kaşık onu kızdırır.'},
 isparoz:{ad:'İsparoz',lat:'Diplodus annularis',k:'ok',w:[.05,.25],len:[24,36],dp:[.6,.97],tier:1,val:55,spd:55,fight:1.2,
  disc:['lrf','surf'],bait:['karides','silikonMini','mamun'],
  lk:{sh:'deep',h:.3,top:'#a8a06a',mid:'#d9d6b8',bot:'#f4f1e2',pat:'tailspot',fin:'#e8cf6a'},
  info:'Kayalık ve çayırlık diplerde dolaşır. Kuyruk sapındaki siyah halka onu ele verir. Karidesi çok sever.'},
 karagoz:{ad:'Karagöz',lat:'Diplodus vulgaris',k:'ok',w:[.15,1.1],len:[32,56],dp:[.6,.97],tier:1,val:80,spd:60,fight:1.5,
  disc:['lrf','surf'],bait:['karides','mamun'],
  lk:{sh:'deep',h:.31,top:'#8c8f8a',mid:'#c9ccc4',bot:'#eef0ea',pat:'band'},
  info:'Başında ve kuyruğunda iki siyah bant vardır. Kurnazdır; doğal yemi dipte sakin bekletirsen gelir.'},
 zargana:{ad:'Zargana',lat:'Belone belone',k:'ok',w:[.1,.5],len:[46,70],dp:[0,.18],tier:1,val:55,spd:100,fight:1.3,jump:1,
  disc:['lrf','spin'],bait:['kasikMini','kasik'],
  lk:{sh:'long',h:.07,top:'#2f7f5a',mid:'#9fd2bf',bot:'#eef7f2',pat:'none'},
  info:'Uzun gagalı, yüzeyde avlanan bir balıktır. Hızlı sarılan parlak kaşığın peşine takılır. Kılçıkları yeşildir!'},
 mirmir:{ad:'Mırmır',lat:'Lithognathus mormyrus',k:'ok',w:[.2,1],len:[32,52],dp:[.82,1],tier:1,val:85,spd:55,fight:1.4,
  disc:['surf'],bait:['mamun','karides'],
  lk:{sh:'deep',h:.26,top:'#b9b49a',mid:'#ddd9c6',bot:'#f6f3e7',pat:'vbars'},
  info:'Kumlu dipte sürüyle gezer, burnuyla kumu eşeleyip kurt arar. Surfçünün mamunla en sevdiği balıktır.'},
 cipura:{ad:'Çipura',lat:'Sparus aurata',k:'ok',w:[.3,2.5],len:[36,72],dp:[.7,1],tier:1,val:120,spd:55,fight:1.7,
  disc:['surf','lrf'],bait:['karides','mamun'],
  lk:{sh:'deep',h:.33,top:'#7f8c96',mid:'#c7d0d4',bot:'#f1f3f2',pat:'gold'},
  info:'Gözlerinin arasındaki altın bant ünlüdür. Güçlü çeneleriyle midye ve yengeç kırar; karides ve mamunla dipte avlanır.'},
 levrek:{ad:'Levrek',lat:'Dicentrarchus labrax',k:'ok',w:[.4,5],len:[40,110],dp:[.25,.8],tier:1,val:130,spd:70,fight:2,jump:1,
  disc:['spin','lrf'],bait:['maket','silikonBuyuk','silikonMini'],
  lk:{sh:'slim',h:.21,top:'#4b5e6b',mid:'#b9c6cc',bot:'#f3f6f7',pat:'levrek'},
  info:'Köpüklü kayalıkların avcısıdır. Hareket eden maket ve silikona saldırır. İri levrek ince LRF misinasını koparabilir.'},
 lufer:{ad:'Lüfer',lat:'Pomatomus saltatrix',k:'ok',w:[.3,3],len:[40,90],dp:[.1,.5],tier:1,val:110,spd:95,fight:2.2,teeth:1,jump:1,
  disc:['spin'],bait:['maket','kasik'],
  lk:{sh:'slim',h:.22,top:'#3f7b8f',mid:'#a7c7c7',bot:'#eef3f1',pat:'lufer'},
  info:'Keskin dişli, doymak bilmez bir avcı. İnce misinayı dişleriyle keser; spin takımıyla, kaşık ve maketle tutulur.'},
 palamut:{ad:'Palamut',lat:'Sarda sarda',k:'ok',w:[1,3],len:[56,84],dp:[.1,.45],tier:1,val:95,spd:110,fight:2.1,jump:1,
  disc:['spin','capari'],bait:['kasik','tuyCapari'],
  lk:{sh:'slim',h:.21,top:'#25506b',mid:'#a8c4cc',bot:'#f1f5f5',pat:'palamut'},
  info:'Sırtındaki eğik koyu çizgilerle tanınır. Sonbaharda sürüyle göç eder, hızlı kaşığa ve tüylü çapariye vurur.'},
 sinarit:{ad:'Sinarit',lat:'Dentex dentex',k:'ok',w:[1,8],len:[56,120],dp:[.7,1],tier:2,val:160,spd:65,fight:2.6,
  disc:['jig'],bait:['slowJig','speedJig','inchiku'],
  lk:{sh:'deep',h:.28,top:'#b06c7a',mid:'#dcb2b6',bot:'#f6e8e6',pat:'sinarit'},
  info:'Derin kayalıkların kralı. Güçlü dişleri vardır, dikey jig ve inchiku ile tekneden avlanır.'},
 fangri:{ad:'Fangri',lat:'Pagrus pagrus',k:'ok',w:[.5,4],len:[44,90],dp:[.75,1],tier:2,val:150,spd:60,fight:2.2,
  disc:['jig'],bait:['slowJig','inchiku'],
  lk:{sh:'deep',h:.31,top:'#d0606a',mid:'#eaa7a5',bot:'#fbe9e4',pat:'fangri'},
  info:'Pembe-kırmızı renkli, mavi benekli bir dip balığı. Yavaş düşen slow jig ve inchiku onu ikna eder.'},
 akya:{ad:'Akya',lat:'Lichia amia',k:'ok',w:[3,15],len:[90,150],dp:[.2,.6],tier:3,val:140,spd:90,fight:3.2,legend:1,jump:1,
  disc:['spin','jig'],bait:['maket','speedJig'],
  lk:{sh:'deep',h:.25,top:'#4a5b63',mid:'#bfc9cc',bot:'#f5f7f7',pat:'akya'},
  info:'Efsanevi gümüş avcı. Çok güçlüdür; ancak usta bir balıkçı ve sağlam bir takım onu kıyıya getirebilir.'},
 kalkan:{ad:'Kalkan',lat:'Scophthalmus maximus',k:'ok',w:[1,6],len:[60,110],dp:[.94,1],tier:3,val:200,spd:35,fight:2.4,legend:1,
  disc:['surf'],bait:['sardalya'],
  lk:{sh:'kalkan',h:.42,top:'#7d6a4e',mid:'#9a8565',bot:'#b9a37f',pat:'kalkan'},
  info:'Yassı bir dip balığıdır; iki gözü de aynı taraftadır, kuma uzanıp avını bekler. Surfle balık yemi kullanılarak tutulur.'},
 trakonya:{ad:'Trakonya',lat:'Trachinus draco',k:'v',w:[.1,.45],len:[30,46],dp:[.85,1],tier:1,val:0,spd:45,fight:1.2,
  disc:['lrf','surf'],bait:['karides','mamun','silikonMini'],
  lk:{sh:'slim',h:.17,top:'#8f8a5e',mid:'#cfc8a2',bot:'#f2eedb',pat:'trakonya',sp:'trakonya'},
  info:'Kuma gömülüp yatar. Sırt yüzgecindeki siyah dikenler ve solungaç kapağındaki diken zehirlidir. Sığ kumda yalınayak basmak sokulmaya yol açabilir.',
  q:{s:'Trakonya oltada çırpınıyor. Ne yaparsın?',o:['Elimle sırtından kavrar, iğneyi çıkarırım','Kalın eldiven ve pense ile tutar, dikenlere değmeden iğneyi çıkarırım','Ayağımla bastırıp sabitlerim'],a:1},
  after:'Sokulursa bölge dayanılabilecek kadar sıcak suya tutulur ve hemen bir sağlık kuruluşuna başvurulur. Eti yenir ama dikenleri dikkatle kesilmelidir.'},
 iskorpit:{ad:'İskorpit',lat:'Scorpaena porcus',k:'v',w:[.1,.6],len:[28,44],dp:[.78,1],tier:1,val:40,spd:30,fight:1.3,
  disc:['lrf','surf','jig'],bait:['karides','silikonMini','sardalya','inchiku','slowJig'],
  lk:{sh:'deep',h:.27,top:'#8b3c2a',mid:'#c06a45',bot:'#e8b48d',pat:'mottle',sp:'spiky'},
  info:'Kayalara kamufle olan kocaman ağızlı bir pusucu. Sırt yüzgecindeki dikenler zehirlidir. Eti lezzetlidir, çorbası meşhurdur.',
  q:{s:'İskorpit yakaladın. Kovaya nasıl alırsın?',o:['Kalın eldivenle, dikenleri geriye yatırarak tutar, iğneyi penseyle çıkarırım','Ağzından parmağımı sokup kaldırırım','Dikenleri sağlam, tutunmak için iyi bir yer'],a:0},
  after:'Doğru! Dikenleri batarsa yine sıcak su ve doktor. Temizlerken önce dikenler kesilir; eti çorbada harikadır.'},
 aslan:{ad:'Aslan balığı',lat:'Pterois miles',k:'v',w:[.15,.8],len:[34,52],dp:[.55,.95],tier:1,val:60,spd:28,fight:1.1,
  disc:['lrf','spin'],bait:['silikonMini','karides','silikonBuyuk'],
  lk:{sh:'deep',h:.26,top:'#a8422e',mid:'#e7c3b2',bot:'#f6e6dc',pat:'aslan',sp:'aslan'},
  info:'Kızıldeniz kökenli istilacı bir tür; Akdeniz kıyılarımızda yayılıyor. Uzun yüzgeç dikenleri zehirlidir. Dikenleri ayıklanınca eti yenir.',
  q:{s:'Aslan balığı çok güzel görünüyor! Ne yaparsın?',o:['Yüzgeçlerini okşayıp fotoğraf çekerim','Pense ve eldivenle tutar, dikenlere dokunmadan iğneyi alırım','Hemen denize geri atarım, nasılsa zararsız'],a:1},
  after:'İstilacı olduğu için kıyıya getirilmesi denize iyilik sayılır. Dikenleri dikkatle kesilip temizlenirse eti lezzetlidir.'},
 vatoz:{ad:'İğneli vatoz',lat:'Dasyatis pastinaca',k:'v',w:[1,6],len:[60,110],dp:[.95,1],tier:1,val:0,spd:35,fight:2.4,
  disc:['surf'],bait:['mamun','sardalya','karides'],
  lk:{sh:'flat',h:.5,top:'#6e6a5a',mid:'#8e8872',bot:'#c9c2a8',pat:'none'},
  info:'Kumlu dipte yaşayan yassı bir balık. Kuyruğundaki tırtıklı iğne zehirlidir. Sığ suda ayakları sürterek yürümek onları uzaklaştırır.',
  q:{s:'Oltaya iğneli vatoz geldi. Ne yaparsın?',o:['Kuyruğundan tutup kaldırırım','Üstüne basıp iğneyi çıkarırım','Kuyruğa yaklaşmadan misinayı kısa keser, suya bırakırım'],a:2},
  after:'Kuyruk iğnesi derin ve acılı yaralar açar. En güvenlisi mesafeyi koruyup misinayı kesmektir.'},
 balon:{ad:'Balon balığı',lat:'Lagocephalus sceleratus',k:'t',w:[.5,3],len:[44,76],dp:[.3,.9],tier:1,val:0,spd:60,fight:1.8,teeth:1,
  disc:['lrf','spin','surf','capari','jig'],bait:['karides','sardalya','silikonMini','silikonBuyuk','kasik','maket','inchiku','slowJig','mamun','yemliCapari'],
  lk:{sh:'round',h:.34,top:'#7b8b6a',mid:'#cdd2b8',bot:'#f6f5ea',pat:'balon'},
  info:'Süveyş Kanalı yoluyla gelen istilacı bir tür. Eti ve iç organları tetrodotoksin taşır; pişirmek zehri yok etmez, yemek öldürücü olabilir. Güçlü dişleri misinayı keser.',
  q:{s:'Oltaya balon balığı takıldı. Ne yaparsın?',o:['İyice pişirirsem zehri gider, akşam yemeği hazır','Asla yemem; eldiven ve penseyle iğneyi alır, yetkililere bildiririm','Arkadaşıma hediye ederim'],a:1},
  after:'Doğru karar hayat kurtarır. Balon balığı hiçbir şekilde yenmez ve satılmaz; dişlerine karşı da parmaklarını uzak tut.'}
};
const FORDER=['istavrit','uskumru','isparoz','karagoz','zargana','mirmir','cipura','levrek','lufer','palamut','sinarit','fangri','akya','kalkan','trakonya','iskorpit','aslan','vatoz','balon'];

const FISHERS=[
 {id:'mira',ad:'Mira',un:'Minik Kaptan',cost:0,disc:['spin'],rod:{ad:'Yıldız Spin 1,80 m',tier:1,cast:.6,line:3.2,reel:1,sense:1.35,len:84,col:'#ff5aa5'},
  lk:{kid:1,skin:'#f3c9a5',hair:'#c8492a',hs:'braids',hat:'hood',hatC:'#ffd23f',j:'#ffd23f',j2:'#d9a800',p:'#3b5ba5',bt:'#d8343a'},
  bio:'Dedesinden olta tutmayı öğrendi. Sakin ve sabırlı; spin takımıyla kayalıklarda şansını dener.'},
 {id:'ece',ad:'Ece',un:'LRF Ustası',cost:0,disc:['lrf'],rod:{ad:'Tüy LRF 2,10 m · 0,5–7 g',tier:1,cast:.45,line:2.4,reel:.95,sense:1.75,len:98,col:'#7fe0ff'},
  lk:{skin:'#e8b48e',hair:'#2b1d14',hs:'pony',hat:'beanie',hatC:'#2f6fdc',lamp:1,j:'#1f9e8f',j2:'#126c60',p:'#2c2f3a',bt:'#4a3326'},
  bio:'Gece liman ışıkları altında gram gram av yapar. Hassas oltası en hafif vuruşu bile hisseder.'},
 {id:'hasan',ad:'Hasan Dayı',un:'Kumsalın Surfçüsü',cost:0,disc:['surf'],rod:{ad:'Mızrak Surf 4,20 m · 100–200 g',tier:1,cast:1,line:6,reel:.78,sense:1.05,len:150,col:'#ffb347'},
  lk:{skin:'#c98b62',hair:'#8a8a8a',hs:'short',hat:'straw',hatC:'#e8cf8a',beard:'mus',bc:'#6b6b6b',j:'#5f7f3a',j2:'#405826',vest:'#c2a26b',p:'#6b5a45',bt:'#3a2c20'},
  bio:'Kırk yıldır aynı kumsalda. Ufka kadar atar, mamununu kimseyle paylaşmaz.'},
 {id:'nuri',ad:'Nuri Amca',un:'Çapari Ustası',cost:600,disc:['capari'],rod:{ad:'Ustanın Çaparisi 3,00 m',tier:2,cast:.5,line:5,reel:1.15,sense:1.25,len:112,col:'#d9d9d9'},
  lk:{skin:'#d9a07a',hair:'#bdbdbd',hs:'bald',hat:'flat',hatC:'#555b66',beard:'full',bc:'#d6d6d6',j:'#b23a3a',j2:'#842626',p:'#3d3d46',bt:'#222'},
  bio:'İstavrit ve uskumru sürüsünün yerini kokusundan bilir. Çaparisi asla dolaşmaz.'},
 {id:'deniz',ad:'Deniz',un:'Spin Avcısı',cost:1500,disc:['spin'],rod:{ad:'Kılıç Spin 2,70 m · 10–40 g',tier:2,cast:.82,line:7.5,reel:1.25,sense:1.3,len:110,col:'#ff7a2f'},
  lk:{skin:'#e0a47c',hair:'#3b2a20',hs:'short',hat:'capback',hatC:'#16243a',glasses:1,beard:'stub',bc:'#3b2a20',j:'#ff7a2f',j2:'#cc5512',p:'#2b3445',bt:'#20252e'},
  bio:'Şafak vakti kayalıklarda levrek ve lüfer kovalar. Maketi ustaca oynatır.'},
 {id:'riza',ad:'Kaptan Rıza',un:'Jig Kurdu',cost:3000,disc:['jig','capari'],rod:{ad:'Demir Jig 1,90 m · PE3',tier:3,cast:.45,line:16,reel:1.35,sense:1.3,len:82,col:'#c0c8d0'},
  lk:{skin:'#c88a66',hair:'#e6e6e6',hs:'short',hat:'captain',hatC:'#ffffff',beard:'full',bc:'#f0f0f0',j:'#1d2f57',j2:'#111d38',p:'#1d2433',bt:'#111'},
  bio:'Teknesiyle derin sulara açılır. Sinarit ve fangri ağır jiglerinden kaçamaz.'},
 {id:'reis',ad:'Lüfer Reis',un:'Efsane Balıkçı',cost:7000,disc:['lrf','spin','surf','capari','jig'],rod:{ad:'Altın Olta · tüm disiplinler',tier:3,cast:1,line:14,reel:1.45,sense:1.5,len:118,col:'#ffd54a'},
  lk:{skin:'#c98d68',hair:'#141414',hs:'long',hat:'sou',hatC:'#ffcc00',beard:'full',bc:'#1a1a1a',j:'#ffcc00',j2:'#d49b00',p:'#e8b800',bt:'#1a1a1a'},
  bio:'Boğazın efsanesi. Her takımı kullanır; akyayı ve kalkanı tutabilen tek balıkçı.'}
];
const FBY=Object.fromEntries(FISHERS.map(f=>[f.id,f]));

/* ================= KAYIT ================= */
const DEF={coins:0,owned:['mira','ece','hasan'],fisher:'mira',mode:'cocuk',seen:{},rec:{},best:0,mute:0,spot:'kayalik',disc:'spin',bait:'maket'};
let S=Object.assign({},DEF);
function load(d){let o=d&&d.coins!=null?d:null;if(!o){try{o=JSON.parse(localStorage.getItem('oltaUstasi')||'null')}catch(e){}}if(o)S=Object.assign({},DEF,o)}
function save(){try{localStorage.setItem('oltaUstasi',JSON.stringify(S))}catch(e){}try{window.oltaKopru&&window.oltaKopru.kaydet(S)}catch(e){}}

/* ================= SES ================= */
let AC=null,NB=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();const n=AC.sampleRate;NB=AC.createBuffer(1,n,n);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f1,f2,dur,type,vol,dl){const a=ac();if(!a||S.mute)return;const t=a.currentTime+(dl||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,f,vol){const a=ac();if(!a||S.mute||!NB)return;const t=a.currentTime;const s=a.createBufferSource();s.buffer=NB;const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(200,t+dur);const g=a.createGain();g.gain.setValueAtTime(vol||.25,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g).connect(a.destination);s.start(t);s.stop(t+dur)}
const SFX={cast:()=>noise(.35,3000,.18),splash:()=>{noise(.45,1800,.3);tone(300,120,.2,'sine',.08)},bigsplash:()=>{noise(.8,2400,.4);tone(180,60,.4,'sine',.12)},bite:()=>{tone(880,1320,.08,'square',.07);tone(1320,1760,.08,'square',.06,.09)},
 hook:()=>{tone(160,520,.15,'sawtooth',.12);noise(.12,3000,.15)},reel:()=>tone(1400,1200,.02,'square',.02),drag:()=>tone(2400,2200,.03,'square',.03),snap:()=>{tone(400,60,.35,'sawtooth',.15);noise(.15,4000,.2)},
 catch:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.18,'triangle',.12,i*.09))},flash:()=>{noise(.08,8000,.15);tone(2000,1200,.1,'triangle',.05)},bad:()=>{tone(220,110,.4,'square',.1)},good:()=>{tone(660,990,.15,'triangle',.12);tone(990,1320,.18,'triangle',.1,.12)},click:()=>tone(700,500,.05,'triangle',.06)};
const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};

/* ================= RENK YARDIMCILARI ================= */
function shade(hex,p){const n=parseInt(hex.slice(1),16);const f=v=>clamp(Math.round(v+p*2.55),0,255);return'#'+((1<<24)|(f(n>>16)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).slice(1)}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()}
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}

/* ================= BALIK SPRITE'LARI ================= */
const CL=200,SC=2,SPR={};
function bodyP(L,h,sh){
 const p=new Path2D();
 if(sh==='long'){p.moveTo(L*.5,0);p.lineTo(L*.24,-h*.35);p.bezierCurveTo(L*.12,-h*1.1,-L*.25,-h*1.0,-L*.4,-h*.4);p.lineTo(-L*.4,h*.4);p.bezierCurveTo(-L*.25,h*1.0,L*.12,h*1.1,L*.24,h*.35);p.closePath();return p}
 if(sh==='round'){p.moveTo(L*.44,0);p.bezierCurveTo(L*.42,-h*1.05,-L*.12,-h*1.2,-L*.34,-h*.3);p.lineTo(-L*.34,h*.3);p.bezierCurveTo(-L*.12,h*1.2,L*.42,h*1.05,L*.44,0);p.closePath();return p}
 const dp=sh==='deep';
 p.moveTo(L*.5,dp?h*.05:0);p.bezierCurveTo(L*.44,-h*(dp?1.0:.85),L*(dp?.05:.02),-h*1.08,-L*.36,-h*.24);
 p.lineTo(-L*.36,h*.22);p.bezierCurveTo(L*.02,h*(dp?1.0:.95),L*.42,h*.85,L*.5,dp?h*.05:0);p.closePath();return p;
}
function finFill(g,p,col,x0,y0,x1,y1){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,hexA(col,.95));gr.addColorStop(1,hexA(col,.5));g.fillStyle=gr;g.fill(p);g.strokeStyle=hexA(shade(col,-35),.55);g.lineWidth=1;g.stroke(p)}
function rays(g,p,fn,a){g.save();g.clip(p);g.strokeStyle=`rgba(0,0,0,${a||.2})`;g.lineWidth=.9;g.beginPath();fn();g.stroke();g.restore()}
function drawFishStatic(g,sp,L){
 const lk=sp.lk,h=L*lk.h*.5;
 if(lk.sh==='flat')return rayStatic(g,sp,L);
 if(lk.sh==='kalkan')return turbotStatic(g,sp,L);
 const fin=lk.fin||shade(lk.top,-4),sk=lk.sp,long=lk.sh==='long',round=lk.sh==='round',deep=lk.sh==='deep';
 const tb=round?-L*.32:long?-L*.38:-L*.35;
 // kuyruk
 const tl=long?L*.11:L*.19,th=long?h*2.4:h*(round?.75:1.12);
 g.save();g.translate(tb,0);
 const tp=new Path2D();tp.moveTo(8,-h*.2);tp.quadraticCurveTo(-tl*.35,-th*.35,-tl*1.02,-th);tp.quadraticCurveTo(-tl*.5,-th*.18,-tl*.6,0);tp.quadraticCurveTo(-tl*.5,th*.18,-tl*1.02,th);tp.quadraticCurveTo(-tl*.35,th*.35,8,h*.2);tp.closePath();
 finFill(g,tp,fin,8,0,-tl,0);rays(g,tp,()=>{for(let i=-7;i<=7;i++){g.moveTo(6,i*h*.025);g.lineTo(-tl*1.05,i*th/7)}});
 g.restore();
 // yüzgeçler
 if(sk==='aslan'){
  for(let i=0;i<8;i++){g.strokeStyle=i%2?'#7a1d10':'#f3e3d8';g.lineWidth=2.2;g.beginPath();g.moveTo(L*.2,h*.3);g.quadraticCurveTo(L*.08-i*4,h*1.5,-L*.05-i*L*.035,h*(1.7+i*.12));g.stroke()}
  const pf=new Path2D();pf.moveTo(L*.22,h*.25);pf.quadraticCurveTo(-L*.05,h*1.9,-L*.32,h*2.2);pf.quadraticCurveTo(-L*.1,h*1.2,L*.18,h*.4);finFill(g,pf,'#e9b8a8',0,0,0,h*2);
  for(let i=0;i<12;i++){const x=L*.27-i*L*.05,ln=h*(1.8+Math.sin(i*.9)*.35);g.strokeStyle='rgba(60,10,5,.5)';g.lineWidth=3.2;g.beginPath();g.moveTo(x,-h*.7);g.quadraticCurveTo(x-L*.04,-h*.7-ln*.6,x-L*.09,-h*.7-ln);g.stroke();g.strokeStyle=i%2?'#8a2412':'#f6e8de';g.lineWidth=2;g.stroke()}
 }else if(sk==='spiky'){
  const dp=new Path2D();dp.moveTo(L*.28,-h*.75);for(let i=0;i<10;i++){const x=L*.28-i*L*.05;dp.lineTo(x-L*.02,-h*(1.55+(i%2)*.15));dp.lineTo(x-L*.045,-h*.85)}dp.lineTo(-L*.24,-h*.55);dp.closePath();
  finFill(g,dp,'#b04a2e',0,-h*.7,0,-h*1.6);g.strokeStyle='#3b120a';g.lineWidth=1.2;for(let i=0;i<10;i++){const x=L*.28-i*L*.05;g.beginPath();g.moveTo(x-L*.02,-h*.8);g.lineTo(x-L*.02,-h*(1.6+(i%2)*.15));g.stroke()}
  const an=new Path2D();an.moveTo(-L*.02,h*.85);an.quadraticCurveTo(-L*.12,h*1.4,-L*.24,h*.6);an.closePath();finFill(g,an,fin,0,h,0,h*1.4);
 }else if(sk==='trakonya'){
  const d1=new Path2D();d1.moveTo(L*.3,-h*.8);d1.lineTo(L*.27,-h*1.95);d1.lineTo(L*.22,-h*1.75);d1.lineTo(L*.19,-h*1.85);d1.lineTo(L*.14,-h*1.6);d1.lineTo(L*.1,-h*.9);d1.closePath();g.fillStyle='#141414';g.fill(d1);
  const d2=new Path2D();d2.moveTo(L*.06,-h*.85);d2.quadraticCurveTo(L*.0,-h*1.5,-L*.3,-h*1.05);d2.lineTo(-L*.33,-h*.45);d2.closePath();finFill(g,d2,fin,0,-h*.8,0,-h*1.4);rays(g,d2,()=>{for(let i=0;i<14;i++){const x=L*.04-i*L*.026;g.moveTo(x,-h*.8);g.lineTo(x-3,-h*1.5)}});
  const a2=new Path2D();a2.moveTo(L*.04,h*.8);a2.quadraticCurveTo(-L*.02,h*1.4,-L*.3,h*.95);a2.lineTo(-L*.33,h*.4);a2.closePath();finFill(g,a2,fin,0,h*.8,0,h*1.4);
 }else if(!round){
  const df=new Path2D();df.moveTo(L*.2,-h*.82);df.quadraticCurveTo(L*.04,-h*(deep?1.75:1.6),-L*.12,-h*1.15);df.lineTo(-L*.27,-h*.55);df.closePath();finFill(g,df,fin,0,-h*.8,0,-h*1.7);
  rays(g,df,()=>{for(let i=0;i<12;i++){const x=L*.18-i*L*.035;g.moveTo(x,-h*.8);g.lineTo(x-6,-h*1.8)}});
  const af=new Path2D();af.moveTo(-L*.02,h*.82);af.quadraticCurveTo(-L*.12,h*1.4,-L*.25,h*.6);af.closePath();finFill(g,af,fin,0,h*.8,0,h*1.4);
  if(long){const d2=new Path2D();d2.moveTo(-L*.2,-h*.8);d2.lineTo(-L*.3,-h*1.9);d2.lineTo(-L*.36,-h*.5);finFill(g,d2,fin,0,0,0,-h*2)}
 }else{const df=new Path2D();df.moveTo(-L*.12,-h*.85);df.quadraticCurveTo(-L*.2,-h*1.35,-L*.3,-h*.55);finFill(g,df,fin,0,-h,0,-h*1.3)}
 // gövde
 const bp=bodyP(L,h,lk.sh);
 const gr=g.createLinearGradient(0,-h,0,h);gr.addColorStop(0,shade(lk.top,-6));gr.addColorStop(.25,lk.top);gr.addColorStop(.55,lk.mid);gr.addColorStop(1,lk.bot);g.fillStyle=gr;g.fill(bp);
 g.save();g.clip(bp);
 pattern(g,lk,L,h);
 if(!round&&!long){const s=L/30;g.lineWidth=.8;for(let r=0,y=-h;y<h;y+=s*.55,r++){for(let x=L*.26-(r%2)*s*.5;x>-L*.38;x-=s){g.strokeStyle='rgba(0,0,0,.08)';g.beginPath();g.arc(x,y,s*.55,Math.PI*.55,Math.PI*1.45);g.stroke();g.strokeStyle='rgba(255,255,255,.07)';g.beginPath();g.arc(x+1.2,y,s*.55,Math.PI*.62,Math.PI*1.2);g.stroke()}}}
 const sh=g.createLinearGradient(0,-h,0,h);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.38,'rgba(255,255,255,.28)');sh.addColorStop(.5,'rgba(255,255,255,.05)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(-L*.5,-h*1.2,L,h*2.4);
 const sp2=g.createRadialGradient(L*.12,-h*.5,1,L*.12,-h*.5,L*.25);sp2.addColorStop(0,'rgba(255,255,255,.35)');sp2.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sp2;g.fillRect(-L*.2,-h*1.2,L*.6,h*1.4);
 g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=L*.06;g.lineWidth=L*.045;g.strokeStyle='rgba(0,0,0,.32)';g.stroke(bp);g.shadowBlur=0;
 if(!long){g.strokeStyle='rgba(30,30,40,.35)';g.lineWidth=1.6;g.beginPath();g.moveTo(L*.31,-h*.62);g.quadraticCurveTo(L*.22,h*.05,L*.29,h*.62);g.stroke();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;g.beginPath();g.moveTo(L*.33,-h*.55);g.quadraticCurveTo(L*.25,h*.05,L*.31,h*.55);g.stroke()}
 g.strokeStyle='rgba(40,50,60,.28)';g.lineWidth=1.3;g.beginPath();g.moveTo(L*.28,-h*.3);g.bezierCurveTo(L*.1,-h*.55,-L*.15,-h*.25,-L*.36,-h*.02);g.stroke();
 g.restore();
 g.strokeStyle='rgba(15,15,20,.45)';g.lineWidth=1.4;g.stroke(bp);
 // göğüs yüzgeci
 const pf=new Path2D();pf.moveTo(L*.25,h*.1);pf.quadraticCurveTo(L*.12,h*.05,L*.08,h*.45);pf.quadraticCurveTo(L*.16,h*.4,L*.25,h*.28);pf.closePath();finFill(g,pf,shade(fin,12),L*.25,0,L*.08,h*.4);rays(g,pf,()=>{for(let i=0;i<6;i++){g.moveTo(L*.25,h*.2);g.lineTo(L*.08+i*3,h*.5)}},.15);
 // göz
 const ex=long?L*.22:L*.36,ey=round?-h*.25:-h*.2,er=Math.max(3,(long?h*.6:h*.27));
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(ex,ey,er*1.18,0,7);g.fill();
 const eg=g.createRadialGradient(ex-er*.3,ey-er*.3,1,ex,ey,er);eg.addColorStop(0,sp.k==='v'?'#fff0a0':'#fbf3d2');eg.addColorStop(1,sp.k==='v'?'#c98a16':'#a89650');g.fillStyle=eg;g.beginPath();g.arc(ex,ey,er,0,7);g.fill();
 g.fillStyle='#0b0b0b';g.beginPath();g.arc(ex+er*.12,ey,er*.6,0,7);g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(ex+er*.35,ey-er*.32,er*.22,0,7);g.fill();g.globalAlpha=.6;g.beginPath();g.arc(ex-er*.15,ey+er*.3,er*.1,0,7);g.fill();g.globalAlpha=1;
 // ağız
 g.strokeStyle='rgba(40,10,10,.65)';g.lineWidth=1.6;g.beginPath();
 if(round){g.moveTo(L*.44,h*.02);g.lineTo(L*.39,h*.1);g.stroke();g.fillStyle='#f4f0e0';g.fillRect(L*.41,-h*.05,L*.035,h*.14);g.strokeStyle='#888';g.lineWidth=.8;g.strokeRect(L*.41,-h*.05,L*.035,h*.14)}
 else if(long){g.moveTo(L*.5,0);g.lineTo(L*.26,h*.08);g.stroke()}
 else{g.moveTo(L*.5,h*.06);g.quadraticCurveTo(L*.45,h*.22,L*.4,h*.17);g.stroke()}
 if(sk==='spiky'){g.fillStyle='#e9a';for(let i=0;i<3;i++){g.beginPath();g.moveTo(L*.38-i*5,-h*.5);g.lineTo(L*.37-i*5,-h*.8);g.lineTo(L*.35-i*5,-h*.5);g.fill()}}
}
function pattern(c,lk,L,h){
 const p=lk.pat;c.save();
 if(p==='scute'){c.strokeStyle='rgba(30,50,60,.5)';c.lineWidth=2.4;c.beginPath();c.moveTo(L*.3,-h*.2);c.quadraticCurveTo(0,-h*.35,-L*.35,0);c.stroke();c.fillStyle='rgba(20,40,50,.35)';for(let i=0;i<16;i++){const x=L*.22-i*L*.036;c.fillRect(x,-h*.27+i*h*.018,3,4)}c.fillStyle='#1a2a30';c.beginPath();c.arc(L*.27,-h*.3,h*.13,0,7);c.fill()}
 if(p==='uskumru'){c.strokeStyle='#0d2c33';c.lineWidth=2.4;for(let i=0;i<10;i++){const x=L*.26-i*L*.065;c.beginPath();c.moveTo(x,-h);c.bezierCurveTo(x-8,-h*.6,x+8,-h*.4,x-4,-h*.1);c.stroke()}}
 if(p==='tailspot'){c.fillStyle='#111';c.beginPath();c.ellipse(-L*.3,-h*.05,L*.035,h*.55,0,0,7);c.fill();c.strokeStyle='rgba(120,110,60,.35)';c.lineWidth=1.2;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(L*.4,i*h*.25);c.lineTo(-L*.35,i*h*.22);c.stroke()}}
 if(p==='band'){c.fillStyle='#161616';c.fillRect(L*.2,-h,L*.05,h*.78);c.fillRect(-L*.33,-h,L*.06,h*2)}
 if(p==='vbars'){c.fillStyle='rgba(40,40,30,.42)';for(let i=0;i<12;i++)c.fillRect(L*.3-i*L*.056,-h,L*.016,h*2)}
 if(p==='gold'){c.fillStyle='#ffcf3a';c.beginPath();c.ellipse(L*.38,-h*.35,L*.06,h*.12,-.6,0,7);c.fill();c.fillStyle='#2d2d2d';c.beginPath();c.ellipse(L*.26,-h*.15,L*.025,h*.2,0,0,7);c.fill();c.strokeStyle='rgba(90,100,110,.35)';c.lineWidth=1.4;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(L*.4,i*h*.25);c.lineTo(-L*.35,i*h*.22);c.stroke()}}
 if(p==='levrek'){c.fillStyle='#2b3740';c.beginPath();c.ellipse(L*.27,-h*.2,L*.03,h*.18,0,0,7);c.fill()}
 if(p==='lufer'){c.fillStyle='#1b2e35';c.beginPath();c.arc(L*.22,h*.1,h*.16,0,7);c.fill();c.fillStyle='rgba(90,180,170,.25)';c.fillRect(-L*.4,-h,L*.9,h*.6)}
 if(p==='palamut'){c.strokeStyle='#0f2433';c.lineWidth=2.8;for(let i=0;i<9;i++){const x=L*.3-i*L*.075;c.beginPath();c.moveTo(x,-h*.3);c.lineTo(x-L*.12,-h*1.1);c.stroke()}}
 if(p==='sinarit'){c.fillStyle='#4a6fd6';for(let i=0;i<30;i++){c.beginPath();c.arc(L*.35-((i*37)%70)/70*L*.7,-h*.8+((i*53)%60)/60*h*.9,2,0,7);c.fill()}}
 if(p==='fangri'){c.fillStyle='#7fb7ff';for(let i=0;i<30;i++){c.beginPath();c.arc(L*.35-((i*41)%80)/80*L*.7,-h*.85+((i*29)%50)/50*h*1.1,1.7,0,7);c.fill()}}
 if(p==='akya'){c.strokeStyle='#30363a';c.lineWidth=2.6;c.beginPath();c.moveTo(L*.3,-h*.4);c.bezierCurveTo(L*.1,h*.4,-L*.05,-h*.6,-L*.35,0);c.stroke()}
 if(p==='mottle'){for(let i=0;i<40;i++){c.fillStyle=i%3?'rgba(70,20,10,.45)':'rgba(255,220,190,.35)';c.beginPath();c.arc(L*.4-((i*43)%90)/90*L*.8,-h+((i*61)%100)/100*h*1.8,2+(i%4)*1.3,0,7);c.fill()}}
 if(p==='trakonya'){c.strokeStyle='rgba(60,60,40,.55)';c.lineWidth=1.8;for(let i=0;i<11;i++){const x=L*.3-i*L*.065;c.beginPath();c.moveTo(x,-h*.1);c.lineTo(x-L*.06,h*.8);c.stroke()}c.fillStyle='rgba(255,224,74,.22)';c.fillRect(-L*.4,-h*.2,L*.9,h*.3)}
 if(p==='aslan'){for(let i=0;i<12;i++){c.fillStyle=i%2?'#7a1d10':'#f6e6dc';c.beginPath();c.ellipse(L*.42-i*L*.065,0,L*.018,h*1.2,.15,0,7);c.fill()}}
 if(p==='balon'){c.fillStyle='#3f4a30';for(let i=0;i<26;i++){c.beginPath();c.arc(L*.3-((i*37)%70)/70*L*.6,-h*.95+((i*23)%40)/40*h*.75,2.2,0,7);c.fill()}c.fillStyle='rgba(201,212,122,.5)';c.fillRect(-L*.35,-h*.05,L*.8,h*.18)}
 c.restore();
}
function rayStatic(g,sp,L){
 const lk=sp.lk,w=L*.55;
 g.strokeStyle='#3a362c';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(-w*.4,0);g.quadraticCurveTo(-L*.6,4,-L*.95,10);g.stroke();
 g.fillStyle='#e6dfc0';g.beginPath();g.moveTo(-L*.6,4);g.lineTo(-L*.68,-2);g.lineTo(-L*.72,6);g.fill();
 const bp=new Path2D();bp.moveTo(w*.62,0);bp.bezierCurveTo(w*.45,-w*.25,w*.1,-w*.72,-w*.1,-w*.62);bp.quadraticCurveTo(-w*.35,-w*.3,-w*.45,0);bp.quadraticCurveTo(-w*.35,w*.3,-w*.1,w*.62);bp.bezierCurveTo(w*.1,w*.72,w*.45,w*.25,w*.62,0);
 const gr=g.createRadialGradient(w*.05,0,2,0,0,w*.7);gr.addColorStop(0,lk.mid);gr.addColorStop(1,lk.top);g.fillStyle=gr;g.fill(bp);
 g.save();g.clip(bp);for(let i=0;i<40;i++){g.fillStyle='rgba(40,35,25,.25)';g.beginPath();g.arc(((i*37)%100-50)/50*w*.5,((i*59)%100-50)/50*w*.55,1.5+(i%3),0,7);g.fill()}
 g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=10;g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.3)';g.stroke(bp);g.restore();
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.4;g.stroke(bp);
 g.fillStyle='#1a1a1a';g.beginPath();g.arc(w*.3,-w*.1,3,0,7);g.arc(w*.3,w*.1,3,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w*.31,-w*.11,1,0,7);g.arc(w*.31,w*.09,1,0,7);g.fill();
}
function turbotStatic(g,sp,L){
 const lk=sp.lk,r=L*.38;
 const fp=new Path2D();fp.ellipse(-r*1.05,0,r*.25,r*.45,0,0,7);finFill(g,fp,shade(lk.top,-10),-r,0,-r*1.3,0);
 const ring=new Path2D();ring.ellipse(0,0,r*1.04,r*.97,0,0,7);finFill(g,ring,lk.mid,0,0,0,r);rays(g,ring,()=>{for(let a=0;a<6.28;a+=.12){g.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.75);g.lineTo(Math.cos(a)*r*1.05,Math.sin(a)*r*1)}});
 const bp=new Path2D();bp.ellipse(0,0,r*.86,r*.78,0,0,7);
 const gr=g.createRadialGradient(-r*.2,-r*.2,4,0,0,r);gr.addColorStop(0,lk.bot);gr.addColorStop(1,lk.top);g.fillStyle=gr;g.fill(bp);
 g.save();g.clip(bp);for(let i=0;i<50;i++){g.fillStyle=i%4?'rgba(60,40,20,.45)':'rgba(255,240,200,.3)';g.beginPath();g.arc(((i*37)%100-50)/50*r*.75,((i*59)%100-50)/50*r*.65,1.5+(i%3)*1.2,0,7);g.fill()}
 g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=12;g.lineWidth=9;g.strokeStyle='rgba(0,0,0,.3)';g.stroke(bp);g.restore();
 g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.2;g.stroke(bp);
 for(const [x,y] of [[r*.45,-r*.28],[r*.56,-r*.05]]){g.fillStyle='#f7efd0';g.beginPath();g.arc(x,y,5,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(x+1,y,2.8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+2,y-1.5,1,0,7);g.fill()}
}
function sprite(id){
 if(SPR[id])return SPR[id];
 const sp=FISH[id],lk=sp.lk,flat=lk.sh==='flat',kal=lk.sh==='kalkan';
 const wM=flat?2.0:kal?1.4:1.5,hM=flat?1.0:kal?1.1:(lk.h*2.6+(lk.sp==='aslan'?1.0:lk.sp?.45:.3));
 const cw=Math.ceil(CL*wM),ch=Math.ceil(CL*hM);
 const cn=document.createElement('canvas');cn.width=cw*SC;cn.height=ch*SC;const g=cn.getContext('2d');g.scale(SC,SC);
 const ox=flat?cw*.62:kal?cw*.55:cw*.55,oy=ch*(lk.sp==='aslan'?.48:.53);
 g.translate(ox,oy);drawFishStatic(g,sp,CL);
 return SPR[id]={cn,cw,ch,ox,oy};
}
function drawFishW(c,id,L,phase,amp){
 const s=sprite(id),k=L/CL,n=28,sw=s.cw/n,flat=FISH[id].lk.sh==='flat';
 for(let i=0;i<n;i++){
  const sx=i*sw,xc=sx+sw/2,u=clamp((s.ox+CL*.5-xc)/CL,0,1.4);
  const dy=amp*CL*(flat?.03:.055)*u*u*Math.sin(phase-u*3.2);
  c.drawImage(s.cn,sx*SC,0,sw*SC,s.ch*SC,(sx-s.ox)*k-.3,(-s.oy+dy)*k,sw*k+.8,s.ch*k);
 }
}

/* ================= BALIKÇI ================= */
function ik(ax,ay,bx,by,l1,l2,pick){
 const dx=bx-ax,dy=by-ay;let d=Math.hypot(dx,dy);d=clamp(d,Math.abs(l1-l2)+.1,l1+l2-.05);
 const a=Math.atan2(dy,dx),A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
 const e1={x:ax+Math.cos(a+A)*l1,y:ay+Math.sin(a+A)*l1},e2={x:ax+Math.cos(a-A)*l1,y:ay+Math.sin(a-A)*l1};
 return pick(e1,e2)?e1:e2;
}
const OL='rgba(22,16,12,.75)';
function seg(c,pts,w,col){c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);c.strokeStyle=OL;c.lineWidth=w+2.6;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function hand(c,p,skin){c.fillStyle=OL;c.beginPath();c.arc(p.x,p.y,6.2,0,7);c.fill();const g=c.createRadialGradient(p.x-1.5,p.y-1.5,1,p.x,p.y,5);g.addColorStop(0,shade(skin,10));g.addColorStop(1,shade(skin,-12));c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,4.9,0,7);c.fill()}
function drawRod(c,G,a,RL,bend,col,reelA,thin){
 const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx,sg=dx>=0?1:-1;
 const bx=G.x-dx*28,by=G.y-dy*28;
 const ta=a+bend*.95*sg,ca=a+bend*.3*sg;
 const tip={x:G.x+Math.cos(ta)*RL,y:G.y+Math.sin(ta)*RL},cp={x:G.x+Math.cos(ca)*RL*.55,y:G.y+Math.sin(ca)*RL*.55},p0={x:G.x+dx*6,y:G.y+dy*6};
 // sap
 c.lineCap='round';c.strokeStyle=OL;c.lineWidth=7.5;c.beginPath();c.moveTo(bx,by);c.lineTo(p0.x,p0.y);c.stroke();
 c.strokeStyle='#2a2a2a';c.lineWidth=5.5;c.stroke();c.strokeStyle='#b0814f';c.lineWidth=5;c.beginPath();c.moveTo(G.x+dx*2,G.y+dy*2);c.lineTo(p0.x+dx*4,p0.y+dy*4);c.stroke();
 c.fillStyle='#111';c.beginPath();c.arc(bx,by,3.6,0,7);c.fill();
 // gövde (incelen)
 const N=16,L1=[],L2=[];
 for(let i=0;i<=N;i++){const t=i/N,mt=1-t;const x=mt*mt*p0.x+2*mt*t*cp.x+t*t*tip.x,y=mt*mt*p0.y+2*mt*t*cp.y+t*t*tip.y;
  const tx=2*mt*(cp.x-p0.x)+2*t*(tip.x-cp.x),ty=2*mt*(cp.y-p0.y)+2*t*(tip.y-cp.y),tl=Math.hypot(tx,ty)||1;const w=lerp(thin?2.4:3.4,.9,t)/2;
  L1.push({x:x-ty/tl*w,y:y+tx/tl*w});L2.push({x:x+ty/tl*w,y:y-tx/tl*w})}
 c.beginPath();c.moveTo(L1[0].x,L1[0].y);for(const p of L1)c.lineTo(p.x,p.y);for(let i=L2.length-1;i>=0;i--)c.lineTo(L2[i].x,L2[i].y);c.closePath();
 c.strokeStyle=OL;c.lineWidth=1.6;c.stroke();c.fillStyle=col;c.fill();
 c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=.8;c.beginPath();c.moveTo(L2[0].x,L2[0].y);for(let i=1;i<L2.length*.8;i++)c.lineTo(L2[i].x,L2[i].y);c.stroke();
 // halkalar
 for(const t of[.18,.38,.58,.78,.95]){const mt=1-t,x=mt*mt*p0.x+2*mt*t*cp.x+t*t*tip.x,y=mt*mt*p0.y+2*mt*t*cp.y+t*t*tip.y;c.strokeStyle='#ccd';c.lineWidth=1;c.beginPath();c.arc(x+nx*2.5,y+ny*2.5,lerp(2.6,1.2,t),0,7);c.stroke()}
 // makine
 const R={x:G.x-dx*3+nx*9,y:G.y-dy*3+ny*9};
 c.strokeStyle='#333';c.lineWidth=2.2;c.beginPath();c.moveTo(G.x-dx*3+nx*2,G.y-dy*3+ny*2);c.lineTo(R.x,R.y);c.stroke();
 c.fillStyle=OL;c.beginPath();c.arc(R.x,R.y,8.3,0,7);c.fill();
 const rg=c.createRadialGradient(R.x-2,R.y-2,1,R.x,R.y,7.5);rg.addColorStop(0,'#e7ecf0');rg.addColorStop(.6,'#8d97a1');rg.addColorStop(1,'#3d434a');c.fillStyle=rg;c.beginPath();c.arc(R.x,R.y,7.2,0,7);c.fill();
 c.fillStyle='#c33';c.beginPath();c.arc(R.x,R.y,2.4,0,7);c.fill();
 const knob={x:R.x+Math.cos(reelA)*10,y:R.y+Math.sin(reelA)*10};
 c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(R.x,R.y);c.lineTo(knob.x,knob.y);c.stroke();
 return{tip,knob,fore:{x:G.x+dx*13,y:G.y+dy*13},butt:{x:bx+dx*4,y:by+dy*4}};
}
function drawHead(c,L,hy0,t,face){
 const br=0;
 if(L.hs==='long'||L.hs==='braids'||L.hs==='pony'){c.fillStyle=L.hair;
  if(L.hs==='long'){c.beginPath();c.moveTo(-13,hy0-2);c.quadraticCurveTo(-19,hy0+18,-10,hy0+23);c.lineTo(-4,hy0);c.fill()}
  if(L.hs==='braids'){for(const sx of[-1,1]){c.fillStyle=L.hair;c.beginPath();c.ellipse(sx*13,hy0+12,3.6,9.5,sx*.2,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();c.fillStyle='#ff6fae';c.beginPath();c.arc(sx*14,hy0+21.5,2.8,0,7);c.fill()}}
  if(L.hs==='pony'){c.beginPath();c.ellipse(-16,hy0+6+Math.sin(t*3)*1.5,4.2,10.5,.4,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke()}
 }
 c.fillStyle=OL;c.beginPath();c.ellipse(0,hy0,13.8,14.8,0,0,7);c.fill();
 const fg=c.createRadialGradient(-3,hy0-5,2,0,hy0,15);fg.addColorStop(0,shade(L.skin,10));fg.addColorStop(1,shade(L.skin,-10));c.fillStyle=fg;
 c.beginPath();c.ellipse(0,hy0,12.6,13.6,0,0,7);c.fill();
 c.fillStyle=shade(L.skin,-12);c.beginPath();c.ellipse(-12,hy0+1,3.2,4.2,0,0,7);c.fill();
 c.fillStyle=L.hair;
 if(L.hs!=='bald'){c.beginPath();c.ellipse(-1,hy0-6,13.2,8.2,-.1,Math.PI,0);c.fill();c.beginPath();c.ellipse(-9,hy0-2,4.2,7.2,.3,0,7);c.fill()}
 else{c.beginPath();c.ellipse(-10.5,hy0,3,6,.2,0,7);c.fill()}
 if(L.beard==='full'){c.fillStyle=L.bc;c.beginPath();c.moveTo(-11.5,hy0);c.quadraticCurveTo(-12.5,hy0+20,2,hy0+20);c.quadraticCurveTo(14,hy0+18,12.5,hy0+1);c.quadraticCurveTo(6,hy0+7,0,hy0+6);c.quadraticCurveTo(-6,hy0+7,-11.5,hy0);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;c.stroke()}
 if(L.beard==='stub'){c.fillStyle=L.bc;c.globalAlpha=.32;c.beginPath();c.ellipse(1,hy0+8,10,6,0,0,Math.PI);c.fill();c.globalAlpha=1}
 const bl=(Math.sin(t*1.3+1)>.985)?.15:1,sc=face==='scared'?1.3:1;
 if(L.glasses){c.fillStyle='#111';rr(c,1,hy0-4.5,9.5,5.5,2);rr(c,-8,hy0-4.5,8,5.5,2);c.fillRect(-1,hy0-3.5,3,1.5);c.fillStyle='rgba(120,200,255,.6)';c.fillRect(3,hy0-4,3,1.6)}
 else{c.fillStyle='#fff';c.beginPath();c.ellipse(6,hy0-2,2.9*sc,2.9*bl*sc,0,0,7);c.ellipse(-3,hy0-2,2.7*sc,2.7*bl*sc,0,0,7);c.fill();c.fillStyle='#1b1b1b';c.beginPath();c.arc(7,hy0-2,1.55*bl,0,7);c.arc(-2,hy0-2,1.45*bl,0,7);c.fill()}
 const ebY=face==='scared'?-10:-7.2,tilt=face==='strain'||face==='focus'?1.6:0;
 c.strokeStyle=L.beard==='full'?shade(L.bc,-20):shade(L.hair,-10);c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(3,hy0+ebY-tilt*.2);c.lineTo(9.5,hy0+ebY+tilt);c.moveTo(-5.5,hy0+ebY+tilt*.6);c.lineTo(-1,hy0+ebY-tilt*.2);c.stroke();
 c.fillStyle=shade(L.skin,-16);c.beginPath();c.moveTo(11.5,hy0-1);c.quadraticCurveTo(16,hy0+3,10.5,hy0+4.3);c.fill();
 if(L.beard==='mus'){c.fillStyle=L.bc;c.beginPath();c.ellipse(5.5,hy0+6.2,7.2,2.7,.05,0,7);c.fill()}
 const my=hy0+(L.beard==='full'?7:5.5);
 if(face==='happy'){c.fillStyle='#5a1f18';c.beginPath();c.arc(5,my,4.2,0,Math.PI);c.fill();c.fillStyle='#e86a6a';c.beginPath();c.arc(5,my+2.4,2,0,Math.PI);c.fill()}
 else if(face==='strain'){c.fillStyle='#fff';c.fillRect(1,my,8,3);c.strokeStyle='#5a2b20';c.lineWidth=1;c.strokeRect(1,my,8,3);c.beginPath();c.moveTo(5,my);c.lineTo(5,my+3);c.stroke()}
 else if(face==='scared'){c.fillStyle='#5a1f18';c.beginPath();c.ellipse(5,my+1.5,2.2,3,0,0,7);c.fill()}
 else if(face==='focus'){c.strokeStyle='#6a2b20';c.lineWidth=1.5;c.beginPath();c.moveTo(2,my+1);c.lineTo(8,my+.5);c.stroke()}
 else{c.strokeStyle='#7a3b2a';c.lineWidth=1.5;c.beginPath();c.arc(5,my-1,4,.3,2.4);c.stroke()}
 if(L.kid){c.fillStyle='rgba(255,120,120,.35)';c.beginPath();c.arc(8,hy0+3,3,0,7);c.arc(-6,hy0+3,3,0,7);c.fill()}
 const hc=L.hatC;c.fillStyle=hc;c.strokeStyle=OL;c.lineWidth=1.2;
 if(L.hat==='hood'){c.beginPath();c.arc(0,hy0,16,Math.PI*1.02,Math.PI*1.98);c.lineTo(15.5,hy0+8);c.lineTo(12.5,hy0+8);c.arc(0,hy0,12.8,-.05,Math.PI+.05,true);c.lineTo(-15.5,hy0+8);c.closePath();c.fill();c.stroke()}
 if(L.hat==='beanie'){c.beginPath();c.ellipse(0,hy0-7,13.8,11.5,0,Math.PI,0);c.closePath();c.fill();c.stroke();c.fillStyle=shade(hc,-22);rr(c,-14.5,hy0-9.5,29,6.5,3);c.fillStyle='#fff';c.beginPath();c.arc(0,hy0-20,4.4,0,7);c.fill();c.stroke();
  if(L.lamp){c.fillStyle='#222';rr(c,6,hy0-9.5,9,6.5,2);c.fillStyle=G.night?'#fffbd0':'#bbb';c.beginPath();c.arc(13.5,hy0-6.2,2.6,0,7);c.fill()}}
 if(L.hat==='straw'){c.beginPath();c.ellipse(1,hy0-8,25,5.2,0,0,7);c.fill();c.stroke();c.beginPath();c.ellipse(0,hy0-12,12.5,9.5,0,Math.PI,0);c.closePath();c.fill();c.stroke();c.fillStyle='#7a3b2a';c.fillRect(-12.5,hy0-12.5,25,3.2);c.strokeStyle='rgba(120,90,30,.5)';c.lineWidth=.8;for(let i=-21;i<23;i+=4){c.beginPath();c.moveTo(i,hy0-11);c.lineTo(i+2,hy0-5);c.stroke()}}
 if(L.hat==='flat'){c.beginPath();c.moveTo(-14.5,hy0-5);c.quadraticCurveTo(-12,hy0-18.5,4,hy0-17.5);c.quadraticCurveTo(16,hy0-15.5,21,hy0-7);c.lineTo(13,hy0-5);c.closePath();c.fill();c.stroke()}
 if(L.hat==='capback'){c.beginPath();c.ellipse(0,hy0-7,13.8,10.5,0,Math.PI,0);c.closePath();c.fill();c.stroke();c.beginPath();c.ellipse(-17,hy0-7,8.5,2.8,.1,0,7);c.fill();c.stroke();c.fillStyle='#ff7a2f';c.beginPath();c.arc(3,hy0-11,2.6,0,7);c.fill()}
 if(L.hat==='captain'){c.fillStyle='#fff';c.beginPath();c.moveTo(-14.5,hy0-8);c.lineTo(-12.5,hy0-18.5);c.quadraticCurveTo(2,hy0-24,16.5,hy0-17.5);c.lineTo(13.5,hy0-8);c.closePath();c.fill();c.stroke();c.fillStyle='#111';rr(c,-14.5,hy0-10.5,29,4.5,2);c.beginPath();c.ellipse(13.5,hy0-7,8.5,2.6,.2,0,7);c.fill();c.fillStyle='#f2c230';c.beginPath();c.arc(2,hy0-14.5,3.2,0,7);c.fill()}
 if(L.hat==='sou'){c.beginPath();c.moveTo(-23,hy0-1);c.quadraticCurveTo(-14,hy0-25,4,hy0-22);c.quadraticCurveTo(18.5,hy0-18.5,21,hy0-6);c.quadraticCurveTo(10,hy0-9,0,hy0-8);c.quadraticCurveTo(-12,hy0-6,-23,hy0-1);c.fill();c.stroke()}
}
function drawFisher(c,F,x,y,s,P,t){
 const L=F.lk,k=L.kid?.84:1,K=s*k;
 c.save();c.translate(x,y);c.scale(K,K);
 const cr=P.crouch||0,lean=P.lean||0,br=Math.sin(t*2.2)*.8;
 const hip={x:-lean*14,y:-50+cr*12};
 const R=(px,py)=>({x:hip.x+px*Math.cos(lean)-py*Math.sin(lean),y:hip.y+px*Math.sin(lean)+py*Math.cos(lean)});
 const shB=R(-6,-42+br),shF=R(9,-42+br);
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(2,1,24,4.5,0,0,7);c.fill();
 // bacaklar
 const fB={x:-10,y:0},fF={x:12,y:0};
 const hB=R(-5,0),hF=R(5,0);
 const kB=ik(hB.x,hB.y,fB.x,fB.y-4,27,25,(a,b)=>a.x>b.x),kF=ik(hF.x,hF.y,fF.x,fF.y-4,27,25,(a,b)=>a.x>b.x);
 seg(c,[hB,kB,{x:fB.x,y:fB.y-5}],11,shade(L.p,-12));
 const boot=(f,col)=>{c.fillStyle=OL;rr(c,f.x-8.5,f.y-13,19,13.5,5);c.fillStyle=col;rr(c,f.x-7.2,f.y-11.8,16.4,11,4);c.fillStyle=shade(col,18);c.fillRect(f.x-7,f.y-3.5,16,2.5)};
 boot(fB,shade(L.bt,-10));
 seg(c,[hF,kF,{x:fF.x,y:fF.y-5}],11.5,L.p);
 c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;c.beginPath();c.moveTo(kF.x-3,kF.y);c.lineTo(kF.x+3,kF.y+2);c.stroke();
 boot(fF,L.bt);
 // rod/hand plan
 let rodInfo=null,handB=null,handF=null;
 const reelA=P.reel?t*16:(P.reelA!=null?P.reelA:1.2);
 const RL=P.rodLen||100;
 // arka kol (gövdenin arkasında)
 const drawArm=(sh,hd,col,w)=>{const el=ik(sh.x,sh.y,hd.x,hd.y,22,22,(a,b)=>a.y>b.y);seg(c,[sh,el,hd],w,col);return el};
 if(P.trophy){handB={x:-16,y:-96+cr*10};handF={x:26,y:-92+cr*10};}
 // önce olta geometrisini hesaplamak için ölçü: gerçek çizim gövdeden sonra
 let preRod=null;
 if(!P.trophy){const G0={x:P.grip.x,y:P.grip.y};const dx=Math.cos(P.rodA),dy=Math.sin(P.rodA),nx=-dy,ny=dx;const Rr={x:G0.x-dx*3+nx*9,y:G0.y-dy*3+ny*9};
  preRod={knob:{x:Rr.x+Math.cos(reelA)*10,y:Rr.y+Math.sin(reelA)*10},fore:{x:G0.x+dx*13,y:G0.y+dy*13},butt:{x:G0.x-dx*24,y:G0.y-dy*24}};
  handF=preRod.fore;handB=P.back==='butt'?preRod.butt:preRod.knob}
 if(P.trophy){c.save();drawRod(c,{x:-26,y:-24},-1.42,RL*.9,.05,P.rodCol||'#ddd',1,1);c.restore()}
 drawArm(shB,handB,shade(L.j,-20),9.5);
 // gövde
 c.save();c.translate(hip.x,hip.y);c.rotate(lean);
 const gg=c.createLinearGradient(-18,0,20,0);gg.addColorStop(0,L.j2);gg.addColorStop(.45,L.j);gg.addColorStop(1,L.j2);
 const tp=new Path2D();tp.moveTo(-17,4);tp.quadraticCurveTo(-21,-28,-14,-46+br);tp.quadraticCurveTo(0,-52+br,14,-46+br);tp.quadraticCurveTo(21,-28,17,4);tp.closePath();
 c.fillStyle=gg;c.fill(tp);c.strokeStyle=OL;c.lineWidth=1.6;c.stroke(tp);
 c.save();c.clip(tp);c.strokeStyle='rgba(0,0,0,.14)';c.lineWidth=1.2;c.beginPath();c.moveTo(-12,-30);c.quadraticCurveTo(-6,-24,-10,-14);c.moveTo(12,-28);c.quadraticCurveTo(6,-20,11,-12);c.stroke();
 const hl=c.createLinearGradient(0,-46,0,4);hl.addColorStop(0,'rgba(255,255,255,.18)');hl.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=hl;c.fill(tp);c.restore();
 if(L.vest){c.fillStyle=L.vest;c.strokeStyle=OL;c.lineWidth=1;for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*15,2);c.lineTo(sx*13,-42+br);c.lineTo(sx*5,-45+br);c.lineTo(sx*3,2);c.closePath();c.fill();c.stroke()}c.fillStyle=shade(L.vest,-22);c.fillRect(-13,-22,8,9);c.fillRect(6,-22,8,9);c.fillRect(-13,-8,8,7)}
 c.strokeStyle=shade(L.j,-35);c.lineWidth=1.3;c.beginPath();c.moveTo(0,-47+br);c.lineTo(0,3);c.stroke();
 c.fillStyle='#3a2a1e';c.fillRect(-17,-1,34,5);c.fillStyle='#c9a24a';c.fillRect(-2.5,-1,5,5);
 c.fillStyle=shade(L.j,-12);c.beginPath();c.moveTo(-9,-47+br);c.lineTo(0,-40+br);c.lineTo(9,-47+br);c.lineTo(0,-50+br);c.fill();
 c.fillStyle=L.skin;c.fillRect(-4,-54+br,8,6);
 if(L.hat==='hood'){c.fillStyle=L.hatC;c.beginPath();c.arc(0,-49+br,11,Math.PI,0);c.fill()}
 const hdTilt=P.face==='happy'?-.08:P.face==='scared'?-.15:0;
 c.save();c.translate(0,-66+br);c.rotate(hdTilt);drawHead(c,L,0,t,P.face||'calm');c.restore();
 c.restore();
 // olta
 if(!P.trophy){rodInfo=drawRod(c,P.grip,P.rodA,RL,P.bend||0,P.rodCol||'#ddd',reelA)}
 // tutulan balık
 if(P.trophy&&P.fishId){const fl=Math.min(P.fishL||60,110);c.save();c.translate(6,-97+cr*10);c.rotate(Math.sin(t*9)*.12);drawFishW(c,P.fishId,fl,t*14,1.6+Math.sin(t*20));c.restore()}
 // ön kol
 drawArm(shF,handF,L.j,10);
 hand(c,handB,L.skin);hand(c,handF,L.skin);
 c.restore();
 const tp2=rodInfo?rodInfo.tip:{x:-26+Math.cos(-1.42)*RL*.9,y:-24+Math.sin(-1.42)*RL*.9};
 return{x:x+tp2.x*K,y:y+tp2.y*K,hx:x+(P.trophy?2:handF.x)*K,hy:y+(P.trophy?-97:handF.y)*K};
}

/* ================= SAHNE ================= */
let BG={},WEEDS=[],dpr=1,BGS=1,CAUS=null,VIG=null,BEDP={};
function makeCaustic(){
 const n=128,cn=document.createElement('canvas');cn.width=cn.height=n;const g=cn.getContext('2d');const im=g.createImageData(n,n);const r=seeded(4242);const pts=[];for(let i=0;i<16;i++)pts.push([r()*n,r()*n]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let d1=1e9,d2=1e9;for(const p of pts)for(let ox=-n;ox<=n;ox+=n)for(let oy=-n;oy<=n;oy+=n){const dx=x-p[0]-ox,dy=y-p[1]-oy,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}
  const e=Math.sqrt(d2)-Math.sqrt(d1),v=Math.max(0,1-e/4.5),i=(y*n+x)*4;im.data[i]=210;im.data[i+1]=255;im.data[i+2]=250;im.data[i+3]=v*v*255}
 g.putImageData(im,0,0);return cn;
}
function makeVig(){const cn=document.createElement('canvas');cn.width=480;cn.height=270;const g=cn.getContext('2d');const gr=g.createRadialGradient(240,135,80,240,135,300);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,10,20,.55)');g.fillStyle=gr;g.fillRect(0,0,480,270);return cn}
function bedPath(id){if(BEDP[id])return BEDP[id];const sp=SPOTS[id],p=new Path2D();p.moveTo(0,H);for(let x=0;x<=W;x+=8)p.lineTo(x,sp.bed(x)-2);p.lineTo(W,H);p.closePath();return BEDP[id]=p}
function buildBG(id){
 const sp=SPOTS[id],cn=document.createElement('canvas');cn.width=W*BGS;cn.height=H*BGS;const g=cn.getContext('2d');g.scale(BGS,BGS);const r=seeded(id.length*977+13);
 let gr=g.createLinearGradient(0,0,0,WY);gr.addColorStop(0,sp.sky[0]);gr.addColorStop(1,sp.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,WY+2);
 if(sp.night){
  for(let i=0;i<140;i++){g.fillStyle=`rgba(255,255,255,${.2+r()*.8})`;const s=r()*1.6+.3;g.fillRect(r()*W,r()*WY*.8,s,s)}
  const mg=g.createRadialGradient(780,60,10,780,60,120);mg.addColorStop(0,'rgba(255,250,220,.35)');mg.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=mg;g.fillRect(600,0,360,200);
  g.fillStyle='#fff8dc';g.beginPath();g.arc(780,60,26,0,7);g.fill();g.fillStyle='rgba(200,190,160,.4)';g.beginPath();g.arc(772,55,5,0,7);g.arc(788,70,4,0,7);g.fill();
  for(let layer=0;layer<2;layer++){g.fillStyle=layer?'#0a0f26':'#121a3a';for(let x=300+layer*15;x<W;x+=16+r()*22){const hh=(layer?25:40)+r()*(layer?40:55);g.fillRect(x,WY-hh,12+r()*14,hh);if(!layer&&r()>.6)g.fillRect(x+5,WY-hh-12,3,12)}}
  for(let i=0;i<90;i++){g.fillStyle=r()>.5?'#ffd77a':'#ffeaa8';g.fillRect(320+r()*(W-320),WY-r()*60,2,2)}
  g.fillStyle='rgba(255,215,120,.25)';for(let i=0;i<40;i++)g.fillRect(320+r()*(W-320),WY+2+r()*16,r()*8+2,1.2);
 }else if(id==='kumsal'){
  const sg=g.createRadialGradient(700,WY-10,10,700,WY-10,320);sg.addColorStop(0,'#fff6c8');sg.addColorStop(.2,'#ffd27a');sg.addColorStop(1,'rgba(255,150,90,0)');g.fillStyle=sg;g.fillRect(0,0,W,WY);
  g.fillStyle='#fff3c0';g.beginPath();g.arc(700,WY-6,42,Math.PI,0);g.fill();
  for(let i=0;i<5;i++){g.fillStyle=`rgba(255,${190-i*10},${150-i*12},.5)`;g.beginPath();g.ellipse(200+i*170,40+i*14,90,8,0,0,7);g.fill()}
  g.fillStyle='#b4604f';g.beginPath();g.moveTo(380,WY);g.quadraticCurveTo(470,WY-44,560,WY-15);g.quadraticCurveTo(620,WY-32,670,WY);g.fill();
  g.fillStyle='#8f4b44';g.beginPath();g.moveTo(760,WY);g.quadraticCurveTo(840,WY-30,960,WY-20);g.lineTo(960,WY);g.fill();
 }else{
  const sg=g.createRadialGradient(880,48,10,880,48,160);sg.addColorStop(0,'rgba(255,255,230,.8)');sg.addColorStop(1,'rgba(255,255,230,0)');g.fillStyle=sg;g.fillRect(700,0,260,200);
  g.fillStyle='#fffbe0';g.beginPath();g.arc(880,48,22,0,7);g.fill();
  g.fillStyle=id==='acik'?'#6e95b5':'#7fb3c3';g.beginPath();g.moveTo(480,WY);g.quadraticCurveTo(600,WY-70,720,WY-30);g.quadraticCurveTo(820,WY-55,960,WY-18);g.lineTo(960,WY);g.fill();
  g.fillStyle=id==='acik'?'#5a84a6':'#5f9aad';g.beginPath();g.moveTo(560,WY);g.quadraticCurveTo(660,WY-40,780,WY-8);g.lineTo(800,WY);g.fill();
  if(id==='acik'){g.fillStyle='#3e6a83';g.beginPath();g.moveTo(560,WY);g.lineTo(600,WY-22);g.lineTo(640,WY);g.fill();g.fillStyle='#fff';g.fillRect(598,WY-42,3,20);g.beginPath();g.moveTo(601,WY-42);g.lineTo(618,WY-26);g.lineTo(601,WY-26);g.fill()}
 }
 gr=g.createLinearGradient(0,WY,0,H);gr.addColorStop(0,sp.water[0]);gr.addColorStop(1,sp.water[1]);g.fillStyle=gr;g.fillRect(0,WY,W,H-WY);
 // uzak dip silueti
 g.fillStyle=hexA(shade(sp.water[1],8),.6);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,sp.bed(x)-30-Math.sin(x*.012)*22-r()*6);g.lineTo(W,H);g.fill();
 g.fillStyle=sp.sand;g.fill(bedPath(id));
 const sg2=g.createLinearGradient(0,400,0,H);sg2.addColorStop(0,'rgba(255,255,255,.1)');sg2.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=sg2;g.fill(bedPath(id));
 for(let i=0;i<600;i++){const x=r()*W,y=sp.bed(x)+r()*50;g.fillStyle=`rgba(${r()>.5?'255,255,230':'0,0,0'},.14)`;g.fillRect(x,y,1.6,1.6)}
 for(let i=0;i<14;i++){const x=r()*W,y=sp.bed(x)+6+r()*20;g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(x,y,6+r()*8,2,0,0,7);g.fill()}
 const nR=id==='kumsal'?4:id==='acik'?7:15;
 for(let i=0;i<nR;i++){const x=(id==='kumsal'?520:200)+r()*(W-(id==='kumsal'?520:200)),y=sp.bed(x)+6,rw=18+r()*(id==='acik'?60:46),rh=rw*(.5+r()*.45);
  const pp=new Path2D();pp.moveTo(x-rw,y);for(let a=0;a<=10;a++){const an=Math.PI+a/10*Math.PI;pp.lineTo(x+Math.cos(an)*rw*(.82+r()*.22),y+Math.sin(an)*rh*(.8+r()*.3))}pp.closePath();
  const rg=g.createLinearGradient(x-rw*.5,y-rh,x+rw*.4,y);rg.addColorStop(0,shade(sp.sand,6));rg.addColorStop(1,shade(sp.sand,-38));g.fillStyle=rg;g.fill(pp);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.stroke(pp);
  g.save();g.clip(pp);g.fillStyle='rgba(60,120,70,.35)';g.beginPath();g.ellipse(x-rw*.2,y-rh*.85,rw*.6,rh*.25,0,0,7);g.fill();for(let k=0;k<8;k++){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.arc(x+(r()-.5)*rw*1.4,y-r()*rh,2+r()*3,0,7);g.fill()}g.restore();
  g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+rw*.1,y+1,rw*.95,3,0,0,7);g.fill()}
 if(id!=='kumsal'){for(let i=0;i<5;i++){const x=300+r()*600,y=sp.bed(x);g.fillStyle=['#e07a5f','#f2cc8f','#d96c9a'][i%3];for(let k=0;k<7;k++){g.beginPath();g.ellipse(x+k*3-9,y-6-r()*8,1.5,6,(k-3)*.2,0,7);g.fill()}}}
 if(id==='liman'){
  for(const px of[30,90,150]){const pg=g.createLinearGradient(px,0,px+12,0);pg.addColorStop(0,'#1e1610');pg.addColorStop(.5,'#3a2c20');pg.addColorStop(1,'#1a130d');g.fillStyle=pg;g.fillRect(px,186,12,sp.bed(px)-186);g.fillStyle='rgba(60,110,70,.6)';g.fillRect(px,WY,12,50);for(let k=0;k<6;k++){g.fillStyle='rgba(220,220,200,.5)';g.beginPath();g.arc(px+r()*12,WY+50+r()*120,2,0,7);g.fill()}}
  for(let x=0;x<175;x+=22){g.fillStyle=(x/22)%2?'#6b5038':'#5e4632';g.fillRect(x,178,21,9);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+20,178,1,9);g.fillStyle='#2b2b2b';g.fillRect(x+3,181,1.5,1.5);g.fillRect(x+16,181,1.5,1.5)}g.fillStyle='#3a2a1e';g.fillRect(0,187,175,4);
  g.fillStyle='#2c2c2c';g.fillRect(166,40,5,140);g.fillRect(148,40,26,5);g.fillStyle='#ffe9a8';g.beginPath();g.arc(152,52,6,0,7);g.fill();
  const lg=g.createRadialGradient(152,52,2,152,52,60);lg.addColorStop(0,'rgba(255,230,150,.6)');lg.addColorStop(1,'rgba(255,230,150,0)');g.fillStyle=lg;g.fillRect(90,0,130,120);
  g.strokeStyle='#111';g.lineWidth=4;g.beginPath();g.ellipse(60,466,14,6,0,0,7);g.stroke();
  g.strokeStyle='#5c5c5c';g.lineWidth=2;g.beginPath();g.moveTo(110,190);g.quadraticCurveTo(120,300,100,sp.bed(100));g.stroke();
 }
 if(id==='kayalik'){
  const kp=new Path2D();kp.moveTo(0,110);kp.lineTo(40,94);kp.lineTo(95,118);kp.lineTo(150,148);kp.lineTo(200,166);kp.lineTo(218,WY+5);kp.lineTo(252,300);kp.lineTo(232,420);kp.lineTo(262,sp.bed(262)+10);kp.lineTo(0,H);kp.closePath();
  const kg=g.createLinearGradient(0,90,240,320);kg.addColorStop(0,'#7a726a');kg.addColorStop(.5,'#4f4a43');kg.addColorStop(1,'#2b2824');g.fillStyle=kg;g.fill(kp);
  g.save();g.clip(kp);for(let i=0;i<30;i++){g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.2;g.beginPath();const x=r()*240,y=100+r()*400;g.moveTo(x,y);g.lineTo(x+r()*30-10,y+r()*20);g.stroke()}
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,WY,300,H);g.fillStyle='rgba(50,110,70,.45)';for(let i=0;i<40;i++){g.beginPath();g.arc(140+r()*120,WY+r()*280,3+r()*6,0,7);g.fill()}g.restore();
  g.strokeStyle='rgba(20,16,12,.7)';g.lineWidth=2;g.stroke(kp);
  g.fillStyle='#625b52';g.beginPath();g.moveTo(60,168);g.lineTo(130,168);g.lineTo(140,178);g.lineTo(55,178);g.fill();
 }
 if(id==='kumsal'){
  const bp=new Path2D();bp.moveTo(0,184);bp.quadraticCurveTo(100,187,150,WY);for(let x=150;x<=380;x+=10)bp.lineTo(x,sp.bed(x));bp.lineTo(0,H);bp.closePath();
  const bg2=g.createLinearGradient(0,180,0,H);bg2.addColorStop(0,'#f3dba6');bg2.addColorStop(.2,'#dcbf86');bg2.addColorStop(1,'#a88c5c');g.fillStyle=bg2;g.fill(bp);
  g.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<200;i++)g.fillRect(r()*300,186+r()*300,2,1);
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(150,WY+1,30,2,0,0,7);g.fill();
  g.strokeStyle='#ddd';g.lineWidth=3;g.beginPath();g.moveTo(40,192);g.lineTo(40,150);g.stroke();
  g.fillStyle='#e24b4b';g.beginPath();g.moveTo(5,150);g.quadraticCurveTo(40,116,75,150);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(28,150);g.quadraticCurveTo(40,123,52,150);g.fill();
  g.fillStyle='#2f6fdc';rr(g,8,178,22,12,3);g.fillStyle='#fff';g.fillRect(8,178,22,3);
 }
 BG[id]=cn;
}
function makeWeeds(id){
 const sp=SPOTS[id],r=seeded(id.length*131+7);WEEDS=[];
 const n=id==='kumsal'?6:id==='acik'?8:20;
 for(let i=0;i<n;i++){const x=(id==='kumsal'?400:sp.minX)+r()*(W-(id==='kumsal'?400:sp.minX));WEEDS.push({x,y:sp.bed(x)+4,h:25+r()*(id==='acik'?40:60),c:r()>.5?'#2f7d4a':'#4c9a3a',p:r()*6,n:3+Math.floor(r()*3)})}
}

/* ================= OYUN DURUMU ================= */
const G={mode:'menu',spot:'kayalik',disc:'spin',bait:'maket',F:FISHERS[0],st:'idle',down:false,t:0,fish:[],lure:null,biter:null,T:0,pw:0,pwd:1,
 score:0,combo:0,lives:3,time:120,parts:[],floats:[],rip:[],told:{},caught:[],paused:false,shake:0,tip:{x:200,y:100},hand:{x:120,y:80},bob:0,hint:'',
 cam:{x:W/2,y:H/2,z:1},jerk:0,slow:1,banner:null,flash:0,trail:[],night:0};
const rod=()=>G.F.rod;
const easy=()=>S.mode==='cocuk';

function pickSpecies(){const tb=SPOTS[G.spot].fish;let tot=0;for(const k in tb)tot+=tb[k];let r=Math.random()*tot;for(const k in tb){r-=tb[k];if(r<=0)return k}return Object.keys(tb)[0]}
function fishBand(f,x){const sp=FISH[f.id],bed=SPOTS[G.spot].bed(x);const top=WY+14,span=bed-top-8;const hh=f.L*sp.lk.h*.5;return[top+sp.dp[0]*span,Math.max(top+sp.dp[0]*span+4,top+sp.dp[1]*span-hh)]}
function spawn(initial){
 const id=pickSpecies(),sp=FISH[id];const q=Math.pow(Math.random(),1.7);const w=+(sp.w[0]+(sp.w[1]-sp.w[0])*q).toFixed(2);
 const L=(sp.len[0]+(sp.len[1]-sp.len[0])*q)*1.25;const mx=SPOTS[G.spot].minX;
 const f={id,w,L,dir:-1,x:0,y:0,ty:0,spd:sp.spd*rnd(.6,1),st:'swim',cool:initial?rnd(0,2):1,t:rnd(0,9),a:0,chk:0,ins:0,run:0,stam:1,rot:0,ph:rnd(0,6)};
 if(initial){f.x=rnd(mx+40,W-40);f.dir=Math.random()<.5?1:-1}else{if(Math.random()<.6){f.x=W+L;f.dir=-1}else{f.x=rnd(mx+60,W-100);f.dir=Math.random()<.5?1:-1}}
 const b=fishBand(f,f.x);f.y=f.ty=rnd(b[0],b[1]);G.fish.push(f);
}
function toast(msg,cls,dur){const el=document.createElement('div');el.className='tst '+(cls||'');el.textContent=msg;const box=$('toast');box.appendChild(el);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>el.remove(),dur||2800)}
function banner(txt,sub,col,dur){G.banner={txt,sub:sub||'',col:col||'#ffd34a',t:0,dur:dur||1.3}}
function floatTxt(x,y,txt,col){G.floats.push({x,y,txt,col:col||'#ffd34a',t:0})}
function splash(x,y,n,col,pow){pow=pow||1;for(let i=0;i<(n||14);i++)G.parts.push({x:x+rnd(-6,6),y,vx:rnd(-90,90)*pow,vy:rnd(-220,-60)*pow,t:0,life:rnd(.4,.9),r:rnd(1.5,3.8),c:col||'rgba(225,248,255,.95)',g:1});ripple(x,pow)}
function ripple(x,pow){G.rip.push({x,t:0,s:pow||1})}
function bubble(x,y){G.parts.push({x,y,vx:rnd(-8,8),vy:rnd(-40,-20),t:0,life:rnd(1,2.2),r:rnd(1.2,3),c:'rgba(220,245,255,.55)',g:0,bub:1})}
function sparkle(x,y,n){for(let i=0;i<n;i++)G.parts.push({x,y,vx:rnd(-120,120),vy:rnd(-160,40),t:0,life:rnd(.6,1.2),r:rnd(1.5,3),c:['#fff6a8','#ffffff','#ffd34a'][i%3],g:0,star:1})}

function startGame(){
 G.mode='play';G.st='idle';G.fish=[];G.parts=[];G.floats=[];G.rip=[];G.told={};G.caught=[];G.lure=null;G.biter=null;G.T=0;G.jerk=0;G.slow=1;G.banner=null;
 G.score=0;G.combo=0;G.lives=3;G.time=easy()?150:120;G.paused=false;G.discovered=[];
 G.F=FBY[S.fisher];G.spot=S.spot;G.disc=S.disc;G.bait=S.bait;G.night=!!SPOTS[G.spot].night;
 if(!BG[G.spot])buildBG(G.spot);makeWeeds(G.spot);
 for(let i=0;i<10;i++)spawn(true);
 showScr(null);$('hud').classList.add('on');updHud();
 const spt=SPOTS[G.spot];
 if(!spt.good.includes(G.disc))toast(G.disc==='jig'?'Jig derin su ister; kıyıdan pek balık vurmaz.':DISC[G.disc].ad+' için '+spt.ad+' pek uygun bir mera değil.','info',3600);
 toast(easy()?'Basılı tut: güç topla. Bırak: fırlat!':'Usta modu: puanlar ×1,5','',3000);
}
function demoInit(){G.mode='menu';G.spot='kayalik';G.night=0;G.F=FBY[S.fisher]||FISHERS[0];G.fish=[];G.parts=[];G.rip=[];G.st='idle';G.lure=null;G.biter=null;G.banner=null;G.slow=1;if(!BG.kayalik)buildBG('kayalik');makeWeeds('kayalik');for(let i=0;i<9;i++)spawn(true)}

/* ================= GÜNCELLEME ================= */
function lureAttractive(){const l=G.lure;if(!l||l.gone||l.y<WY+4)return false;const b=BAITS[G.bait];if(b.mode==='any')return true;if(b.mode==='move')return l.moving||l.since<.5;return l.still>.6}
const ACTIVE={idle:1,charge:1,swing:1,fly:1,sink:1,bite:1,fight:1};
function update(rdt){
 const dt=rdt*G.slow;
 G.t+=dt;G.bob=Math.sin(G.t*1.6)*3;
 const sp=SPOTS[G.spot];
 if(G.mode==='play'&&!G.paused){
  if(ACTIVE[G.st]){G.time-=rdt;if(G.time<=0){G.time=0;endGame('Süre doldu!');return}}
  playUpdate(dt);
 }
 const mx=sp.minX;
 if(!(G.paused&&G.mode==='play'))for(let i=G.fish.length-1;i>=0;i--){const f=G.fish[i];
  f.t+=dt;f.a=Math.min(1,f.a+dt*1.5);f.cool-=dt;f.ph+=dt*(f.st==='flee'||f.st==='hooked'||f.run>0?16:f.st==='approach'?11:7);
  if(f.st==='swim'){
   f.x+=f.dir*f.spd*dt*.6;if(Math.random()<dt*.3){const b=fishBand(f,f.x);f.ty=rnd(b[0],b[1])}
   f.y+=(f.ty-f.y)*dt*.8;f.rot+=(clamp((f.ty-f.y)*.01,-.25,.25)-f.rot)*dt*3;
   if(f.x<mx+f.L*.5&&f.dir<0)f.dir=1;
   if(f.x>W+f.L+20){G.fish.splice(i,1);continue}
   if(Math.random()<dt*.05&&f.x<W-80)f.dir*=-1;
   if(G.mode==='play'&&G.st==='sink'&&!G.biter&&f.cool<=0){f.chk-=dt;if(f.chk<=0){f.chk=.35;notice(f)}}
  }else if(f.st==='approach'){
   const l=G.lure;if(!l||G.st!=='sink'){f.st='swim';continue}
   const dx=l.x-f.x,dy=l.y-f.y,d=Math.hypot(dx,dy)||1;f.dir=dx>0?1:-1;f.rot=clamp(dy/d*f.dir,-.5,.5);
   const v=f.spd*1.25;f.x+=dx/d*v*dt;f.y+=dy/d*v*dt;
   if(!lureAttractive()){f.lost=(f.lost||0)+dt;if(f.lost>1.6){f.st='swim';f.cool=2;f.lost=0}}else f.lost=0;
   if(d<f.L*.45+4&&!G.biter){G.biter=f;f.st='bite';G.st='bite';G.biteT=(easy()?1.6:1)*rod().sense;G.biteMax=G.biteT;sfx('bite')}
  }else if(f.st==='inspect'){
   const l=G.lure;if(!l){f.st='swim';continue}
   const dx=l.x-f.x,dy=l.y-f.y,d=Math.hypot(dx,dy)||1;f.dir=dx>0?1:-1;
   if(d>f.L*.9+20){f.x+=dx/d*f.spd*dt;f.y+=dy/d*f.spd*dt}else{f.ins+=dt;if(f.ins>1.1){f.st='flee';f.ft=1.4;f.dir=-f.dir;f.cool=9;f.ins=0;tell(f)}}
  }else if(f.st==='flee'){f.x+=f.dir*f.spd*1.6*dt;if(f.y<WY+25)f.y+=60*dt;f.ft-=dt;f.rot*=.9;if(f.ft<=0)f.st='swim';if(f.x<mx&&f.dir<0)f.dir=1;if(f.x>W+f.L+20){G.fish.splice(i,1);continue}}
  else if(f.st==='bite'&&G.lure){f.x=G.lure.x-f.dir*f.L*.42;f.y=G.lure.y+Math.sin(G.t*30)*1.5}
 }
 const want=G.mode==='menu'?9:(G.spot==='acik'?12:11);
 if(G.fish.filter(f=>f.st!=='hooked').length<want&&Math.random()<dt*1.2)spawn(false);
 for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g){p.vy+=420*dt;if(p.y>WY+2&&p.vy>0&&!p.drip){p.t=p.life}}if(p.star){p.vx*=.96;p.vy*=.96}if(p.bub&&p.y<WY)p.t=p.life;if(p.t>=p.life)G.parts.splice(i,1)}
 for(let i=G.floats.length-1;i>=0;i--){const p=G.floats[i];p.t+=rdt;p.y-=30*rdt;if(p.t>1.6)G.floats.splice(i,1)}
 for(let i=G.rip.length-1;i>=0;i--){G.rip[i].t+=dt;if(G.rip[i].t>1.4)G.rip.splice(i,1)}
 if(Math.random()<dt*2)bubble(rnd(sp.minX,W),sp.bed(500)-5);
 if(G.banner){G.banner.t+=rdt;if(G.banner.t>G.banner.dur)G.banner=null}
 G.shake=Math.max(0,G.shake-rdt*2);G.flash=Math.max(0,G.flash-rdt*2.5);G.jerk*=Math.exp(-rdt*7);
 // kamera
 const tg=camTarget();const k=Math.min(1,rdt*2.6);G.cam.x+=(tg.x-G.cam.x)*k;G.cam.y+=(tg.y-G.cam.y)*k;G.cam.z+=(tg.z-G.cam.z)*k;
}
function fisherPos(){const sp=SPOTS[G.spot];return sp.boat?{x:150,y:WY-14+G.bob}:{x:95,y:sp.feet}}
function camTarget(){
 let z=1,x=W/2,y=H/2;const fp=fisherPos();
 if(G.mode==='play'){
  if(G.st==='fight'&&G.biter){z=1.2;x=(G.tip.x+G.biter.x)/2;y=(G.tip.y+G.biter.y)/2+10}
  else if(G.st==='bite'&&G.lure){z=1.08;x=(G.tip.x+G.lure.x)/2;y=(G.tip.y+G.lure.y)/2}
  else if(G.st==='land'){z=1.35;x=fp.x+110;y=fp.y-30}
  else if(G.st==='trophy'||G.st==='danger'){z=1.6;x=fp.x+90;y=fp.y-90}
 }
 const hw=W/(2*z),hh=H/(2*z);return{x:clamp(x,hw,W-hw),y:clamp(y,hh,H-hh),z};
}
function notice(f){
 const l=G.lure;if(!l||l.gone||l.y<WY+4)return;
 const d=Math.hypot(l.x-f.x,l.y-f.y);if(d>300||Math.abs(l.y-f.y)>130)return;
 if(!lureAttractive())return;
 const sp=FISH[f.id];const okD=sp.disc.includes(G.disc),okB=sp.bait.includes(G.bait),okT=sp.tier<=rod().tier;
 if(okD&&okB&&okT)f.st='approach';
 else{f.st='inspect';f.why=!okT?'tier':!okB?'bait':'disc'}
}
function tell(f){
 const sp=FISH[f.id],key=f.id+f.why+G.bait;if(G.told[key])return;G.told[key]=1;let m;
 if(f.why==='tier')m=sp.ad+' yeme baktı ama bu balık için daha usta bir balıkçı ve sağlam takım lazım.';
 else if(f.why==='bait'){m=sp.ad+', '+BAITS[G.bait].ad.toLowerCase()+' yemine ilgi göstermedi.';if(easy()){const alt=sp.bait.filter(b=>DISC[G.disc].baits.includes(b)).map(b=>BAITS[b].ad);m+=alt.length?' İpucu: '+alt.join(' ya da ')+' dene.':' İpucu: bu balık için başka disiplin gerek ('+sp.disc.map(d=>DISC[d].ad).join(', ')+').'}}
 else m=sp.ad+' bu takıma gelmez.'+(easy()?' İpucu: '+sp.disc.map(d=>DISC[d].ad).join(' / ')+' ile tutulur.':'');
 toast(m,'info',3800);
}
function playUpdate(dt){
 const R=rod(),b=BAITS[G.bait],sp=SPOTS[G.spot],tip=G.tip;
 if(G.st==='idle'){G.hint='Basılı tut ve güç topla, bırakınca fırlat';if(!G.down)G.nr=0;if(G.down&&!G.nr){G.st='charge';G.pw=0;G.pwd=1}}
 else if(G.st==='charge'){
  G.pw+=G.pwd*dt*1.1;if(G.pw>1){G.pw=1;G.pwd=-1}if(G.pw<0){G.pw=0;G.pwd=1}
  G.hint='Bırak!';if(!G.down){G.st='swing';G.swT=0;G.trail=[];sfx('cast')}
 }else if(G.st==='swing'){
  G.swT+=dt;G.trail.push({x:tip.x,y:tip.y});if(G.trail.length>8)G.trail.shift();
  if(G.swT>=.2){
   const D=DISC[G.disc];const range=D.v?260*D.range:760*D.range*(R.cast/Math.max(.45,D.range)*.9);
   let tx=tip.x+40+G.pw*range;tx=clamp(Math.max(tx,sp.minX+20),0,W-30);
   G.lure={x:tip.x,y:tip.y,sx:tip.x,sy:tip.y,tx,u:0,dur:.45+(tx-tip.x)/1100,moving:false,since:9,still:0,gone:false};
   G.st='fly';
  }
 }else if(G.st==='fly'){
  G.trail.shift();
  const l=G.lure;l.u+=dt/l.dur;const u=Math.min(1,l.u);
  l.x=lerp(l.sx,l.tx,u);l.y=lerp(l.sy,WY,u)-Math.sin(Math.PI*u)*(70+(l.tx-l.sx)*.18);
  if(u>=1){G.st='sink';l.y=WY+2;splash(l.x,WY,16);sfx('splash');G.lastReel=0}
 }else if(G.st==='sink'){
  const l=G.lure;const bed=sp.bed(l.x)-5;
  G.hint=l.gone?'Yem bitti: basılı tutup topla':b.mode==='still'?'Yemi dipte beklet. Basılı tut: sar':b.mode==='move'?'Basılı tut: sararak oynat. Bırakınca batar':'Bekle ya da sararak oynat';
  let moved=false;const vert=DISC[G.disc].v;
  if(G.down){const txp=tip.x+10,typ=WY+2;const dx=txp-l.x,dy=typ-l.y,d=Math.hypot(dx,dy)||1;const v=(vert?120:105)*R.reel;
   l.x+=dx/d*v*dt;l.y+=dy/d*v*dt*(vert?1.4:1);moved=true;G.lastReel-=dt;if(G.lastReel<=0){G.lastReel=.09;sfx('reel')}
   if(d<26){G.st='idle';G.lure=null;return}}
  else if(l.y<bed){l.y=Math.min(bed,l.y+b.sink*dt);if(b.flutter)moved=true;l.x+=Math.sin(G.t*3)*dt*4}
  if(l.y>bed)l.y=bed;
  l.moving=moved;if(moved){l.since=0;l.still=0}else{l.since+=dt;l.still+=dt}
  if(Math.random()<dt*1.5)bubble(l.x,l.y);
 }else if(G.st==='bite'){
  G.hint='VUR! Hemen dokun!';G.biteT-=dt;
  if(G.biteT<=0){const f=G.biter;f.st='flee';f.ft=1.2;f.cool=6;G.biter=null;G.st='sink';
   if(b.mode!=='move'){G.lure.gone=true;toast('Yemi kaptı kaçtı! Oltayı toplayıp yeniden yemle.','bad')}else toast('Geç kaldın, balık kaçtı!','bad');G.combo=0}
 }else if(G.st==='fight')fight(dt);
 else if(G.st==='land'){
  const f=G.biter;G.landT+=dt;const net=f.w>=2;const dur=net?1.15:.75;const u=Math.min(1,G.landT/dur);
  const hx=G.hand.x+10,hy=G.hand.y-10;
  if(net){const u1=clamp(G.landT/.45,0,1),u2=clamp((G.landT-.45)/.7,0,1);G.netU=u1;f.x=lerp(G.lx,G.lx-20,u1);f.y=lerp(G.ly,WY+6,u1);if(u2>0){f.x=lerp(G.lx-20,hx,easeOut(u2));f.y=lerp(WY+6,hy,easeOut(u2))-Math.sin(Math.PI*u2)*50}}
  else{f.x=lerp(G.lx,hx,easeOut(u));f.y=lerp(G.ly,hy,u)-Math.sin(Math.PI*u)*60}
  if(f.y<WY&&Math.random()<dt*25)G.parts.push({x:f.x+rnd(-f.L*.3,f.L*.3),y:f.y+5,vx:rnd(-10,10),vy:rnd(0,40),t:0,life:.8,r:rnd(1,2.2),c:'rgba(200,240,255,.9)',g:1,drip:1});
  if(u>=1){const sp2=FISH[f.id];if(sp2.k==='ok'){G.st='trophy';G.trT=0;sfx('catch')}else{G.st='danger';G.trT=0;sfx('bad');banner('DİKKAT!',sp2.ad+(sp2.k==='t'?' · yenmez, zehirli':' · zehirli diken'),'#ff6a5a',1.6)}}
 }else if(G.st==='trophy'){
  G.trT+=dt;if(G.trT>.3&&!G.flashed){G.flashed=1;G.flash=1;sfx('flash');const f=G.biter;banner(FISH[f.id].ad,fmtKg(f.w),'#ffd34a',1.6);sparkle(G.hand.x,G.hand.y-10,30)}
  if(Math.random()<dt*6)sparkle(G.hand.x+rnd(-40,40),G.hand.y+rnd(-30,10),1);
  if(G.trT>1.9){G.flashed=0;openCatch(G.biter)}
 }else if(G.st==='danger'){G.trT+=dt;if(G.trT>1.6)openCatch(G.biter)}
}
function fight(dt){
 const f=G.biter,sp=FISH[f.id],R=rod(),tip=G.tip;
 G.hint=f.air?'ZIPLIYOR! Bırak, misinayı gevşet!':G.over>.3?'Bırak! Misina kopmak üzere':G.drag?'Makara fren yapıyor, balık misina alıyor':'Basılı tut: sar · Gerilim kızarırsa bırak!';
 f.run-=dt;if(f.run<=0&&Math.random()<dt*(.55+sp.fight*.12))f.run=rnd(.6,1.4);
 const running=f.run>0;
 G.jumpCD=(G.jumpCD||0)-dt;
 // zıplama
 if(sp.jump&&!f.air&&G.jumpCD<=0&&f.y<WY+130&&running&&Math.random()<dt*.9){
  f.air=1;f.vy=-rnd(300,380)/(1+f.w*.05);f.vx=-f.dir*rnd(30,80);f.shk=0;G.jumpCD=3.5;G.slow=.45;splash(f.x,WY,26,null,1.3);sfx('bigsplash');banner('ZIPLADI!','Misinayı gevşet!','#7fe0ff',1)}
 if(f.air){
  f.vy+=720*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot=Math.sin(G.t*28)*.55;
  G.T+=((G.down?.95:.15)-G.T)*Math.min(1,dt*3);
  if(G.down&&G.T>.7){f.shk+=dt;if(f.shk>(easy()?.8:.45)){G.slow=1;f.air=0;return lose('Balık havada kafa salladı ve iğneyi attı! Zıplarken bırakmalısın.')}}
  if(f.y>=WY&&f.vy>0){f.air=0;G.slow=1;splash(f.x,WY,24,null,1.2);sfx('splash');if(f.shk<.05){floatTxt(f.x,WY-30,'Usta işi!','#7fe0ff');addScore(Math.round(15*(easy()?1:1.5)),null)}}
  G.lure.x=f.x+f.dir*f.L*.45;G.lure.y=f.y;return;
 }
 f.rot=running?Math.sin(G.t*22)*.22:f.rot*.9;
 const pull=Math.pow(f.w,.7)*sp.fight*(.35+.65*f.stam)*(running?1.6:1);
 const load=pull/R.line*(easy()?.45:.7);
 let target=G.down?.2+load*.8:load*.25;
 const drag=G.down&&target>.9;G.drag=drag;if(drag)target=.9+(target-.9)*.2;
 G.T+=(target-G.T)*Math.min(1,dt*(G.down?2:3.2));
 const lim=easy()?2.4:1.5;
 if(G.T>.97){G.over+=dt;if(G.over>lim)return lose('Misina koptu! Kırmızıda çok uzun tuttun.','snap')}else G.over=Math.max(0,G.over-dt*2);
 if(G.T<.05){G.slack+=dt;if(G.slack>3.2)return lose('Misina çok uzun süre boşta kaldı, balık iğneden kurtuldu.')}else G.slack=0;
 if(sp.teeth&&R.line<5&&running&&G.T>.6&&Math.random()<dt*(easy()?.03:.07))return lose(sp.ad+' dişleriyle ince misinayı kesti! Daha kalın takım lazım.','snap');
 const ax=tip.x+18,ay=WY+4,dx=ax-f.x,dy=ay-f.y,d=Math.hypot(dx,dy)||1;
 let v=0;
 if(G.down)v=R.reel*88*(running?.35:1);
 if(drag)v-=35;
 if(running&&!G.down)v-=45;
 if(!G.down&&!running)v=-4;
 f.x+=dx/d*v*dt;f.y+=dy/d*v*dt;f.dir=v<0?(dx>0?-1:1):(dx>0?1:-1);
 const bed=SPOTS[G.spot].bed(f.x)-6;f.x=clamp(f.x,SPOTS[G.spot].minX-60,W-20);f.y=clamp(f.y,WY+4,bed);
 f.stam=Math.max(0,f.stam-dt*(G.down?.2*(1+G.T):running?.08:.03));
 G.lure.x=f.x+f.dir*f.L*.45;G.lure.y=f.y;
 G.lastReel-=dt;if(G.lastReel<=0){G.lastReel=(running&&!G.down)||G.drag?.05:.07;if((running&&!G.down)||G.drag)sfx('drag');else if(G.down)sfx('reel')}
 if(f.y<WY+30&&Math.random()<dt*8){splash(f.x,WY,2,null,.6)}
 if(d<40){G.st='land';G.landT=0;G.lx=f.x;G.ly=f.y;G.netU=0;splash(f.x,WY,26,null,1.2);sfx('bigsplash')}
}
function lose(msg,snd){
 const f=G.biter;if(f){f.st='flee';f.ft=2;f.cool=10;f.dir=1;f.air=0;f.rot=0}
 G.biter=null;G.lure=null;G.st='idle';G.nr=1;G.T=0;G.combo=0;G.slow=1;toast(msg,'bad');sfx(snd||'bad');G.shake=.5;updHud();
 if(snd==='snap')banner('KOPTU!','','#ff6a5a',1);
}

/* ================= YAKALAMA ================= */
function strike(){
 if(G.st!=='bite')return;
 G.st='fight';G.T=.3;G.over=0;G.slack=0;G.biter.st='hooked';G.biter.run=.8;G.biter.stam=1;G.biter.air=0;sfx('hook');G.shake=.45;G.jerk=-.55;G.lastReel=0;
 banner('TAKILDI!','Sar ama koparma','#7ef0a0',1);
}
function fishCanvas(cn,id,w,bg){
 const r=cn.getBoundingClientRect();const pw=Math.max(200,r.width||300),ph=Math.max(80,r.height||120);
 cn.width=pw*dpr;cn.height=ph*dpr;const g=cn.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const s=sprite(id);const k=Math.min(pw*.92/s.cw,ph*.95/s.ch);
 g.drawImage(s.cn,(pw-s.cw*k)/2,(ph-s.ch*k)/2,s.cw*k,s.ch*k);
 if(bg==='sil'){g.globalCompositeOperation='source-atop';g.fillStyle='#0a2a38';g.fillRect(0,0,pw,ph);g.globalCompositeOperation='source-over'}
}
function openCatch(f){
 G.paused=true;G.st='modal';const sp=FISH[f.id];const card=$('catchCard');
 const isNew=!S.seen[f.id];S.seen[f.id]=1;if(isNew)G.discovered.push(f.id);
 const mult=easy()?1:1.5;
 const tags=sp.k==='ok'?'<span class="pill p-ok">Yenir</span>':sp.k==='t'?'<span class="pill p-t">Yenmez · Ölümcül zehir</span>':'<span class="pill p-v">Zehirli diken</span>'+(sp.val?'<span class="pill p-ok">Eti yenir</span>':'');
 const head=`<div style="display:flex;align-items:baseline;gap:.6em;flex-wrap:wrap"><h2>${sp.ad}</h2><span class="lat">${sp.lat}</span>${isNew?'<span class="pill p-y">Yeni tür!</span>':''}</div><div>${tags}<b>${fmtKg(f.w)}</b></div><canvas id="ccv"></canvas>`;
 const done=()=>closeCatch(f);
 if(sp.k==='ok'){
  const small=f.w<sp.w[0]+(sp.w[1]-sp.w[0])*.12&&sp.w[1]>.4;
  if(small){
   card.innerHTML=head+`<p><b>Bu bir yavru ${sp.ad.toLowerCase()}.</b> Henüz üreyecek kadar büyümedi. Ne yaparsın?</p><div class="acts"><button class="b1" id="cRel">Denize bırak</button><button class="b2" id="cKeep">Kovaya at</button></div>`;
   $('mCatch').classList.add('on');fishCanvas($('ccv'),f.id,f.w);
   $('cRel').onclick=()=>{const p=Math.round(25*mult);addScore(p,'Bilgi +'+p);toast('Aferin! Yavruyu bırakmak denizi zenginleştirir.','good');sfx('good');done()};
   $('cKeep').onclick=()=>{const p=-Math.round(30*mult);addScore(p,p+'');G.combo=0;toast('Yavru balık tutmak denizi fakirleştirir. Puan kaybettin.','bad');sfx('bad');done()};
   return;
  }
  G.combo=Math.min(10,G.combo+1);const p=Math.round(f.w*sp.val*(1+(G.combo-1)*.1)*mult);
  const rec=!S.rec[f.id]||f.w>S.rec[f.id];if(rec)S.rec[f.id]=f.w;
  G.caught.push({id:f.id,w:f.w,p});
  card.innerHTML=head+`<div class="big">+${p} puan${G.combo>1?' <span class="sm" style="color:#9ff">seri ×'+(1+(G.combo-1)*.1).toFixed(1)+'</span>':''}${rec?' <span class="pill p-y">Kişisel rekor</span>':''}</div><p>${sp.info}</p><div class="acts"><button class="b1" id="cOk">Kovaya at, devam</button></div>`;
  $('mCatch').classList.add('on');fishCanvas($('ccv'),f.id,f.w);
  $('cOk').onclick=()=>{addScore(p,'+'+p);done()};
  return;
 }
 const q=sp.q;
 card.innerHTML=`<div class="warn">${head.replace('<h2>','<h2>Dikkat: ')}<p>${sp.info}</p></div><p style="font-weight:800;margin-top:.7em">${q.s}</p><div class="q" id="cq">${q.o.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div><div id="cAfter"></div>`;
 $('mCatch').classList.add('on');fishCanvas($('ccv'),f.id,f.w);
 $('cq').querySelectorAll('button').forEach(bt=>bt.onclick=()=>{
  const i=+bt.dataset.i,ok=i===q.a;$('cq').querySelectorAll('button').forEach((x,j)=>{x.disabled=true;if(j===q.a)x.classList.add('right');else if(j===i)x.classList.add('wrong')});
  let p=0;
  if(ok){p=Math.round((40+(sp.val?f.w*sp.val:0))*mult);sfx('good');G.caught.push({id:f.id,w:f.w,p})}else{G.lives--;G.combo=0;G.shake=.8;sfx('bad')}
  $('cAfter').innerHTML=`<p>${ok?'<b style="color:#7ef0a0">Doğru!</b>':'<b style="color:#ff9a8c">Yanlış! Sokuldun ve bir can kaybettin.</b>'} ${sp.after}</p><div class="acts"><button class="b1" id="cOk">Devam</button></div>`;
  $('cOk').onclick=()=>{if(p)addScore(p,'Bilgi +'+p);done()};$('cAfter').scrollIntoView({block:'end',behavior:'smooth'});
 });
}
function closeCatch(f){
 $('mCatch').classList.remove('on');const i=G.fish.indexOf(f);if(i>=0)G.fish.splice(i,1);
 G.biter=null;G.lure=null;G.T=0;G.st='idle';G.paused=false;G.slow=1;save();updHud();
 if(G.lives<=0)endGame('Canların bitti!');
}
function addScore(p,txt){G.score=Math.max(0,G.score+p);if(txt)floatTxt(G.hand.x,G.hand.y-30,txt,p<0?'#ff8a7a':'#ffd34a');updHud()}
function fmtKg(w){return w<1?Math.round(w*1000)+' g':w.toFixed(2).replace('.',',')+' kg'}
function endGame(why){
 G.mode='over';G.paused=true;$('hud').classList.remove('on');$('mCatch').classList.remove('on');
 const earned=G.score;S.coins+=earned;const rec=G.score>S.best;if(rec)S.best=G.score;save();
 const nx=FISHERS.filter(f=>!S.owned.includes(f.id)).sort((a,b)=>a.cost-b.cost)[0];
 const list=G.caught.length?G.caught.map(x=>`<div style="display:flex;justify-content:space-between;gap:1em;border-bottom:1px solid #ffffff14;padding:.15em 0"><span>${FISH[x.id].ad}</span><span class="mut">${fmtKg(x.w)}</span><b style="color:var(--acc)">+${x.p}</b></div>`).join(''):'<p class="mut">Bu sefer kova boş kaldı. Rehbere bakıp yem ve mera seçimini değiştir.</p>';
 $('resCard').innerHTML=`<h2>${why}</h2><p class="mut">${G.F.ad} · ${SPOTS[G.spot].ad} · ${DISC[G.disc].ad} · ${BAITS[G.bait].ad}</p>
 <div class="big" style="font-size:2.4em">${G.score} puan ${rec?'<span class="pill p-y" style="font-size:.35em;vertical-align:middle">Yeni rekor!</span>':''}</div>
 <p>Kasana <b style="color:var(--acc)">${earned}</b> jeton eklendi. Toplam: <b>${S.coins}</b>${nx?` · Sıradaki balıkçı <b>${nx.ad}</b>: ${nx.cost} jeton`:''}</p>
 ${G.discovered.length?`<p>Rehbere eklenen yeni türler: <b>${G.discovered.map(i=>FISH[i].ad).join(', ')}</b></p>`:''}
 <div style="max-height:9em;overflow:auto;margin:.4em 0">${list}</div>
 <div class="acts"><button class="b1" id="rAgain">Tekrar ava çık</button><button class="b2" id="rSetup">Takımı değiştir</button><button class="b2" id="rMenu">Ana menü</button></div>`;
 showScr('sResult');
 $('rAgain').onclick=()=>{sfx('click');startGame()};$('rSetup').onclick=()=>{sfx('click');demoInit();openSetup()};$('rMenu').onclick=()=>{sfx('click');demoInit();showScr('sMenu')};
}

/* ================= ÇİZİM ================= */
function pose(){
 const t=G.t,st=G.st,vert=DISC[G.disc]&&DISC[G.disc].v;
 let P={grip:{x:22,y:-72},rodA:-1.0,bend:.04,lean:0,crouch:0,back:'knob',reel:0,face:'calm'};
 if(G.mode!=='play'){P.rodA=-1.0+Math.sin(t*.8)*.05;return P}
 if(st==='charge'){const p=G.pw;P.grip={x:12-p*10,y:-94-p*8};P.rodA=-1.3-p*1.4;P.lean=-.14*p;P.crouch=.25*p;P.back='butt';P.face='focus'}
 else if(st==='swing'){const u=clamp(G.swT/.2,0,1),e=easeOut(u);P.grip={x:lerp(2,30,e),y:lerp(-102,-80,e)};P.rodA=lerp(-1.3-G.pw*1.4,-.42,e);P.lean=lerp(-.14,.14,e);P.back='butt';P.bend=-.3*(1-u);P.face='focus'}
 else if(st==='fly'){P.grip={x:30,y:-78};P.rodA=-.42;P.lean=.1;P.back='butt'}
 else if(st==='sink'||st==='bite'){P.grip={x:26,y:-70};P.rodA=vert?-.25:-.7;P.back='knob';P.reel=G.down;P.bend=.06;if(G.down)P.rodA+=Math.sin(t*9)*.04;if(st==='bite'){P.bend=.22+Math.sin(t*38)*.14;P.face='focus'}}
 else if(st==='fight'){const f=G.biter;P.grip={x:18,y:-86};P.rodA=-1.15+G.T*.25;P.bend=.25+G.T*.85+(f&&f.run>0?Math.sin(t*30)*.06:0);if(f&&f.air)P.bend=.15;P.lean=-.16-G.T*.14;P.crouch=.35;P.back='knob';P.reel=G.down;P.face=G.T>.8?'strain':'focus'}
 else if(st==='land'){P.grip={x:14,y:-94};P.rodA=-1.5;P.bend=.4;P.lean=-.12;P.crouch=.2;P.back='knob';P.face='focus'}
 else if(st==='trophy'||st==='modal'&&G.biter&&FISH[G.biter.id].k==='ok'){P.trophy=1;P.face='happy';P.crouch=.04+Math.max(0,Math.sin(t*8))*.05;P.fishId=G.biter&&G.biter.id;P.fishL=G.biter&&G.biter.L}
 else if(st==='danger'||st==='modal'){P.grip={x:26,y:-102};P.rodA=-1.25;P.bend=.32;P.lean=-.24;P.face='scared';P.back='butt'}
 P.rodA+=G.jerk;return P;
}
function w2s(x,y){const z=G.cam.z;return{x:(x-G.cam.x)*z+W/2,y:(y-G.cam.y)*z+H/2}}
function draw(){
 c.setTransform(dpr,0,0,dpr,0,0);
 const sp=SPOTS[G.spot],t=G.t,z=G.cam.z;
 c.save();
 c.translate(W/2,H/2);c.scale(z,z);c.translate(-G.cam.x,-G.cam.y);
 if(G.shake>0)c.translate(rnd(-1,1)*G.shake*7,rnd(-1,1)*G.shake*7);
 c.drawImage(BG[G.spot],0,0,W,H);
 // bulutlar / martılar
 if(!sp.night){
  for(let i=0;i<4;i++){const x=((t*(6+i*2)+i*300)%1240)-140,y=34+i*24;const cg=c.createLinearGradient(0,y-20,0,y+12);cg.addColorStop(0,'rgba(255,255,255,.95)');cg.addColorStop(1,G.spot==='kumsal'?'rgba(255,190,150,.6)':'rgba(200,225,240,.6)');c.fillStyle=cg;c.beginPath();c.ellipse(x,y,46,12,0,0,7);c.ellipse(x+28,y-9,28,14,0,0,7);c.ellipse(x-26,y-5,24,11,0,0,7);c.ellipse(x+4,y-14,20,12,0,0,7);c.fill()}
  c.strokeStyle='#223';c.lineWidth=1.6;for(let i=0;i<3;i++){const x=((t*(30+i*6)+i*400)%1150)-60,y=66+i*24+Math.sin(t*2+i)*6,fl=Math.sin(t*8+i*2)*4;c.beginPath();c.moveTo(x-9,y-fl);c.quadraticCurveTo(x-3,y-5,x,y);c.quadraticCurveTo(x+3,y-5,x+9,y-fl);c.stroke()}
 }
 // su altı ışığı
 c.save();c.globalCompositeOperation='lighter';
 if(!sp.night){for(let i=0;i<6;i++){const x=160+i*150+Math.sin(t*.4+i)*30;const a=.04+Math.sin(t*.7+i*2)*.018;const rg=c.createLinearGradient(0,WY,0,H);rg.addColorStop(0,`rgba(190,245,255,${a*1.6})`);rg.addColorStop(1,'rgba(190,245,255,0)');c.fillStyle=rg;c.beginPath();c.moveTo(x,WY);c.lineTo(x+45,WY);c.lineTo(x-70,H);c.lineTo(x-160,H);c.fill()}}
 else{const lg=c.createRadialGradient(152,WY,10,152,WY+80,280);lg.addColorStop(0,'rgba(255,230,150,.22)');lg.addColorStop(1,'rgba(255,230,150,0)');c.fillStyle=lg;c.beginPath();c.moveTo(140,52);c.lineTo(440,H);c.lineTo(-40,H);c.fill()}
 // kostik
 if(CAUS){c.save();c.clip(bedPath(G.spot));const pt=c.createPattern(CAUS,'repeat');const a=sp.night?.07:.22;
  for(let k=0;k<2;k++){const m=new DOMMatrix();m.translateSelf(t*(k?-9:12),t*(k?5:-3)).scaleSelf(k?2.6:1.8,k?2.6:1.8);pt.setTransform(m);c.globalAlpha=a*(k?.7:1);c.fillStyle=pt;c.fillRect(0,WY,W,H-WY)}
  c.restore()}
 c.restore();
 // yosunlar
 for(const w of WEEDS){for(let k=0;k<w.n;k++){const sw=Math.sin(t*1.3+w.p+k)*8;const gx=w.x+k*4;c.strokeStyle=shade(w.c,k*6-10);c.lineWidth=3.4-k*.3;c.lineCap='round';c.beginPath();c.moveTo(gx,w.y);c.bezierCurveTo(gx+sw*.4,w.y-w.h*.3,gx+sw,w.y-w.h*.6,gx+sw*1.6,w.y-w.h*(.7+k*.12));c.stroke()}}
 // plankton
 c.fillStyle='rgba(220,255,250,.35)';for(let i=0;i<50;i++){const x=(i*97+t*6*(1+i%3))%W,y=WY+20+((i*53+t*4)%(H-WY-40));c.fillRect(x,y,1.5,1.5)}
 // balık gölgeleri
 for(const f of G.fish){const bed=sp.bed(f.x),dd=bed-f.y;if(dd<90&&dd>0){c.fillStyle=`rgba(0,0,0,${.22*(1-dd/90)*f.a})`;c.beginPath();c.ellipse(f.x,bed-1,f.L*.32,3,0,0,7);c.fill()}}
 // balıklar
 const hidden=(G.st==='land'||G.st==='trophy'||G.st==='danger'||G.st==='modal')?G.biter:null;
 const fl=G.fish.slice().sort((a,b)=>a.y-b.y);
 for(const f of fl){if(f===hidden||(f.air))continue;
  c.save();c.globalAlpha=f.a;c.translate(f.x,f.y);c.scale(f.dir,1);c.rotate(f.rot||0);
  drawFishW(c,f.id,f.L,f.ph,f.st==='hooked'?2:f.st==='flee'?1.6:1);c.restore();
  if(f.st==='inspect'&&f.ins>0)bubbleTxt(f.x,f.y-f.L*.35-12,'?','#fff');
 }
 // yem
 const l=G.lure;
 if(l&&G.st!=='fly'&&G.st!=='swing'&&l.y>WY&&G.st!=='land'&&G.st!=='trophy'&&G.st!=='danger')drawLure(l);
 if(G.st==='bite'&&l){const u=(G.t*3)%1;c.strokeStyle=`rgba(255,211,74,${1-u})`;c.lineWidth=3;c.beginPath();c.arc(l.x,l.y,10+u*30,0,7);c.stroke();bubbleTxt(l.x,l.y-34,'!','#ffd34a')}
 // derinlik sisi
 const fog=c.createLinearGradient(0,WY,0,H);fog.addColorStop(0,'rgba(0,10,20,0)');fog.addColorStop(1,sp.night?'rgba(0,6,12,.55)':'rgba(0,15,30,.36)');c.fillStyle=fog;c.fillRect(0,WY,W,H-WY);
 // yüzey altı parıltı
 const ug=c.createLinearGradient(0,WY,0,WY+26);ug.addColorStop(0,sp.night?'rgba(150,200,220,.22)':'rgba(255,255,255,.3)');ug.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=ug;c.fillRect(0,WY,W,26);
 // havadaki balık
 for(const f of G.fish){if(!f.air)continue;c.save();c.translate(f.x,f.y);c.scale(f.dir,1);c.rotate(Math.atan2(f.vy,Math.abs(f.vx)+60)*.6+f.rot);drawFishW(c,f.id,f.L,f.ph,2.2);c.restore();if(Math.random()<.5)G.parts.push({x:f.x,y:f.y,vx:rnd(-20,20),vy:rnd(-20,30),t:0,life:.6,r:rnd(1,2.4),c:'rgba(220,245,255,.9)',g:1,drip:1})}
 // parçacıklar
 for(const p of G.parts){const a=1-p.t/p.life;c.globalAlpha=a;if(p.bub){c.strokeStyle=p.c;c.lineWidth=1;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(p.x-p.r*.4,p.y-p.r*.5,1,1)}else if(p.star){c.fillStyle=p.c;c.save();c.translate(p.x,p.y);c.rotate(p.t*4);c.beginPath();for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.lineTo(0,-p.r*2.4);c.lineTo(p.r*.5,-p.r*.5)}c.fill();c.restore()}else{c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}}c.globalAlpha=1;
 // su yüzeyi
 const wy=x=>WY+Math.sin(x*.04+t*2)*2.2+Math.sin(x*.013-t)*1.6;
 const sg=c.createLinearGradient(0,WY-6,0,WY+6);sg.addColorStop(0,sp.night?'rgba(120,170,210,.35)':'rgba(255,255,255,.45)');sg.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=sg;c.beginPath();c.moveTo(0,WY+6);for(let x=0;x<=W;x+=10)c.lineTo(x,wy(x)-2);c.lineTo(W,WY+6);c.fill();
 c.strokeStyle=sp.night?'rgba(200,230,255,.55)':'rgba(255,255,255,.85)';c.lineWidth=1.4;c.beginPath();for(let x=0;x<=W;x+=10){x?c.lineTo(x,wy(x)):c.moveTo(x,wy(x))}c.stroke();
 c.fillStyle=sp.night?'rgba(255,230,160,.3)':'rgba(255,255,255,.5)';for(let i=0;i<26;i++){const x=(i*61+t*14)%W;c.fillRect(x,wy(x)-1,6+(i%3)*4,1.2)}
 if(sp.night){c.fillStyle='rgba(255,220,140,.35)';for(let i=0;i<9;i++)c.fillRect(146+Math.sin(t*2+i)*6,WY+3+i*5,12-i,1.5)}
 if(G.spot==='kayalik'){c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<12;i++){const x=200+i*5+Math.sin(t*3+i)*4,y=WY+Math.sin(t*4+i*1.7)*2;c.beginPath();c.ellipse(x,y,6+Math.sin(t*2+i)*2,2,0,0,7);c.fill()}}
 if(G.spot==='kumsal'){const u=(t*.25)%1;c.strokeStyle=`rgba(255,255,255,${.7*(1-u)})`;c.lineWidth=2;c.beginPath();c.moveTo(150-u*30,WY+1);c.quadraticCurveTo(180,WY-2,220+u*10,WY+3);c.stroke()}
 // halkalar
 for(const r of G.rip){const u=r.t/1.4;c.strokeStyle=`rgba(255,255,255,${.6*(1-u)})`;c.lineWidth=1.3;c.beginPath();c.ellipse(r.x,WY+1,(6+u*40)*r.s,(1.5+u*4)*r.s,0,0,7);c.stroke();if(u<.6){c.beginPath();c.ellipse(r.x,WY+1,(3+u*22)*r.s,(1+u*2)*r.s,0,0,7);c.stroke()}}
 // tekne
 let fp=fisherPos();
 if(sp.boat)drawBoat(c,140,WY+G.bob);
 // balıkçı
 const R=rod(),P=pose();P.rodLen=R.len;P.rodCol=R.col;
 if(sp.night&&G.F.lk.lamp&&G.mode==='play'){c.save();c.globalCompositeOperation='lighter';const lg=c.createRadialGradient(fp.x+18,fp.y-130,2,fp.x+120,fp.y-40,220);lg.addColorStop(0,'rgba(255,250,200,.35)');lg.addColorStop(1,'rgba(255,250,200,0)');c.fillStyle=lg;c.beginPath();c.moveTo(fp.x+14,fp.y-132);c.lineTo(fp.x+340,fp.y+130);c.lineTo(fp.x+150,fp.y+210);c.fill();c.restore()}
 const scl=sp.boat?1.05:1.15;
 // savurma izi
 if(G.trail.length>1){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(G.trail[0].x,G.trail[0].y);for(const p of G.trail)c.lineTo(p.x,p.y);c.stroke()}
 // kepçe
 if(G.st==='land'&&G.biter&&G.biter.w>=2)drawNet(fp);
 const ti=drawFisher(c,G.F,fp.x,fp.y,scl,P,t);G.tip={x:ti.x,y:ti.y};G.hand={x:ti.hx,y:ti.hy};
 // misina
 drawLine(l);
 // kaldırılan / tutulan balık
 if(G.st==='land'&&G.biter){const f=G.biter;c.save();c.translate(f.x,f.y);c.scale(f.dir,1);c.rotate(-.5+Math.sin(t*18)*.25);drawFishW(c,f.id,f.L,t*18,2.2);c.restore()}
 if((G.st==='danger'||(G.st==='modal'&&G.biter&&FISH[G.biter.id].k!=='ok'))&&G.biter){const f=G.biter;const sw=Math.sin(t*3)*8;const fx=G.tip.x+sw,fy=G.tip.y+40+f.L*.4;
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.beginPath();c.moveTo(G.tip.x,G.tip.y);c.lineTo(fx,fy-f.L*.45);c.stroke();
  const pu=.5+.5*Math.sin(t*8);c.fillStyle=`rgba(255,60,40,${.18+pu*.18})`;c.beginPath();c.arc(fx,fy,f.L*.55,0,7);c.fill();
  c.save();c.translate(fx,fy);c.rotate(-Math.PI/2+Math.sin(t*10)*.15);drawFishW(c,f.id,f.L,t*12,1.6);c.restore()}
 // yüzen yazılar
 for(const p of G.floats){c.globalAlpha=1-p.t/1.6;c.font='800 22px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#0008';c.strokeText(p.txt,p.x,p.y);c.fillStyle=p.col;c.fillText(p.txt,p.x,p.y)}c.globalAlpha=1;
 c.restore();
 // ekran katmanı
 if(VIG)c.drawImage(VIG,0,0,W,H);
 if(G.flash>0){c.fillStyle=`rgba(255,255,255,${G.flash*.8})`;c.fillRect(0,0,W,H)}
 if(G.slow<1){c.fillStyle='rgba(0,20,40,.18)';c.fillRect(0,0,W,H)}
 if(G.mode==='play')drawUI();
 if(G.banner)drawBanner();
}
function drawLine(l){
 if(!l||G.st==='trophy'||(G.st==='danger')||(G.st==='modal'))return;
 const tp=G.tip,sp=SPOTS[G.spot];let ex=l.x,ey=l.y;
 if(G.st==='land'&&G.biter){ex=G.biter.x+G.biter.dir*G.biter.L*.4;ey=G.biter.y}
 c.beginPath();c.moveTo(tp.x,tp.y);
 if(G.st==='fly'){c.quadraticCurveTo((tp.x+ex)/2,Math.min(tp.y,ey)-30,ex,ey)}
 else{const tens=G.st==='fight'?Math.min(1,G.T):G.st==='land'?1:.15;const sag=(1-tens)*55;const vib=G.st==='fight'&&G.T>.8?Math.sin(G.t*70)*2.5:0;c.quadraticCurveTo((tp.x+ex)/2+vib,Math.max(tp.y,WY)+sag-(G.st==='fight'?(ey-WY)*.25:0),ex,ey)}
 c.strokeStyle=G.st==='fight'&&G.T>.85?'rgba(255,140,120,.35)':'rgba(255,255,255,.22)';c.lineWidth=3;c.stroke();
 c.strokeStyle=sp.night?'rgba(255,255,230,.85)':'rgba(255,255,255,.9)';c.lineWidth=1;c.stroke();
 if(G.st==='fly')drawLure(l);
}
function drawNet(fp){
 const u=G.netU||0,f=G.biter;const hx=fp.x+30,hy=fp.y-90;const nx=lerp(hx+40,f.x,u),ny=lerp(hy+20,f.y+8,u);
 c.strokeStyle='#5a4632';c.lineWidth=3;c.beginPath();c.moveTo(hx,hy);c.lineTo(nx,ny);c.stroke();
 c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.ellipse(nx,ny,22,7,0,0,7);c.stroke();
 c.strokeStyle='rgba(230,230,230,.6)';c.lineWidth=.8;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(nx+i*6,ny);c.quadraticCurveTo(nx+i*3,ny+26,nx,ny+30);c.stroke()}
 for(let j=1;j<4;j++){c.beginPath();c.ellipse(nx,ny+j*7,22-j*5,4,0,0,Math.PI);c.stroke()}
}
function drawLure(l){
 const b=BAITS[G.bait];c.save();c.translate(l.x,l.y);
 if(G.night){const lg=c.createRadialGradient(0,0,1,0,0,18);lg.addColorStop(0,hexA(b.col,.45));lg.addColorStop(1,hexA(b.col,0));c.fillStyle=lg;c.beginPath();c.arc(0,0,18,0,7);c.fill()}
 if(l.gone){c.strokeStyle='#ccc';c.lineWidth=1.5;c.beginPath();c.arc(0,4,4,0,Math.PI);c.stroke();c.restore();return}
 if(G.disc==='capari'){for(let i=0;i<4;i++){c.fillStyle=b.col;c.beginPath();c.ellipse(-4,-i*11,4.5,2.2,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.8;c.beginPath();c.moveTo(0,-i*11-6);c.lineTo(0,-i*11+4);c.stroke()}c.fillStyle='#666';c.fillRect(-2,2,5,7);c.restore();return}
 const wig=Math.sin(G.t*(l.moving?14:3))*.3;c.rotate(wig);c.fillStyle=b.col;c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=.8;
 if(G.bait.includes('Jig')||G.bait==='inchiku'){rr(c,-10,-3.5,20,7,3.5);c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-7,-2.5,9,1.6);if(G.bait==='inchiku'){c.fillStyle='#ff9db0';for(let i=0;i<5;i++)c.fillRect(-16,-3+i*1.4,7,1)}}
 else if(G.bait.startsWith('kasik')){c.beginPath();c.ellipse(0,0,7.5,3.8,0,0,7);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(-1,-1,3,1.2,0,0,7);c.fill()}
 else if(G.bait==='maket'){c.beginPath();c.ellipse(0,0,11,3.8,0,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(-9,.5,18,2);c.fillStyle='#111';c.beginPath();c.arc(6.5,-1,1.3,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(11,0);c.lineTo(15,2);c.lineTo(11,2);c.fill()}
 else if(G.bait.startsWith('silikon')){const s=G.bait==='silikonBuyuk'?1.4:1;c.beginPath();c.ellipse(-2*s,0,7.5*s,2.7*s,0,0,7);c.fill();c.stroke();c.fillStyle='#ccc';c.beginPath();c.arc(5*s,0,2.8*s,0,7);c.fill()}
 else if(G.bait==='mamun'){c.strokeStyle=b.col;c.lineWidth=2.8;c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(0,Math.sin(G.t*5)*4,6,0);c.stroke();c.fillStyle='#555';c.fillRect(-2,-13,4,7)}
 else{c.beginPath();c.ellipse(0,0,5.5,3.2,0,0,7);c.fill();c.stroke();c.fillStyle='#555';c.fillRect(-2,-13,4,7)}
 c.restore();
}
function drawBoat(c,x,y){
 c.save();c.translate(x,y);c.rotate(Math.sin(G.t*1.6)*.025);
 c.fillStyle='rgba(0,30,60,.3)';c.beginPath();c.ellipse(0,20,110,8,0,0,7);c.fill();
 const hp=new Path2D();hp.moveTo(-112,-22);hp.lineTo(112,-27);hp.quadraticCurveTo(102,10,72,18);hp.lineTo(-90,16);hp.quadraticCurveTo(-114,0,-112,-22);hp.closePath();
 const hg=c.createLinearGradient(0,-26,0,18);hg.addColorStop(0,'#fbf6ea');hg.addColorStop(1,'#cfc6b0');c.fillStyle=hg;c.fill(hp);c.strokeStyle=OL;c.lineWidth=1.6;c.stroke(hp);
 c.fillStyle='#2c6aa0';c.fillRect(-110,-14,218,7);c.fillStyle='#b8322a';c.beginPath();c.moveTo(-92,8);c.lineTo(80,8);c.lineTo(72,18);c.lineTo(-90,16);c.fill();
 c.fillStyle='#8a6a48';c.fillRect(-110,-26,222,4);
 c.fillStyle='#fff';c.fillRect(-72,-62,52,36);c.strokeStyle=OL;c.strokeRect(-72,-62,52,36);c.fillStyle='#7cc0e8';c.fillRect(-66,-56,16,12);c.fillRect(-44,-56,16,12);c.fillStyle='#2c6aa0';c.fillRect(-76,-67,60,6);
 c.strokeStyle='#666';c.lineWidth=2;c.beginPath();c.moveTo(-46,-67);c.lineTo(-46,-95);c.stroke();c.fillStyle='#e33';c.beginPath();c.moveTo(-46,-95);c.lineTo(-30,-89);c.lineTo(-46,-84);c.fill();
 c.font='800 10px Nunito,sans-serif';c.fillStyle='#2c6aa0';c.textAlign='left';c.fillText('LÜFER',-40,4);
 c.restore();
}
function bubbleTxt(x,y,t,col){c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(x,y,11,0,7);c.fill();c.strokeStyle=col;c.lineWidth=1.5;c.stroke();c.fillStyle=col;c.font='800 17px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+1);c.textBaseline='alphabetic'}
function drawBanner(){
 const b=G.banner,u=b.t/b.dur,pop=b.t<.15?b.t/.15:1,al=u>.75?(1-u)/.25:1;
 c.save();c.globalAlpha=al;c.translate(W/2,H*.3);c.scale(.6+.4*easeOut(pop)+(b.t<.15?.15*Math.sin(pop*Math.PI):0),.6+.4*easeOut(pop));
 c.textAlign='center';c.font='800 64px "Baloo 2",Nunito,sans-serif';c.lineJoin='round';
 c.lineWidth=10;c.strokeStyle='rgba(0,20,35,.85)';c.strokeText(b.txt,0,0);c.fillStyle=b.col;c.fillText(b.txt,0,0);
 c.fillStyle='rgba(255,255,255,.35)';c.fillText(b.txt,0,-3);c.fillStyle=b.col;c.fillText(b.txt,0,-1);
 if(b.sub){c.font='800 24px Nunito,sans-serif';c.lineWidth=6;c.strokeText(b.sub,0,36);c.fillStyle='#fff';c.fillText(b.sub,0,36)}
 c.restore();
}
function drawUI(){
 if(G.hint&&!G.paused&&ACTIVE[G.st]){c.font='800 17px Nunito,sans-serif';c.textAlign='center';const w=c.measureText(G.hint).width+30;c.fillStyle=G.st==='bite'||(G.biter&&G.biter.air)?'rgba(120,60,0,.75)':'rgba(0,0,0,.55)';rr(c,W/2-w/2,H-40,w,28,14);c.fillStyle=G.st==='bite'?'#ffd34a':'#fff';c.fillText(G.hint,W/2,H-20)}
 if(G.st==='charge'){const s=w2s(G.hand.x,G.hand.y);const cx=s.x+95,cy=s.y+30,r=30;c.lineWidth=9;c.strokeStyle='rgba(0,0,0,.5)';c.beginPath();c.arc(cx,cy,r,Math.PI*.75,Math.PI*2.25);c.stroke();
  const g=c.createLinearGradient(cx-r,0,cx+r,0);g.addColorStop(0,'#2ec4b6');g.addColorStop(.6,'#ffd34a');g.addColorStop(1,'#ff5d4a');c.strokeStyle=g;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(cx,cy,r,Math.PI*.75,Math.PI*.75+Math.PI*1.5*G.pw);c.stroke();
  c.fillStyle='#fff';c.font='800 15px Nunito';c.textAlign='center';c.fillText(Math.round(G.pw*100)+'%',cx,cy+5);c.font='800 11px Nunito';c.fillText('GÜÇ',cx,cy+22)}
 if(G.st==='bite'){const p=1+.08*Math.sin(G.t*20);c.save();c.translate(W/2,H*.62);c.scale(p,p);c.font='800 54px "Baloo 2",sans-serif';c.textAlign='center';c.lineWidth=9;c.strokeStyle='rgba(60,20,0,.85)';c.strokeText('VUR!',0,0);c.fillStyle='#ffd34a';c.fillText('VUR!',0,0);c.restore();
  const u=G.biteT/(G.biteMax||1);c.fillStyle='rgba(0,0,0,.5)';rr(c,W/2-60,H*.62+12,120,7,3.5);c.fillStyle='#ffd34a';rr(c,W/2-60,H*.62+12,120*u,7,3.5)}
 if(G.st==='fight'&&G.biter){const f=G.biter,x=W/2-180,y=H-104,w=360;
  c.fillStyle='rgba(2,18,28,.78)';rr(c,x-14,y-26,w+28,72,14);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.stroke();
  c.fillStyle='#fff';c.font='800 13px Nunito';c.textAlign='left';c.fillText('Misina gerilimi',x,y-9);
  c.textAlign='right';c.fillStyle=f.air?'#7fe0ff':f.run>0?'#ffb4a8':'#9cc3c8';c.fillText(f.air?'ZIPLIYOR!':f.run>0?'Balık kaçıyor!':(Math.round(Math.hypot(f.x-G.tip.x,f.y-WY)/12)+' m'),x+w,y-9);
  const tg=c.createLinearGradient(x,0,x+w,0);tg.addColorStop(0,'#3a6b8a');tg.addColorStop(.12,'#2ec4b6');tg.addColorStop(.7,'#7ef0a0');tg.addColorStop(.86,'#ffd34a');tg.addColorStop(1,'#ff3b2f');c.fillStyle=tg;rr(c,x,y,w,14,7);
  c.fillStyle='rgba(0,0,0,.25)';for(let i=1;i<12;i++)c.fillRect(x+i*w/12,y,1,14);
  const px=x+clamp(G.T,0,1.05)*w/1.05;c.fillStyle=G.T>.95?'#ff3b2f':'#fff';c.beginPath();c.moveTo(px,y-4);c.lineTo(px+7,y+20);c.lineTo(px-7,y+20);c.closePath();c.fill();c.strokeStyle='#000';c.lineWidth=1;c.stroke();
  if(G.over>0){const lim=easy()?2.4:1.5;c.fillStyle='rgba(255,59,47,.85)';rr(c,x,y+16,w*Math.min(1,G.over/lim),4,2)}
  c.fillStyle='#9cc3c8';c.font='700 11px Nunito';c.textAlign='left';c.fillText('Balığın gücü',x,y+38);
  c.fillStyle='rgba(255,255,255,.15)';rr(c,x+78,y+30,w-78,7,3.5);c.fillStyle='#ff9a6a';rr(c,x+78,y+30,(w-78)*f.stam,7,3.5);
  if(G.over>.3){c.strokeStyle=`rgba(255,60,40,${.5+.5*Math.sin(G.t*30)})`;c.lineWidth=6;c.strokeRect(3,3,W-6,H-6)}}
}

/* ================= DÖNGÜ ================= */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{update(dt);draw();if(G.mode==='play')tickHud()}catch(e){console.error(e)}requestAnimationFrame(loop)}

/* ================= HUD ================= */
let lastSec=-1;
function updHud(){$('hScore').textContent=G.score+' puan';$('hCombo').textContent=G.combo>1?'Seri ×'+(1+(G.combo-1)*.1).toFixed(1):'';$('hCombo').style.display=G.combo>1?'':'none';$('hLives').textContent='♥'.repeat(Math.max(0,G.lives))+'♡'.repeat(Math.max(0,3-G.lives));$('hBait').textContent=BAITS[G.bait].ad}
function tickHud(){const s=Math.ceil(G.time);if(s!==lastSec){lastSec=s;$('hTime').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('hTime').style.color=s<=15?'#ff8a7a':''}}

/* ================= EKRANLAR ================= */
function showScr(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));if(id==='sMenu')refreshMenu()}
function refreshMenu(){$('menuCoin').textContent=S.coins+' jeton · Rekor '+S.best;document.querySelectorAll('#modeSel button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));$('btnMute').textContent=S.mute?'Ses kapalı':'Ses açık'}
function statRow(l,v){return`<span>${l}</span><i><b style="width:${Math.round(clamp(v,0,1)*100)}%"></b></i>`}
function portrait(cn,f){const w=200,h=170;cn.width=w*dpr;cn.height=h*dpr;const g=cn.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const bg=g.createRadialGradient(90,70,10,100,90,140);bg.addColorStop(0,'#2a86a6');bg.addColorStop(1,'#0a3346');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.ellipse(80,160,52,8,0,0,7);g.fill();
 drawFisher(g,f,78,158,1.12,{grip:{x:22,y:-72},rodA:-1.1,bend:.08,lean:0,crouch:0,back:'knob',face:'calm',rodLen:Math.min(f.rod.len,105),rodCol:f.rod.col},1)}
function openChars(){
 $('charCoin').textContent=S.coins+' jeton';
 $('chars').innerHTML=FISHERS.map(f=>{const own=S.owned.includes(f.id),R=f.rod;
  return`<div class="ch ${S.fisher===f.id?'sel':''} ${own?'':'lock'}"><canvas data-f="${f.id}"></canvas><h3>${f.ad}</h3><div class="un">${f.un}</div>
  <div class="tags">${f.disc.map(d=>`<span class="tg">${DISC[d].ad}</span>`).join('')}<span class="tg" style="background:#ffb02033;color:#ffd27a">Seviye ${R.tier}</span></div>
  <div class="rod">${R.ad}</div>
  <div class="st">${statRow('Atış',R.cast)}${statRow('Misina',R.line/16)}${statRow('Sarım',(R.reel-.6)/.9)}${statRow('Hassasiyet',(R.sense-.9)/.9)}</div>
  <div class="bio">${f.bio}</div>
  ${own?`<button class="${S.fisher===f.id?'b1':'b2'}" data-sel="${f.id}">${S.fisher===f.id?'Bu balıkçıyla devam':'Seç'}</button>`:`<button class="b2" data-buy="${f.id}" ${S.coins<f.cost?'style="opacity:.6"':''}>${f.cost} jetonla aç</button>`}</div>`}).join('');
 $('chars').querySelectorAll('canvas').forEach(cn=>portrait(cn,FBY[cn.dataset.f]));
 $('chars').querySelectorAll('[data-sel]').forEach(b=>b.onclick=()=>{sfx('click');const id=b.dataset.sel;if(S.fisher===id){openSetup();return}S.fisher=id;G.F=FBY[id];save();openChars()});
 $('chars').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const f=FBY[b.dataset.buy];if(S.coins<f.cost){toast('Yeterli jeton yok. Biraz daha balık tut! ('+(f.cost-S.coins)+' jeton eksik)','bad');sfx('bad');return}S.coins-=f.cost;S.owned.push(f.id);S.fisher=f.id;G.F=f;save();sfx('catch');toast(f.ad+' takıma katıldı!','good');openChars()});
 showScr('sChar');
 const sel=$('chars').querySelector('.sel');if(sel)sel.scrollIntoView({inline:'center',block:'nearest'});
}
function openSetup(){
 const F=FBY[S.fisher];if(!F.disc.includes(S.disc))S.disc=F.disc[0];if(!DISC[S.disc].baits.includes(S.bait))S.bait=DISC[S.disc].baits[0];
 $('setupWho').textContent=F.ad+' · '+F.rod.ad;
 $('discGrp').style.display=F.disc.length>1?'':'none';
 const ez=easy();
 $('discOpts').innerHTML=F.disc.map(d=>`<button class="opt ${S.disc===d?'on':''}" data-d="${d}"><b>${DISC[d].ad}</b><span>${DISC[d].d}</span></button>`).join('');
 $('spotOpts').innerHTML=Object.entries(SPOTS).map(([k,s])=>`<button class="opt ${S.spot===k?'on':''}" data-s="${k}"><b>${s.ad}</b><span>${s.d}</span>${ez&&s.good.includes(S.disc)?'<span class="ok">✓ '+DISC[S.disc].ad+' için uygun</span>':''}</button>`).join('');
 $('baitOpts').innerHTML=DISC[S.disc].baits.map(b=>{const B=BAITS[b];const m=B.mode==='move'?'Hareketle çalışır':B.mode==='still'?'Bekletilir':'Her ikisi';return`<button class="opt ${S.bait===b?'on':''}" data-b="${b}"><b>${B.ad}</b><span>${B.d}</span><span>${m}</span></button>`}).join('');
 $('discOpts').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sfx('click');S.disc=b.dataset.d;S.bait=DISC[S.disc].baits[0];openSetup()});
 $('spotOpts').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sfx('click');S.spot=b.dataset.s;openSetup()});
 $('baitOpts').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sfx('click');S.bait=b.dataset.b;openSetup()});
 $('setupHint').textContent=ez?'İpucu: Her balık her yeme gelmez. Yanlış seçimde balıklar yeme bakıp döner; rehberden öğrenebilirsin.':'Usta modu: ipucu yok, puanlar ×1,5.';
 save();showScr('sSetup');
}
let bookTab='ok';
function openBook(){
 const ids=FORDER.filter(i=>bookTab==='ok'?FISH[i].k==='ok':FISH[i].k!=='ok');
 $('bookGrid').innerHTML=ids.map(i=>{const f=FISH[i],seen=S.seen[i]||f.k!=='ok';const where=Object.entries(SPOTS).filter(([k,s])=>s.fish[i]).map(([k,s])=>s.ad).join(', ');
  return`<button class="bk ${f.k!=='ok'?'dz':''}" data-f="${i}"><canvas data-c="${i}" data-s="${seen?1:0}"></canvas><b>${seen?f.ad:'???'}</b><span>${seen?(f.k==='ok'?'Yenir':f.k==='t'?'Yenmez · ölümcül':'Zehirli diken'):'Henüz yakalanmadı'}${S.rec[i]?' · Rekor '+fmtKg(S.rec[i]):''}</span><span>Mera: ${where}</span></button>`}).join('');
 showScr('sBook');
 requestAnimationFrame(()=>{$('bookGrid').querySelectorAll('canvas').forEach(cn=>fishCanvas(cn,cn.dataset.c,1,cn.dataset.s==='1'?'':'sil'));
  $('bookGrid').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>bookDetail(b.dataset.f))});
}
function bookDetail(id){
 const f=FISH[id],seen=S.seen[id]||f.k!=='ok';const card=$('catchCard');
 const tags=f.k==='ok'?'<span class="pill p-ok">Yenir</span>':f.k==='t'?'<span class="pill p-t">Yenmez · Ölümcül zehir</span>':'<span class="pill p-v">Zehirli diken</span>';
 const where=Object.entries(SPOTS).filter(([k,s])=>s.fish[id]).map(([k,s])=>s.ad).join(', ');
 const dep=f.dp[1]<.5?'Yüzeye yakın':f.dp[0]>.65?'Dipte':'Orta su';
 card.innerHTML=`<div style="display:flex;align-items:baseline;gap:.6em;flex-wrap:wrap"><h2>${seen?f.ad:'???'}</h2>${seen?`<span class="lat">${f.lat}</span>`:''}</div>${seen?tags:''}<canvas id="ccv"></canvas>
 ${seen?`<p>${f.info}</p>${f.after?`<p class="mut">${f.after}</p>`:''}<p><b>Nerede:</b> ${where} · <b>Derinlik:</b> ${dep}<br><b>Disiplin:</b> ${f.disc.map(d=>DISC[d].ad).join(', ')} · <b>Yem:</b> ${f.bait.map(b=>BAITS[b].ad).join(', ')}<br><b>Gereken balıkçı seviyesi:</b> ${f.tier}${f.k==='ok'?` · <b>Ağırlık:</b> ${fmtKg(f.w[0])} – ${fmtKg(f.w[1])}`:''}</p>`:`<p>Bu balığı henüz yakalamadın. <b>${where}</b> merasında yaşıyor. Yakalayınca hangi yeme geldiğini burada görürsün.</p>`}
 <div class="acts"><button class="b1" id="cOk">Kapat</button></div>`;
 $('mCatch').classList.add('on');fishCanvas($('ccv'),id,1,seen?'':'sil');$('cOk').onclick=()=>$('mCatch').classList.remove('on');
}
function openHow(){
 const steps=[['1 · Balıkçını seç','Her balıkçının kendine özel bir oltası var. Atış mesafesi, misina gücü, sarım hızı ve hassasiyet farklıdır. Puan kazandıkça yeni balıkçıları açarsın.'],
 ['2 · Merayı ve yemi seç','Her balık her yeme gelmez. Suni yemler hareketle, doğal yemler dipte bekletilince çalışır. Yanlış seçimde balık yeme bakar ve döner.'],
 ['3 · At','Ekrana basılı tut, güç halkası dolsun. Bırakınca balıkçı oltayı savurur. Surf en uzağa, LRF en yakına atar; jig ve çapari dik iner.'],
 ['4 · Oynat ve vur','Basılı tutunca sararsın, bırakınca yem batar. Balığın yaşadığı derinliğe in. VUR! yazısı çıkınca hemen dokun.'],
 ['5 · Çek ama koparma','Basılı tut: sar. Gerilim kırmızıya yaklaşırsa bırak. Çok gevşek kalırsa balık kurtulur. Dişli balıklar ince misinayı keser.'],
 ['6 · Zıplayan balığa dikkat','Levrek, lüfer, palamut ve akya sudan zıplayıp kafa sallar. Zıpladığı anda parmağını kaldır; gergin misinada iğneyi atar.'],
 ['7 · Zehirli balıkları tanı','Trakonya, iskorpit, aslan balığı ve vatozun dikenleri zehirlidir; balon balığı asla yenmez. Doğru tutma şeklini seçersen bilgi puanı alırsın.'],
 ['8 · Yavruyu bırak','Çok küçük bir balık yakalarsan denize bırakmak puan kazandırır, kovaya atmak puan kaybettirir.']];
 $('howGrid').innerHTML=steps.map(s=>`<div class="opt" style="cursor:default"><b>${s[0]}</b><span style="font-size:.85em">${s[1]}</span></div>`).join('');showScr('sHow');
}
function pauseMenu(baitOnly){
 if(G.mode!=='play'||!ACTIVE[G.st]||G.paused)return;G.paused=true;G.down=false;const card=$('catchCard');
 const bl=DISC[G.disc].baits.map(b=>`<button class="opt ${G.bait===b?'on':''}" data-b="${b}"><b>${BAITS[b].ad}</b><span>${BAITS[b].d}</span></button>`).join('');
 card.innerHTML=`<h2>${baitOnly?'Yem değiştir':'Duraklatıldı'}</h2><p class="mut">${G.F.ad} · ${SPOTS[G.spot].ad} · ${DISC[G.disc].ad}</p><div class="opts" style="grid-template-columns:repeat(auto-fill,minmax(10em,1fr))">${bl}</div>
 <div class="acts"><button class="b1" id="pRes">Devam et</button>${baitOnly?'':'<button class="b2" id="pEnd">Avı bitir</button>'}</div>`;
 $('mCatch').classList.add('on');
 card.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{sfx('click');const nb=b.dataset.b;if(nb!==G.bait){G.bait=nb;S.bait=nb;save();if(G.st!=='fight'){G.lure=null;G.st='idle';if(G.biter)G.biter.st='swim';G.biter=null}toast('Yeni yem: '+BAITS[nb].ad)}updHud();card.querySelectorAll('[data-b]').forEach(x=>x.classList.toggle('on',x.dataset.b===G.bait))});
 $('pRes').onclick=()=>{$('mCatch').classList.remove('on');G.paused=false};
 if(!baitOnly)$('pEnd').onclick=()=>{$('mCatch').classList.remove('on');endGame('Av bitti')};
}

/* ================= GİRDİ ================= */
function press(){ac();if(G.mode!=='play'||G.paused)return;G.down=true;if(G.st==='bite')strike();else if(G.st==='idle'&&!G.nr){G.st='charge';G.pw=0;G.pwd=1}}
function release(){G.down=false;if(G.mode==='play'&&!G.paused&&G.st==='charge'){G.st='swing';G.swT=0;G.trail=[];sfx('cast')}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}press()});
cv.addEventListener('pointerup',release);cv.addEventListener('pointercancel',release);cv.addEventListener('lostpointercapture',release);
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)press()}if(e.code==='Escape')pauseMenu()});
addEventListener('keyup',e=>{if(e.code==='Space')release()});
addEventListener('blur',()=>{G.down=false;pauseMenu()});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{sfx('click');const g=b.dataset.go;if(g==='menu')showScr('sMenu');if(g==='char')openChars()});
$('btnPlay').onclick=()=>{ac();sfx('click');openChars()};
$('btnBook').onclick=()=>{sfx('click');openBook()};
$('btnHow').onclick=()=>{sfx('click');openHow()};
$('btnMute').onclick=()=>{S.mute=S.mute?0:1;save();refreshMenu();sfx('click')};
$('modeSel').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;save();refreshMenu();sfx('click')});
$('btnStart').onclick=()=>{ac();sfx('click');startGame()};
$('hPause').onclick=()=>pauseMenu(false);$('hBait').onclick=()=>pauseMenu(true);
$('bookTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{bookTab=b.dataset.t;$('bookTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));openBook()});

/* ================= BOYUT ================= */
function resize(){
 const nd=Math.min(2,window.devicePixelRatio||1);const nb=Math.min(2,nd*1.25);if(nb!==BGS){BGS=nb;BG={}}dpr=nd;
 cv.width=W*dpr;cv.height=H*dpr;if(!BG[G.spot])buildBG(G.spot);
 const st=$('stage');const w=st.getBoundingClientRect().width;st.style.fontSize=Math.max(11,w/960*17)+'px';
 $('rot').style.display=innerHeight>innerWidth*1.1?'block':'none';
}
addEventListener('resize',resize);

/* ================= BAŞLAT ================= */
function boot(d){load(d);CAUS=makeCaustic();VIG=makeVig();resize();demoInit();refreshMenu();requestAnimationFrame(loop);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(G.mode!=='play')refreshMenu()})}
window.__G=G;window.__ciz={drawFisher,drawFishW,sprite,FBY,FISH,drawRod};
window.oltaGeri=()=>{
 const m=$('mCatch');
 if(m.classList.contains('on')){const r=$('pRes');if(r&&m.contains(r)){r.click();return true}if(G.mode!=='play'){const ok=$('cOk');if(ok)ok.click();else m.classList.remove('on')}return true}
 if(G.mode==='play'){pauseMenu(false);return true}
 const on=document.querySelector('.scr.on'),id=on&&on.id;
 if(id==='sSetup'){openChars();return true}
 if(id==='sChar'||id==='sBook'||id==='sHow'){showScr('sMenu');return true}
 if(id==='sResult'){demoInit();showScr('sMenu');return true}
 return false;
};
window.oltaArkaPlan=()=>{G.down=false;pauseMenu(false);save()};
if(window.oltaKopru)window.oltaKopru.yukle().then(boot,()=>boot(null));else boot(null);
}
