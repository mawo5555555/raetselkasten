// Service Worker: Offline-Start vom Home-Bildschirm. Cache-Name = VERSION aus probe.js (kommt als ?v=… mit).
// Stand M2 v1.3 (07.12.2026): Parkett warm, Tischplatte mit Lackglanz
// Stand M2 v1.2 (07.12.2026): Tischholz warm, Mahagoni ruhig, Teppich mit Medaillon + Normal-/Rauheitskarte
// Stand M2 v1.1 (07.12.2026): Gemini-Texturen (assets/tex/ai_*) und Werkstatt-Kulisse in Prolog + K1
// Stand M2 v1.0 (07.12.2026): Blüten-Rosetten, Feinschliff
// Stand M2 v0.9.9 (07.12.2026): Prolog-Kamerafahrt, Relief-Geometrie Tisch, Boden ausgeblendet
// Stand M2 v0.9.8 (07.12.2026): Tisch-Schnitzerei (Atlas), Bronzeglocke, Prolog dyn. Auflösung
// Stand M2 v0.9.7 (07.12.2026): kein Flimmern, Überdreh-Zähler Prolog/K1, Prolog-Kamera
// Stand K2–K4 v1.2 (06.12.2026): Figur K3 weicher, Guilloche ohne Moiré, Hochformat 38°, K2-Leistung (Helfer K2–K4)
// Stand K2–K4 v1.1 (06.12.2026): Tische mit Beinen/Schnitzerei + Parkett, Orchestrion/Automat/Taschenuhr detailliert (Helfer K2–K4)
// Stand M2 v0.9.6 (06.12.2026): Tisch sichtbar, Dielenboden+Teppich, Draw-Calls
// Stand M2 v0.9.5 (06.12.2026): Kulisse HDRI+Geometrie, Handy-Leistung, Glocke
// Stand M2 v0.9.4 (06.12.2026): Werkstatt-Kulisse, Glasbrechung, Bronzeglocke, Alterung heute, Prolog-Messingkante
// Stand M2 v0.9.3 (06.12.2026): Messing/Bloom, Prolog Hochformat
// Stand M2 v0.9.2 (06.12.2026)
// Stand: M2 v0.8.2
const V = new URL(self.location).searchParams.get('v') || 'dev';
const CACHE = 'uhrmacher-' + V;
const A = '../assets/';
const SAETZE = ['black_walnut_veneer_01', 'dark_wood', 'brown_leather', 'crepe_satin', 'metal_plate', 'walnut_veneer'];
const DATEIEN = [
  './', 'index.html', 'probe.js', 'k1.html', 'k1.js', 'einfuehrung.js', 'manifest.json',
  'lib/three.module.min.js', 'lib/GLTFLoader.js', 'lib/RGBELoader.js', 'lib/BufferGeometryUtils.js',
  'kassette3.glb', 'turmuhr.glb', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  A + 'hdri/lythwood_lounge_1k.hdr', A + 'hdri/kulisse_notariat.hdr', A + 'hdri/kulisse_werkstatt.hdr',
  ...SAETZE.flatMap(n => ['_diff', '_nor', '_rough'].map(s => A + 'tex/' + n + s + '.jpg')),
  ...['walnuss', 'messing', 'schlossplatte'].flatMap(n => ['', '_nor', '_rough'].map(s => A + 'flow/' + n + s + '.jpg')),
  ...['holz.wav', 'schublade.wav', 'schluessel.wav', 'schloss.wav', 'feder.wav', 'ratsche.wav', 'knarren.wav', 'klopf.wav', 'tick.wav',
    'glocke.m4a', 'glocke_lang.m4a', 'musik.m4a', 'glocke_turm.m4a', 'pendel.wav'].map(f => A + 'sound/' + f)
];
// Ergänzung Kapitel 2–4 (06.12.2026)
DATEIEN.push('k2.html', 'k2.js', 'k3.html', 'k3.js', 'k4.html', 'k4.js', 'kern.js', 'orchestrion.glb', 'automat.glb', 'taschenuhr.glb',
  A + 'hdri/kulisse_salon.hdr', A + 'hdri/kulisse_kabinett.hdr', A + 'hdri/kulisse_heute.hdr',
  ...['musik_k2.m4a', 'musik_k3.m4a', 'musik_k4.m4a', 'uhr_tick.wav', 'schreiben.wav'].map(f => A + 'sound/' + f));
DATEIEN.push(...['nussbaum', 'mahagoni', 'messing'].flatMap(n => ['_diff', '_nor', '_rough'].map(s => A + 'tex/ai_' + n + s + '.jpg')), ...['akanthus_h.png', 'akanthus_col.jpg', 'kulisse_k1.jpg', 'parkett_diff.jpg', 'teppich_diff.jpg', 'parkett_nor.jpg', 'parkett_rough.jpg', 'teppich_nor.jpg', 'teppich_rough.jpg'].map(f => A + 'tex/ai_' + f));   // v1.1 Gemini-Bilder
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('uhrmacher-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Spielcode (Seite, probe.js, manifest) zuerst aus dem Netz, damit neue Versionen ankommen; ohne Netz aus dem Cache.
// Große Dateien (Modell, Texturen, Ton) direkt aus dem Cache.
const NETZ_ZUERST = /(\/|index\.html|probe\.js|k1\.html|k1\.js|k[234]\.html|k[234]\.js|kern\.js|manifest\.json)$/;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const ablegen = res => { if (res.ok && res.type === 'basic') { const k = res.clone(); caches.open(CACHE).then(c => c.put(r, k)); } return res; };
  if (r.mode === 'navigate' || NETZ_ZUERST.test(u.pathname)) {
    e.respondWith(fetch(r).then(ablegen).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(ablegen)));
});
// v1.4 (07.12.2026): K2 Zinken-Instancing, K3 Brauen/Locken, K4 ruhige Kamera
// v1.5 (07.12.2026): K3 Gesicht/Hals, K2 Stahlkamm, iPhone schärfer
// v1.6 (07.12.2026): K3 Lippen/Haarlinie, K2 Kammgrund
// Stand K2–K4 v1.7 (07.12.2026): Gemini-Texturen (assets/tex/ai/), KI-Kulissen als Panorama, K3-Porzellangesicht (Helfer K2–K4)
// Stand K2–K4 v1.8 (07.12.2026): K3 Gesicht nahtlos, braune Augen, Perückensträhnen; Parkett-Variation; Kulisse 2× (Helfer K2–K4)
// Stand K3 v1.9 (07.12.2026): Hals tailliert, Perücke mit Wandstärke/Toupet (Helfer K2–K4)
// Stand K3 v2.0 (07.12.2026): Perückenrand Bogen, Scheitelloch zu, Hals im Kinnton (Helfer K2–K4)
