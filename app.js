/* Balık Durumu — arayüz */
(function () {
  "use strict";
  const D = globalThis.BA_DATA, C = globalThis.BA_CORE;
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama yok */ } }
  };
  const WATER_NAME = { deniz: "Deniz", gol: "Göl / Baraj", nehir: "Nehir" };
  const DIRS = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
  const dirText = (deg) => deg == null ? "—" : DIRS[Math.round(deg / 45) % 8];
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const fmt = (v, d) => (typeof v === "number" ? v.toFixed(d == null ? 0 : d) : "—");

  let S = Object.assign({ il: "İstanbul", lat: 41.01, lon: 28.98, useGeo: false, place: null, ilce: "", water: "deniz", method: "kiyi", species: "genel", spot: "", day: 0, notif: false, thr: 70, manual: { wind: null, wave: null, dir: null } }, store.get("ba_state", {}));
  let favs = store.get("ba_favs", []);
  let data = null, days = null, mode = "live", cacheTs = null, deferredInstall = null;
  let loadErr = "", map = null, layer = null, mapOk = null, pendingLatLng = null;

  // ---------- yardımcılar ----------
  function el(tag, props, kids) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      if (k === "text") n.textContent = props[k];
      else if (k === "class") n.className = props[k];
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    }
    (kids || []).forEach((c) => n.append(c));
    return n;
  }
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  function colorOf(s) { return s >= 75 ? "#3ddc97" : s >= 60 ? "#a3e635" : s >= 45 ? "#fbbf24" : s >= 30 ? "#fb923c" : "#f87171"; }
  function save() {
    store.set("ba_state", S); store.set("ba_favs", favs);
    try { if (globalThis.caches) caches.open("ba-state").then((c) => c.put("state.json", new Response(JSON.stringify({ S, favs })))).catch(() => {}); } catch (e) { /* yok */ }
  }
  function banner(kind, text) { $("banners").append(el("div", { class: "banner " + kind, text })); }
  function ymd(d, off) { const x = new Date(d.getTime() + off * 1000); return x.toISOString().slice(0, 10); }

  // ---------- konum ----------
  function currentSpotObj() {
    if (!S.spot) return null;
    if (S.spot.startsWith("p:")) { const l = D.SPOTS[S.il] || []; return l[+S.spot.slice(2)] || null; }
    if (S.spot.startsWith("f:")) { const f = favs.find((x) => x.id === S.spot.slice(2)); return f ? { name: "★ " + f.name, lat: f.lat, lng: f.lng, faces: null } : null; }
    return null;
  }
  function coords() {
    const sp = currentSpotObj();
    if (sp) return { lat: sp.lat, lon: sp.lng, label: sp.name };
    if (S.place) return { lat: S.place.lat, lon: S.place.lon, label: S.place.name };
    if (S.useGeo) return { lat: S.lat, lon: S.lon, label: "Konumum" };
    const p = D.PROVINCES.find((x) => x[0] === S.il) || D.PROVINCES[0];
    return { lat: p[1], lon: p[2], label: S.il + " (il merkezi)" };
  }

  // ---------- form ----------
  function fillSelects() {
    const il = $("selIl"); clear(il);
    D.PROVINCES.slice().sort((a, b) => a[0].localeCompare(b[0], "tr")).forEach((p) => il.append(el("option", { value: p[0], text: p[0] })));
    il.value = S.il;
    fillMethod(); fillSpecies(); fillIlce(); fillSpots();
    document.querySelectorAll("#segWater button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.w === S.water)));
    $("selThr").value = String(S.thr);
    $("mWind").value = S.manual.wind == null ? "" : String(S.manual.wind);
    $("mWave").value = S.manual.wave == null ? "" : String(S.manual.wave);
    $("mDir").value = S.manual.dir == null ? "" : String(S.manual.dir);
  }
  function fillMethod() {
    const m = $("selMethod"); clear(m);
    const list = D.METHODS.filter((x) => x.water.includes(S.water));
    list.forEach((x) => m.append(el("option", { value: x.id, text: x.name })));
    if (!list.some((x) => x.id === S.method)) S.method = list[0].id;
    m.value = S.method;
  }
  function fillSpecies() {
    const s = $("selSpecies"); clear(s);
    const list = D.SPECIES.filter((x) => x.water.includes(S.water));
    const ico = { genel: "🎣", kalamar: "🦑", ahtapot: "🐙", sazan: "🐠", alabalik: "🐟", yayin: "🐟", bass: "🐟", turna: "🐟" };
    list.forEach((x) => s.append(el("option", { value: x.id, text: (ico[x.id] || "🐟") + " " + x.name })));
    if (!list.some((x) => x.id === S.species)) S.species = "genel";
    s.value = S.species;
  }
  const normTr = (s) => String(s || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u");
  function fillIlce() {
    const s = $("selIlce"); clear(s);
    s.append(el("option", { value: "", text: "— İl merkezi —" }));
    ((globalThis.BA_DISTRICTS || {})[S.il] || []).forEach((n) => s.append(el("option", { value: n, text: n })));
    if (![...s.options].some((o) => o.value === S.ilce)) S.ilce = "";
    s.value = S.ilce;
  }
  async function geocodeDistrict(name, il) {
    const q = normTr(name) === "merkez" ? il : name;
    const r = await withTimeout(fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(q) + "&count=20&language=tr&format=json&countryCode=TR"), 10000);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const list = (await r.json()).results || [], nIl = normTr(il);
    const m = list.filter((x) => x.admin1 && (normTr(x.admin1).includes(nIl) || nIl.includes(normTr(x.admin1))));
    if (!m.length) throw new Error("konum bulunamadı");
    return m[0];
  }
  function fillSpots() {
    const s = $("selSpot"); clear(s);
    s.append(el("option", { value: "", text: S.place ? "— " + S.place.name + " —" : S.useGeo ? "— Konumum —" : "— İl merkezi —" }));
    if (S.water === "deniz") (D.SPOTS[S.il] || []).forEach((p, i) => s.append(el("option", { value: "p:" + i, text: p.name })));
    favs.forEach((f) => s.append(el("option", { value: "f:" + f.id, text: "★ " + f.name })));
    if (![...s.options].some((o) => o.value === S.spot)) S.spot = "";
    s.value = S.spot;
  }

  // ---------- veri ----------
  function seaRegion() {
    const sp = currentSpotObj();
    return (sp && sp.sea) || D.SEA_REGION[S.il] || "marmara";
  }
  function estimate(c) {
    return C.estimateData({ lat: c.lat, lon: c.lon, water: S.water, region: seaRegion(), tzOffsetSec: 10800, nowMs: Date.now(), manual: S.manual });
  }
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("zaman aşımı")), ms))]);
  async function load() {
    clear($("banners"));
    const c = coords();
    const key = [c.lat.toFixed(3), c.lon.toFixed(3), S.water].join("|");
    $("locLabel").textContent = "Konum: " + c.label + " · " + WATER_NAME[S.water];
    $("gLabel").textContent = "yükleniyor";
    loadErr = "";
    try {
      try { data = await withTimeout(C.fetchWeather(c.lat, c.lon, S.water), 10000); }
      catch (e1) { await new Promise((r) => setTimeout(r, 1200)); data = await withTimeout(C.fetchWeather(c.lat, c.lon, S.water), 10000); }
      mode = "live"; cacheTs = Date.now();
      store.set("ba_cache", { key, ts: cacheTs, data });
    } catch (e) {
      loadErr = String((e && e.message) || e).slice(0, 120);
      const ch = store.get("ba_cache", null);
      if (ch && ch.key === key && Date.now() - ch.ts < 12 * 3600e3) { data = ch.data; mode = "cache"; cacheTs = ch.ts; }
      else { data = estimate(c); mode = "estimate"; cacheTs = Date.now(); }
    }
    recompute();
  }
  function recompute() {
    if (!data) return;
    if (mode === "estimate") data = estimate(coords());
    const species = D.SPECIES.find((x) => x.id === S.species) || D.SPECIES[0];
    const method = D.METHODS.find((x) => x.id === S.method) || D.METHODS[0];
    const todayStr = nowIndexInfo().date;
    const known = !data.estimated || (data.windKnown && (S.water !== "deniz" || data.waveKnown));
    days = C.computeDays(data, { species, method, water: S.water, cap: known ? 100 : 72 }).filter((d) => d.date >= todayStr);
    if (!days.length) { banner("warn", "Veri tarihleri güncel değil; sayfayı yenile."); return; }
    if (S.day >= days.length) S.day = 0;
    save(); render();
  }

  // ---------- çizim ----------
  function nowIndexInfo() {
    const off = (data && data.tzOffsetSec) || 0, d = new Date(Date.now() + off * 1000);
    return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
  }
  function render() {
    const day = days[S.day]; if (!day) return;
    const now = nowIndexInfo();
    const isToday = day.date === now.date;
    clear($("banners"));
    if (mode === "estimate") { banner("warn", "Canlı hava verisi alınamadı" + (loadErr ? " (" + loadErr + ")" : "") + ". Skor; gün doğumu/batımı, ay evresi, mevsim ve saate göre TAHMİN edildi. Rüzgâr ve dalga bilinmiyor; aşağıdan kendin girebilirsin.");
      const bn = $("banners").lastChild; bn.append(el("button", { type: "button", class: "sm", style: "display:block;margin-top:6px", text: "↻ Yeniden dene", onclick: () => load() })); }
    $("manual").classList.toggle("hide", mode !== "estimate");
    if (mode === "cache") banner("info", "Çevrimdışı: " + new Date(cacheTs).toLocaleString("tr-TR") + " tarihli son veri gösteriliyor.");
    if (data.marineNote) banner("info", data.marineNote);
    if (S.water !== "deniz" && data.seaTEstimated) banner("info", "Su sıcaklığı verisi yok; son günlerin hava sıcaklığından kaba bir tahmin kullanılıyor.");

    // gün sekmeleri
    const tabs = $("dayTabs"); clear(tabs);
    days.forEach((d, i) => {
      const [y, m, dd] = d.date.split("-").map(Number);
      const wd = dayNames[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()];
      const t = i === 0 && d.date === now.date ? "Bugün" : (d.date === ymd(new Date(Date.now() + 86400000), data.tzOffsetSec) ? "Yarın" : wd + " " + dd);
      tabs.append(el("button", { type: "button", role: "tab", "aria-selected": String(i === S.day), text: t, onclick: () => { S.day = i; save(); render(); } }));
    });

    // şu an / günün en iyisi
    const hr = isToday ? (day.hours.find((h) => h.hour === now.hour) || day.hours[0]) : day.hours.slice().sort((a, b) => b.score - a.score)[0];
    $("hNow").textContent = isToday ? "Şu an (" + String(hr.hour).padStart(2, "0") + ":00)" : "Günün en iyi saati (" + String(hr.hour).padStart(2, "0") + ":00)";
    $("gScore").textContent = hr.score; $("gLabel").textContent = C.label(hr.score);
    $("gauge").style.setProperty("--gc", colorOf(hr.score)); $("gauge").style.setProperty("--p", Math.max(0, Math.min(100, hr.score)));
    $("gauge").setAttribute("aria-label", "Av skoru " + hr.score + ", " + C.label(hr.score));
    const est = !!data.estimated;
    const arrow = hr.p3 == null ? "" : (hr.p3 > 0.7 ? " ↑" : hr.p3 < -0.7 ? " ↓" : " →");
    const stats = [
      ["Hava" + (est ? " (iklim ort.)" : ""), fmt(hr.airT) + " °C"],
      ["Rüzgâr", est && !data.windKnown ? "bilinmiyor" : fmt(hr.wind) + " km/s " + dirText(hr.wdir) + (hr.gust != null && !est ? " (hamle " + fmt(hr.gust) + ")" : "")],
      ["Dalga", S.water === "deniz" ? (est && !data.waveKnown ? "bilinmiyor" : (hr.wave != null ? fmt(hr.wave, 1) + " m" : "—")) : "—"],
      [S.water === "deniz" ? (est ? "Deniz sıc. (iklim ort.)" : "Deniz sıcaklığı") : "Su sıcaklığı (tahmini)", fmt(hr.seaT) + " °C"],
      ["Basınç", est ? "—" : fmt(hr.pres) + " hPa" + arrow],
      ["Ay", day.moon.name + " (%" + Math.round(day.moon.illum * 100) + ")"]
    ];
    const st = $("stats"); clear(st);
    stats.forEach(([k, v]) => st.append(el("div", null, [el("span", { text: k }), document.createTextNode(v)])));
    const nw = $("nowWarn"); clear(nw);
    hr.warn.forEach((w) => nw.append(el("div", { class: "banner danger", text: "⚠ " + w + ". Güvenliğin için avlanma." })));

    // en iyi saatler
    const wl = $("windows"); clear(wl);
    day.windows.forEach((w) => {
      wl.append(el("div", { class: "win" }, [
        el("div", null, [el("b", { text: pad(w.from) + "–" + pad(w.to % 24) }), el("small", { text: w.why })]),
        el("span", { class: "pill", style: "background:" + colorOf(w.avg), text: w.avg + " · " + C.label(w.avg) })
      ]));
    });
    const f = (x) => pad(Math.floor(x)) + ":" + String(Math.round((x % 1) * 60)).padStart(2, "0");
    $("solNote").textContent = "Gün doğumu " + f(day.sunrise) + ", batımı " + f(day.sunset) + ". Ay etkisi yaklaşık hesaptır (güçlü periyotlar ≈ " + f(day.sol.major[0]) + " ve " + f(day.sol.major[1]) + ").";

    // saatlik şerit
    const sp = $("strip"); clear(sp);
    day.hours.forEach((h) => {
      const n = el("div", { class: "hr", style: "background:" + colorOf(h.score), title: C.label(h.score) }, [document.createTextNode(String(h.score)), el("small", { text: pad(h.hour) })]);
      n.setAttribute("aria-label", pad(h.hour) + ":00, skor " + h.score + ", " + C.label(h.score));
      if (isToday && h.hour === now.hour) n.setAttribute("aria-current", "true");
      sp.append(n);
    });

    renderPodium(day); renderFavs(); renderSponsor(); renderNotif(); renderMap(day);
    if (isToday && mode === "live") checkNotify(day, now);
  }
  const pad = (x) => String(x).padStart(2, "0");

  function spotCandidates() {
    const list = (S.water === "deniz" ? (D.SPOTS[S.il] || []) : []).map((s) => Object.assign({ kind: "p" }, s));
    favs.forEach((f) => list.push({ name: "★ " + f.name, lat: f.lat, lng: f.lng, faces: null, kind: "f", note: "Favori nokta" }));
    return list;
  }
  function bestWindowHour(day) {
    const best = day.windows.slice().sort((a, b) => b.avg - a.avg)[0];
    return { best, hour: day.hours.find((h) => h.hour === best.from) || day.hours[0] };
  }
  function km(a, b, c, d) {
    const R = 6371, r = Math.PI / 180, dl = (c - a) * r, dg = (d - b) * r;
    const x = Math.sin(dl / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dg / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  const mapsLink = (la, lo) => "https://www.google.com/maps/search/?api=1&query=" + la + "," + lo;
  function renderPodium(day) {
    const box = $("podium"), more = $("spots"); clear(box); clear(more);
    const list = spotCandidates();
    if (!list.length) {
      $("moreSpots").classList.add("hide");
      box.append(el("p", { class: "muted", text: "Bu il için hazır mera listesi yok. Haritaya dokunarak kendi noktanı ekle; favorilerin burada sıralanır. (İstanbul için hazır noktalar var.)" }));
      return;
    }
    const { best, hour } = bestWindowHour(day);
    box.append(el("p", { class: "muted", style: "margin:0", text: pad(best.from) + "–" + pad(best.to % 24) + " penceresine göre sıralandı" + (mode === "estimate" && S.manual.dir == null ? " (rüzgâr yönü bilinmediği için fark küçük; yukarıdan yön girersen netleşir)" : "") }));
    const ranked = C.rankSpots(list, hour, best.avg);
    const origin = S.useGeo ? { lat: S.lat, lon: S.lon } : null;
    ranked.forEach((r, i) => {
      const dist = origin ? " · ≈ " + Math.round(km(origin.lat, origin.lon, r.spot.lat, r.spot.lng)) + " km" : "";
      const pick = () => {
        const idx = r.spot.kind === "f" ? "f:" + (favs.find((f) => "★ " + f.name === r.spot.name) || {}).id : "p:" + (D.SPOTS[S.il] || []).findIndex((x) => x.name === r.spot.name);
        S.spot = idx; fillSpots(); save(); load();
      };
      const acts = el("div", { class: "acts" }, [
        el("a", { href: mapsLink(r.spot.lat, r.spot.lng), target: "_blank", rel: "noopener", text: "📍 Haritalar'da aç" }),
        el("button", { type: "button", text: "Bunu seç", onclick: pick })
      ]);
      if (i < 3) {
        box.append(el("div", { class: "pod" + (i === 0 ? " first" : "") }, [
          el("div", { class: "rank", style: "background:" + colorOf(r.score), text: String(i + 1) }),
          el("div", { class: "body" }, [
            el("div", { style: "display:flex;justify-content:space-between;gap:8px;align-items:center" }, [
              el("h3", { text: r.spot.name }), el("span", { class: "pill", style: "background:" + colorOf(r.score), text: r.score + " · " + C.label(r.score) })
            ]),
            el("div", { class: "muted", text: r.exposure + (r.spot.note ? " · " + r.spot.note : "") + dist }),
            acts
          ])
        ]));
      } else {
        more.append(el("div", { class: "spot" }, [
          el("div", null, [el("b", { text: (i + 1) + ". " + r.spot.name }), el("small", { text: r.exposure + (r.spot.note ? " · " + r.spot.note : "") + dist }), acts]),
          el("span", { class: "pill", style: "background:" + colorOf(r.score), text: String(r.score) })
        ]));
      }
    });
    $("moreSpots").classList.toggle("hide", ranked.length <= 3);
  }
  function renderFavs() {
    const box = $("favs"); clear(box);
    if (!favs.length) { box.append(el("p", { class: "muted", text: "Henüz favori yok. Haritaya dokun ya da yukarıdaki düğmeyle seçili noktayı ekle." })); return; }
    favs.forEach((f) => {
      box.append(el("div", { class: "spot" }, [
        el("div", null, [el("b", { text: f.name }), el("small", { text: f.lat.toFixed(4) + ", " + f.lng.toFixed(4) })]),
        el("div", { class: "row", style: "flex:0 0 auto;flex-wrap:nowrap" }, [
          el("button", { type: "button", class: "sm", text: "Seç", onclick: () => { S.spot = "f:" + f.id; fillSpots(); save(); load(); } }),
          el("button", { type: "button", class: "sm", text: "Sil", "aria-label": f.name + " sil", onclick: () => { favs = favs.filter((x) => x.id !== f.id); if (S.spot === "f:" + f.id) S.spot = ""; save(); fillSpots(); render(); } })
        ])
      ]));
    });
  }
  function addFav(name, lat, lng) {
    name = (name || "").trim().slice(0, 40) || "Noktam";
    if (favs.length >= 30) { banner("warn", "En fazla 30 favori noktan olabilir."); return; }
    favs.push({ id: Date.now().toString(36), name, lat: +lat, lng: +lng });
    save(); fillSpots(); render();
  }
  function renderSponsor() {
    const s = D.SPONSOR, box = $("sponsor");
    if (!s.enabled) { box.classList.add("hide"); $("sbar").classList.add("hide"); return; }
    box.classList.remove("hide");
    $("spName").textContent = s.name; $("spTag").textContent = s.tagline; $("spAddr").textContent = s.address || "";
    $("spLink").href = s.url + s.utm;
    $("spMaps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.name + " " + s.address);
    $("spPhone").href = "tel:" + (s.phone || "").replace(/\s/g, "");
    $("spPhone").classList.toggle("hide", !s.phone);
    const bar = $("sbar");
    bar.classList.remove("hide");
    $("sbName").textContent = s.name;
    $("sbMaps").href = $("spMaps").href;
    $("sbLink").href = s.url + s.utm;
  }

  // ---------- harita ----------
  function mapUsable() {
    if (mapOk != null) return mapOk;
    if (typeof L === "undefined") return (mapOk = false);
    const t = document.createElement("div"); t.className = "leaflet-pane"; document.body.append(t);
    const ok = getComputedStyle(t).position === "absolute"; t.remove();
    return (mapOk = ok);
  }
  function renderMap(day) {
    if (!mapUsable()) { $("map").classList.add("hide"); $("mapNote").textContent = "Harita bu ortamda yüklenemedi (internet veya engelleme). Noktalar yukarıdaki listede."; return; }
    $("map").classList.remove("hide");
    const c = coords();
    if (!map) {
      map = L.map("map").setView([c.lat, c.lon], 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(map);
      layer = L.layerGroup().addTo(map);
      map.on("click", (e) => {
        pendingLatLng = e.latlng;
        const box = document.createElement("div");
        const inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "Nokta adı"; inp.maxLength = 40; inp.setAttribute("aria-label", "Nokta adı");
        const b = document.createElement("button"); b.type = "button"; b.textContent = "★ Favoriye ekle"; b.className = "pri";
        b.addEventListener("click", () => { addFav(inp.value, pendingLatLng.lat, pendingLatLng.lng); map.closePopup(); });
        box.append(inp, b);
        L.popup().setLatLng(e.latlng).setContent(box).openOn(map);
      });
    }
    layer.clearLayers();
    const { best, hour } = bestWindowHour(day);
    const ranked = C.rankSpots(spotCandidates(), hour, best.avg);
    const pts = [[c.lat, c.lon]];
    ranked.forEach((r, i) => {
      const top = i < 3, sz = top ? 34 : 26;
      const icon = L.divIcon({ className: "", html: '<span class="rk" style="background:' + colorOf(r.score) + ";min-width:" + sz + "px;height:" + sz + 'px;font-size:' + (top ? 16 : 13) + 'px">' + (i + 1) + "</span>", iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] });
      const mk = L.marker([r.spot.lat, r.spot.lng], { icon, title: r.spot.name, zIndexOffset: top ? 1000 - i : 0 }).bindPopup(el("span", { text: (i + 1) + ". " + r.spot.name + " — skor " + r.score + " (" + r.exposure + ")" })).addTo(layer);
      if (top) mk.bindTooltip(r.spot.name, { permanent: true, direction: "right", offset: [12, 0] });
      pts.push([r.spot.lat, r.spot.lng]);
    });
    L.circleMarker([c.lat, c.lon], { radius: 7, color: "#4cc9f0", fillOpacity: 0.9 }).bindPopup(el("span", { text: c.label })).addTo(layer);
    map.fitBounds(pts, { padding: [24, 24], maxZoom: 12 });
    setTimeout(() => map.invalidateSize(), 50);
  }

  // ---------- bildirim ----------
  function renderNotif() {
    const supported = "Notification" in globalThis;
    const granted = supported && Notification.permission === "granted";
    $("btnNotif").textContent = S.notif && granted ? "🔔 Bildirim açık (kapat)" : "🔔 Bildirimleri aç";
    $("btnNotif").disabled = !supported;
    $("notifNote").textContent = !supported
      ? "Bu tarayıcı bildirimi desteklemiyor."
      : "Uygulama açıkken verimli bir saat yaklaşınca haber verir. Uygulama kapalıyken bildirim, Chrome'un arka plan yenilemesine bağlıdır ve garanti edilmez (sunucusuz çalıştığımız için).";
  }
  async function toggleNotif() {
    if (S.notif) { S.notif = false; save(); renderNotif(); return; }
    try {
      const p = await Notification.requestPermission();
      S.notif = p === "granted";
      if (S.notif) {
        try {
          const reg = await navigator.serviceWorker.ready;
          if (reg.periodicSync) await reg.periodicSync.register("iyi-saat", { minInterval: 6 * 3600 * 1000 });
        } catch (e) { /* desteklenmiyor */ }
      }
    } catch (e) { S.notif = false; }
    save(); renderNotif();
  }
  async function checkNotify(day, now) {
    if (!S.notif || !("Notification" in globalThis) || Notification.permission !== "granted") return;
    const nxt = day.windows.filter((w) => w.to > now.hour && w.from - now.hour <= 8 && w.avg >= S.thr).sort((a, b) => b.avg - a.avg)[0];
    if (!nxt) return;
    const key = day.date + "|" + nxt.from, done = store.get("ba_notified", {});
    if (done[key]) return;
    done[key] = 1; store.set("ba_notified", done);
    const body = coords().label + ": " + pad(nxt.from) + "–" + pad(nxt.to % 24) + " arası av skoru " + nxt.avg + " (" + C.label(nxt.avg) + ").";
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) return reg.showNotification("Verimli saat yaklaşıyor 🎣", { body, icon: "icon-192.png", tag: key });
    } catch (e) { /* düşer */ }
    try { new Notification("Verimli saat yaklaşıyor 🎣", { body, icon: "icon-192.png" }); } catch (e) { /* yok */ }
  }

  // ---------- yer arama (ilçe / mahalle / köy) ----------
  async function searchPlace() {
    const q = $("placeQ").value.trim(), box = $("placeRes"); clear(box);
    if (q.length < 2) return;
    box.append(el("p", { class: "muted", text: "Aranıyor…" }));
    try {
      const r = await withTimeout(fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(q) + "&count=10&language=tr&format=json&countryCode=TR"), 10000);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json(); clear(box);
      const list = j.results || [];
      if (!list.length) { box.append(el("p", { class: "muted", text: "Sonuç yok. Yazımı değiştirip dene (örn. Çeşme, Kuşadası, Şile)." })); return; }
      list.forEach((x) => {
        const sub = [x.admin2, x.admin1].filter((v) => v && v !== x.name).join(", ");
        box.append(el("button", { type: "button", class: "res", onclick: () => {
          S.place = { name: x.name + (sub ? " (" + sub + ")" : ""), lat: x.latitude, lon: x.longitude }; S.ilce = "";
          S.useGeo = false; S.spot = "";
          const il = x.admin1 && D.PROVINCES.find((p) => p[0].toLocaleLowerCase("tr") === x.admin1.toLocaleLowerCase("tr").replace(/ ili$/, ""));
          if (il) { S.il = il[0]; $("selIl").value = S.il; }
          fillIlce(); clear(box); $("placeQ").value = ""; fillSpots(); save(); load();
        } }, [document.createTextNode(x.name), el("small", { text: sub })]));
      });
    } catch (e) { clear(box); box.append(el("p", { class: "muted", text: "Arama şu an yapılamadı (" + String(e.message || e).slice(0, 60) + "). İnternetini kontrol edip tekrar dene." })); }
  }

  // ---------- olaylar ----------
  function bind() {
    $("btnPlace").addEventListener("click", searchPlace);
    $("placeQ").addEventListener("keydown", (e) => { if (e.key === "Enter") searchPlace(); });
    $("selIl").addEventListener("change", (e) => {
      S.il = e.target.value; S.useGeo = false; S.place = null; S.ilce = ""; S.spot = "";
      const p = D.PROVINCES.find((x) => x[0] === S.il); S.lat = p[1]; S.lon = p[2];
      fillIlce(); fillSpots(); save(); load();
    });
    $("selIlce").addEventListener("change", async (e) => {
      const n = e.target.value;
      S.ilce = n; S.useGeo = false; S.spot = "";
      if (!n) { S.place = null; fillSpots(); save(); load(); return; }
      $("gLabel").textContent = "ilçe aranıyor";
      try {
        const x = await geocodeDistrict(n, S.il);
        S.place = { name: n + " (" + S.il + ")", lat: x.latitude, lon: x.longitude };
      } catch (err) {
        S.place = null; S.ilce = ""; $("selIlce").value = "";
        fillSpots(); save(); await load();
        banner("warn", n + " konumu alınamadı (" + String(err.message || err).slice(0, 60) + "). İl merkezi gösteriliyor; internetini kontrol edip tekrar dene.");
        return;
      }
      fillSpots(); save(); load();
    });
    $("selSpot").addEventListener("change", (e) => { S.spot = e.target.value; if (S.spot) S.place = null; save(); load(); });
    $("selMethod").addEventListener("change", (e) => { S.method = e.target.value; recompute(); });
    $("selSpecies").addEventListener("change", (e) => { S.species = e.target.value; recompute(); });
    $("selThr").addEventListener("change", (e) => { S.thr = +e.target.value; save(); });
    document.querySelectorAll("#segWater button").forEach((b) => b.addEventListener("click", () => {
      S.water = b.dataset.w; fillMethod(); fillSpecies(); fillSpots();
      document.querySelectorAll("#segWater button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.w === S.water)));
      save(); load();
    }));
    $("btnGeo").addEventListener("click", () => {
      if (!navigator.geolocation) { banner("warn", "Bu cihaz konum özelliğini desteklemiyor."); return; }
      navigator.geolocation.getCurrentPosition((pos) => {
        S.useGeo = true; S.place = null; S.lat = pos.coords.latitude; S.lon = pos.coords.longitude; S.spot = "";
        fillSpots(); save(); load();
      }, () => banner("warn", "Konum alınamadı. İzin vermediysen ya da bu ortam konuma izin vermiyorsa listeden il ve nokta seç."), { timeout: 10000, maximumAge: 600000 });
    });
    $("btnFav").addEventListener("click", () => {
      const c = coords(); addFav(c.label.replace(" (il merkezi)", ""), c.lat, c.lon);
    });
    $("btnNotif").addEventListener("click", toggleNotif);
    const man = (id, key) => $(id).addEventListener("change", (e) => { S.manual[key] = e.target.value === "" ? null : +e.target.value; recompute(); });
    man("mWind", "wind"); man("mWave", "wave"); man("mDir", "dir");
    $("spShowMap").addEventListener("click", () => {
      const fr = $("spFrame"), s = D.SPONSOR;
      fr.src = "https://www.google.com/maps?q=" + encodeURIComponent(s.name + " " + s.address) + "&output=embed";
      fr.classList.remove("hide"); $("spShowMap").classList.add("hide");
    });
    const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const ua = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(ua);
    const how = $("instHow");
    function instText() {
      if (installed()) { $("installCard").classList.add("hide"); return; }
      how.textContent = deferredInstall ? "Aşağıdaki düğmeye bas, uygulama ana ekranına eklenir."
        : isIOS ? "iPhone'da Safari'de aç, alttaki Paylaş (□↑) düğmesine bas, 'Ana Ekrana Ekle'yi seç."
        : "Android'de Chrome menüsünden (⋮) 'Uygulamayı yükle' ya da 'Ana ekrana ekle'yi seç.";
    }
    instText();
    globalThis.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; $("btnInstall").classList.remove("hide"); instText(); });
    globalThis.addEventListener("appinstalled", () => { deferredInstall = null; $("installCard").classList.add("hide"); $("btnInstall").classList.add("hide"); });
    const doInstall = async () => {
      if (!deferredInstall) { banner("info", how.textContent); return; }
      deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $("btnInstall").classList.add("hide"); instText();
    };
    $("btnInstall").addEventListener("click", doInstall);
    $("btnInstall2").addEventListener("click", doInstall);
    $("btnShare").addEventListener("click", async () => {
      const url = location.origin + location.pathname.replace(/index\.html$/, "");
      const text = "Eddy Balık 🎣 saatlik hava, deniz ve balık tahmini, mera önerileri. Chrome'da aç, 'Ana ekrana ekle' yap:";
      try {
        if (navigator.share) await navigator.share({ title: "Eddy Balık", text, url });
        else { await navigator.clipboard.writeText(text + " " + url); banner("info", "Bağlantı kopyalandı, arkadaşına yapıştırabilirsin."); }
      } catch (_) {}
    });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && data && Date.now() - cacheTs > 30 * 60e3) load(); });
    setInterval(() => { if (document.visibilityState === "visible" && data && Date.now() - cacheTs > 30 * 60e3) load(); else if (days) render(); }, 10 * 60e3);
  }

  function init() {
    fillSelects(); bind(); renderNotif();
    try { if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) { /* sandbox */ }
    load();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
