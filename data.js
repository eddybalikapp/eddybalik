/* Balık Durumu — sabit veriler.
   UYARI: Tür/yöntem parametreleri ve nokta konumları GENEL BİLGİYE dayanan yaklaşık değerlerdir,
   kaynaklı/doğrulanmış bir veritabanı değildir. Bölgeye ve mevsime göre değişir. */
(function (root) {
  // [ad, enlem, boylam] — il merkezleri (yaklaşık)
  const PROVINCES = [
    ["Adana",37.00,35.32],["Adıyaman",37.76,38.28],["Afyonkarahisar",38.76,30.54],["Ağrı",39.72,43.05],
    ["Aksaray",38.37,34.03],["Amasya",40.65,35.83],["Ankara",39.93,32.86],["Antalya",36.90,30.70],
    ["Ardahan",41.11,42.70],["Artvin",41.18,41.82],["Aydın",37.85,27.84],["Balıkesir",39.65,27.89],
    ["Bartın",41.64,32.34],["Batman",37.89,41.13],["Bayburt",40.26,40.23],["Bilecik",40.14,29.98],
    ["Bingöl",38.88,40.50],["Bitlis",38.40,42.11],["Bolu",40.74,31.61],["Burdur",37.72,30.29],
    ["Bursa",40.19,29.06],["Çanakkale",40.15,26.41],["Çankırı",40.60,33.62],["Çorum",40.55,34.95],
    ["Denizli",37.78,29.09],["Diyarbakır",37.91,40.24],["Düzce",40.84,31.16],["Edirne",41.68,26.56],
    ["Elazığ",38.67,39.22],["Erzincan",39.75,39.49],["Erzurum",39.90,41.27],["Eskişehir",39.78,30.52],
    ["Gaziantep",37.07,37.38],["Giresun",40.91,38.39],["Gümüşhane",40.46,39.48],["Hakkari",37.58,43.74],
    ["Hatay",36.59,36.17],["Iğdır",39.92,44.04],["Isparta",37.76,30.55],["İstanbul",41.01,28.98],
    ["İzmir",38.42,27.14],["Kahramanmaraş",37.58,36.94],["Karabük",41.20,32.62],["Karaman",37.18,33.22],
    ["Kars",40.60,43.10],["Kastamonu",41.38,33.78],["Kayseri",38.73,35.49],["Kırıkkale",39.85,33.52],
    ["Kırklareli",41.74,27.22],["Kırşehir",39.15,34.17],["Kilis",36.72,37.12],["Kocaeli",40.77,29.92],
    ["Konya",37.87,32.48],["Kütahya",39.42,29.98],["Malatya",38.35,38.31],["Manisa",38.61,27.43],
    ["Mardin",37.31,40.74],["Mersin",36.80,34.64],["Muğla",37.22,28.36],["Muş",38.74,41.49],
    ["Nevşehir",38.62,34.71],["Niğde",37.97,34.68],["Ordu",40.98,37.88],["Osmaniye",37.07,36.25],
    ["Rize",41.02,40.52],["Sakarya",40.76,30.40],["Samsun",41.29,36.33],["Siirt",37.93,41.94],
    ["Sinop",42.03,35.15],["Sivas",39.75,37.02],["Şanlıurfa",37.16,38.80],["Şırnak",37.52,42.46],
    ["Tekirdağ",40.98,27.51],["Tokat",40.31,36.55],["Trabzon",41.00,39.72],["Tunceli",39.11,39.55],
    ["Uşak",38.68,29.41],["Van",38.49,43.38],["Yalova",40.65,29.27],["Yozgat",39.82,34.81],
    ["Zonguldak",41.45,31.80]
  ];

  // Yöntemler. wind: [rahatMax, kötüMin] km/s ; wave: kötü dalga (m) ; water: geçerli su türleri
  const METHODS = [
    { id: "kiyi",   name: "Kıyıdan olta / spin",         water: ["deniz","gol","nehir"], wind: [20, 40], wave: 1.5 },
    { id: "lrf",    name: "Kayalıktan hafif takım (LRF)", water: ["deniz"],               wind: [18, 35], wave: 1.2 },
    { id: "sorf",   name: "Sörf casting (açık sahil)",    water: ["deniz"],               wind: [25, 45], wave: 2.5 },
    { id: "tekne",  name: "Tekneden",                     water: ["deniz","gol"],         wind: [15, 30], wave: 1.0 },
    { id: "capari", name: "Çapari / zoka (sürü balığı)",  water: ["deniz"],               wind: [20, 38], wave: 1.3 },
    { id: "gece",   name: "Gece avı (fener / kalamar)",   water: ["deniz"],               wind: [12, 28], wave: 0.8 },
    { id: "surutme",name: "Sürütme (trolling)",           water: ["deniz","gol"],         wind: [18, 35], wave: 1.2 },
    { id: "kamis",  name: "Kamış / yemli (göl, nehir)",   water: ["gol","nehir"],         wind: [20, 40], wave: 99 }
  ];

  // Türler. peak: dawn_dusk | night | day | any ; waveIdeal [min,max] m ;
  // temp [en düşük, ideal alt, ideal üst, en yüksek] °C ; months: ideal aylar
  const SPECIES = [
    { id: "genel",   name: "Genel (tüm türler)",    water: ["deniz","gol","nehir"], peak: "any",       waveIdeal: [0,0.8],  temp: [8,13,23,28],  months: [3,4,5,6,9,10,11] },
    // Deniz
    { id: "levrek",  name: "Levrek",                water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0.3,1.2], temp: [6,12,20,26],  months: [10,11,12,1,2,3] },
    { id: "cipura",  name: "Çipura",                water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0,0.5],   temp: [10,16,24,28], months: [4,5,6,9,10,11] },
    { id: "lufer",   name: "Lüfer",                 water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0.2,1.0], temp: [10,14,20,24], months: [9,10,11,12] },
    { id: "palamut", name: "Palamut",               water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0.1,0.8], temp: [14,17,22,26], months: [9,10,11] },
    { id: "istavrit",name: "İstavrit",              water: ["deniz"], peak: "any",       waveIdeal: [0,0.7],   temp: [10,14,22,26], months: [8,9,10,11,12,1,2] },
    { id: "kefal",   name: "Kefal",                 water: ["deniz"], peak: "day",       waveIdeal: [0,0.5],   temp: [8,14,24,28],  months: [3,4,5,6,9,10,11] },
    { id: "mercan",  name: "Mercan",                water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0.2,0.8], temp: [10,14,22,26], months: [4,5,6,10,11] },
    { id: "karagoz", name: "Karagöz",               water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0.2,0.8], temp: [10,14,22,26], months: [4,5,6,9,10,11] },
    { id: "sargoz",  name: "Sargoz",                water: ["deniz"], peak: "day",       waveIdeal: [0.2,0.9], temp: [10,14,22,26], months: [5,6,7,8,9,10] },
    { id: "uskumru", name: "Uskumru",               water: ["deniz"], peak: "dawn_dusk", waveIdeal: [0,0.7],   temp: [10,14,20,24], months: [10,11,12,1,2] },
    { id: "zargana", name: "Zargana",               water: ["deniz"], peak: "day",       waveIdeal: [0,0.4],   temp: [10,15,22,26], months: [4,5,6,7] },
    { id: "kalamar", name: "Kalamar",               water: ["deniz"], peak: "night",     waveIdeal: [0,0.4],   temp: [10,14,20,24], months: [11,12,1,2,3] },
    { id: "ahtapot", name: "Ahtapot",               water: ["deniz"], peak: "night",     waveIdeal: [0,0.4],   temp: [10,14,24,28], months: [5,6,7,8,9,10] },
    // Tatlı su
    { id: "sazan",   name: "Sazan",                 water: ["gol","nehir"], peak: "dawn_dusk", waveIdeal: [0,99], temp: [8,16,24,30],  months: [4,5,6,7,8,9,10] },
    { id: "alabalik",name: "Alabalık",              water: ["gol","nehir"], peak: "dawn_dusk", waveIdeal: [0,99], temp: [4,8,14,18],   months: [3,4,5,6,9,10] },
    { id: "yayin",   name: "Yayın",                 water: ["gol","nehir"], peak: "night",     waveIdeal: [0,99], temp: [12,20,26,30], months: [5,6,7,8,9] },
    { id: "bass",    name: "Tatlı su levreği (black bass)", water: ["gol","nehir"], peak: "dawn_dusk", waveIdeal: [0,99], temp: [12,20,26,30], months: [5,6,7,8,9,10] },
    { id: "turna",   name: "Turna",                 water: ["gol","nehir"], peak: "day",       waveIdeal: [0,99], temp: [4,10,18,24],  months: [10,11,12,1,2,3] }
  ];

  // Deniz bölgesi (iklim tahmini için). Listede olmayan iller "marmara" varsayılır.
  const SEA_REGION = {
    "İstanbul":"marmara","Kocaeli":"marmara","Yalova":"marmara","Bursa":"marmara","Tekirdağ":"marmara","Balıkesir":"marmara",
    "Çanakkale":"ege","İzmir":"ege","Aydın":"ege","Muğla":"ege",
    "Artvin":"karadeniz","Bartın":"karadeniz","Giresun":"karadeniz","Kastamonu":"karadeniz","Kırklareli":"karadeniz","Ordu":"karadeniz",
    "Rize":"karadeniz","Sakarya":"karadeniz","Samsun":"karadeniz","Sinop":"karadeniz","Trabzon":"karadeniz","Zonguldak":"karadeniz","Düzce":"karadeniz",
    "Antalya":"akdeniz","Mersin":"akdeniz","Adana":"akdeniz","Hatay":"akdeniz","Osmaniye":"akdeniz"
  };

  // İstanbul için hazır noktalar (YAKLAŞIK konum — her noktada "Haritalar'da aç" ile kontrol et).
  // faces: suyun kıyıdan baktığı yön (derece, 0=K, 90=D). null = kapalı/korunaklı su. sea: deniz bölgesi.
  const SPOTS = {
    "İstanbul": [
      { name: "Galata Köprüsü",          lat: 41.0200, lng: 28.9733, faces: null, sea: "marmara",   note: "Haliç girişi, korunaklı" },
      { name: "Üsküdar / Salacak",       lat: 41.0165, lng: 29.0120, faces: 250,  sea: "marmara",   note: "Boğaz güney girişi" },
      { name: "Moda Sahili",             lat: 40.9805, lng: 29.0255, faces: 225,  sea: "marmara",   note: "Marmara, güneybatıya açık" },
      { name: "Caddebostan Sahili",      lat: 40.9650, lng: 29.0600, faces: 200,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Bostancı Sahili",         lat: 40.9540, lng: 29.0950, faces: 190,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Yenikapı / Kumkapı",      lat: 41.0030, lng: 28.9500, faces: 180,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Bakırköy Sahili",         lat: 40.9700, lng: 28.8700, faces: 190,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Ataköy Sahili",           lat: 40.9740, lng: 28.8480, faces: 190,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Yeşilköy Sahili",         lat: 40.9620, lng: 28.8260, faces: 190,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Florya Sahili",           lat: 40.9780, lng: 28.7870, faces: 190,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Küçükçekmece Sahili",     lat: 40.9890, lng: 28.7810, faces: 180,  sea: "marmara",   note: "Marmara, göl ağzı yakını" },
      { name: "Avcılar Sahili",          lat: 40.9760, lng: 28.7140, faces: 180,  sea: "marmara",   note: "Marmara, güneye açık" },
      { name: "Bebek Sahili",            lat: 41.0770, lng: 29.0430, faces: 90,   sea: "marmara",   note: "Boğaz, Avrupa yakası" },
      { name: "Sarıyer",                 lat: 41.1660, lng: 29.0570, faces: 80,   sea: "karadeniz", note: "Boğaz kuzeyi" },
      { name: "Anadolu Kavağı",          lat: 41.1780, lng: 29.0830, faces: 280,  sea: "karadeniz", note: "Boğaz kuzeyi, Anadolu yakası" },
      { name: "Rumeli Feneri",           lat: 41.2370, lng: 29.1120, faces: 30,   sea: "karadeniz", note: "Karadeniz girişi, açık" },
      { name: "Kilyos Sahili",           lat: 41.2490, lng: 29.0370, faces: 0,    sea: "karadeniz", note: "Karadeniz, kuzeye açık" },
      { name: "Şile Sahili",             lat: 41.1750, lng: 29.6130, faces: 10,   sea: "karadeniz", note: "Karadeniz, kuzeye açık" }
    ]
  };

  // Sponsor (arkadaşın izniyle). enabled=false yaparsan kart gizlenir.
  const SPONSOR = {
    enabled: true,
    name: "Tonguç Balıkçılık",
    legalName: "Tonguç Balıkçılık Av Malzemeleri San. ve Tic. Ltd. Şti.",
    tagline: "Av malzemeleri: LRF, kamış, makine, yem, misina, iğne",
    url: "https://www.tongucbalikcilik.com/",
    utm: "?utm_source=eddybalik&utm_medium=sponsor&utm_campaign=app",
    address: "Cumhuriyet Mah., Aşık Veysel Cd. No:51/A, 34290 Küçükçekmece / İstanbul",
    phone: "0533 725 29 26",
    email: "info@tongucbalikcilik.com",
    lat: null,     // Kesin koordinat bilinmiyor; harita adresten Google Haritalar ile gösterilir
    lng: null
  };

  root.BA_DATA = { PROVINCES, METHODS, SPECIES, SPOTS, SPONSOR, SEA_REGION };
  if (typeof module !== "undefined") module.exports = root.BA_DATA;
})(typeof globalThis !== "undefined" ? globalThis : this);
