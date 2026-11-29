/* Eddy'nin Balık Günlüğü — service worker: çevrimdışı kabuk + (destekleniyorsa) arka plan kontrolü */
importScripts("data.js", "districts.js", "core.js");
const CACHE = "balik-kabuk-v12";
const SHELL = ["./", "index.html", "style.css", "data.js", "districts.js", "core.js", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "logo.webp", "hero.jpg", "tonguc.jpg", "privacy.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("balik-kabuk") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // API ve harita her zaman ağdan
  e.respondWith(
    fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
      .catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")))
  );
});

const pad = (x) => String(x).padStart(2, "0");
async function checkAndNotify() {
  const c = await caches.open("ba-state"), r = await c.match("state.json");
  if (!r) return;
  const { S, favs } = await r.json();
  if (!S || !S.notif) return;
  const D = self.BA_DATA, C = self.BA_CORE;
  let lat = S.lat, lon = S.lon, label = S.useGeo ? "Konumum" : S.il;
  if (!S.useGeo) { const p = D.PROVINCES.find((x) => x[0] === S.il); if (p) { lat = p[1]; lon = p[2]; } }
  if (S.place && !S.spot) { lat = S.place.lat; lon = S.place.lon; label = S.place.name; }
  if (S.spot && S.spot.startsWith("f:")) { const f = (favs || []).find((x) => x.id === S.spot.slice(2)); if (f) { lat = f.lat; lon = f.lng; label = f.name; } }
  if (S.spot && S.spot.startsWith("p:")) { const sp = (D.SPOTS[S.il] || [])[+S.spot.slice(2)]; if (sp) { lat = sp.lat; lon = sp.lng; label = sp.name; } }
  const data = await C.fetchWeather(lat, lon, S.water);
  const species = D.SPECIES.find((x) => x.id === S.species) || D.SPECIES[0];
  const method = D.METHODS.find((x) => x.id === S.method) || D.METHODS[0];
  const days = C.computeDays(data, { species, method, water: S.water });
  const d = new Date(Date.now() + data.tzOffsetSec * 1000), today = d.toISOString().slice(0, 10), hour = d.getUTCHours();
  const day = days.find((x) => x.date === today); if (!day) return;
  const nxt = day.windows.filter((w) => w.to > hour && w.from - hour <= 8 && w.avg >= (S.thr || 70)).sort((a, b) => b.avg - a.avg)[0];
  if (!nxt) return;
  const tag = today + "|" + nxt.from;
  const shown = await self.registration.getNotifications({ tag });
  if (shown.length) return;
  await self.registration.showNotification("Eddy'nin Balık Günlüğü: verimli saat yaklaşıyor 🎣", {
    body: label + ": " + pad(nxt.from) + "–" + pad(nxt.to % 24) + " arası av skoru " + nxt.avg + " (" + C.label(nxt.avg) + ").",
    icon: "icon-192.png", tag
  });
}
self.addEventListener("periodicsync", (e) => { if (e.tag === "iyi-saat") e.waitUntil(checkAndNotify().catch(() => {})); });
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => cs.length ? cs[0].focus() : self.clients.openWindow("./index.html")));
});
