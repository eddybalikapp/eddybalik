/* Balık Durumu — hesap çekirdeği (tarayıcıda ve service worker'da çalışır).
   Skor, bilimsel olarak doğrulanmış bir av tahmini DEĞİLDİR; hava/deniz/ay verisinden
   hesaplanan, genel balıkçılık bilgisine dayalı bir sezgisel (heuristic) puandır. */
(function (root) {
  const SYN = 29.530588853;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const gauss = (d, w) => Math.exp(-Math.pow(d / w, 2));
  const circ = (a, b) => { const d = Math.abs(a - b) % 24; return Math.min(d, 24 - d); };
  const angDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

  // "YYYY-MM-DDTHH:MM" -> ondalık saat
  function hoursOf(t) { const m = /T(\d\d):(\d\d)/.exec(t); return m ? (+m[1] + +m[2] / 60) : 0; }
  function dateOf(t) { return t.slice(0, 10); }

  // ---- Ay ----
  function moonAge(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    let a = (jd - 2451550.1) % SYN; if (a < 0) a += SYN; return a;
  }
  function moonInfo(date) {
    const age = moonAge(date);
    const illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2;
    let name;
    if (age < 1.85) name = "Yeni Ay"; else if (age < 7.38) name = "Büyüyen Hilal";
    else if (age < 9.23) name = "İlk Dördün"; else if (age < 14.77) name = "Büyüyen Şişkin Ay";
    else if (age < 16.61) name = "Dolunay"; else if (age < 22.15) name = "Küçülen Şişkin Ay";
    else if (age < 23.99) name = "Son Dördün"; else if (age < 27.68) name = "Küçülen Hilal"; else name = "Yeni Ay";
    // Yeni ay / dolunayda 1, dördünlerde 0.35
    const phaseFactor = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(4 * Math.PI * age / SYN));
    return { age, illum, name, phaseFactor };
  }
  // Yaklaşık solunar pencereleri (ondalık yerel saat). Gerçek ay doğuş/batış hesabı DEĞİL.
  function solunar(dateStr, srH, ssH, tzOffsetSec) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const noon = (srH + ssH) / 2;
    const at = new Date(Date.UTC(y, m - 1, d, 12) - (tzOffsetSec || 0) * 1000);
    const age = moonAge(at);
    const transit = (noon + age * 0.8412) % 24;
    const under = (transit + 12.42) % 24;
    const rise = (transit - 6.21 + 24) % 24;
    const set = (transit + 6.21) % 24;
    return { major: [transit, under], minor: [rise, set] };
  }
  function solunarFactor(h, sol) {
    const dMaj = Math.min(circ(h, sol.major[0]), circ(h, sol.major[1]));
    const dMin = Math.min(circ(h, sol.minor[0]), circ(h, sol.minor[1]));
    let f = 0.45;
    if (dMaj <= 1.5) f = Math.max(f, 1 - 0.25 * dMaj);
    if (dMin <= 0.75) f = Math.max(f, 0.8 - 0.2 * dMin);
    return f;
  }

  // ---- Bileşen puanları (0..1) ----
  function timeFactor(h, sr, ss, peak) {
    const d = Math.min(circ(h, sr), circ(h, ss));
    const g = gauss(d, 1.6);
    const night = (h > ss + 1 || h < sr - 1);
    switch (peak) {
      case "dawn_dusk": return 0.3 + 0.7 * g;
      case "night": return night ? 0.9 : 0.35 + 0.3 * g;
      case "day": return (h > sr + 1 && h < ss - 1) ? 0.8 : 0.4 + 0.3 * g;
      default: return 0.55 + 0.35 * g;
    }
  }
  function pressureFactor(p3) {
    if (p3 == null) return 0.65;
    if (Math.abs(p3) < 0.7) return 0.75;
    if (p3 < 0) return p3 > -2 ? 0.95 : (p3 > -3.5 ? 0.7 : 0.45); // yavaş düşüş genelde iyi, sert düşüş riskli
    return p3 < 2 ? 0.7 : 0.5;
  }
  function windFactor(w, g, method) {
    const [ok, bad] = method.wind;
    let f;
    if (w <= 4) f = 0.8; else if (w <= ok) f = 1;
    else if (w >= bad) f = 0.1; else f = 1 - 0.9 * (w - ok) / (bad - ok);
    if (g != null && g > bad + 15) f = Math.min(f, 0.08);
    return clamp(f, 0, 1);
  }
  function waveFactor(h, species, method) {
    if (h == null) return 0.7;
    const [lo, hi] = species.waveIdeal;
    let f = (h >= lo && h <= hi) ? 1 : 1 - 0.7 * (h < lo ? lo - h : h - hi) / 0.5;
    if (h >= method.wave) f = Math.min(f, 0.1);
    return clamp(f, 0.05, 1);
  }
  function tempFactor(t, species) {
    if (t == null) return 0.7;
    const [mn, i1, i2, mx] = species.temp;
    if (t >= i1 && t <= i2) return 1;
    if (t <= mn || t >= mx) return 0.15;
    return t < i1 ? 0.15 + 0.85 * (t - mn) / (i1 - mn) : 0.15 + 0.85 * (mx - t) / (mx - i2);
  }
  function rainFactor(r, code) {
    if (code >= 95) return 0.05;
    if (r == null || r < 0.05) return 0.85;
    if (r < 1) return 0.8; if (r < 3) return 0.5; return 0.2;
  }
  function cloudFactor(c) { return 0.65 + 0.3 * ((c == null ? 50 : c) / 100); }
  function seasonFactor(month, species) {
    if (species.months.includes(month)) return 1;
    const prev = month === 1 ? 12 : month - 1, next = month === 12 ? 1 : month + 1;
    return (species.months.includes(prev) || species.months.includes(next)) ? 0.6 : 0.25;
  }

  const W_SEA = { time: .20, pres: .12, wind: .15, wave: .13, temp: .10, rain: .08, cloud: .04, sol: .08, season: .10 };
  const W_FRESH = { time: .22, pres: .12, wind: .26, wave: 0, temp: .10, rain: .08, cloud: .04, sol: .08, season: .10 };

  function label(s) {
    if (s >= 75) return "Çok iyi"; if (s >= 60) return "İyi"; if (s >= 45) return "Orta";
    if (s >= 30) return "Zayıf"; return "Kötü";
  }

  // Tek saatin skoru. c: {h, sr, ss, p3, wind, gust, wave, seaT, rain, cloud, code, month, sol, moonPF, species, method, water}
  function scoreHour(c) {
    const W = c.water === "deniz" ? W_SEA : W_FRESH;
    const parts = {
      time: timeFactor(c.h, c.sr, c.ss, c.species.peak),
      pres: pressureFactor(c.p3),
      wind: windFactor(c.wind, c.gust, c.method),
      wave: c.water === "deniz" ? waveFactor(c.wave, c.species, c.method) : 0,
      temp: tempFactor(c.seaT, c.species),
      rain: rainFactor(c.rain, c.code),
      cloud: cloudFactor(c.cloud),
      sol: 0.7 * solunarFactor(c.h, c.sol) + 0.3 * c.moonPF,
      season: seasonFactor(c.month, c.species)
    };
    let s = 0; for (const k in W) s += W[k] * parts[k];
    s *= 100;
    s = 55 + (s - 65) * 1.5; // puanları açmak için hafif ölçekleme (tipik gün ~50-70)
    const warn = [];
    if (c.code >= 95) warn.push("Gök gürültülü fırtına riski");
    if (c.gust != null && c.gust >= 60) warn.push("Çok şiddetli rüzgâr");
    if (c.water === "deniz" && c.wave != null && c.wave >= 2.5) warn.push("Tehlikeli dalga");
    if (warn.length) s *= 0.4;
    return { score: Math.round(clamp(s, 0, 100)), parts, warn };
  }

  // Normalize edilmiş veriden gün gün saatlik skor üretir.
  // data: {tzOffsetSec, times[], temp[], pres[], wind[], gust[], wdir[], rain[], cloud[], code[], wave[]|null, seaT[]|null, seaTEstimated, daily:{date[],sunrise[],sunset[]}}
  function computeDays(data, opts) {
    const species = opts.species, method = opts.method, water = opts.water;
    const days = [];
    const idxByDate = {};
    data.times.forEach((t, i) => { (idxByDate[dateOf(t)] = idxByDate[dateOf(t)] || []).push(i); });
    data.daily.date.forEach((ds, di) => {
      const idxs = idxByDate[ds]; if (!idxs || idxs.length < 20) return;
      const sr = hoursOf(data.daily.sunrise[di]), ss = hoursOf(data.daily.sunset[di]);
      const sol = solunar(ds, sr, ss, data.tzOffsetSec);
      const [y, m, d] = ds.split("-").map(Number);
      const moon = moonInfo(new Date(Date.UTC(y, m - 1, d, 12) - (data.tzOffsetSec || 0) * 1000));
      const hours = idxs.map(i => {
        const p3 = (data.pres[i] != null && data.pres[i - 3] != null) ? data.pres[i] - data.pres[i - 3] : null;
        const r = scoreHour({
          h: hoursOf(data.times[i]), sr, ss, p3,
          wind: data.wind[i], gust: data.gust[i], wave: data.wave ? data.wave[i] : null,
          seaT: data.seaT ? data.seaT[i] : null, rain: data.rain[i], cloud: data.cloud[i], code: data.code[i],
          month: m, sol, moonPF: moon.phaseFactor, species, method, water
        });
        const capped = Math.min(r.score, opts.cap == null ? 100 : opts.cap);
        return {
          time: data.times[i], hour: Math.round(hoursOf(data.times[i])), score: capped, warn: r.warn, parts: r.parts, p3,
          airT: data.temp[i], wind: data.wind[i], gust: data.gust[i], wdir: data.wdir[i], rain: data.rain[i],
          cloud: data.cloud[i], code: data.code[i], pres: data.pres[i],
          wave: data.wave ? data.wave[i] : null, seaT: data.seaT ? data.seaT[i] : null
        };
      });
      days.push({ date: ds, sunrise: sr, sunset: ss, sol, moon, hours, windows: bestWindows(hours) });
    });
    return days;
  }

  // 2 saatlik ortalamaya göre, çakışmayan en iyi 3 pencere
  function bestWindows(hours, n) {
    n = n || 3;
    const cand = [];
    for (let i = 0; i < hours.length - 1; i++) {
      const avg = (hours[i].score + hours[i + 1].score) / 2;
      cand.push({ from: hours[i].hour, to: hours[i + 1].hour + 1, avg: Math.round(avg), i });
    }
    cand.sort((a, b) => b.avg - a.avg);
    const out = [];
    for (const c of cand) {
      if (out.every(o => Math.abs(o.i - c.i) >= 2)) { out.push(c); if (out.length === n) break; }
    }
    out.forEach(o => { o.why = whyText(hours[o.i], hours[o.i + 1]); });
    return out.sort((a, b) => a.from - b.from);
  }
  function whyText(a, b) {
    const w = [];
    const pa = a.parts, pb = b.parts;
    const avg = k => (pa[k] + pb[k]) / 2;
    if (avg("time") >= 0.8) w.push("gün doğumu/batımına yakın");
    if (avg("pres") >= 0.9) w.push("basınç yavaş düşüyor");
    if (avg("wind") >= 0.95) w.push("rüzgâr uygun");
    if (avg("sol") >= 0.8) w.push("ay etkisi güçlü (yaklaşık)");
    if (!w.length) w.push("koşullar genel olarak dengeli");
    return w.slice(0, 2).join(", ");
  }

  // Noktaları rüzgâra açıklığa göre sırala. hour: o saatin verisi.
  function exposure(spot, wdir) {
    if (spot.faces == null) return { f: 0.9, text: "Korunaklı" };
    if (wdir == null) return { f: 0.8, text: "—" };
    // Rüzgâr 'wdir' yönünden eser. Suyun baktığı yön ile aynıysa deniz kıyıya doğru eser (açık/dalgalı).
    const d = angDiff(wdir, spot.faces);
    if (d < 50) return { f: 0.55, text: "Rüzgâr karşıdan: dalgalı" };
    if (d < 110) return { f: 0.8, text: "Yandan rüzgâr" };
    return { f: 1, text: "Rüzgârdan korunaklı" };
  }
  function rankSpots(spots, hour, baseScore) {
    return spots.map(s => {
      const e = exposure(s, hour.wdir);
      return { spot: s, score: Math.round(clamp(baseScore * e.f, 0, 100)), exposure: e.text };
    }).sort((a, b) => b.score - a.score);
  }

  // ---- Veri çekme (Open-Meteo) ----
  const FC = "https://api.open-meteo.com/v1/forecast";
  const MR = "https://marine-api.open-meteo.com/v1/marine";
  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  function hasNums(a) { return Array.isArray(a) && a.some(v => typeof v === "number"); }

  async function fetchMarine(lat, lon) {
    const q = (la, lo) => MR + "?latitude=" + la.toFixed(3) + "&longitude=" + lo.toFixed(3) +
      "&hourly=wave_height,sea_surface_temperature&timezone=auto&forecast_days=5&past_days=1";
    const tryPt = async (la, lo) => { try { const j = await getJSON(q(la, lo)); return hasNums(j.hourly && j.hourly.wave_height) ? { j, la, lo } : null; } catch (e) { return null; } };
    let hit = await tryPt(lat, lon);
    if (hit) return { hourly: hit.j.hourly, moved: 0 };
    for (const r of [0.1, 0.25, 0.5]) {
      const k = r * 0.7071;
      const pts = [[r, 0], [-r, 0], [0, r], [0, -r], [k, k], [k, -k], [-k, k], [-k, -k]];
      const res = await Promise.all(pts.map(p => tryPt(lat + p[0], lon + p[1])));
      hit = res.find(Boolean);
      if (hit) return { hourly: hit.j.hourly, moved: r };
    }
    return null;
  }

  async function fetchWeather(lat, lon, water) {
    const fcUrl = FC + "?latitude=" + lat.toFixed(4) + "&longitude=" + lon.toFixed(4) +
      "&hourly=temperature_2m,precipitation,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code" +
      "&daily=sunrise,sunset&wind_speed_unit=kmh&timezone=auto&forecast_days=5&past_days=1";
    const [fc, mar] = await Promise.all([getJSON(fcUrl), water === "deniz" ? fetchMarine(lat, lon) : Promise.resolve(null)]);
    const H = fc.hourly;
    const data = {
      tzOffsetSec: fc.utc_offset_seconds || 0, times: H.time, temp: H.temperature_2m, pres: H.pressure_msl,
      wind: H.wind_speed_10m, gust: H.wind_gusts_10m, wdir: H.wind_direction_10m, rain: H.precipitation,
      cloud: H.cloud_cover, code: H.weather_code, wave: null, seaT: null, seaTEstimated: false,
      daily: { date: fc.daily.time, sunrise: fc.daily.sunrise, sunset: fc.daily.sunset },
      marineNote: null
    };
    if (mar) {
      const mi = {}; mar.hourly.time.forEach((t, i) => { mi[t] = i; });
      data.wave = data.times.map(t => mi[t] != null ? mar.hourly.wave_height[mi[t]] : null);
      data.seaT = data.times.map(t => mi[t] != null ? mar.hourly.sea_surface_temperature[mi[t]] : null);
      if (mar.moved) data.marineNote = "Deniz verisi yaklaşık " + Math.round(mar.moved * 111) + " km yakındaki bir deniz noktasından alındı.";
    } else if (water === "deniz") {
      data.marineNote = "Bu konum için dalga/deniz sıcaklığı verisi alınamadı; skor yalnızca hava verisine dayanıyor.";
    }
    if (!data.seaT || !hasNums(data.seaT)) {
      // Su sıcaklığı yok: son 72 saatlik hava sıcaklığından kaba tahmin (tatlı su ve veri yoksa)
      data.seaT = data.temp.map((_, i) => {
        let s = 0, n = 0; for (let k = Math.max(0, i - 72); k <= i; k++) if (typeof data.temp[k] === "number") { s += data.temp[k]; n++; }
        return n ? s / n * 0.92 : null;
      });
      data.seaTEstimated = true;
    }
    return data;
  }

  // ---- Hava verisi OLMADAN tahmin modu ----
  // Gün doğumu/batımı (NOAA/Almanac yaklaşımı), ay, mevsim ve saatten hesaplanır.
  // Deniz sıcaklığı ve hava sıcaklığı için YAKLAŞIK iklim ortalamaları kullanılır (genel bilgi, doğrulanmış tablo değil).
  const SEA_CLIM = {
    marmara:   [9, 8, 8.5, 11, 15, 20, 23, 24, 22, 19, 15, 11.5],
    karadeniz: [8, 7.5, 7.5, 9, 13, 18, 22, 24, 22, 18, 14, 10],
    ege:       [15, 14, 14.5, 16, 19, 22.5, 25, 25.5, 24, 21.5, 19, 16.5],
    akdeniz:   [17, 16.5, 16.5, 18, 21, 24.5, 27, 28, 27, 24.5, 21, 18.5]
  };
  function airClim(lat, month) { return 15 - (lat - 39) * 0.9 + 10 * Math.sin((month - 4.25) / 12 * 2 * Math.PI); }

  function sunTimes(lat, lon, y, m, d, tzOffsetSec) {
    const rad = Math.PI / 180;
    const N1 = Math.floor(275 * m / 9), N2 = Math.floor((m + 9) / 12), N3 = 1 + Math.floor((y - 4 * Math.floor(y / 4) + 2) / 3);
    const N = N1 - N2 * N3 + d - 30, lngHour = lon / 15;
    function calc(rising) {
      const t = N + ((rising ? 6 : 18) - lngHour) / 24;
      const M = 0.9856 * t - 3.289;
      let L = M + 1.916 * Math.sin(M * rad) + 0.020 * Math.sin(2 * M * rad) + 282.634; L = ((L % 360) + 360) % 360;
      let RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad; RA = ((RA % 360) + 360) % 360;
      RA = (RA + (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90)) / 15;
      const sinDec = 0.39782 * Math.sin(L * rad), cosDec = Math.cos(Math.asin(sinDec));
      const cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(lat * rad)) / (cosDec * Math.cos(lat * rad));
      if (cosH > 1 || cosH < -1) return null;
      let H = rising ? 360 - Math.acos(cosH) / rad : Math.acos(cosH) / rad; H /= 15;
      const T = H + RA - 0.06571 * t - 6.622;
      const UT = (((T - lngHour) % 24) + 24) % 24;
      return (((UT + tzOffsetSec / 3600) % 24) + 24) % 24;
    }
    return { sr: calc(true), ss: calc(false) };
  }
  const hhmm = (x) => String(Math.floor(x)).padStart(2, "0") + ":" + String(Math.min(59, Math.round((x % 1) * 60))).padStart(2, "0");

  // o: {lat, lon, water, region, tzOffsetSec, nowMs, manual:{wind,wave,dir}}
  function estimateData(o) {
    const tz = o.tzOffsetSec == null ? 10800 : o.tzOffsetSec, man = o.manual || {};
    const times = [], temp = [], pres = [], wind = [], gust = [], wdir = [], rain = [], cloud = [], code = [], wave = [], seaT = [];
    const dates = [], sunrise = [], sunset = [];
    const sea = o.water === "deniz";
    const defWave = o.region === "karadeniz" ? 0.6 : 0.35;
    for (let i = 0; i < 5; i++) {
      const dt = new Date((o.nowMs || Date.now()) + i * 86400000 + tz * 1000);
      const ds = dt.toISOString().slice(0, 10), y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      let st = sunTimes(o.lat, o.lon, y, m, d, tz); if (st.sr == null || st.ss == null) st = { sr: 7, ss: 17 };
      dates.push(ds); sunrise.push(ds + "T" + hhmm(st.sr)); sunset.push(ds + "T" + hhmm(st.ss));
      const air = airClim(o.lat, m);
      const sst = sea ? (SEA_CLIM[o.region] || SEA_CLIM.marmara)[m - 1] : Math.max(2, air - 1.5);
      for (let h = 0; h < 24; h++) {
        times.push(ds + "T" + String(h).padStart(2, "0") + ":00");
        temp.push(air + 3 * Math.sin((h - 9) / 24 * 2 * Math.PI)); pres.push(1015);
        const w = man.wind != null ? man.wind : 12;
        wind.push(w); gust.push(w * 1.5); wdir.push(man.dir != null ? man.dir : null);
        rain.push(0); cloud.push(50); code.push(1);
        wave.push(sea ? (man.wave != null ? man.wave : defWave) : null); seaT.push(sst);
      }
    }
    return { tzOffsetSec: tz, times, temp, pres, wind, gust, wdir, rain, cloud, code, wave: sea ? wave : null, seaT, seaTEstimated: true,
      daily: { date: dates, sunrise, sunset }, marineNote: null, estimated: true,
      windKnown: man.wind != null, waveKnown: man.wave != null };
  }

  const api = { moonInfo, solunar, scoreHour, computeDays, bestWindows, rankSpots, exposure, fetchWeather, label, hoursOf, sunTimes, estimateData, airClim, SEA_CLIM };
  root.BA_CORE = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
