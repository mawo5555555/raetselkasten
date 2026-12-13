// Offline-Start (nur über https/localhost). Eigener Cache „ortszeit-“, Teil 1 bleibt unberührt.
const CACHE = 'ortszeit-' + (new URL(self.location).searchParams.get('v') || 'dev');
const M = ['parkett', 'wand', 'nuss', 'maha', 'teppich', 'messing', 'leder', 'metall', 'papier', 'tuch'];
const DATEIEN = ['./', 'index.html', 'app.js', 'einfuehrung.js', 'raeume.js', 'stand.js', 'kontor.js', 'spiel.js', 'tex/schild_grund.jpg', 'tex/papier_grund.jpg', 'tex/stich_grund.jpg', 'manifest.json', 'objekt.glb',
  ...['three.module.min.js', 'GLTFLoader.js', 'BufferGeometryUtils.js', 'RGBELoader.js', 'KTX2Loader.js', 'WorkerPool.js', 'ktx-parse.module.js', 'zstddec.module.js', 'meshopt_decoder.module.js', 'basis/basis_transcoder.js', 'basis/basis_transcoder.wasm'].map(f => 'lib/' + f),
  ...['kontor', 'treppe'].flatMap(r => ['huelle.glb', 'licht_alt.ktx2', 'licht_neu.ktx2', 'blaetter.json'].map(f => r + '/' + f)),
  ...M.flatMap(n => ['alt', 'neu', 'nor', 'orm'].map(a => 'tex/' + n + '_' + a + '.ktx2')),
  '../assets/hdri/lythwood_lounge_1k.hdr', '../assets/sound/glocke.m4a', ...['knarren', 'holz', 'ratsche', 'schublade', 'schloss', 'schluessel', 'feder', 'tick'].map(n => '../assets/sound/' + n + '.wav')];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ortszeit-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
