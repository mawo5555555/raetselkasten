import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { RGBELoader } from './lib/RGBELoader.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';

const VERSION = 'M2 v1.7.4';
const $ = s => document.querySelector(s);
$('#ver').textContent = VERSION;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Logbuch ----------
const LOG = JSON.parse(localStorage.getItem('uhrmacher_log') || '[]');
function log(t) { LOG.push(new Date().toISOString().slice(11, 19) + ' ' + t); while (LOG.length > 300) LOG.shift(); localStorage.setItem('uhrmacher_log', JSON.stringify(LOG)); }
addEventListener('error', e => log('FEHLER ' + e.message));
const AENDERUNGEN = ['M2 v1.7.4 (18.12.2026): Die Inschrift am Glockenstuhl nennt die Zählrichtung („DER DRITTEN KERBE VON OBEN“), der Tipp zur Kerbe ebenso. Die Kurbel warnt bei 3:45, dass ein weiterer Dreh die Feder überdreht, und meldet hinter 3:45, wie viele Drehungen bis 3:45 fehlen (es geht nur im Kreis weiter).', 'M2 v1.7.3 (12.12.2026): Im Hochformat liegt das Bild etwas weiter links, damit nichts Wichtiges unter dem Zeitrad verschwindet; Zeitrad fängt keine Tipps neben sich mehr ab.', 'M2 v1.7.2 (11.12.2026): Klopfen gibt auch ohne Ton eine Textrückmeldung, kleine Teile in Kapitel 1 leichter zu treffen, ausgeblendete Einführungskarte schluckt keine Tipps mehr.', 'M2 v1.7.1 (09.12.2026): deutlichere Rückmeldungen – falsche Einstellung an Rätseln wird gemeldet, eingesetzte Teile zeigt die Kamera.', 'M2 v1.7 (09.12.2026): Bedienung nach Spieldesign-Leitfaden: jeder Tipp zeigt einen Ring (auch ins Leere), kleine Teile lassen sich leichter treffen, Knöpfe mind. 44 px, Tipp-Knopf leuchtet schon nach 25 s Stillstand, dritter Tipp als „Lösung“ gekennzeichnet, Einführung verdeckt das Menü nicht mehr, Lade-Wächter statt ewigem „lade …“.', 'M2 v1.6 (08.12.2026): Kapitel 1 Federschloss neu bedienbar: Knauf antippen öffnet große Drehscheibe, Knöpfe „zurück“/„wie die Uhr“ oder Kreiswischen, eingegebene Zahlen stehen sichtbar darunter, dann „Schublade ziehen“; falsch = von vorn. Tipps klarer. Zettel des Vaters in beiden Zeiten sichtbar, Text bleibt auf der Schloss-Scheibe. Bewegen ruhiger: Zoom gleitet zum Finger statt zu springen, nach dem Zoomen dreht der übrig gebliebene Finger nicht mehr ungewollt, Drehen herangezoomt feiner, kein Nachschwingen nach Stillhalten.', 'M2 v1.5 (07.12.2026): Hauptmenü-Knopf oben links (Kapitelwahl), Zoom zielt auf die Finger, mit zwei Fingern verschieben; Tipp-Knopf beschriftet, Tipps bleiben stehen bis gelöst (antippen schließt). Kapitel 1: Spur zum Federschloss (Ziffernring, heute 3/5/7 blank gegriffen; Zettel des Vaters in 1889), Knauf per Kreiswischen drehen, Zahlenring 0–9 mit Rastenanzeige, Hinweis korrigiert.', 'M2 v1.4 (07.12.2026): Zoom bleibt stehen (Safari-Seitenzoom gesperrt), Bewegungssteuerung per Neigen abgeschaltet. Neuer Name „Ilses Uhr“, neues App-Symbol (Taschenuhr).', 'M2 v1.3 (07.12.2026): Parkett warm und großes Fischgrät, Tischplatte heller mit weichem Lackglanz.', 'M2 v1.2 (07.12.2026): Tischholz warmbraun (Umgebungsglanz gedämpft), Mahagoni ruhig und dunkel, Teppich mit Medaillon scharf + Normal-/Rauheitskarte.', 'M2 v1.1 (07.12.2026): Gemini-Bilder: Nussbaum, Mahagoni, Messing, Parkett, Teppich, Akanthus-Schnitzfarbe + Höhenfeld, Werkstatt-Kulisse.', 'M2 v1.0 (07.12.2026): Eck-Rosetten als geschnitzte Blüten, Feinschliff Prolog und Kapitel 1.', 'M2 v0.9.9 (07.12.2026): Tischschnitzerei als echtes Relief, Boden läuft weich in den Raum aus.', 'M2 v0.9.8 (07.12.2026): Tisch neu geschnitzt (Akanthus-Fries mit Normalen-/AO-Karte, Karnies- und Perlstabprofile, geschweifte Schürze, Eck-Rosetten, fein gedrechselte Beine), Glocke als gealterte Bronze.', 'M2 v0.9.7 (07.12.2026): kein Flimmern mehr (Lichtkegel, Kamera-Wiegen), Überdrehen der Kurbel wird gezählt, Handy schneller.', 'M2 v0.9.6 (06.12.2026): Tisch mit sichtbaren gedrechselten Beinen und Schnitzzarge, Dielenboden mit Perserteppich, Startansicht weiter weg; weniger Draw-Calls.', 'M2 v0.9.5 (06.12.2026): Kulisse heller: Werkstatt-Foto als Basis, eigene Regale in jeder Blickrichtung davor; Glasbrechung ruhiger und billiger, Glocke matter bronzen, Handy schneller (kleinere Schattenkarte).', 'M2 v0.9.4 (06.12.2026): eigene Werkstatt-Kulisse (Werkbank, Regale mit Uhrenteilen, Fenster, Balken; 1889 sonnig, heute abgedeckt und dämmrig), Pendelglas mit leichter Brechung (heute verstaubt mit Sprung), Glocke aus echter Bronze, heute deutlicher gealtert: Rost am Stahl, Grünspan, Spinnweben, Messingschild abgeschraubt.', 'M2 v0.9.3 (06.12.2026): Messing satter und dunkler, Glanz über Spiegelung statt Leuchtschleier (Bloom nur noch für echte Lichtquellen), Inschrift am Glockenstuhl als gravierte Vergoldung, Werkstatt-Kulisse ruhiger, Staub heute weniger grau.', 'M2 v0.9.2 (06.12.2026): Leuchtschleier um Messing reduziert (Bloom), Lampenflackern entfernt, Auflösung wechselt nur noch selten.', 'M2 v0.9.1 (06.12.2026): Kontaktschatten, warmes Licht im Werk und Pendelfenster, Glas mit Spiegelung (heute verstaubt), glänzende Emaille, schwere Tür-/Schubladen-/Klappenbewegung, Pendel läuft ohne Sprung an, Staub mit Wischspuren und Holzrisse heute, dynamische Auflösung.', 'M2 v0.9 (06.12.2026): Turmuhr-Zwickel als feine Akanthus-Schnitzerei (Höhenfeld, Lappen, Rippen, Adern, eingerollte Spitzen); Zeitwechsel weich überblendet; heute Staub auf Oberflächen und in Fugen, Grünspan im Messing, stumpfer Lack.', 'M2 v0.8.2 (06.12.2026): Turmuhr: achteckige Glockenhaube mit Gesims, Messinggraten, Gauben mit Zifferblatt, Laterne, Messingspitze und Wetterfahne; geschnitzte Zwickel mit Volute, Akanthus, Ahorn-Ader und Messing-Palmette; gerändelter Messingknauf mit Patina, gedrechselte Kurbel mit Holzgriff, gefalteter Brief mit Tinte und Siegelrest; Holz mit Farb-/Glanzvariation je Bauteil.', 'M2 v0.8.1 (06.12.2026): Turmuhr neu gebaut: gerade Nussbaum-Maserung (PBR), Profilleisten, Füllungen, Kanneluren, Messingbeschläge, Räderwerk mit Trieben und Steigrad, Glockenstuhl mit Docken, geschweifte Haube, Emaille-Zifferblatt mit Ornament-Zeigern, detaillierte Messingfigur, Patina/Kantenabrieb; eigene Glocken- und Pendeltöne (PD).', 'M2 v0.8 (06.12.2026): Kapitel 1 „Werkstatt Königsberg“ (Turmuhr-Modell, 10 Rätsel) spielbar, Kapitelwahl auf dem Titel, Weiter-Knopf am Prolog-Ende.', 'M1 v0.7 (06.12.2026): echte Aufnahmen statt Synthesizer-Töne (CC0/PD), Klaviermusik Satie mit Musik-Schalter, Offline-PWA (Service Worker, Icons), Hinweiszähler, Endbild mit Bilanz, Logbuch per Tipp auf die Versionsmarke.', 'M1 v0.6.2: Geheimfach-Licht, Feinschliff Prolog.'];
if (localStorage.getItem('uhrmacher_ver') !== VERSION) { log('Neue Version ' + VERSION + ': ' + AENDERUNGEN[0]); localStorage.setItem('uhrmacher_ver', VERSION); }
// Logbuch ansehen: Versionsmarke antippen
$('#ver').addEventListener('click', () => { const b = $('#logbuch'); b.classList.toggle('an'); b.textContent = AENDERUNGEN.join('\n') + '\n\n— Logbuch —\n' + LOG.slice(-80).reverse().join('\n'); });
// Offline-PWA: Service Worker, Cache-Version = VERSION
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(VERSION)).then(() => log('SW bereit ' + VERSION)).catch(e => log('SW-Fehler ' + e.message));
log('Start ' + VERSION + ' ' + navigator.userAgent.slice(0, 80));

// ---------- Renderer ----------
const canvas = $('#c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { document.querySelector('#lade').textContent = 'Dieses Gerät/dieser Browser hat 3D-Grafik (WebGL) abgeschaltet. Bitte auf iPhone/iPad in Safari öffnen.'; log('Kein WebGL'); throw e; }
const MOBIL = matchMedia('(pointer: coarse)').matches;
const DPR0 = Math.min(devicePixelRatio, MOBIL ? 1.4 : 2);   // v0.9.5: Handy max. 1,6 (Ziel ≥30 fps)
renderer.setPixelRatio(DPR0);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // Tonemapping macht der Abschluss-Shader
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
// v1.1: Gemini-Bilder (assets/ai → abgeleitet in assets/tex/ai_*): vor Tisch, Boden und Kulisse geladen
const AI = {}; const aiBereit = Promise.all(['ai_akanthus_h.png', 'ai_akanthus_col.jpg', 'ai_kulisse_k1.jpg', 'ai_parkett_diff.jpg', 'ai_teppich_diff.jpg', 'ai_parkett_nor.jpg', 'ai_parkett_rough.jpg', 'ai_teppich_nor.jpg', 'ai_teppich_rough.jpg'].map(n => new Promise(r => { const i = new Image(); i.onload = () => { AI[n.replace(/^ai_|\.\w+$/g, '')] = i; r(); }; i.onerror = () => r(); i.src = '../assets/tex/' + n; })));
function kulissenBild(ks, alt) {   // v1.1: Werkstatt Königsberg 1889 als gebogene Leinwand hinter der Uhr (im Bake unscharf, Farbe ans Licht angepasst)
  if (!AI.kulisse_k1) return false; const kt = new THREE.Texture(AI.kulisse_k1); kt.needsUpdate = true; kt.colorSpace = THREE.SRGBColorSpace; kt.wrapS = THREE.RepeatWrapping; kt.repeat.x = -1;
  const r = 12.2, th = 1.92, g = new THREE.CylinderGeometry(r, r, r * th * 768 / 1376, 48, 1, true, Math.PI - th / 2, th);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: kt, side: THREE.BackSide, color: alt ? 0x3c3e44 : 0x9a8268, fog: false })); m.position.y = 3.4; ks.add(m); return true; }
scene.background = new THREE.Color(0x020203);
scene.fog = new THREE.FogExp2(0x020203, 0.055);
const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 100);

// ---------- Umgebung für Spiegelungen (warme Lampe, kühles Fenster) ----------
function baueUmgebung() {
  const es = new THREE.Scene();
  const raum = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a0806, side: THREE.BackSide }));
  es.add(raum);
  const lampe = (c, i, w, h, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); es.add(m);
  };
  lampe(0xffc58a, 14, 6, 6, [-8, 12, 9]);   // Hauptlicht
  lampe(0x8ca6ff, 4, 4, 8, [10, 6, -8]);    // Randlicht
  lampe(0xffe0c0, 1.2, 30, 3, [0, -4, 14]); // Tischreflex
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(es, 0.02).texture; pm.dispose();
  return env;
}
scene.environment = baueUmgebung();
new RGBELoader().load('../assets/hdri/lythwood_lounge_1k.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); scene.fog = null; log('HDRI geladen'); });
// Kulisse v0.9.4: eigene Werkstatt-Geometrie (Werkbank, Regale mit Werkzeug/Uhrenteilen, Fenster, Balken),
// einmalig per CubeCamera in ein Panorama gebacken (1889 und heute), dann unscharf als Hintergrund → 0 Draw-Calls pro Bild extra
const KULISSE = { blur: .05, hell: 1 };
function baueKulisse(alt, hdr) {
  const ks = new THREE.Scene(); ks.background = new THREE.Color(alt ? 0x050403 : 0x080604);
  if (hdr) { ks.background = hdr; ks.backgroundIntensity = alt ? .1 : .24; }   // v0.9.5: HDRI-Werkstatt als Basis, eigene Geometrie davor
  const bild = kulissenBild(ks, alt);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mat = (c, r = .85, m = 0, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e[0], emissiveIntensity: e[1] } : {}) });
  const box = (w, h, d, x, y, z, m, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; ks.add(o); return o; };
  const putz = mat(alt ? 0x2a241e : 0x4a3e32, .95), balken = mat(alt ? 0x1c130c : 0x2e1f13, .9), brett = mat(alt ? 0x2a1d12 : 0x4a3220, .8);
  const messingK = mat(alt ? 0x5a4a30 : 0xb08a48, .35, 1), stahlK = mat(alt ? 0x3a2a20 : 0x5a5a5e, .45, alt ? .3 : .9), glasK = mat(0x203028, .1, 0);
  const tuch = mat(0x8a8274, 1);
  const B = -13, L = -13, R = 13, D = 9, F = -4;          // Rückwand, Seiten, Decke, Fußboden
  if (!hdr) box(40, 16, .3, 0, 2, B, putz); if (!hdr) { box(.3, 16, 40, L, 2, 0, putz); box(.3, 16, 40, R, 2, 0, putz); } box(40, .3, 40, 0, F, 0, mat(alt ? 0x18110b : 0x2a1c12, .9)); box(40, .3, 40, 0, D + .5, 0, putz);
  for (let i = -3; i <= 3; i++) box(.55, .7, 40, i * 4, D, 0, balken);               // Deckenbalken
  if (!bild) for (const x of [-9, 1, 9]) box(.6, 14, .6, x, 2, B + .4, balken);                 // Ständer
  if (!bild) box(40, .5, .5, 0, 6.6, B + .4, balken);                                             // Rähm
  // Fenster (Sprossen, Licht)
  const fx = -4.5, fy = 4.2;
  if (!hdr) {
  box(5.2, 4.6, .2, fx, fy, B + .25, mat(0x000000, 1, 0, alt ? [0x6a7480, 1.1] : [0xffe2b8, 4.2]));
  for (let i = -1; i <= 1; i++) box(.12, 4.6, .3, fx + i * 1.7, fy, B + .4, balken);
  for (let j = -1; j <= 1; j++) box(5.2, .12, .3, fx, fy + j * 1.5, B + .4, balken);
  box(5.6, .25, .7, fx, fy - 2.4, B + .5, brett);
  if (alt) for (let i = 0; i < 2; i++) box(2.4, 1.4, .05, fx + 1.2 - i * 2.5, fy + 1.3 - i * 2.9, B + .55, mat(0x1a1612, 1));  // vernagelte Bretter / blinde Scheiben
  }
  // Werkbank unter dem Fenster mit Schraubstock, Werkzeug, Uhrenteilen
  if (!bild) {
  box(9, .35, 2.2, fx + 1, -.6, B + 1.4, brett); for (const x of [-3.8, 3.8]) for (const z of [.5, 2.3]) box(.35, 3.2, .35, fx + 1 + x, -2.3, B + z, brett);
  box(.5, .5, .4, fx - 2.5, -.15, B + 2.2, stahlK); box(.9, .2, .2, fx - 2.5, -.1, B + 2.5, stahlK);
  for (let i = 0; i < 9; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(.12 + rnd() * .22, .05, 6, 18), messingK); g.position.set(fx - 1.5 + rnd() * 6, -.38, B + .8 + rnd() * 1.2); g.rotation.x = Math.PI / 2; ks.add(g); }
  for (let i = 0; i < 6; i++) box(.06, .06, .9 + rnd() * .5, fx + rnd() * 5, -.38, B + 1.5, stahlK, rnd() * 3);
  const lampeK = new THREE.Mesh(new THREE.SphereGeometry(.35, 16, 10), mat(0x000000, 1, 0, alt ? [0x000000, 0] : [0xffb060, 9])); lampeK.position.set(fx + 3.6, .3, B + 1.6); ks.add(lampeK);
  box(.12, 1.1, .12, fx + 3.6, -.2, B + 1.6, messingK);
  }
  // Regale links/rechts mit Kästchen, Gläsern, Rädern, Uhren (v0.9.5: zusätzlich gedreht vorn/hinten → Regale in jeder Blickrichtung)
  const n0 = ks.children.length;
  for (const [wx, dir] of [[L + .6, 1], [R - .6, -1]]) for (let r = 0; r < 4; r++) {
    const y = -.2 + r * 1.9; box(.9, .12, 9, wx, y, -5, brett);
    for (let k = 0; k < 7; k++) { const z = -9 + k * 1.2 + rnd() * .3, art = rnd();
      if (alt && rnd() < .35) { box(.85, .8, 1.3, wx, y + .45, z, tuch); continue; }   // abgedeckt
      if (art < .35) box(.6, .3 + rnd() * .5, .8, wx, y + .3, z, mat([0x3a2618, 0x2c1e14, 0x4a3420][k % 3], .8));
      else if (art < .6) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .55, 12), glasK); c.position.set(wx, y + .34, z); ks.add(c); }
      else if (art < .8) { const g = new THREE.Mesh(new THREE.TorusGeometry(.3, .07, 6, 20), messingK); g.position.set(wx, y + .38, z); g.rotation.y = Math.PI / 2; ks.add(g); }
      else { const u = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .1, 20), mat(alt ? 0x6a6258 : 0xe8dcc4, .6)); u.position.set(wx + dir * .1, y + .45, z); u.rotation.z = Math.PI / 2; ks.add(u); } } }
  { const neu = ks.children.slice(n0); for (const ry of bild ? [Math.PI / 2] : [Math.PI / 2, -Math.PI / 2]) { const g = new THREE.Group(); g.rotation.y = ry; for (const o of neu) g.add(o.clone()); ks.add(g); } }
  // Wanduhren an der Rückwand
  if (!hdr)
  for (let i = 0; i < 4; i++) { const u = new THREE.Mesh(new THREE.CylinderGeometry(.5 + i % 2 * .2, .5 + i % 2 * .2, .15, 24), mat(alt ? 0x5a5248 : 0xe6dac0, .6)); u.rotation.x = Math.PI / 2; u.position.set(2 + i * 1.9, 3.2 + (i % 2) * 1.4, B + .3); ks.add(u);
    box(.18, 1.6, .1, 2 + i * 1.9, 2.1 + (i % 2) * 1.4, B + .3, balken); }
  // Licht der Kulisse
  ks.add(new THREE.HemisphereLight(alt ? 0x404850 : 0x806048, 0x100a06, alt ? .9 : 1.5));
  const sonne = new THREE.SpotLight(alt ? 0x8090a0 : 0xffd8a8, alt ? 120 : 650, 40, .55, .8, 1.6); sonne.position.set(fx, fy + 1, B + 1); sonne.target.position.set(fx + 3, -2, 0); ks.add(sonne, sonne.target);
  if (!alt) { const pl = new THREE.PointLight(0xffa050, 60, 14, 2); pl.position.set(fx + 3.6, .9, B + 2.4); ks.add(pl); }
  const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType });
  const cc = new THREE.CubeCamera(.1, 80, rt); cc.position.set(0, 2.5, 0); cc.update(renderer, ks);
  ks.traverse(o => { o.geometry?.dispose(); });
  const pm = new THREE.PMREMGenerator(renderer); const tex = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose();   // einmal vorfiltern (sonst PMREM pro Bild)
  return tex;
}
const KUL = { neu: null, alt: null };
scene.backgroundBlurriness = KULISSE.blur; scene.backgroundIntensity = KULISSE.hell;
aiBereit.then(() => new RGBELoader().load('../assets/hdri/kulisse_werkstatt.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; KUL.neu = baueKulisse(false, t); KUL.alt = baueKulisse(true, t); t.dispose(); scene.background = KUL.alt; log('Kulisse gebacken (HDRI + Geometrie)'); },
  undefined, () => { KUL.neu = baueKulisse(false); KUL.alt = baueKulisse(true); scene.background = KUL.alt; log('Kulisse ohne HDRI gebacken'); }));

// ---------- Nachbearbeitung: HDR-Ziel, Bloom, ACES, Vignette, Korn ----------
const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
let rtMain, rtA, rtB;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const vs = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (fs, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); s.add(new THREE.Mesh(quadGeo, m)); return { m, s }; };
const pHell = pass(`uniform sampler2D t; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); gl_FragColor=vec4(c*smoothstep(6.0,12.0,l),1.); }`, { t: { value: null } });
const pBlur = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb*.227;
    c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;
    c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
const pEnde = pass(`uniform sampler2D t; uniform sampler2D b; uniform float zeit; uniform float belicht; uniform float verg; uniform float sepia; uniform vec2 res; uniform vec2 gq[4]; uniform float gStk; varying vec2 vUv;
  float kante(vec2 a, vec2 b, vec2 p){ vec2 e=b-a; return (e.x*(p.y-a.y)-e.y*(p.x-a.x))/max(length(e),1e-5); }
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 uv=vUv;
    // Glas vor dem Pendel: mundgeblasene Scheibe, leichte Brechung/Wellen (Fake-Refraktion im Bildraum)
    if(gStk>0.){ float d0=kante(gq[0],gq[1],uv), d1=kante(gq[1],gq[2],uv), d2=kante(gq[2],gq[3],uv), d3=kante(gq[3],gq[0],uv);
      float mi=min(min(d0,d1),min(d2,d3));
      if(mi>0.){ float lu=d3/(d3+d1), lv=d0/(d0+d2);
        vec2 w=vec2(sin(lv*6.5+sin(lu*3.1)*1.2)+.3*sin(lv*11.+lu*4.), sin(lu*5.5+sin(lv*2.7)*1.4)+.3*sin(lu*9.-lv*3.));
        float rnd=smoothstep(0.,.035,min(min(lu,1.-lu),min(lv,1.-lv))); uv+=(w*gStk + (vec2(lu,lv)-.5)*gStk*.8)*rnd; } }
    vec2 o=(uv-.5)*.0018;
    vec3 c=vec3(texture2D(t,uv+o).r,texture2D(t,uv).g,texture2D(t,uv-o).b);
    c+=texture2D(b,vUv).rgb*.10;
    c=aces(c*belicht);
    c=pow(c,vec3(1./2.2));
    float lu=dot(c,vec3(.299,.587,.114)); c=mix(c,vec3(lu)*vec3(1.12,.96,.74),clamp(verg*.3+sepia,0.,1.));
    float v=smoothstep(1.15,.25,length((vUv-.5)*vec2(res.x/res.y,1.)*.95));
    c*=mix(.25,1.,v);
    c+=(hash(vUv*res+zeit)-.5)*.035;
    gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, zeit: { value: 0 }, belicht: { value: 1.0 }, verg: { value: 0 }, sepia: { value: 0 }, res: { value: new THREE.Vector2() }, gq: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, gStk: { value: 0 } });

let skal = 1, langsam = 0, schnell = 0;   // dynamische Auflösung (0,55–1), angepasst nach fps
function groesse() {
  const w = innerWidth, h = innerHeight, DPR = DPR0 * skal;
  renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 36 : 25; if (w < h) camera.setViewOffset(w, h, 40, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();   // 12.12.: Bild weg vom Zeitrad
  rtMain?.dispose(); rtA?.dispose(); rtB?.dispose();
  rtMain = new THREE.WebGLRenderTarget(w * DPR, h * DPR, { ...rtOpt, samples: 4 });
  const bw = Math.max(1, (w * DPR) >> 2), bh = Math.max(1, (h * DPR) >> 2);
  rtA = new THREE.WebGLRenderTarget(bw, bh, rtOpt); rtB = new THREE.WebGLRenderTarget(bw, bh, rtOpt);
  pEnde.m.uniforms.res.value.set(w * DPR, h * DPR);
}
addEventListener('resize', groesse); groesse();

// ---------- Lichtkegel + Staub ----------
const kegelMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { zeit: { value: 0 }, staerke: { value: 0.06 } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float zeit; uniform float staerke; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ float rand=pow(abs(dot(vN,vV)),2.); float laengs=smoothstep(0.,.3,vUv.y)*smoothstep(1.,.55,vUv.y);
      float flimmer=1.;   // v13: kein Flimmern
      gl_FragColor=vec4(vec3(1.,.78,.5)*rand*laengs*staerke*flimmer,1.); }`
});
const LAMPE = new THREE.Vector3(-5, 10, 6), ZIELP = new THREE.Vector3(0, 0.4, 0);
const kegel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 3.0, LAMPE.distanceTo(ZIELP) * 1.1, 48, 1, true), kegelMat);
kegel.position.copy(LAMPE).lerp(ZIELP, .5); kegel.lookAt(ZIELP); kegel.rotateX(-Math.PI / 2);
scene.add(kegel);

function punktTextur() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#fff8'); gr.addColorStop(1, '#0000');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const STAUB = RM ? 60 : 220;
const staubGeo = new THREE.BufferGeometry();
const sp = new Float32Array(STAUB * 3), sv = new Float32Array(STAUB);
for (let i = 0; i < STAUB; i++) { sp[i * 3] = (Math.random() - .5) * 9; sp[i * 3 + 1] = Math.random() * 6; sp[i * 3 + 2] = (Math.random() - .5) * 9; sv[i] = Math.random(); }
staubGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
const staub = new THREE.Points(staubGeo, new THREE.PointsMaterial({ size: 0.02, map: punktTextur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0, opacity: 0.18 }));
scene.add(staub);

// Funken für die Öffnung
const FUNKEN = 50;
const fGeo = new THREE.BufferGeometry(); const fp = new Float32Array(FUNKEN * 3); const fv = [];
for (let i = 0; i < FUNKEN; i++) fv.push(new THREE.Vector3());
fGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
const funken = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.025, map: punktTextur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc070, opacity: 0 }));
scene.add(funken);

// Lichtschein aus dem Inneren
const scheinMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { a: { value: 0 }, zeit: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float a; uniform float zeit; varying vec2 vUv;
    void main(){ float x=abs(vUv.x-.5)*2.; float strahl=.6+.4*sin(vUv.x*40.+zeit*.7)*sin(vUv.x*17.-zeit*.4);
      float f=(1.-vUv.y)*(1.-x*x)*strahl; gl_FragColor=vec4(vec3(1.,.75,.4)*f*a*.12,1.); }`
});
const schein = new THREE.Group();
for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), scheinMat); m.position.y = 1.6 + 1.6; m.rotation.y = i * Math.PI / 2; schein.add(m); }
schein.visible = false; // flache Lichtstrahlen entfernt (unrealistisch)

// ---------- Ton: echte Aufnahmen (CC0/Public Domain, Quellen: assets/sound/QUELLEN.md) ----------
const SND = '../assets/sound/';
const TOENE = { holz: 'holz.wav', schublade: 'schublade.wav', schluessel: 'schluessel.wav', schloss: 'schloss.wav', feder: 'feder.wav', ratsche: 'ratsche.wav', knarren: 'knarren.wav', klopf: 'klopf.wav', tick: 'tick.wav', glocke: 'glocke.m4a', glocke_lang: 'glocke_lang.m4a', glocke_turm: 'glocke_turm.m4a', pendel: 'pendel.wav' };
let AC = null, master, sfxBus, musikBus; const PUF = {};
let musikAus = localStorage.getItem('uhrmacher_musik') === '0';
const MUSIK_LAUT = .16;
function tonStart() {
  // iOS: AudioContext erst in der ersten Berührung erzeugen und mit stillem Puffer entsperren
  if (AC) { AC.resume?.(); return; }
  AC = new (window.AudioContext || window.webkitAudioContext)();
  master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
  sfxBus = AC.createGain(); sfxBus.connect(master);
  musikBus = AC.createGain(); musikBus.gain.value = 0; musikBus.connect(master);
  const leer = AC.createBufferSource(); leer.buffer = AC.createBuffer(1, 1, 22050); leer.connect(AC.destination); leer.start(0); AC.resume?.();
  const lade = (f) => fetch(SND + f).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no)));
  for (const [n, f] of Object.entries(TOENE)) lade(f).then(p => { PUF[n] = p; if (n === 'tick') tickStart(); }).catch(() => log('Ton fehlt: ' + n));
  lade('musik.m4a').then(p => { const s = AC.createBufferSource(); s.buffer = p; s.loop = true; s.connect(musikBus); s.start(); musikStellen(true); }).catch(() => log('Musik fehlt'));
  document.addEventListener('visibilitychange', () => { if (!AC) return; document.hidden ? AC.suspend() : AC.resume(); });
}
function musikStellen(sanft) {
  if (!AC) return; const t = AC.currentTime, g = musikBus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(musikAus ? 0 : MUSIK_LAUT, t + (sanft ? 6 : .6));
}
// spielt eine Aufnahme sofort (exakt auf Anschlag: Dateien sind auf den Einsatz geschnitten)
function ton(n, laut = 1, rate = 1, verz = 0) {
  if (!AC || !PUF[n]) return; const s = AC.createBufferSource(); s.buffer = PUF[n]; s.playbackRate.value = rate;
  const g = AC.createGain(); g.gain.value = laut; s.connect(g).connect(sfxBus); s.start(AC.currentTime + verz);
}
function tickStart() { const s = AC.createBufferSource(); s.buffer = PUF.tick; s.loop = true; const g = AC.createGain(); g.gain.value = .07; s.connect(g).connect(sfxBus); s.start(); }

// ---------- Haptik (nur wo möglich) ----------
const vibr = ms => { try { navigator.vibrate?.(ms); } catch (e) { } };


const tl = new THREE.TextureLoader(); const A = '../assets/tex/';
const tx = (n, srgb) => { const t = tl.load(A + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const satz = n => ({ map: tx(n + '_diff', true), normalMap: tx(n + '_nor'), roughnessMap: tx(n + '_rough') });
const TX = { nuss: satz('ai_nussbaum'), holz: null, tisch: satz('ai_mahagoni'), leder: satz('brown_leather'), samt: satz('crepe_satin'), metall: satz('metal_plate') };
TX.holz = TX.nuss;   // v1.1: Gemini-Nussbaum (2k) + abgeleitete Normal-/Rauheitskarte, Tischplatte Mahagoni
const F = '../assets/flow/'; const fx = (n, srgb, rep) => { const t = tl.load(F + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const fsatz = (n, rep) => ({ map: fx(n, true, rep), normalMap: fx(n + '_nor', false, rep), roughnessMap: fx(n + '_rough', false, rep) });
for (const k of ['map', 'normalMap', 'roughnessMap']) TX.tisch[k].repeat.set(.4, .4);   // v1.1: Mahagoni-Pyramide groß statt Zebra-Streifen
const FL = { walnuss: fsatz('walnuss', 2), messing: fsatz('messing', 2) };
{ const ms = satz('ai_messing'); for (const k of ['map', 'normalMap', 'roughnessMap']) { ms[k].repeat.set(2, 2); FL.messing[k] = ms[k]; } }   // v1.1: Gemini-Messing mit abgeleiteten Karten
for (const k of ['map', 'normalMap', 'roughnessMap']) TX.samt[k].repeat.set(8, 8);
// Ahorn/Satinholz-Futter: feine, gerade Maserung (Canvas, prozedural)
function ahornTex() {
  const t = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#b98f62'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 1) { const v = Math.sin(x * .09) * .5 + Math.sin(x * .023 + 1.7) * .35 + Math.sin(x * .41) * .15;
      g.fillStyle = v > 0 ? `rgba(255,236,190,${v * .10})` : `rgba(110,60,20,${-v * .16})`; g.fillRect(x, 0, 1, h); }
    for (let k = 0; k < 260; k++) { const x = Math.random() * w, a = Math.random() * .22; g.strokeStyle = `rgba(95,52,18,${a})`; g.lineWidth = .6 + Math.random() * 1.4;
      g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * .004 + k) * 6 + Math.sin(y * .02 + k * 3) * 1.5, y); g.stroke(); }
    for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(80,40,10,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 6); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.4, 1.4); return t;
}
const AHORN = ahornTex();
const MATS = {
  A: () => new THREE.MeshPhysicalMaterial({ map: AHORN, color: 0x98806a, roughness: .46, clearcoat: .35, clearcoatRoughness: .28, envMapIntensity: .35, normalMap: TX.holz.normalMap, normalScale: new THREE.Vector2(.08, .08) }),
  H: () => patina(new THREE.MeshPhysicalMaterial({ ...TX.nuss, color: 0xa8826a, roughness: 1, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .32, normalScale: new THREE.Vector2(.45, .45) }), 'H'),
  L: () => new THREE.MeshPhysicalMaterial({ ...TX.leder, color: 0x7a3a28, roughness: 1, sheen: .4, sheenColor: 0x553322, envMapIntensity: .4 }),
  S: () => new THREE.MeshPhysicalMaterial({ ...TX.samt, color: 0x3a0710, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: .45, sheenColor: 0xa8404e, envMapIntensity: .06, normalScale: new THREE.Vector2(.9, .9) }),
  M: () => patina(new THREE.MeshPhysicalMaterial({ normalMap: FL.messing.normalMap, roughnessMap: FL.messing.roughnessMap, color: 0x86704c, metalness: 1, roughness: .4, envMapIntensity: .85, normalScale: new THREE.Vector2(.25, .25) }), 'M'),
  E: () => patina(new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: .68, metalness: .55, envMapIntensity: .45 }), 'E'),   // geschwärzter Stahl, warm statt graugrün
  T: () => new THREE.MeshPhysicalMaterial({ ...TX.tisch, color: new THREE.Color(0xffe2cc).multiplyScalar(1.4), roughness: 1, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .045 }),
};

// Patina/Kantenabrieb aus der gebackenen Karte: Rot = AO (Schmutz in Fugen), Grün = Kanten (Pointiness) → abgegriffen, heller, glatter
const ALT_U = { value: 0 };
function patina(m, art) {
  const P = { H: ['vec3(.5,.42,.36)', '.7', 'vec3(1.5,1.38,1.25)', '.5', '.62', '.25'], M: ['vec3(.36,.36,.24)', '.85', 'vec3(1.3,1.2,1.0)', '.7', '.16', '.55'], E: ['vec3(.6,.4,.3)', '.5', 'vec3(3.,2.8,2.6)', '.6', '.3', '.2'] }[art];
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_AOMAP
  vec2 pk = texture2D(aoMap, vAoMapUv).rg; float kante = smoothstep(.2, .85, pk.g), spalt = 1. - smoothstep(.3, .92, pk.r);
  diffuseColor.rgb *= mix(vec3(1.), ${P[0]}, spalt * ${P[1]});
  diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * ${P[2]}, vec3(1.)), kante * ${P[3]});
#endif`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#ifdef USE_AOMAP
  { vec2 pk2 = texture2D(aoMap, vAoMapUv).rg; roughnessFactor = mix(roughnessFactor, ${P[4]}, smoothstep(.2, .85, pk2.g) * .6);
    roughnessFactor = mix(roughnessFactor, 1., (1. - smoothstep(.3, .92, pk2.r)) * ${P[5]}); }
#endif
#ifdef USE_COLOR
  roughnessFactor = clamp(roughnessFactor * (.72 + .6 * fract(vColor.r * 97.3 + vColor.b * 31.1)), .18, 1.);
#endif`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // Alterung „heute“: Staub auf nach oben weisenden Flächen und in Fugen, Messing mit Grünspan in Vertiefungen
  float stb = 0.;
  { vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float oben = smoothstep(.15, .85, dot(normal, upV));
    float fl = 1.;
#ifdef USE_AOMAP
    vec2 q = vAoMapUv * 180.; vec2 i0 = floor(q), f0 = fract(q); f0 = f0 * f0 * (3. - 2. * f0);
    float h00 = fract(sin(dot(i0, vec2(12.9898, 78.233))) * 43758.5), h10 = fract(sin(dot(i0 + vec2(1, 0), vec2(12.9898, 78.233))) * 43758.5);
    float h01 = fract(sin(dot(i0 + vec2(0, 1), vec2(12.9898, 78.233))) * 43758.5), h11 = fract(sin(dot(i0 + vec2(1, 1), vec2(12.9898, 78.233))) * 43758.5);
    fl = .45 + .55 * mix(mix(h00, h10, f0.x), mix(h01, h11, f0.x), f0.y);
    float fuge = 1. - smoothstep(.3, .9, texture2D(aoMap, vAoMapUv).r);
#else
    float fuge = 0.;
#endif
    float grob = 1.;
#ifdef USE_AOMAP
    { vec2 g2 = vAoMapUv * 22.; vec2 j0 = floor(g2), j1 = fract(g2); j1 = j1 * j1 * (3. - 2. * j1);
      float a0 = fract(sin(dot(j0, vec2(41.3, 289.1))) * 17351.7), a1 = fract(sin(dot(j0 + vec2(1, 0), vec2(41.3, 289.1))) * 17351.7);
      float b0 = fract(sin(dot(j0 + vec2(0, 1), vec2(41.3, 289.1))) * 17351.7), b1 = fract(sin(dot(j0 + vec2(1, 1), vec2(41.3, 289.1))) * 17351.7);
      float n2 = mix(mix(a0, a1, j1.x), mix(b0, b1, j1.x), j1.y);
      float wisch = smoothstep(.55, .75, n2) * (.7 + .3 * sin(vAoMapUv.x * 520. + vAoMapUv.y * 170. + n2 * 60.));   // Wischspuren / Fingerstriche
      grob = (.55 + .7 * n2) * (1. - .55 * clamp(wisch, 0., 1.)); }
#endif
    stb = uAlt * clamp(oben * fl * grob * ${art === 'M' ? '.45' : '.6'} + fuge * .5, 0., 1.);
    ${art === 'H' ? `#ifdef USE_MAP
    { vec2 m = vMapUv * vec2(70., 2.5); float c = floor(m.x), r = fract(sin(c * 91.7) * 4375.3), seg = fract(sin(dot(vec2(c, floor(m.y)), vec2(7.1, 113.3))) * 9137.1);
      float x0 = .5 + .3 * sin(vMapUv.y * 9. + r * 40.), d = abs(fract(m.x) - x0);
      float riss = (r > .78 && seg > .55) ? (1. - smoothstep(.0, .06 + .05 * sin(fract(m.y) * 3.14), d)) * sin(fract(m.y) * 3.1416) : 0.;
      diffuseColor.rgb *= 1. - uAlt * riss * .75; roughnessFactor = mix(roughnessFactor, 1., uAlt * riss); }
#endif` : ''}
    ${art === 'M' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.23,.17), uAlt * clamp(fuge * .75 + (1. - fl) * .25, 0., 1.));' : ''}
    ${art === 'E' ? '{ float rost = uAlt * smoothstep(.3, .75, fl * grob * .85 + fuge * .6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.12,.045), rost * .85); roughnessFactor = mix(roughnessFactor, 1., rost); metalnessFactor *= 1. - rost; }' : ''}
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46, .42, .37), stb * .85);
    roughnessFactor = mix(roughnessFactor, 1., stb); }
`).replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
  material.clearcoat *= 1. - min(1., stb * 1.4 + uAlt * .35);
#endif
`);
    sh.uniforms.uAlt = ALT_U; sh.fragmentShader = 'uniform float uAlt;\n' + sh.fragmentShader;
  };
  m.customProgramCacheKey = () => 'patina' + art; return m;
}
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const lampe = new THREE.SpotLight(0xffc285, 260, 30, .42, .75, 2);
lampe.position.set(-5, 10, 6); lampe.target.position.set(0, 1.8, 0); lampe.castShadow = true;
lampe.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); lampe.shadow.bias = -.0004; lampe.shadow.normalBias = .02; lampe.shadow.radius = 3; lampe.shadow.camera.near = 4; lampe.shadow.camera.far = 22;
scene.add(lampe, lampe.target);
const rand = new THREE.DirectionalLight(0xb0a090, .3); rand.position.set(6, 4, -6); scene.add(rand);
scene.add(new THREE.HemisphereLight(0x302820, 0x050403, .12));
const fuell = new THREE.DirectionalLight(0xffd8b0, .22); fuell.position.set(5, 2.5, 7); scene.add(fuell);
// Kontaktschatten: weicher dunkler Fleck direkt unter dem Sockel
{ const t = canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, w * .18, w / 2, h / 2, w * .5); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.55, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const ks = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.7), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, opacity: .8 }));
  ks.rotation.x = -Math.PI / 2; ks.position.y = .004; ks.renderOrder = 1; ks.raycast = () => { }; scene.add(ks); }
// Warmes Licht im Inneren (Pendelfenster, Räderwerk): Tiefe statt schwarzer Höhle, ohne Schatten (billig)
const innenL = new THREE.PointLight(0xffa860, .06, 1.9, 2); innenL.position.set(-.15, 2.0, .25); scene.add(innenL);
const werkL = new THREE.PointLight(0xffb878, .14, 1.6, 2); werkL.position.set(.35, 1.75, 0); scene.add(werkL);
// Streiflicht von links oben für Messing-Glanzlichter
const glanz = new THREE.DirectionalLight(0xfff0d8, .14); glanz.position.set(-4, 6, 5); scene.add(glanz);

// ---------- Kamera-Steuerung ----------
const blick = { yaw: -0.4, pitch: 0.2, dist: 19, zYaw: -0.4, zPitch: 0.14, zDist: 19, vy: 0, vp: 0 };
const ziel = new THREE.Vector3(0, 1.6, 0);
let gyro = { x: 0, y: 0, bx: null, by: null };
const zeiger = new Map(); let ziehen = false, startXY = null, pinch0 = 0, nachPinch = false, letzteBew = 0, drehRef = 0;

// v1.5: Zoom zielt auf die Finger/den Mauszeiger, zwei Finger verschieben den Ausschnitt
const HEIM = ziel.clone(), zielZ = ziel.clone(); let mitte0 = null;
function verschiebe(px, py) {
  const w = 2 * blick.zDist * 1 * Math.tan(camera.fov * Math.PI / 360) / innerHeight / camera.zoom, m = camera.matrixWorld.elements;
  zielZ.x += (m[0] * px - m[4] * py) * w; zielZ.y += (m[1] * px - m[5] * py) * w; zielZ.z += (m[2] * px - m[6] * py) * w;
  zielZ.x = THREE.MathUtils.clamp(zielZ.x, -2.2, 2.2); zielZ.y = THREE.MathUtils.clamp(zielZ.y, -.6, 3.8); zielZ.z = THREE.MathUtils.clamp(zielZ.z, -1.6, 1.6);
}
function zoomAuf(mx, my, faktor) {
  const d0 = blick.zDist, d1 = THREE.MathUtils.clamp(d0 * faktor, 4.2, 24);
  if (d1 < d0) verschiebe((mx - innerWidth / 2) * (1 - d1 / d0), (my - innerHeight / 2) * (1 - d1 / d0));
  else if (d1 > d0) zielZ.lerp(HEIM, Math.min(1, (d1 - d0) / (24 * .8 - d0 > .1 ? 24 * .8 - d0 : .1)));   // beim Herauszoomen zurück zur Mitte
  blick.zDist = d1;
}
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY }); startXY = { x: e.clientX, y: e.clientY, t: performance.now() }; ziehen = false; if (zeiger.size === 1) nachPinch = false;
  if (zeiger.size === 1) knaufGreifen(e.clientX, e.clientY); else knaufLoslassen();
  if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); mitte0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; } });
canvas.addEventListener('pointermove', e => {
  if (!zeiger.has(e.pointerId)) return; const alt = zeiger.get(e.pointerId); const dx = e.clientX - alt.x, dy = e.clientY - alt.y;
  zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (zeiger.size === 2) { nachPinch = true; blick.vy = blick.vp = 0; const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (mitte0) verschiebe(mitte0.x - mx, mitte0.y - my); zoomAuf(mx, my, pinch0 / d); pinch0 = d; mitte0 = { x: mx, y: my }; ziehen = true; return; }
  if (knaufZug) { knaufZiehen(e.clientX, e.clientY); return; }
  if (Math.hypot(e.clientX - startXY.x, e.clientY - startXY.y) > 8) ziehen = true;
  if (ziehen && !nachPinch) { drehRef = drehRef || blick.zDist; const f = THREE.MathUtils.clamp(blick.zDist / drehRef, .35, 1); const ry = -dx * .006 * f, rp = dy * .004 * f; blick.zYaw += ry; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + rp, -.1, 1.3); blick.vy = ry * .4; blick.vp = rp * .4; letzteBew = performance.now(); }
});
const hoch = e => { zeiger.delete(e.pointerId); if (performance.now() - letzteBew > 90) blick.vy = blick.vp = 0; const kz = knaufZug; knaufLoslassen(); if (kz && kz.n > 0) return; if (!ziehen && startXY && zeiger.size === 0) tippen(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', hoch); canvas.addEventListener('pointercancel', e => { zeiger.delete(e.pointerId); knaufLoslassen(); });
canvas.addEventListener('wheel', e => { zoomAuf(e.clientX, e.clientY, 1 + e.deltaY * .001); }, { passive: true });
function gyroAn() { return; // v1.4: Neigen abgeschaltet (Nutzerwunsch)

  const an = () => addEventListener('deviceorientation', e => { if (e.beta == null) return; if (gyro.bx == null) { gyro.bx = e.gamma; gyro.by = e.beta; }
    gyro.x = THREE.MathUtils.clamp((e.gamma - gyro.bx) / 30, -1, 1); gyro.y = THREE.MathUtils.clamp((e.beta - gyro.by) / 30, -1, 1); });
  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && an()).catch(() => { });
  else an();
}


function baueFeder() {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ ...FL.messing, color: 0xf0d8a8, metalness: 1, roughness: 1 });
  const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.bezierCurveTo(.09, .02, .1, .1, 0, .09); fl.bezierCurveTo(-.1, .1, -.09, .02, 0, 0);
  const flu = new THREE.Mesh(new THREE.ExtrudeGeometry(fl, { depth: .012, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2 }), m); flu.position.y = .07; g.add(flu);
  const sch = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .12, 16), m); sch.position.y = .01; g.add(sch);
  const pts = []; for (let k = 0; k < 110; k++) { const a = k * .3, r = .006 + k * .00042; pts.push(new THREE.Vector3(Math.cos(a) * r, -.115 + Math.sin(a) * r, .008)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .0025, 6), new THREE.MeshPhysicalMaterial({ color: 0x5a6070, metalness: 1, roughness: .3 })));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.name = 'feder'; } }); return g;
}

// ---------- Animationen ----------
const tweens = [];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const federn = t => 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);
// schwer: langsames Losbrechen, Schwung, kleines Nachfedern am Anschlag (ohne Federn bei reduced-motion)
const schwer = RM ? ease : t => { const a = t < .7 ? Math.pow(t / .7, 2.4) * 1.02 : 1.02 - .02 * Math.cos((t - .7) / .3 * Math.PI * 1.5) * (1 - (t - .7) / .3); return t >= 1 ? 1 : Math.min(a, 1.03); };
function tween(dauer, fn, e = ease, nach) { return new Promise(r => tweens.push({ t0: performance.now(), dauer: dauer * 1000, fn, e, r: () => { nach?.(); r(); } })); }
const warte = s => new Promise(r => setTimeout(r, s * 1000));
let scheinA = 0, funkAktiv = 0;
function funkenStart() {
  for (let i = 0; i < FUNKEN; i++) { fp[i * 3] = (Math.random() - .5) * .8; fp[i * 3 + 1] = 2.4; fp[i * 3 + 2] = .5 + (Math.random() - .5) * .4; fv[i].set((Math.random() - .5) * .6, 1 + Math.random() * 2.2, (Math.random() - .5) * .6); }
  funkAktiv = 1;
}


// ================= Kapitel 1: Werkstatt Königsberg – Turmuhr-Modell =================
// Überdreh-Zähler (gemeinsam mit kern.js, K2/K3): localStorage uhrmacher_ueberdreht
const ueberdreht = wo => { const n = +(localStorage.getItem('uhrmacher_ueberdreht') || 0) + 1; localStorage.setItem('uhrmacher_ueberdreht', String(n)); log('Überdreht (' + wo + '), gesamt ' + n); return n; };
const teile = {};
const SPEICHER = 'uhrmacher_k1_v1';
const S0 = { arret: false, kerbe: 0, pendel: false, tuer: false, rad: false, rast: 0, dreh: 0, eingabe: [], fach: false, inv: [], kurbelDrin: false, zeiger: 4, brief: false, offen: false, fertig: false, zeit: 0, hinweis: 0, spielzeit: 0, geloest: [] };
const S = Object.assign({}, S0, JSON.parse(localStorage.getItem(SPEICHER) || localStorage.getItem(SPEICHER + '_b') || '{}'));
const speichern = () => { localStorage.setItem(SPEICHER, JSON.stringify(S)); localStorage.setItem(SPEICHER + '_b', JSON.stringify(S)); };
const geloest = (k, txt) => { if (!S.geloest.includes(k)) { S.geloest.push(k); log('Gelöst ' + k + ' nach ' + Math.round(S.spielzeit) + ' s'); } if (txt) melde(txt); };
const KERBEN = [1.55, 1.4, 1.25, 1.1], KERBE_OK = 2, PERIODE = [1.0, 1.25, 1.6, 1.95];
const SCHLOSS = [[1, 3], [-1, 7], [1, 5]];      // Richtung, Raste (0–9)
const ZIEL_ZEIT = 15;                            // Viertelstunden ab 12 Uhr: 3:45
const pastOK = () => S.zeit > .8;

// v0.9.5: Tisch-Unterbau (Zarge mit Profil und geschnitzten Rosetten, gedrechselte Balusterbeine, Kreuzsteg, Dielenboden mit Kontaktschatten).
// Alles eine Geometrie + ein Material (Holz des Tischs, Vertexfarben für Schnitztiefe/Schatten) → 1 Draw-Call, wirft keinen Schatten.
function canvasBild(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// v0.9.8: Schnitz-Atlas für die Tischzarge: Höhenfeld (Akanthus-Ranke mit Voluten, gelappten Blättern, Perlstab) → Normalen- und AO-Karte
function schnitzAtlas() {
  const W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh); const F = 256;                       // oben 0..255 = Fries, unten flach (schwarz = Grund)
  g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, W, F);
  const blatt = (x, y, len, ang, brt) => { g.save(); g.translate(x, y); g.rotate(ang);
    for (let k = 0; k < 5; k++) { const t = k / 4, px = len * t, br = brt * Math.sin(Math.PI * (.15 + .85 * t)) * (1 - .25 * t);   // Lappen
      for (const sd of [-1, 1]) { const gr = g.createRadialGradient(px, sd * br * .5, 0, px, sd * br * .5, br * .75); gr.addColorStop(0, '#e8e8e8'); gr.addColorStop(.7, '#9a9a9a'); gr.addColorStop(1, 'rgba(90,90,90,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(px, sd * br * .5, len * .16, br * .62, sd * .5, 0, 7); g.fill(); } }
    g.strokeStyle = '#5a5a5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -brt * .1, len, 0); g.stroke();      // Mittelrippe (Kerbe)
    g.lineWidth = 1.5; for (let k = 1; k < 5; k++) for (const sd of [-1, 1]) { const px = len * k / 5; g.beginPath(); g.moveTo(px, 0); g.lineTo(px + len * .1, sd * brt * .55); g.stroke(); }   // Adern
    g.restore(); };
  const volute = (x, y, r, dir) => { g.lineCap = 'round'; for (let a = 0; a < 9; a += .05) { const rr = r * Math.exp(-a * .18), px = x + dir * Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      g.fillStyle = `rgb(${200 - a * 6},${200 - a * 6},${200 - a * 6})`; g.beginPath(); g.arc(px, py, Math.max(2, 9 * Math.exp(-a * .15)), 0, 7); g.fill(); } };
  // Ranke: zwei volle Wellen über die Breite (nahtlos)
  for (let x = -40; x < W + 40; x += 2) { const y = F * .55 + Math.sin(x / W * Math.PI * 4) * F * .2; g.fillStyle = '#c8c8c8'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  for (let i = 0; i < 4; i++) { const x0 = i * W / 4 + W / 8, up = i % 2 ? 1 : -1, y = F * .55 - up * F * .2;
    volute(x0, y + up * F * .12, F * .17, up); blatt(x0 - W * .02, y, W * .12, up * -.5, F * .14); blatt(x0 + W * .02, y, W * .1, Math.PI + up * .6, F * .11);
    blatt(x0 + W * .09, F * .55, W * .07, up * .9, F * .08); }
  for (let x = 6; x < W; x += 16) { const gr = g.createRadialGradient(x, 12, 0, x, 12, 7); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#555'); g.fillStyle = gr; g.beginPath(); g.arc(x, 12, 6, 0, 7); g.fill();   // Perlstab oben
    g.fillStyle = gr; g.beginPath(); g.arc(x + 8, F - 12, 5, 0, 7); g.fill(); }
  g.fillStyle = '#6a6a6a'; g.fillRect(0, 22, W, 3); g.fillRect(0, F - 25, W, 3);
  if (AI.akanthus_h) { g.drawImage(AI.akanthus_h, 0, 0, W, F); }   // v1.1: Höhenfeld aus dem Gemini-Akanthus (passt zur Farbkarte)
  g.filter = 'blur(1.5px)'; g.drawImage(c, 0, 0); g.filter = 'none';
  const src = g.getImageData(0, 0, W, Hh).data, nI = g.createImageData(W, Hh), aI = g.createImageData(W, Hh), n = nI.data, ao = aI.data, h = (x, y) => src[(((y + Hh) % Hh) * W + ((x + W) % W)) * 4] / 255;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4;
    if (y >= F) { n[i] = 128; n[i + 1] = 128; n[i + 2] = 255; n[i + 3] = 255; ao[i] = ao[i + 1] = ao[i + 2] = ao[i + 3] = 255; continue; }
    const dx = (h(x + 1, y) - h(x - 1, y)) * 6, dy = (h(x, Math.min(F - 1, y + 1)) - h(x, Math.max(0, y - 1))) * 6, l = Math.hypot(dx, dy, 1);
    n[i] = 128 - dx / l * 127; n[i + 1] = 128 + dy / l * 127; n[i + 2] = 128 + 127 / l; n[i + 3] = 255;
    const v = h(x, y), um = (h(x - 4, y) + h(x + 4, y) + h(x, Math.max(0, y - 4)) + h(x, Math.min(F - 1, y + 4))) / 4; const a = 255 * Math.min(1, .45 + .75 * v - Math.max(0, um - v) * 1.5); ao[i] = ao[i + 1] = ao[i + 2] = a; ao[i + 3] = 255; }
  const tex = d2 => { const cc = document.createElement('canvas'); cc.width = W; cc.height = Hh; cc.getContext('2d').putImageData(d2, 0, 0); const t = new THREE.CanvasTexture(cc); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.channel = 1; t.anisotropy = 8; return t; };
  const hoehe = (u, v) => { const x = Math.floor(((u % 1) + 1) % 1 * W), y = Math.floor((1 - Math.min(1, Math.max(.5, v))) * Hh); return src[(Math.min(F - 1, y) * W + x) * 4] / 255; };
  let farbe = null; if (AI.akanthus_col) { const cc = document.createElement('canvas'); cc.width = W; cc.height = Hh; const g2 = cc.getContext('2d'); g2.fillStyle = '#808080'; g2.fillRect(0, 0, W, Hh); g2.drawImage(AI.akanthus_col, 0, 0, W, F); farbe = new THREE.CanvasTexture(cc); farbe.wrapS = THREE.RepeatWrapping; farbe.colorSpace = THREE.NoColorSpace; farbe.channel = 1; farbe.anisotropy = 8; }
  return { normal: tex(nI), ao: tex(aI), hoehe, farbe };
}
function tischUnterbau(b, holz) {
  const w = b.max.x - b.min.x, d = b.max.z - b.min.z, y0 = b.min.y, H = w * .46, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
  // v0.9.8: alle Teile tragen uv1 (Schnitz-Atlas: obere Hälfte Akanthus-Fries, untere Hälfte flach) → Normalen-/AO-Karte über Kanal 1
  const geos = [], add = (g, c = 1, uv1 = null) => { if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(c), 3));
    const u1 = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const q = uv1 ? uv1(g, i) : null; u1[i * 2] = q ? q[0] : .02; u1[i * 2 + 1] = q ? q[1] : .1; } g.setAttribute('uv1', new THREE.BufferAttribute(u1, 2)); geos.push(g); return g; };
  const B = (sx, sy, sz, x, y, z, c = 1, uv1) => add(new THREE.BoxGeometry(sx, sy, sz).translate(cx + x, y, cz + z), c, uv1);
  const ins = w * .045, ax = w / 2 - ins, az = d / 2 - ins, zh = w * .085, t = w * .018, lr = w * .042; const SA = schnitzAtlas();
  const yo = y0 - w * .012, yu = yo - zh, per = zh * 4;   // Zarge oben/unten, Fries-Periode
  // Fries-UV nur auf den Außenflächen der Zarge (Normale zeigt nach außen), sonst flach
  const fries = achse => (g, i) => { const nr = g.attributes.normal, p = g.attributes.position; const nx = nr.getX(i), nz = nr.getZ(i);
    if (achse === 'z' ? Math.abs(nz) < .9 : Math.abs(nx) < .9) return null; const along = achse === 'z' ? p.getX(i) - cx : p.getZ(i) - cz;
    return [(along + 50 * per) / per, .5 + .5 * THREE.MathUtils.clamp((p.getY(i) - yu) / zh, 0, 1)]; };
  // Kehl-/Karniesprofile als Extrusion entlang jeder Seite
  const profil = (pts, y, aussen, c) => { const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a * w, b * w)));
    for (const [rot, len, off] of [[-Math.PI / 2, 2 * ax + 2 * pts[1][0] * w, az], [Math.PI / 2, 2 * ax + 2 * pts[1][0] * w, az], [0, 2 * az + 2 * pts[1][0] * w, ax], [Math.PI, 2 * az + 2 * pts[1][0] * w, ax]]) {
      const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -len / 2); g.translate(off + aussen, y, 0); g.rotateY(rot); g.translate(cx, 0, cz); add(g, c); } };
  B(w * .985, w * .012, d * .985, 0, y0 - w * .006, 0, .82);                                                  // Platten-Unterleiste
  profil([[0, 0], [.014, 0], [.017, -.002], [.016, -.005], [.011, -.007], [.008, -.009], [.006, -.012], [0, -.012]], yo + w * .001, t / 2, .8);   // Karnies unter der Platte
  profil([[0, 0], [.004, 0], [.007, -.002], [.007, -.005], [.004, -.007], [.006, -.009], [0, -.011]], yu + w * .0005, t / 2, .72);              // Perlstab + Kehle unten
  for (const s of [-1, 1]) { B(2 * ax, zh, t, 0, yo - zh / 2, s * az, .95, fries('z')); B(t, zh, 2 * az, s * ax, yo - zh / 2, 0, .95, fries('x')); }
  // v0.9.9: Schnitz-Relief als echte Geometrie (Raster aus dem Höhenfeld verschoben), wirkt im Streiflicht und an der Silhouette plastisch
  const relief = (len, ry, off, along0) => { const nx = Math.round(len / per * 64), ny = 12, g = new THREE.PlaneGeometry(len, zh * .86, nx, ny), p = g.attributes.position, tief = t * .55;
    const u1 = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const lx = p.getX(i), ly = p.getY(i), u = (lx * along0 + 50 * per) / per, v = .5 + .5 * ((ly + zh * .43) / (zh * .86) * .86 + .07);
      const rand = Math.min(1, (zh * .43 - Math.abs(ly)) / (zh * .05), (len / 2 - Math.abs(lx)) / (zh * .05)); p.setZ(i, Math.max(0, SA.hoehe(u, v) - .2) * tief * Math.max(0, rand)); u1[i * 2] = u; u1[i * 2 + 1] = v; }
    g.computeVertexNormals(); g.translate(0, 0, t / 2 + .0005); g.translate(0, 0, off); g.rotateY(ry); g.translate(cx, yo - zh / 2, cz);
    const n0 = add(g, .95); const q = n0.attributes.uv1, pp = n0.attributes.position;   // uv1 neu aus Position (nach toNonIndexed)
    for (let i = 0; i < pp.count; i++) { const wx = pp.getX(i) - cx, wz = pp.getZ(i) - cz, along = Math.abs(Math.sin(ry)) > .5 ? wz * (ry > 0 ? -1 : 1) : wx * (Math.cos(ry) > 0 ? 1 : -1);
      q.setXY(i, (along * (Math.cos(ry) > 0 || ry > 0 ? 1 : 1) + 50 * per) / per, .5 + .5 * ((pp.getY(i) - yu) / zh)); } };
  relief(2 * ax - lr * 2.2, 0, az, 1); relief(2 * ax - lr * 2.2, Math.PI, az, 1); relief(2 * az - lr * 2.2, Math.PI / 2, ax, 1); relief(2 * az - lr * 2.2, -Math.PI / 2, ax, 1);
  // Schürze: geschweifter Mittelbogen mit hängender Knospe (vorn/hinten)
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); const bw = ax * .7, bh = zh * .55; sh.moveTo(-bw, 0); sh.bezierCurveTo(-bw * .6, -bh * .2, -bw * .35, -bh, 0, -bh); sh.bezierCurveTo(bw * .35, -bh, bw * .6, -bh * .2, bw, 0); sh.lineTo(-bw, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: t * .8, bevelEnabled: true, bevelThickness: t * .12, bevelSize: t * .12, bevelSegments: 2, curveSegments: 16 }); g.translate(cx, yu, cz + s * az - t * .4); add(g, .88);
    const k = new THREE.LatheGeometry([[0, 0], [.5, .1], [.75, .35], [.6, .6], [.3, .8], [.38, .9], [0, 1]].map(([r, y]) => new THREE.Vector2(r * t * 1.1, -y * zh * .45)), 16); k.translate(cx, yu - bh * .95, cz + s * az); add(k, .85); }
  // gedrechselte Beine: Eckklotz mit Rosette, Kapitell, Vase mit Kanneluren-Wülsten, Ringe, Birne, Ballenfuß
  const P = [[1, 1], [1, .975], [.72, .968], [.86, .955], [.86, .945], [.6, .935], [.5, .9], [.58, .87], [.48, .84], [.66, .8], [.84, .74], [.9, .68], [.86, .6], [.7, .54], [.5, .5], [.58, .48], [.62, .465], [.48, .45], [.36, .4], [.32, .3], [.36, .22], [.46, .19], [.52, .17], [.42, .155], [.5, .12], [.66, .085], [.62, .05], [.52, .03], [.56, .012], [.5, 0], [0, 0]];
  const lh = H - zh - w * .012;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * ax, z = sz * az;
    B(lr * 2.1, zh, lr * 2.1, x, yo - zh / 2, z, .92);
    for (const [fx, fz] of [[sx, 0], [0, sz]]) { const R0 = zh * .32, r = new THREE.RingGeometry(R0 * .02, R0, 40, 8), rp = r.attributes.position;   // v1.0: geschnitzte Blüte (8 Blätter mit Mittelrippe, Knopf, Perlrand)
      for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), q = Math.hypot(x, y) / R0, th = Math.atan2(y, x), wv = .5 + .5 * Math.cos(th * 8);
        let hgt = q < .24 ? .95 * Math.sqrt(1 - (q / .24) ** 2) + .25 : Math.pow(wv, 1.6) * Math.sin(Math.PI * Math.min(1, (q - .2) / .7)) * (.75 - .25 * q) * (1 - .25 * Math.exp(-Math.pow((wv - 1) * 30, 2)));
        if (q > .88) hgt = .22 * Math.sin(Math.PI * (q - .88) / .12) * (.6 + .4 * Math.cos(th * 40));
        rp.setZ(i, Math.max(0, hgt) * t * .7); }
      r.computeVertexNormals(); if (fx) r.rotateY(fx > 0 ? Math.PI / 2 : -Math.PI / 2); else if (fz < 0) r.rotateY(Math.PI); r.translate(cx + x + fx * lr * 1.05, yo - zh / 2, cz + z + fz * lr * 1.05); add(r, .8); }   // Eck-Rosetten
    const lg = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r * lr, y * lh)).reverse(), 32); lg.translate(cx + x, y0 - H, cz + z); add(lg, 1);
  }
  // Kreuzsteg mit Mittelvase
  const ys = y0 - H * .82;
  for (const s of [-1, 1]) B(t * 1.3, t * 1.3, 2 * az, s * ax, ys, 0, .85);
  B(2 * ax, t * 1.3, t * 1.3, 0, ys, 0, .85);
  { const v = new THREE.LatheGeometry([[0, 0], [.5, 0], [.8, .25], [.5, .55], [.3, .7], [.45, .85], [0, 1]].map(([r, y]) => new THREE.Vector2(r * lr * 1.4, y * H * .14)), 20); v.translate(cx, ys, cz); add(v, .9); }
  // v0.9.6: eigener Dielenboden (Eiche, Fugen, Nägel) mit Perserteppich unter dem Tisch; Kontaktschatten als Vertexfarbe
  // v1.2: Boden in Weltkoordinaten gezeichnet; UV verzerrt (Mitte mit Teppich bekommt 70 % der Textur → scharf), Parkett außen; Normal- + Rauheitskarte im selben Layout
  let bodenR0 = 0; const bodenAch = (FG, S) => { const a = .27 / bodenR0, b = .23 / (FG / 2 - bodenR0); return [[a * S, .5 * S, -bodenR0, bodenR0], [b * S, S * (.5 + a * bodenR0 - b * bodenR0), bodenR0, FG / 2], [b * S, S * (.5 - a * bodenR0 + b * bodenR0), -FG / 2, -bodenR0]]; };
  const bodenZeichne = (g, S, art, FG = 60) => {
    const hx = w * 1.55 / 2, hz = d * 1.7 / 2; if (!bodenR0) { const st = FG / 36; bodenR0 = Math.ceil(Math.max(hx, hz) * 1.15 / st) * st; }
    const bild = n => AI[n + (art === 'diff' ? '_diff' : art === 'nor' ? '_nor' : '_rough')], flach = art === 'nor' ? '#8080ff' : null;
    const F = (c, rauh) => art === 'diff' ? c : art === 'nor' ? '#8080ff' : `rgb(${rauh},${rauh},${rauh})`;
    const kachel = (img, x0, z0, x1, z1, k) => { if (!img) return; for (let z = Math.floor(z0 / k) * k; z < z1; z += k) for (let x = Math.floor(x0 / k) * k; x < x1; x += k) g.drawImage(img, x, z, k * 1.002, k * 1.002); };
    const A = bodenAch(FG, S);
    for (const [sx, ox, x0, x1] of A) for (const [sz, oz, z0, z1] of A) { g.save(); g.setTransform(sx, 0, 0, sz, ox, oz); g.beginPath(); g.rect(x0, z0, x1 - x0, z1 - z0); g.clip();
      kachel(bild('parkett'), x0, z0, x1, z1, FG / 9); if (art === 'diff') { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f0c090'; g.fillRect(x0, z0, x1 - x0, z1 - z0); g.globalCompositeOperation = 'source-over'; }   // v1.3: größeres, warmes Fischgrät
      if (x0 === -bodenR0 && z0 === -bodenR0) {   // Teppich (nur Mittelfeld)
        const px = 1 / sx; g.save(); g.beginPath(); g.rect(-hx, -hz, 2 * hx, 2 * hz); g.clip(); kachel(bild('teppich'), -hx, -hz, hx, hz, Math.min(hx, hz) / 1.6); g.restore();
        const band = (q, f, c, r) => { const ix = 2 * hx * q, iz = 2 * hz * q, fw = 2 * hx * f, fz = 2 * hz * f; g.fillStyle = F(c, r); g.fillRect(-hx + ix, -hz + iz, 2 * hx - 2 * ix, fz); g.fillRect(-hx + ix, hz - iz - fz, 2 * hx - 2 * ix, fz); g.fillRect(-hx + ix, -hz + iz, fw, 2 * hz - 2 * iz); g.fillRect(hx - ix - fw, -hz + iz, fw, 2 * hz - 2 * iz); };
        band(0, .012, '#2a1410', 235); band(.02, .012, '#c8a060', 215); band(.04, .06, 'rgba(30,42,58,.93)', 240); band(.1, .01, '#c8a060', 215);
        if (art === 'diff') { g.fillStyle = '#c89a50'; const st = 2 * hx / 40; for (let x = -hx + 2 * hx * .05; x < hx - 2 * hx * .05; x += st) for (const z of [-hz + 2 * hz * .07, hz - 2 * hz * .07]) { g.beginPath(); g.arc(x, z, st * .26, 0, 7); g.fill(); } }
        // Medaillon: 16-zackiger Stern, Blütenkranz, Mitte; Eckzwickel
        const mr = Math.min(hx, hz) * .42, stern = (r0, r1, n) => { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.283, r = k % 2 ? r1 : r0; g.lineTo(Math.cos(a) * r * hx / hz * .9, Math.sin(a) * r); } g.closePath(); g.fill(); };
        g.fillStyle = F('#c8a060', 215); stern(mr * 1.06, mr * .88, 16); g.fillStyle = F('#1e2a3a', 240); stern(mr, mr * .82, 16); g.fillStyle = F('#7a2a1c', 240); stern(mr * .62, mr * .5, 8);
        g.fillStyle = F('#c8a060', 215); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.beginPath(); g.ellipse(Math.cos(a) * mr * .72 * hx / hz * .9, Math.sin(a) * mr * .72, mr * .2, mr * .07, a, 0, 7); g.fill(); }
        g.fillStyle = F('#e0c890', 210); g.beginPath(); g.arc(0, 0, mr * .14, 0, 7); g.fill(); g.fillStyle = F('#1e2a3a', 240); g.beginPath(); g.arc(0, 0, mr * .07, 0, 7); g.fill();
        for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const ex = qx * hx * .86, ez = qz * hz * .86 * .97; g.fillStyle = F('#1e2a3a', 240); g.beginPath(); g.moveTo(qx * hx * .9, qz * hz * .88); g.lineTo(qx * hx * .9 - qx * mr * .9, qz * hz * .88); g.lineTo(qx * hx * .9, qz * hz * .88 - qz * mr * .9); g.fill(); g.fillStyle = F('#c8a060', 215); g.beginPath(); g.arc(ex, ez, mr * .1, 0, 7); g.fill(); }
        if (art === 'diff') { g.strokeStyle = 'rgba(220,200,160,.7)'; g.lineWidth = 1.5 * px; for (let x = -hx; x < hx; x += 4 * px) { g.beginPath(); g.moveTo(x, -hz); g.lineTo(x, -hz - 10 * px); g.moveTo(x, hz); g.lineTo(x, hz + 10 * px); g.stroke(); } } }
      g.restore(); }
  };
  const bodenAI = (g, S) => bodenZeichne(g, S, 'diff');
  const bodenUV = (fl, FG) => { if (!bodenR0) return; const p = fl.attributes.position, uv = fl.attributes.uv, a = .27 / bodenR0, b = .23 / (FG / 2 - bodenR0), gg = t => Math.sign(t) * (Math.abs(t) <= bodenR0 ? a * Math.abs(t) : a * bodenR0 + b * (Math.abs(t) - bodenR0));
    for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + gg(p.getX(i)), .5 - gg(p.getZ(i))); uv.needsUpdate = true; };
  const bodenMat = tx => { const m = new THREE.MeshStandardMaterial({ map: tx, vertexColors: true, transparent: true, roughness: .78, envMapIntensity: .25 });
    if (bodenR0 && AI.parkett_nor) { const n = canvasBild(1024, 1024, (g, S) => bodenZeichne(g, S, 'nor')), r = canvasBild(1024, 1024, (g, S) => bodenZeichne(g, S, 'rough')); n.colorSpace = r.colorSpace = THREE.NoColorSpace; m.normalMap = n; m.normalScale = new THREE.Vector2(.45, .45); m.roughnessMap = r; m.roughness = 1; }
    return m; };
  const FG = 60, tx = canvasBild(2048, 2048, (g, S) => { if (AI.parkett_diff) return bodenAI(g, S); const pl = S / 50; let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 50; i++) { let x0 = 0; while (x0 < S) { const len = S * (.12 + r() * .2), h = 22 + r() * 16, l = 30 + r() * 12; g.fillStyle = `hsl(${h},${32 + r() * 14}%,${l}%)`; g.fillRect(x0, i * pl, len, pl);
        for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(40,22,10,${.08 + r() * .12})`; g.lineWidth = 1; g.beginPath(); const yy = i * pl + r() * pl; g.moveTo(x0, yy); g.bezierCurveTo(x0 + len * .3, yy + (r() - .5) * 8, x0 + len * .7, yy + (r() - .5) * 8, x0 + len, yy); g.stroke(); }
        g.fillStyle = 'rgba(15,8,4,.8)'; g.fillRect(x0, i * pl, 2, pl); g.fillStyle = 'rgba(20,12,6,.9)'; g.fillRect(x0 + 6, i * pl + 6, 3, 3); g.fillRect(x0 + 6, i * pl + pl - 9, 3, 3); x0 += len; }
      g.fillStyle = 'rgba(10,5,2,.85)'; g.fillRect(0, i * pl, S, 2); }
    const rw = S * (w * 1.55) / FG, rd = S * (d * 1.7) / FG, rx = S / 2 - rw / 2, ry = S / 2 - rd / 2;   // Teppich
    // v0.9.8: Perserteppich mit Feld-Rautenmuster, dreifacher Bordüre, Blüten-Medaillon, Eckzwickeln, Fransen
    g.fillStyle = '#5c1a14'; g.fillRect(rx, ry, rw, rd);
    const ru = Math.max(6, rw / 46); g.globalAlpha = .55; for (let yy = ry; yy < ry + rd; yy += ru * 2) for (let xx = rx + ((yy - ry) / (ru * 2) % 2) * ru; xx < rx + rw; xx += ru * 2) { g.fillStyle = '#7a2a1c'; g.beginPath(); g.moveTo(xx, yy - ru * .7); g.lineTo(xx + ru * .7, yy); g.lineTo(xx, yy + ru * .7); g.lineTo(xx - ru * .7, yy); g.fill(); } g.globalAlpha = 1;
    const band = (k, f, col, b2) => { const ix = rw * k, iy = rd * k; g.fillStyle = col; g.fillRect(rx + ix, ry + iy, rw - 2 * ix, rd * f); g.fillRect(rx + ix, ry + rd - iy - rd * f, rw - 2 * ix, rd * f); g.fillRect(rx + ix, ry + iy, rw * f, rd - 2 * iy); g.fillRect(rx + rw - ix - rw * f, ry + iy, rw * f, rd - 2 * iy);
      if (b2) { g.fillStyle = b2; const st = Math.max(8, rw / 40); for (let xx = rx + ix + st; xx < rx + rw - ix - st; xx += st) for (const yy of [ry + iy + rd * f / 2, ry + rd - iy - rd * f / 2]) { g.beginPath(); g.arc(xx, yy, st * .28, 0, 7); g.fill(); g.fillRect(xx - st * .5, yy - 1, st, 2); }
        for (let yy = ry + iy + st; yy < ry + rd - iy - st; yy += st) for (const xx of [rx + ix + rw * f / 2, rx + rw - ix - rw * f / 2]) { g.beginPath(); g.arc(xx, yy, st * .28, 0, 7); g.fill(); } } };
    band(.02, .015, '#c8a060'); band(.04, .07, '#1e2a3a', '#c89a50'); band(.115, .012, '#c8a060'); band(.135, .035, '#7a3420', '#d8b878');
    const mx = S / 2, my = S / 2, mr = Math.min(rw, rd) * .2;
    g.fillStyle = '#1e2a3a'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r = k % 2 ? mr * .82 : mr; g.lineTo(mx + Math.cos(a) * r * rw / rd * .9, my + Math.sin(a) * r); } g.fill();
    g.fillStyle = '#c8a060'; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.beginPath(); g.ellipse(mx + Math.cos(a) * mr * .45, my + Math.sin(a) * mr * .45, mr * .22, mr * .09, a, 0, 7); g.fill(); }
    g.fillStyle = '#7a2a1c'; g.beginPath(); g.arc(mx, my, mr * .2, 0, 7); g.fill(); g.fillStyle = '#e0c890'; g.beginPath(); g.arc(mx, my, mr * .08, 0, 7); g.fill();
    for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const ex = rx + rw * (.17 + qx * .66), ey = ry + rd * (.17 + qy * .66); g.fillStyle = '#1e2a3a'; g.beginPath(); g.arc(ex, ey, mr * .45, 0, 7); g.fill(); g.fillStyle = '#c8a060'; g.beginPath(); g.arc(ex, ey, mr * .18, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(220,200,160,.7)'; g.lineWidth = 1.5; for (let x = rx; x < rx + rw; x += 4) { g.beginPath(); g.moveTo(x, ry); g.lineTo(x, ry - 10); g.moveTo(x, ry + rd); g.lineTo(x, ry + rd + 10); g.stroke(); } });
  const fl = new THREE.PlaneGeometry(FG, FG, 36, 36); fl.rotateX(-Math.PI / 2); bodenUV(fl, FG); fl.translate(cx, y0 - H, cz);
  { const p = fl.attributes.position, col = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) - cx, z = p.getZ(i) - cz; let k = 1;
      const unter = Math.max(Math.abs(x) / (w * .62), Math.abs(z) / (d * .62)); k *= .6 + .4 * Math.min(1, Math.max(0, unter - .55) * 2.2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const q = Math.hypot(x - sx * ax, z - sz * az) / (lr * 3); k *= 1 - .6 * Math.exp(-q * q); }
      k *= .25 + .75 * Math.exp(-Math.hypot(x, z) / 14); const rr = Math.hypot(x, z), al = 1 - THREE.MathUtils.smoothstep(rr, FG * .22, FG * .42); col.set([k * .55, k * .55, k * .55, al], i * 4); }
    fl.setAttribute('color', new THREE.BufferAttribute(col, 4)); }
  const boden = new THREE.Mesh(fl, bodenMat(tx)); boden.receiveShadow = true; boden.raycast = () => { }; boden.name = 'boden';
  const m = holz.clone(); m.vertexColors = true; m.clearcoat = 0; m.normalMap = SA.normal; m.normalScale = new THREE.Vector2(1.3, 1.3); m.aoMap = SA.ao; m.aoMapIntensity = 1;
  { const N = TX.nuss || TX.holz; m.map = N.map; m.roughnessMap = null; m.roughness = .66; m.envMapIntensity = .18; m.color.set(0xf4c8a4); }   // v1.2: Zarge/Beine Nussbaum wie Korpus; grau-türkis kam von der Lounge-Umgebung im Glanz (Rauheitskarte .32–.62 + envMap .3)
  if (SA.farbe) { m.userData.ak = { value: SA.farbe }; const alt0 = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { alt0 && alt0.call(m, sh, r); sh.uniforms.akFarbe = m.userData.ak;   // v1.1: Gemini-Akanthus als Schnitzfarbe auf dem Relief
    sh.vertexShader = sh.vertexShader.replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\nvarying vec2 vAk;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvAk = uv1;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nuniform sampler2D akFarbe; varying vec2 vAk;'.replace('uniform sampler2D akFarbe; varying vec2 vAk;', '') + '\n diffuseColor.rgb *= mix(vec3(1.0), texture2D(akFarbe, vAk).rgb * 2.0, step(.5, vAk.y) * .85);').replace('#include <common>', '#include <common>\nuniform sampler2D akFarbe; varying vec2 vAk;'); };
    m.customProgramCacheKey = () => 'tischAk'; }
  const me = new THREE.Mesh(mergeGeometries(geos), m); me.castShadow = false; me.receiveShadow = true; me.raycast = () => { }; me.name = 'tisch_unterbau';
  const gr = new THREE.Group(); gr.add(me, boden); return gr;
}
new GLTFLoader().load(new URLSearchParams(location.search).get('glb') || 'turmuhr.glb', g => aiBereit.then(() => {
  const root = g.scene;
  root.traverse(o => {
    if (o.name) teile[o.name] = o;
    if (!o.isMesh) return;
    const ao = o.material.map; const typ = o.name.startsWith('H_') && o.name.includes('_fut') ? 'A' : (o.name[0] in MATS && o.name[1] === '_') ? o.name[0] : 'H';
    const m = MATS[typ]();
    if (ao && o.geometry.attributes.uv1) { ao.channel = 1; ao.colorSpace = THREE.NoColorSpace; m.aoMap = ao; m.aoMapIntensity = 1; }
    if (typ === 'H' && o.geometry.attributes.color) { m.vertexColors = true; m.userData.var = true; }   // Farb-/Glanzvariation je Bauteil
    o.material = m; o.castShadow = typ !== 'T'; o.receiveShadow = true;
  });
  scene.add(root); root.updateMatrixWorld(true);
  if (teile.T_tisch) { const t = teile.T_tisch, kb = new THREE.Box3().setFromObject(teile.H_korpus || root), tb = new THREE.Box3().setFromObject(t);   // Platte auf Tischmaß, Kante + Beine sichtbar
    const kw = kb.max.x - kb.min.x, kd = kb.max.z - kb.min.z; t.scale.x *= Math.min(1, kw * 2.0 / (tb.max.x - tb.min.x)); t.scale.z *= Math.min(1, Math.max(kd * 2.6, kw * 1.5) / (tb.max.z - tb.min.z)); t.updateMatrixWorld(true);
    scene.add(tischUnterbau(new THREE.Box3().setFromObject(t), t.material)); }
  aufbauen(); $('#lade').textContent = ''; $('#start').disabled = false; log('Turmuhr geladen');
}), p => { if (p.total) $('#lade').textContent = 'lade Turmuhr … ' + Math.round(p.loaded / p.total * 100) + ' %'; }, e => { $('#lade').textContent = 'Fehler beim Laden'; log('Ladefehler ' + e); });

// ---------- Canvas-Texturen ----------
function blattTex(alt) {   // Zifferblatt: Feueremaille, Guilloche-Mitte, römische Ziffern, Minutenkreis; heute vergilbt, Haarrisse, Abplatzer
  const W = 1536, C = W / 2, k = W / 1024;
  return canvasTex(W, W, (g, w) => {
    let z = 7; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;   // fester Zufall: beide Zeiten deckungsgleich
    const gr = g.createRadialGradient(C, C * .92, 40 * k, C, C, 540 * k);
    if (alt) { gr.addColorStop(0, '#e2d3ac'); gr.addColorStop(.7, '#cdb88a'); gr.addColorStop(1, '#8c7448'); } else { gr.addColorStop(0, '#fffcf2'); gr.addColorStop(.75, '#f4ecd8'); gr.addColorStop(1, '#d8cba8'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${alt ? '90,70,30' : '150,130,90'},${rnd() * .035})`; g.fillRect(rnd() * w, rnd() * w, 1.5, 1.5); }
    g.save(); g.translate(C, C);
    // Guilloche: feine Sonnenstrahlen + Wellenringe in der Mitte
    g.strokeStyle = alt ? 'rgba(80,60,25,.16)' : 'rgba(120,100,60,.14)'; g.lineWidth = 1.2 * k;
    for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 40 * k, Math.sin(a) * 40 * k); g.lineTo(Math.cos(a) * 250 * k, Math.sin(a) * 250 * k); g.stroke(); }
    for (let r = 60; r < 250; r += 14) { g.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * Math.PI * 2, rr = (r + Math.sin(a * 24) * 3) * k; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
    const ink = alt ? '#2a1d0e' : '#14100a'; g.strokeStyle = ink; g.fillStyle = ink;
    const kreis = (r, lw) => { g.lineWidth = lw * k; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); };
    kreis(486, 5); kreis(474, 1.6); kreis(452, 1.6); kreis(338, 2.4); kreis(330, 1); kreis(256, 1.4);
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, s5 = i % 5 === 0; g.lineWidth = (s5 ? 5 : 2) * k;
      g.beginPath(); g.moveTo(Math.sin(a) * 452 * k, -Math.cos(a) * 452 * k); g.lineTo(Math.sin(a) * (s5 ? 474 : 466) * k, -Math.cos(a) * (s5 ? 474 : 466) * k); g.stroke();
      if (s5) { g.beginPath(); g.arc(Math.sin(a) * 463 * k, -Math.cos(a) * 463 * k, 5 * k, 0, 7); g.fill(); } }
    // Minutenzahlen außen
    g.font = `italic ${22 * k}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.rotate(a); g.fillText(String(i * 5), 0, -500 * k); g.restore(); }
    // Römische Ziffern (Serifen-Antiqua, leicht verlängert)
    const ZI = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    g.font = `${84 * k}px "Times New Roman", Georgia, serif`;
    ZI.forEach((t, i) => { const a = i / 12 * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -394 * k); g.scale(.82, 1.12); g.fillText(t, 0, 0); g.restore(); });
    // Ornament: Lilien an den Vierteln, Ranken zwischen den Ziffern
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -342 * k);
      g.beginPath(); g.arc(0, 0, 4 * k, 0, 7); g.fill(); g.lineWidth = 1.6 * k;
      g.beginPath(); g.moveTo(-26 * k, 6 * k); g.quadraticCurveTo(-12 * k, -14 * k, 0, 0); g.quadraticCurveTo(12 * k, -14 * k, 26 * k, 6 * k); g.stroke(); g.restore(); }
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.translate(0, -296 * k);
      g.beginPath(); g.moveTo(0, -22 * k); g.bezierCurveTo(10 * k, -10 * k, 10 * k, 4 * k, 0, 14 * k); g.bezierCurveTo(-10 * k, 4 * k, -10 * k, -10 * k, 0, -22 * k); g.fill();
      g.beginPath(); g.moveTo(-4 * k, 6 * k); g.bezierCurveTo(-20 * k, -2 * k, -24 * k, -16 * k, -14 * k, -20 * k); g.moveTo(4 * k, 6 * k); g.bezierCurveTo(20 * k, -2 * k, 24 * k, -16 * k, 14 * k, -20 * k); g.lineWidth = 3 * k; g.stroke(); g.restore(); }
    // Signatur in Kartusche
    g.lineWidth = 1.4 * k; g.beginPath(); g.ellipse(0, -150 * k, 120 * k, 52 * k, 0, 0, 7); g.stroke();
    g.font = `italic ${40 * k}px Georgia`; g.fillText('A. Korbach', 0, -160 * k); g.font = `italic ${22 * k}px Georgia`; g.fillText('Königsberg i. Pr.', 0, -124 * k);
    g.font = `${18 * k}px Georgia`; g.fillText('· 1889 ·', 0, 170 * k);
    g.restore();
    if (alt) {   // Haarrisse (Craquelé), Sprünge, Abplatzer mit dunklem Grund, Rostfahne
      g.strokeStyle = 'rgba(60,40,15,.22)'; g.lineWidth = 1;
      for (let i = 0; i < 140; i++) { let x = rnd() * w, y = rnd() * w; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rnd() - .5) * 60; y += (rnd() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(35,22,8,.8)'; g.lineWidth = 2.6;
      for (const [x, y, n] of [[1050, 390, 8], [450, 1080, 7], [840, 840, 4]]) { g.beginPath(); g.moveTo(x, y); let px = x, py = y;
        for (let i = 0; i < n; i++) { px += (rnd() - .5) * 190; py += (rnd() - .3) * 150; g.lineTo(px, py); } g.stroke(); }
      for (const [x, y, r] of [[1180, 980, 26], [300, 520, 18], [760, 1330, 14], [1290, 640, 10]]) { g.fillStyle = 'rgba(40,30,22,.85)'; g.beginPath();
        for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (.6 + rnd() * .6); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
        g.strokeStyle = 'rgba(255,245,220,.35)'; g.lineWidth = 1.5; g.stroke(); }
      for (let i = 0; i < 1300; i++) { g.fillStyle = `rgba(60,40,15,${rnd() * .12})`; g.beginPath(); g.arc(rnd() * w, rnd() * w, rnd() * 4, 0, 7); g.fill(); }
      const rg = g.createRadialGradient(500, 450, 5, 500, 520, 200); rg.addColorStop(0, 'rgba(110,60,20,.5)'); rg.addColorStop(1, 'rgba(110,60,20,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w);
      const rg2 = g.createLinearGradient(0, 0, 0, w); rg2.addColorStop(0, 'rgba(70,50,20,.0)'); rg2.addColorStop(1, 'rgba(70,50,20,.25)'); g.fillStyle = rg2; g.fillRect(0, 0, w, w);
    }
  });
}
// Zeiger: gebläuter Stahl, Stundenzeiger mit Pik-Spitze, Minutenzeiger Breguet mit Mond, beide mit Gegengewicht-Ring
function zeigerGeo(l, b, art) {
  const s = new THREE.Shape(); const L = l;
  s.moveTo(-b * .35, -L * .22); s.lineTo(-b * .2, -L * .05); s.lineTo(-b * .3, L * .02);
  if (art === 'pik') { s.lineTo(-b * .22, L * .55); s.bezierCurveTo(-b * 1.6, L * .6, -b * 1.5, L * .82, -b * .1, L * .86); s.lineTo(0, L); s.lineTo(b * .1, L * .86); s.bezierCurveTo(b * 1.5, L * .82, b * 1.6, L * .6, b * .22, L * .55); }
  else { s.lineTo(-b * .16, L * .8); s.lineTo(-b * .45, L * .86); s.lineTo(0, L); s.lineTo(b * .45, L * .86); s.lineTo(b * .16, L * .8); }
  s.lineTo(b * .3, L * .02); s.lineTo(b * .2, -L * .05); s.lineTo(b * .35, -L * .22); s.closePath();
  if (art === 'pik') { const h1 = new THREE.Path(); h1.absarc(0, L * .7, b * .45, 0, Math.PI * 2, false); s.holes.push(h1); }
  const h2 = new THREE.Path(); h2.absarc(0, -L * .15, b * .18, 0, Math.PI * 2, false); s.holes.push(h2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .0012, bevelSize: .0012, bevelSegments: 2, curveSegments: 16 });
  const ring = new THREE.TorusGeometry(b * .5, b * .12, 6, 24); ring.translate(0, -L * .17, .002);
  const nab = new THREE.CylinderGeometry(b * .5, b * .5, .006, 20); nab.rotateX(Math.PI / 2); nab.translate(0, 0, .002);
  const mond = new THREE.TorusGeometry(b * .62, b * .14, 6, 28); mond.translate(0, L * .68, .002);   // Breguet-Mond
  const extra = art === 'pik' ? [] : [mond];
  for (const x of [geo, ring, nab, ...extra]) { x.deleteAttribute('uv'); x.deleteAttribute('normal'); }
  const m = mergeGeometries([geo, ring, nab, ...extra].map(x => x.index ? x.toNonIndexed() : x)); m.computeVertexNormals(); return m;
}
// Inschrift am Glockenstuhl: zwei Hälften. Jede Zeit zeigt nur jeden zweiten Buchstaben (Regel 3)
const INSCHRIFT = 'DAS PENDEL HÄNGT IN DER DRITTEN KERBE VON OBEN';   // 18.12.: Zählrichtung steht jetzt auf der Inschrift (KERBE_OK = 2 = dritte von oben)
function inschriftTex(teil) {
  const t = canvasTex(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.font = '600 ' + Math.round(80 * Math.min(1, 37 / INSCHRIFT.length)) + 'px Didot, "Bodoni 72", Georgia, serif';   g.textAlign = 'center'; g.textBaseline = 'middle';   // 18.12.: längerer Text → Schrift im gleichen Verhältnis zum Buchstabenabstand
    const n = INSCHRIFT.length, dx = (w - 120) / n;
    for (let i = 0; i < n; i++) { if (i % 2 !== teil) continue; const c = INSCHRIFT[i]; if (c === ' ') continue;
      if (teil === 0) { const gr = g.createLinearGradient(0, h * .3, 0, h * .7); gr.addColorStop(0, '#f6e2a4'); gr.addColorStop(.5, '#c99a48'); gr.addColorStop(1, '#8a6428'); g.fillStyle = gr; g.shadowColor = 'rgba(20,8,0,.85)'; g.shadowBlur = 3; g.shadowOffsetY = 3; }      // 1889: frische Vergoldung
      else { g.fillStyle = 'rgba(226,212,180,.9)'; g.shadowColor = '#000'; g.shadowBlur = 6; }                                       // heute: dunkel eingeschlagene Reste
      g.fillText(c, 60 + dx * (i + .5), h / 2); }
  });
  return t;
}
const BRIEF_ALT = 'Vater,\n\n        …  Zeiger  …\n                    …\n   … das Werk läuft …\n\n            … Glocke …\n\n                            — Ilse';
document.head.insertAdjacentHTML('beforeend', '<style>#brief .blatt{display:grid;width:min(440px,78vw)}#brief .alt,#brief .frisch{grid-area:1/1;position:static}@media (max-width:500px){#brief .blatt{font-size:17px;padding:26px 22px;width:calc(100vw - 96px);margin-right:44px}}</style>');   // Brief: beide Texte in einer Zelle, Blatt wächst mit (Hochformat schnitt Unterschrift ab)
const BRIEF_NEU = 'Vater,\n\nDu hast die Zeiger auf drei Viertel vier gestellt, als ich durch die Feder ging. Stell sie wieder so, wenn das Werk läuft, dann schlägt die Glocke für mich.\n\nIch höre Dich. Ich bin nicht fort.\n\n— Ilse, 3. März 1889';

// ---------- Bewegliche Teile aufbauen ----------
let lade, pendel, gewicht, hebel, tuer, knopf, glocke, rad1, rad3, radHeil, radBruch, radAblage, blatt, blattPivot, zeigerH, zeigerM, loch, kurbel, kurbelLade, brief, knauf, federchen, zifferHeute, ziffer1889, zettel, figur, glas, inschrift = [], blattAltMat, ablageMat;
const zeitMats = [];
function messing(c = 0xe0c8a0) { return new THREE.MeshPhysicalMaterial({ normalMap: FL.messing.normalMap, roughnessMap: FL.messing.roughnessMap, normalScale: new THREE.Vector2(.25, .25), color: new THREE.Color(c).multiply(new THREE.Color(0x9c8258)), metalness: 1, roughness: .34, envMapIntensity: .75 }); }
function aufbauen() {
  pendel = teile.E_pendel; gewicht = teile.M_gewicht; hebel = teile.M_hebel; tuer = teile.H_tuer; knopf = teile.M_tuerknopf; glocke = teile.M_glocke;
  rad1 = teile.M_rad1; rad3 = teile.M_rad3; radHeil = teile.M_rad_heil; radBruch = teile.M_rad_bruch; radAblage = teile.M_rad_ablage;
  pendel.attach(gewicht);
  ablageMat = radAblage.material.clone(); ablageMat.transparent = true; radAblage.material = ablageMat;
  // Schublade
  lade = new THREE.Group(); scene.add(lade);
  for (const n of ['H_lade', 'H_lade_fut', 'S_lade', 'M_lade']) if (teile[n]) lade.attach(teile[n]);
  // Federschloss: Rändelknauf mit Strichmarke + sichtbare Rastfeder
  knauf = new THREE.Group(); knauf.position.set(0, .37, .885); lade.add(knauf);
  { const kn = new THREE.Mesh(knaufGeo(), messingPatina()); kn.rotation.x = Math.PI / 2; kn.name = 'knauf'; kn.castShadow = true; knauf.add(kn);
    const ros = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.074, 0], [.076, .003], [.072, .007], [.064, .009], [.06, .012], [0, .012]].map(p => new THREE.Vector2(...p)), 48), messingPatina(.7));
    ros.rotation.x = Math.PI / 2; ros.position.set(0, .37, .862); ros.name = 'knauf'; lade.add(ros); }
  const marke = new THREE.Mesh(new THREE.BoxGeometry(.01, .045, .006), new THREE.MeshStandardMaterial({ color: 0x1a1008, roughness: .6 })); marke.position.set(0, .03, .058); marke.name = 'knauf'; knauf.add(marke);

  // v1.5 Spur zum Federschloss: Ziffernring 0–9 um den Knauf (heute 3/7/5 blank gegriffen) + Anselms Zettel (nur 1889)
  { const ring = (heute) => canvasTex(512, 512, (g, w) => { const c = w / 2; g.clearRect(0, 0, w, w);
      const pl = g.createRadialGradient(c * .7, c * .6, 20, c, c, 250); pl.addColorStop(0, heute ? '#a88c55' : '#f2d58e'); pl.addColorStop(1, heute ? '#6e592f' : '#b88c42'); g.fillStyle = pl; g.beginPath(); g.arc(c, c, 252, 0, 7); g.fill();
      g.strokeStyle = '#3a2808'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 240, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(c, c, 148, 0, 7); g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 74px Georgia';
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = c + Math.sin(a) * 194, y = c - Math.cos(a) * 194; const blank = heute && (i === 3 || i === 7 || i === 5);
        if (blank) { g.fillStyle = '#fff0bc'; g.beginPath(); g.arc(x, y, 45, 0, 7); g.fill(); }
        g.fillStyle = heute && !blank ? '#4a3818' : '#241604'; g.fillText(String(i), x, y + 3); } });
    zifferHeute = new THREE.Mesh(new THREE.PlaneGeometry(.29, .29), new THREE.MeshStandardMaterial({ map: ring(true), transparent: true, roughness: .35, metalness: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    ziffer1889 = new THREE.Mesh(new THREE.PlaneGeometry(.29, .29), new THREE.MeshStandardMaterial({ map: ring(false), transparent: true, roughness: .3, metalness: .5, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
    for (const m of [zifferHeute, ziffer1889]) { m.position.set(0, .37, .8735); m.name = 'ziffern'; m.renderOrder = 2; lade.add(m); }
    const zt = canvasTex(512, 400, (g, w, h) => { g.fillStyle = '#e9dcb8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(120,90,40,' + Math.random() * .06 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.strokeStyle = 'rgba(140,110,60,.25)'; for (let y = 70; y < h; y += 46) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke(); }
      g.fillStyle = '#2a1a0a'; g.font = 'italic 34px Georgia'; ['Für Ilse, falls ich fort bin:', 'Wie die Uhr – zurück – wie die Uhr.', 'Erst die kleinste Zahl,', 'dann die größte, dann die übrige.', 'Welche, wissen Deine Finger.', '                         — Vater'].forEach((t, i) => g.fillText(t, 26, 58 + i * 46));
      g.fillStyle = '#7a1c12'; g.beginPath(); g.arc(w / 2, 16, 9, 0, 7); g.fill(); });
    zettel = new THREE.Mesh(new THREE.PlaneGeometry(.25, .195), new THREE.MeshStandardMaterial({ map: zt, emissiveMap: zt, emissive: 0xffffff, emissiveIntensity: .45, roughness: .9, transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    zettel.position.set(-.29, .37, .877); zettel.rotation.z = .07; zettel.name = 'zettel'; zettel.renderOrder = 3; lade.add(zettel); }
  { const gs = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const q = new THREE.BoxGeometry(.005, .014, .004); q.rotateZ(-a); q.translate(Math.sin(a) * .088, .37 + Math.cos(a) * .088, .874); gs.push(q); }
    lade.add(new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ color: 0x2a1c0c }))); }   // v0.9.4: 10 Rastmarken = 1 Draw-Call
  knauf.rotation.z = -S.dreh / 10 * Math.PI * 2;
  { const pts = []; for (let k = 0; k <= 80; k++) { const a = k * .5, r = .022; pts.push(new THREE.Vector3(Math.cos(a) * r, -.06 + k * .0015, Math.sin(a) * r)); }
    federchen = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .0035, 6), new THREE.MeshPhysicalMaterial({ color: 0x6a7080, metalness: 1, roughness: .3 }));
    federchen.position.set(.36, .37, .885); federchen.name = 'federchen'; lade.add(federchen); }
  // Inhalt der Schublade: Kurbel + Ilses Brief
  kurbel = baueKurbel(); kurbel.position.set(-.28, .27, .55); kurbel.rotation.set(Math.PI / 2, 0, .4); lade.add(kurbel);
  brief = baueBriefK1(); brief.position.set(.2, .262, .5); brief.rotation.y = .12; lade.add(brief);
  // Zifferblatt als Tür (Scharnier links), mit Zeigern und Aufzugsloch
  blattPivot = new THREE.Group(); blattPivot.position.set(-.4, 2.45, .553); scene.add(blattPivot);
  blattAltMat = new THREE.MeshStandardMaterial({ map: blattTex(true), roughness: .55, transparent: true });
  blatt = new THREE.Mesh(new THREE.CircleGeometry(.4, 64), new THREE.MeshPhysicalMaterial({ map: blattTex(false), roughness: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .9, color: 0xd8d0c0 }));
  blatt.position.x = .4; blatt.name = 'blatt'; blatt.receiveShadow = true; blattPivot.add(blatt);
  const alt = new THREE.Mesh(new THREE.CircleGeometry(.4, 64), blattAltMat); alt.position.z = .0015; alt.name = 'blatt'; blatt.add(alt);
  const zm = new THREE.MeshPhysicalMaterial({ color: 0x0c1226, metalness: .85, roughness: .3, envMapIntensity: .6, clearcoat: .6, clearcoatRoughness: .15 });   // gebläuter Stahl
  const zeigerForm = (l, b, art) => { const m = new THREE.Mesh(zeigerGeo(l, b, art), zm); m.castShadow = true; m.name = 'blatt'; return m; };
  zeigerH = new THREE.Group(); zeigerH.position.z = .006; zeigerH.add(zeigerForm(.22, .05, 'pik')); blatt.add(zeigerH);
  zeigerM = new THREE.Group(); zeigerM.position.z = .014; zeigerM.add(zeigerForm(.33, .038, 'mond')); blatt.add(zeigerM);
  { // Messing-Rückplatte (Blatt hat Stärke, sichtbar beim Aufklappen) + Scharnierrollen links
    const rp = new THREE.CylinderGeometry(.405, .405, .012, 64); rp.rotateX(Math.PI / 2); rp.translate(.4, 0, -.007);
    const rr = new THREE.TorusGeometry(.403, .006, 6, 64); rr.translate(.4, 0, -.001);
    const sch = [-.12, 0, .12].map(y => { const c = new THREE.CylinderGeometry(.013, .013, .07, 14); c.translate(0, y, -.004); return c; });
    const g = mergeGeometries([rp, rr, ...sch].map(x => { x.deleteAttribute('uv'); return x.toNonIndexed(); })); g.computeVertexNormals();
    const rueck = new THREE.Mesh(g, messing(0xc0a070)); rueck.name = 'blatt'; rueck.castShadow = true; blattPivot.add(rueck); }
  const nabe = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .03, 20), messing()); nabe.rotation.x = Math.PI / 2; nabe.position.z = .02; nabe.name = 'blatt'; blatt.add(nabe);
  loch = new THREE.Mesh(new THREE.CircleGeometry(.03, 24), new THREE.MeshBasicMaterial({ color: 0x050302 })); loch.position.set(.17, -.15, .003); loch.name = 'loch'; blatt.add(loch);
  const lochRing = new THREE.Mesh(new THREE.TorusGeometry(.034, .007, 8, 24), messing()); lochRing.position.copy(loch.position); lochRing.name = 'loch'; blatt.add(lochRing);
  kurbelLade = kurbel;
  // Ilses Figur in der Nische hinter dem Zifferblatt (Messing-Tänzerin)
  figur = new THREE.Group(); figur.position.set(0, 2.3, .28); scene.add(figur);
  const fm = messing(0xf0d8a8);
  { // Tänzerin aus Messing: profilierter Sockel, Rock mit Falten, Mieder, Kopf mit Haarknoten, erhobene Arme – eine Geometrie
    const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
    const sockel = lathe([[0, -.04], [.1, -.04], [.104, -.034], [.098, -.03], [.09, -.026], [.094, -.018], [.086, -.012], [.07, -.006], [.072, 0], [0, 0]]);
    const rock = lathe([[0, .005], [.1, .005], [.098, .02], [.085, .05], [.065, .09], [.045, .12], [.034, .14], [0, .14]], 64);
    const rp = rock.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getZ(i), y = rp.getY(i), r = Math.hypot(x, z); if (r < .001) continue;
      const a = Math.atan2(z, x), f = 1 + Math.sin(a * 11) * .08 * (1 - y / .14) + Math.sin(a * 5 + 1) * .03; rp.setX(i, x * f); rp.setZ(i, z * f); }
    const mieder = lathe([[0, .135], [.034, .135], [.03, .16], [.026, .18], [.03, .195], [.024, .205], [.012, .212], [0, .212]]);
    const hals = lathe([[0, .21], [.009, .21], [.008, .225], [0, .225]], 12);
    const kopf = new THREE.SphereGeometry(.026, 20, 14); kopf.scale(1, 1.12, 1); kopf.translate(0, .245, 0);
    const knoten = new THREE.SphereGeometry(.013, 12, 10); knoten.translate(0, .262, -.02);
    const arm = (sx) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.024, .195], [.05, .22], [.055, .26], [.03, .292], [.006, .3]].map(([x, y]) => new THREE.Vector3(x * sx, y, .006 * sx))), 24, .0055, 6);
    const band = new THREE.TorusGeometry(.1, .004, 6, 48); band.rotateX(Math.PI / 2); band.translate(0, -.034, 0);
    const teile = [sockel, rock, mieder, hals, kopf, knoten, arm(1), arm(-1), band].map(x => { x.deleteAttribute('uv'); x.deleteAttribute('normal'); return x.index ? x.toNonIndexed() : x; });
    const g = mergeGeometries(teile); g.computeVertexNormals();
    const fig = new THREE.Mesh(g, fm); fig.position.y = .04; figur.add(fig);
  }
  figur.traverse(o => { if (o.isMesh) { o.name = 'figur'; o.castShadow = true; } }); figur.visible = false;
  // Glas vor dem Pendelfenster (heute verstaubt, 1889 klar) – nicht anklickbar
  glas = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.15), new THREE.MeshPhysicalMaterial({ color: 0xb4a688, transparent: true, opacity: .2, roughness: .04, metalness: 0, envMapIntensity: .55, clearcoat: .6, clearcoatRoughness: .02, specularIntensity: 1, depthWrite: false }));
  glas.position.set(0, 1.375, .552); glas.raycast = () => { }; scene.add(glas);
  // Inschrift unter der Glocke
  for (const teil of [0, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.16, .145), new THREE.MeshBasicMaterial({ map: inschriftTex(teil), transparent: true, depthWrite: false, opacity: 0 }));
    m.position.set(0, 3.21, .478 + teil * .001); m.name = 'inschrift'; scene.add(m); inschrift.push(m); }
  // Zeitfeder aus dem Prolog steckt in der Buchse rechts am Sockel
  const fe = baueFeder(); fe.scale.setScalar(1.3); fe.position.set(.96, .39, .92); fe.rotation.set(Math.PI / 2, 0, 0); scene.add(fe);
  // Messingschild links
  const sch = teile.M_schild; if (sch) { const b = new THREE.Box3().setFromObject(sch), gr = b.getSize(new THREE.Vector3());
    const t = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#b08d52'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#2a1a06'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
      g.font = 'italic 40px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Turmuhr-Modell · 1889', w / 2, h / 2); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(gr.x * .97, gr.y * .9), new THREE.MeshPhysicalMaterial({ map: t, metalness: 1, roughness: .45, color: 0xc8b49c }));
    pl.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z + .001); scene.add(pl); }
  // Zeitwechsel-Materialien
  scene.traverse(o => { if (o.isMesh && o.material?.metalness === 1 && !zeitMats.includes(o.material)) zeitMats.push(o.material); });
  zeitMats.forEach(m => { m.userData.c0 = m.color.clone(); m.userData.r0 = m.roughness; });
  zeitDetails();
  zustandAnwenden(); zeitUI(true);
}
// v0.9.4: Glockenbronze, Glasstaub mit Sprung, Spinnweben, fehlendes Messingschild (nur Optik, keine Rätsellogik)
const BRONZE = { neu: new THREE.Color(0x6a5a52), alt: new THREE.Color(0x52443d) };
let glasStaub, weben, schildTeile = [], schildGeist;
function zeitDetails() {
  // Glocke: echte Glockenbronze (rötlich-braun, weniger gelb), eigener Zeitwechsel
  const gm = glocke.material; zeitMats.splice(zeitMats.indexOf(gm), 1); gm.color.copy(BRONZE.alt); gm.envMapIntensity = .7;
  // Staub + Sprung auf dem Pendelglas (heute)
  const st = canvasTex(256, 320, (g, w, h) => {
    let z = 3; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rand = Math.min(x, y, w - x, h - y) / 60; g.fillStyle = `rgba(190,178,158,${(.05 + r() * .18) * (1.6 - Math.min(1, rand))})`; g.fillRect(x, y, 1 + r() * 2.5, 1 + r() * 2.5); }
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(170,160,140,.12)'); v.addColorStop(1, 'rgba(160,150,130,.42)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 46; g.filter = 'blur(6px)';   // Wischspur
    g.beginPath(); g.arc(w * .2, h * .95, w * .55, -1.35, -.25); g.stroke(); g.filter = 'none'; g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(235,230,215,.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(w, h * .12); g.lineTo(w * .78, h * .2); g.lineTo(w * .7, h * .33); g.lineTo(w * .58, h * .38);   // Sprung oben rechts
    g.moveTo(w * .78, h * .2); g.lineTo(w * .86, h * .34); g.stroke(); });
  glasStaub = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.15), new THREE.MeshStandardMaterial({ map: st, transparent: true, depthWrite: false, roughness: 1, color: 0xa89c88, opacity: 0 }));
  glasStaub.position.set(0, 1.375, .5535); glasStaub.raycast = () => { }; scene.add(glasStaub);
  // Spinnweben in Ecken (eine Geometrie → 1 Draw-Call)
  const wt = canvasTex(256, 256, (g, w) => { g.strokeStyle = 'rgba(240,236,226,.85)'; g.lineWidth = 1.1; const sp = 11;
    for (let i = 0; i < sp; i++) { const a = i / (sp - 1) * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 1.1, Math.sin(a) * w * 1.1); g.stroke(); }
    g.lineWidth = .8; for (let r = 14; r < w; r += 11 + r * .06) { g.beginPath(); for (let i = 0; i < sp; i++) { const a = i / (sp - 1) * Math.PI / 2, rr = r * (1 - .12 * Math.sin(i * 2.1 + r)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.quadraticCurveTo(Math.cos(a - .07) * rr * .93, Math.sin(a - .07) * rr * .93, x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(240,236,226,.35)'; g.beginPath(); g.moveTo(w * .9, 0); g.quadraticCurveTo(w * .5, w * .45, 0, w * .85); g.stroke(); });
  const ecke = (gr, x, y, z, rx, ry, rz) => { const q = new THREE.PlaneGeometry(gr, gr); q.translate(gr / 2, -gr / 2, 0); q.rotateX(rx); q.rotateY(ry); q.rotateZ(rz); q.translate(x, y, z); return q; };
  const wg = mergeGeometries([
    ecke(.34, -.43, 1.93, .5, 0, 0, 0),                       // Pendelfenster oben links (hinter dem Glas)
    ecke(.26, .43, 1.93, .5, 0, Math.PI, 0),                  // oben rechts
    ecke(.4, .5, 2.2, -.42, 0, Math.PI / 2, 0),               // Räderwerk, hintere obere Ecke
    ecke(.3, -.22, 3.84, .22, -.5, .4, 0),                    // Glockenstuhl
    ecke(.5, 1.39, .5, .94, Math.PI / 2, Math.PI / 4, 0)]);   // Sockel rechts vorn zum Tisch
  weben = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ map: wt, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xd0c8b8, opacity: 0, alphaTest: .02 }));
  weben.raycast = () => { }; weben.renderOrder = 2; scene.add(weben);
  // Messingschild: heute abgeschraubt – hellerer Holzfleck und vier Schraublöcher bleiben
  const sch = teile.M_schild; if (sch) { schildTeile = scene.children.filter(o => o.isMesh && o.material?.map && Math.abs(o.position.x - (new THREE.Box3().setFromObject(sch).getCenter(new THREE.Vector3()).x)) < .01); schildTeile.push(sch);
    const b = new THREE.Box3().setFromObject(sch), gr = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    const gt = canvasTex(256, 128, (g, w, h) => { g.fillStyle = 'rgba(132,96,62,.42)'; g.filter = 'blur(3px)'; g.fillRect(6, 6, w - 12, h - 12); g.filter = 'none';
      g.fillStyle = 'rgba(10,6,3,.95)'; for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
    schildGeist = new THREE.Mesh(new THREE.PlaneGeometry(gr.x * 1.04, gr.y * 1.06), new THREE.MeshStandardMaterial({ map: gt, transparent: true, depthWrite: false, roughness: .9, opacity: 0 }));
    schildGeist.position.set(c.x, c.y, b.min.z + .002); schildGeist.raycast = () => { }; scene.add(schildGeist); }
}
function zeitDetailsStellen(v) {
  glocke.material.color.copy(BRONZE.alt).lerp(BRONZE.neu, v); glocke.material.roughness = .54 - v * .1; glocke.material.envMapIntensity = .5;
  glasStaub.material.opacity = 1 - THREE.MathUtils.smoothstep(v, .15, .7); glasStaub.visible = glasStaub.material.opacity > .01;
  weben.material.opacity = 1 - THREE.MathUtils.smoothstep(v, .1, .6); weben.visible = weben.material.opacity > .01;
  const da = v > .5; for (const o of schildTeile) o.visible = da; if (schildGeist) { schildGeist.material.opacity = 1 - THREE.MathUtils.smoothstep(v, .35, .6); schildGeist.visible = schildGeist.material.opacity > .01; }
  if (KUL.neu) scene.background = v > .5 ? KUL.neu : KUL.alt; scene.backgroundIntensity = KULISSE.hell * (.25 + .75 * Math.min(1, Math.abs(v - .5) * 5));
}
function glasBrechung(v) {
  const u = pEnde.m.uniforms; u.gStk.value = 0;
  const wp = glas.getWorldPosition(_gv); const zuCam = _gv2.copy(camera.position).sub(wp); if (zuCam.z <= .05) return;
  const pts = [[-.45, -.575], [.45, -.575], [.45, .575], [-.45, .575]].map(([x, y], i) => { const p = glas.localToWorld(_gv3.set(x, y, 0)).project(camera); if (p.z > 1 || p.z < -1) return null; return u.gq.value[i].set(p.x * .5 + .5, p.y * .5 + .5); });
  if (pts.includes(null)) return;
  const q = u.gq.value; let fl = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; fl += a.x * b.y - b.x * a.y; }
  if (fl < 0) { [q[1], q[3]] = [q[3], q[1]]; }
  const hoehe = Math.abs(q[2].y - q[1].y) + Math.abs(q[3].y - q[0].y);
  u.gStk.value = (.0016 + (1 - v) * .0008) * Math.min(1, hoehe * .9) * Math.min(1, zuCam.z / zuCam.length() * 1.6);
}
const _gv = new THREE.Vector3(), _gv2 = new THREE.Vector3(), _gv3 = new THREE.Vector3();
// Messing mit Patina: Vertexfarbe dunkelt Rillen ab (Grünspan), Kanten blank
function messingPatina(k = 1) { const m = messing(0xe2c890); m.vertexColors = true; m.roughness = .42; m.color.multiplyScalar(k); return m; }
function patinaFarben(geo, f) {   // f(i) → 0 blank … 1 Rille/Schmutz
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), blank = new THREE.Color(1, 1, 1), gs = new THREE.Color(.42, .46, .34), x = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = f(i); x.copy(blank).lerp(gs, t); x.toArray(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
function knaufGeo() {   // gedrehter Knauf: Hals, Rändelkranz (60 Riefen), gewölbte Kappe mit Zierring
  const prof = [[0, 0], [.03, 0], [.032, .004], [.028, .01], [.03, .014], [.058, .016], [.062, .02], [.062, .044], [.058, .048], [.05, .05], [.046, .054], [.04, .055], [.036, .053], [.03, .057], [.018, .061], [0, .062]];
  const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 180); const p = g.attributes.position, tief = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    if (r > .057 && y > .017 && y < .047) { const w = Math.cos(a * 60), k = 1 + (w > 0 ? 0 : w) * .055; p.setX(i, x * k); p.setZ(i, z * k); tief[i] = Math.max(0, -w) * .8; }
    else if (r < .04 && y > .05) tief[i] = .25; else if (y < .015) tief[i] = .55; }
  g.computeVertexNormals(); return patinaFarben(g, i => tief[i]);
}
function holzGriffMat() { return new THREE.MeshPhysicalMaterial({ ...TX.nuss, color: 0x5a3420, roughness: 1, clearcoat: .7, clearcoatRoughness: .22, envMapIntensity: .35, normalScale: new THREE.Vector2(.3, .3) }); }
function baueKurbel() {   // Aufzugkurbel: Vierkantschaft, Messingnabe, geschwungener Arm, gedrechselter Holzgriff mit Messingzwinge
  const g = new THREE.Group(); const m = messingPatina(); const e = new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, metalness: 1, roughness: .38 });
  const L = (pts, n) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);
  const welle = new THREE.Mesh(L([[0, 0], [.009, 0], [.009, .15], [0, .15]], 16), e); g.add(welle);
  const vk = new THREE.Mesh(new THREE.BoxGeometry(.013, .03, .013), e); vk.position.y = .012; g.add(vk);   // Vierkant
  const nabe = new THREE.Mesh(patinaFarben(L([[0, .13], [.016, .13], [.02, .136], [.018, .142], [.022, .15], [.022, .168], [.016, .172], [0, .172]], 32), () => .15), m); g.add(nabe);
  const sh = new THREE.Shape(); sh.moveTo(0, -.016); sh.bezierCurveTo(.04, -.014, .07, -.006, .11, -.009); sh.absarc(.11, 0, .009, -Math.PI / 2, Math.PI / 2, false);
  sh.bezierCurveTo(.07, .006, .04, .014, 0, .016); sh.absarc(0, 0, .016, Math.PI / 2, Math.PI * 1.5, false);
  const ag = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 3, curveSegments: 14 });
  ag.rotateX(-Math.PI / 2); ag.translate(0, .158, 0); patinaFarben(ag, i => .1 + .2 * Math.random()); g.add(new THREE.Mesh(ag, m));
  const zw = new THREE.Mesh(patinaFarben(L([[0, 0], [.012, 0], [.013, .004], [.011, .008], [0, .008]], 20), () => .2), m); zw.position.set(.11, .17, 0); g.add(zw);
  const griff = new THREE.Mesh(L([[0, 0], [.011, 0], [.013, .006], [.01, .01], [.014, .02], [.017, .036], [.016, .05], [.012, .058], [.014, .064], [.011, .072], [.006, .076], [0, .077]], 24), holzGriffMat());
  griff.position.set(.11, .178, 0); g.add(griff);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.name = 'kurbel'; } }); return g;
}
function baueBriefK1() {   // Ilses Brief: dreifach gefaltetes Hadernpapier mit Stärke, Falzen, eingerollter Ecke, verblasster Eisengallustinte, Siegelrest
  const W = 1024, H = 740;
  const t = canvasTex(W, H, (g, w, h) => {
    const gr = g.createRadialGradient(w * .5, h * .45, 50, w * .5, h * .5, w * .7); gr.addColorStop(0, '#e6d6b2'); gr.addColorStop(1, '#c9b386'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${60 + Math.random() * 30},20,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    for (let k = 0; k < 400; k++) { g.strokeStyle = `rgba(120,95,60,${Math.random() * .08})`; g.lineWidth = .6; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 14 - 7, y + Math.random() * 10 - 5); g.stroke(); }   // Fasern
    for (let k = 0; k < 6; k++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 70; const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(140,95,40,.13)'); f.addColorStop(.8, 'rgba(140,95,40,.05)'); f.addColorStop(1, 'rgba(110,70,30,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // Stockflecken
    for (const y of [h / 3, h * 2 / 3]) { const f = g.createLinearGradient(0, y - 10, 0, y + 10); f.addColorStop(0, 'rgba(60,40,15,0)'); f.addColorStop(.5, 'rgba(60,40,15,.28)'); f.addColorStop(.55, 'rgba(255,245,220,.25)'); f.addColorStop(1, 'rgba(60,40,15,0)'); g.fillStyle = f; g.fillRect(0, y - 10, w, 20); }   // Falze
    let z = 3; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let y = 90; y < h - 60; y += 44) {   // verblasste Schreibschrift (Schlingen, Druckwechsel der Feder)
      let x = 70 + (y === 90 ? 380 : 0); const ende = w - 60 - rnd() * (y > h - 120 ? 400 : 60);
      while (x < ende) { const wl = 30 + rnd() * 70; g.beginPath(); g.moveTo(x, y);
        for (let u = 0; u < wl; u += 3) { const yy = y + Math.sin(u * .55 + x) * 7 - (rnd() < .07 ? 16 : 0) + (rnd() < .04 ? 12 : 0); g.lineTo(x + u + Math.sin(u * .55) * 2, yy); }
        g.strokeStyle = `rgba(${70 + rnd() * 20},${45 + rnd() * 10},${25},${.32 + rnd() * .18})`; g.lineWidth = 1.2 + rnd() * 1.8; g.stroke(); x += wl + 10 + rnd() * 10; }
    }
    g.fillStyle = 'rgba(60,35,18,.35)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(150 + rnd() * 700, 120 + rnd() * 500, 2 + rnd() * 4, 0, 7); g.fill(); }   // Tintenklekse
    g.beginPath(); g.ellipse(w - 150, h - 70, 42, 36, .3, 0, 7); g.fillStyle = 'rgba(120,20,15,.75)'; g.fill(); g.strokeStyle = 'rgba(70,10,8,.6)'; g.lineWidth = 3; g.stroke();   // Siegelrest
    g.beginPath(); g.arc(w - 150, h - 70, 22, 0, 7); g.strokeStyle = 'rgba(60,8,6,.5)'; g.lineWidth = 2; g.stroke();
  });
  const geo = new THREE.BoxGeometry(.36, .0016, .26, 24, 1, 18); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), zz = p.getZ(i);
    const v = (zz + .13) / .26, f = Math.abs(((v * 3) % 2) - 1);        // Zickzack der drei Felder
    let y = .011 * (1 - f) * (v > .02 && v < .98 ? 1 : 0);
    y += .018 * Math.pow(Math.max(0, (x - .1) / .08), 2) * Math.max(0, (zz - .06) / .07);   // aufgebogene Ecke
    y += Math.sin(x * 40) * .0006 + Math.sin(zz * 55 + 1) * .0005;       // Welligkeit
    p.setY(i, p.getY(i) + y); }
  geo.computeVertexNormals();
  const vorne = new THREE.MeshPhysicalMaterial({ map: t, roughness: .88, sheen: .3, sheenRoughness: .8, sheenColor: 0xfff0d8, color: 0x978a74 });
  const rand = new THREE.MeshStandardMaterial({ color: 0xa89878, roughness: .95 });
  const pmesh = new THREE.Mesh(geo, [rand, rand, vorne, rand, rand, rand]);
  pmesh.castShadow = false; pmesh.receiveShadow = true; pmesh.name = 'brief'; return pmesh;   // v1.0: flaches Blatt in der Lade, kein Schattenpass (Budget)
}
function zustandAnwenden() {
  if (S.arret) hebel.rotation.z = 1.15;
  gewicht.position.y = KERBEN[S.kerbe] - 2.1;
  if (S.tuer) { tuer.rotation.y = knopf.rotation.y = 1.6; }
  radHeil.visible = S.rad; radBruch.visible = !S.rad;
  if (S.fach) lade.position.z = .4;
  if (S.inv.includes('kurbel') || S.kurbelDrin) kurbel.visible = false;
  if (S.kurbelDrin) kurbelEinsetzen(false);
  zeigerStellen(false);
  if (S.offen) { blattPivot.rotation.y = -1.9; figur.visible = true; figur.position.z = .5; }
  invZeigen();
}
function kurbelEinsetzen(anim) {
  if (kurbel.parent !== blatt) { blatt.add(kurbel); }
  kurbel.visible = true; kurbel.position.set(loch.position.x, loch.position.y, .005); kurbel.rotation.set(Math.PI / 2, 0, 0); kurbel.scale.setScalar(.9);
}
function zeigerStellen(anim) {
  const zm = -(S.zeiger % 4) / 4 * Math.PI * 2, zh = -(S.zeiger / 48) * Math.PI * 2;
  if (!anim) { zeigerM.rotation.z = zm; zeigerH.rotation.z = zh; return Promise.resolve(); }
  const m0 = zeigerM.rotation.z, h0 = zeigerH.rotation.z; let dm = zm - m0; while (dm > .01) dm -= Math.PI * 2;
  return tween(.5, t => { zeigerM.rotation.z = m0 + dm * t; zeigerH.rotation.z = h0 + (zh - h0) * t; if (kurbel.parent === blatt) kurbel.rotation.y = -t * Math.PI * 2; }, federn);
}
// Inventar
const ICON = { kurbel: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 38V22h20"/><circle cx="12" cy="38" r="3"/><path d="M32 16v12"/></svg>' };
let gewaehlt = null;
function invZeigen() {
  const b = $('#inv'); b.innerHTML = '';
  S.inv.forEach(n => { const k = document.createElement('button'); k.className = 'slot' + (gewaehlt === n ? ' an' : ''); k.innerHTML = ICON[n]; k.setAttribute('aria-label', n);
    k.onclick = () => { gewaehlt = gewaehlt === n ? null : n; ton('schluessel', .25, 1.8); invZeigen(); }; b.appendChild(k); });
  b.classList.toggle('leer', !S.inv.length);
}
function zucke(o, amp = .006, achse = 'x') { const p0 = o.position.clone(); return tween(.35, t => o.position[achse] = p0[achse] + Math.sin(t * 30) * amp * (1 - t), x => x).then(() => o.position.copy(p0)); }
let schwingAmp = 0, schwingT0 = 0, schwingAus = false, pAmp = .16;

// ---------- Tippen ----------
const ray = new THREE.Raycaster(); const maus = new THREE.Vector2();
let busy = false, letzteAktion = performance.now(), faden = 'pendel';
const FADEN = n => /pendel|gewicht|hebel|inschrift|glocke/i.test(n) ? 'pendel' : /tuer|rad/i.test(n) ? 'werk' : /knauf|federchen|lade|brief|ziffern|zettel/i.test(n) ? 'schloss' : /blatt|loch|kurbel|figur/.test(n) ? 'finale' : faden;

// ---------- Federschloss v1.6: große Drehscheibe (Nahansicht) wie ein Tresor ----------
// Bedienung: Knauf antippen → Scheibe öffnet sich. Drehen per Kreiswischen ODER Knöpfe „zurück ↺“ / „wie die Uhr ↻“.
// Jede Zahl wird übernommen, sobald man die Drehrichtung wechselt; die Eingabe steht sichtbar unter der Scheibe.
// Nach drei Zahlen „Schublade ziehen“. Falsch → klappert, Eingabe leer, von vorn. Strichmarke oben = 0, wie die Uhr = +1.
let knaufZug = null; const knaufMitte = () => ({ x: 0, y: 0 });
function knaufGreifen() { } function knaufLoslassen() { } function knaufZiehen() { } function ringFolgen() { } function ringZeigen() { schlossZeigen(); } function ringAus() { }
if (!Array.isArray(S.eingabe)) S.eingabe = [];
let schlossRichtung = 0;   // Richtung der laufenden (noch nicht übernommenen) Zahl
const PFEIL = d => d > 0 ? '↻' : '↺';
async function knaufSchritt(dir) {
  if (S.fach) return;
  if (schlossRichtung && dir !== schlossRichtung) {   // Richtungswechsel: Zahl übernehmen
    if (S.eingabe.length < 3) { S.eingabe.push([schlossRichtung, S.dreh]); ton('schloss', .4, 2.2); zucke(federchen, .008, 'y'); }
    S.rast = S.eingabe.length;
  }
  schlossRichtung = dir;
  S.dreh = (S.dreh + dir + 10) % 10; const r0 = knauf.rotation.z, r1 = -S.dreh / 10 * Math.PI * 2;
  let d = r1 - r0; d = Math.atan2(Math.sin(d), Math.cos(d)); schlossZeigen();
  ton('ratsche', .28, 1.55 + S.dreh * .02);
  await tween(.1, t => knauf.rotation.z = r0 + d * t);
}
async function schlossZiehen() {
  if (S.fach) return;
  const e = S.eingabe.slice(); if (schlossRichtung && e.length < 3) e.push([schlossRichtung, S.dreh]);
  const ok = e.length === 3 && e.every(([r, z], i) => r === SCHLOSS[i][0] && z === SCHLOSS[i][1]);
  log('Schublade ziehen: ' + e.map(([r, z]) => PFEIL(r) + z).join(' ') + (ok ? ' → offen' : ' → zu'));
  if (!ok) {
    ton('klopf', .5, .8); ton('schublade', .35, 1.6); tween(.4, t => lade.position.z = .012 * Math.sin(t * Math.PI * 3));
    S.eingabe = []; S.rast = 0; schlossRichtung = 0; speichern();
    schlossMeldung(e.length < 3 ? 'Die Schublade rührt sich nicht. Es braucht drei Zahlen.' : 'Die Schublade rührt sich nicht. Eingabe gelöscht – von vorn.', true); schlossZeigen(); return;
  }
  S.eingabe = e; S.rast = 3; schlossZeigen(); schlossMeldung('Klack – die Feder gibt nach.');
  ton('schloss', 1, .9); await warte(.6); schlossZu(); ton('schublade', 1, 1, .2);
  await tween(1.1, t => lade.position.z = .4 * t, schwer); S.fach = true; blick.zPitch = .55; speichern(); geloest('schloss', 'Die Schublade springt auf.');
}
// --- Oberfläche ---
const SCHLOSS_CSS = `#schloss{position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:rgba(6,5,4,.35);opacity:0;pointer-events:none;transition:opacity .35s}
#schloss.an{opacity:1;pointer-events:auto}
#schloss .karte{position:relative;width:min(340px,88vw);padding:18px 18px 16px;border-radius:30px;background:rgba(20,23,29,.74);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid #ffffff1c;box-shadow:0 20px 60px #000a;text-align:center;transform:translateY(24px) scale(.94);transition:transform .5s cubic-bezier(.2,1.35,.3,1)}
#schloss.an .karte{transform:none}
#schloss h3{margin:0 0 2px;font:italic 19px Georgia,serif;color:#e8c77a;letter-spacing:.04em}
#schloss .regel{margin:0 0 6px;font:14px/1.4 Georgia,serif;text-transform:none;letter-spacing:0;line-height:1.35;color:#c9b38acc}
#schloss svg{width:min(250px,64vw);height:auto;touch-action:none;display:block;margin:0 auto;cursor:grab}
#schloss .zf{font:bold 20px Georgia,serif;fill:#3a2a10;text-anchor:middle;dominant-baseline:central}
#schloss .zf.matt{fill:#5a4520}
#schloss .blank{fill:#fff0bc}
#schloss .zg{transition:transform .12s ease-out}
#schloss .zt{margin:4px 0 0;font:italic 13px/1.35 Georgia,serif;color:#e9dcb8;text-transform:none;letter-spacing:0;padding:8px 10px;border-radius:12px;background:#e9dcb812;display:none}#schloss .zt.an{display:block}
#schloss .eing{display:flex;justify-content:center;gap:8px;margin:8px 0 10px}
#schloss .eing span{min-width:58px;padding:6px 8px;border-radius:14px;border:1px solid #e8c77a44;color:#f3dfae;font:17px Georgia,serif;background:#ffffff08}
#schloss .eing span.leer{color:#c9b38a55}
#schloss .eing span.lfd{border-color:#e8c77acc;box-shadow:0 0 12px #e8c77a44}
#schloss .knoepfe{display:flex;gap:10px;justify-content:center}
#schloss .knoepfe button{padding:12px 6px;flex:1;font-size:15px;letter-spacing:.02em;border-radius:22px}
#schloss .ziehen{margin-top:10px;width:100%;padding:13px;font-size:16px;background:rgba(120,85,25,.55)}
#schloss .klein{display:flex;justify-content:space-between;margin-top:8px}
#schloss .klein button{padding:6px 14px;font-size:13px;border-color:#ffffff22;background:transparent;color:#c9b38a}
#schloss .meld{min-height:18px;margin-top:6px;font:italic 13px Georgia,serif;color:#f3dfae}
#schloss .meld.falsch{color:#ffb39a}
#schloss .x{position:absolute;right:12px;top:10px;width:36px;height:36px;padding:0;border-radius:50%;font-size:20px;line-height:1}
@media (prefers-reduced-motion:reduce){#schloss .karte,#schloss .zg{transition:none}}`;
const schlossEl = document.createElement('div'); schlossEl.id = 'schloss';
{ const st = document.createElement('style'); st.textContent = SCHLOSS_CSS; document.head.appendChild(st);
  let z = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.sin(a) * 96, y = -Math.cos(a) * 96;
    z += `<circle class="bk" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="none"/><text class="zf" data-i="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${i}</text>`; }
  let rif = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * 360; rif += `<rect x="-1.5" y="-64" width="3" height="8" rx="1" fill="#5a4318" transform="rotate(${a})"/>`; }
  schlossEl.innerHTML = `<div class="karte"><button class="x" aria-label="Schließen">×</button><h3>Federschloss</h3>
<p class="regel">Drei Zahlen einstellen. Eine Zahl zählt, sobald Du die Richtung wechselst.</p>
<svg viewBox="-125 -125 250 250"><defs><radialGradient id="slP" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#f2d58e"/><stop offset="1" stop-color="#8a6a30"/></radialGradient>
<radialGradient id="slK" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e6c88a"/><stop offset=".7" stop-color="#9c7a3c"/><stop offset="1" stop-color="#5a4318"/></radialGradient></defs>
<circle r="120" fill="url(#slP)" stroke="#3a2808" stroke-width="3"/><circle r="72" fill="none" stroke="#3a2808" stroke-width="1.5"/>${z}
<g class="zg"><circle r="66" fill="url(#slK)" stroke="#3a2808" stroke-width="2"/>${rif}<circle r="40" fill="url(#slK)" stroke="#5a4318" stroke-width="1.5"/><rect x="-4" y="-66" width="8" height="34" rx="2" fill="#1a1008"/></g></svg>
<p class="zt"></p><div class="eing"><span></span><span></span><span></span></div>
<div class="knoepfe"><button data-d="-1">↺ zurück</button><button data-d="1">wie die Uhr ↻</button></div>
<button class="ziehen">Schublade ziehen</button>
<div class="klein"><button class="loesch">Eingabe löschen</button><button class="hilfe">Wie geht das?</button></div>
<div class="meld" role="status"></div></div>`;
  document.body.appendChild(schlossEl);
  const karte = schlossEl.querySelector('.karte'), svg = schlossEl.querySelector('svg');
  schlossEl.addEventListener('pointerdown', e => { if (e.target === schlossEl) schlossZu(); });
  karte.addEventListener('pointerdown', e => e.stopPropagation());
  schlossEl.querySelector('.x').onclick = schlossZu;
  schlossEl.querySelectorAll('.knoepfe button').forEach(b => {   // v1.7: Tippen = ein Schritt, Gedrückthalten = weiterdrehen
    const schritt = () => { knaufKette = knaufKette.then(() => knaufSchritt(+b.dataset.d)).then(speichern); };
    let haltT = null, wiederT = null, gehalten = false; const stop = () => { clearTimeout(haltT); clearInterval(wiederT); haltT = wiederT = null; };
    b.addEventListener('pointerdown', () => { gehalten = false; stop(); haltT = setTimeout(() => { gehalten = true; schritt(); wiederT = setInterval(schritt, 380); }, 450); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
    b.onclick = () => { if (gehalten) { gehalten = false; return; } schritt(); }; });
  schlossEl.querySelector('.ziehen').onclick = () => { knaufKette = knaufKette.then(schlossZiehen); };
  schlossEl.querySelector('.loesch').onclick = () => { S.eingabe = []; S.rast = 0; schlossRichtung = 0; speichern(); schlossZeigen(); schlossMeldung('Eingabe gelöscht.'); };
  schlossEl.querySelector('.hilfe').onclick = () => schlossMeldung('Wie bei einem Tresor: drehen, bis die Zahl oben an der Marke steht, dann andersherum drehen – damit ist sie gemerkt. Drei Zahlen, dann ziehen. Welche Zahlen und Richtungen, verrät das Haus selbst.');
  // Kreiswischen auf der Scheibe: 36° Fingerweg = 1 Schritt
  let zug = null;
  svg.addEventListener('pointerdown', e => { const r = svg.getBoundingClientRect(); zug = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, a: null, acc: 0 }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => { if (!zug) return; const dx = e.clientX - zug.cx, dy = e.clientY - zug.cy; if (Math.hypot(dx, dy) < 18) { zug.a = null; return; }
    const a = Math.atan2(dy, dx); if (zug.a !== null) { let d = a - zug.a; d = Math.atan2(Math.sin(d), Math.cos(d)); zug.acc += d; } zug.a = a;
    while (Math.abs(zug.acc) >= Math.PI / 5) { const dir = zug.acc > 0 ? 1 : -1; zug.acc -= dir * Math.PI / 5; knaufKette = knaufKette.then(() => knaufSchritt(dir)).then(speichern); } });
  const los = () => { zug = null; }; svg.addEventListener('pointerup', los); svg.addEventListener('pointercancel', los);
}
function treffer(x, y) {
  maus.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera);
  return ray.intersectObjects(scene.children, true).find(h => { if (!h.object.isMesh || h.object.isPoints) return false; let v = true; h.object.traverseAncestors(a => { if (a.visible === false) v = false; }); return v && h.object.visible && !(h.object.material?.opacity === 0); });
}
let knaufKette = Promise.resolve(), schlossMeldT;
function schlossMeldung(t, falsch) { const m = schlossEl.querySelector('.meld'); m.textContent = t; m.classList.toggle('falsch', !!falsch); clearTimeout(schlossMeldT); schlossMeldT = setTimeout(() => m.textContent = '', Math.max(4000, t.length * 70)); }
function schlossZeigen() {
  { const z = schlossEl.querySelector('.zt'); z.classList.toggle('an', !!S.zettel); z.textContent = 'Zettel des Vaters: „Wie die Uhr – zurück – wie die Uhr. Erst die kleinste Zahl, dann die größte, dann die übrige.“'; }
  const heute = S.zeit < .5;
  schlossEl.querySelector('.zg').style.transform = 'rotate(' + S.dreh * 36 + 'deg)';
  schlossEl.querySelectorAll('.bk').forEach(c => c.setAttribute('class', 'bk' + (heute && [3, 5, 7].includes(+c.dataset.i) ? ' blank' : '')));
  schlossEl.querySelectorAll('.zf').forEach(t => t.setAttribute('class', 'zf' + (heute && ![3, 5, 7].includes(+t.dataset.i) ? ' matt' : '')));
  const sp = schlossEl.querySelectorAll('.eing span'), e = S.eingabe.slice(); const lfd = schlossRichtung && e.length < 3 ? e.length : -1;
  if (lfd >= 0) e.push([schlossRichtung, S.dreh]);
  sp.forEach((s, i) => { s.textContent = e[i] ? PFEIL(e[i][0]) + ' ' + e[i][1] : '–'; s.className = (e[i] ? '' : 'leer') + (i === lfd ? ' lfd' : ''); });
}
function schlossAuf() {
  if (S.fach || schlossEl.classList.contains('an')) return;
  $('#meldung').classList.remove('an'); faden = 'schloss'; letzteAktion = performance.now(); schlossZeigen(); schlossEl.classList.add('an');
  if (!localStorage.getItem('uhrmacher_schloss16')) { localStorage.setItem('uhrmacher_schloss16', '1'); schlossMeldung('Drehen: im Kreis wischen oder die Knöpfe nutzen.'); }
}
function schlossZu() { schlossEl.classList.remove('an'); }

const NAH = [[0,0],[12,0],[-12,0],[0,12],[0,-12],[20,0],[-20,0],[0,20],[0,-20],[15,15],[-15,15],[15,-15],[-15,-15]];
async function tippen(x, y) {
  if (!pendel || busy || zustand === 'ende') return;
  if ($('#brief').classList.contains('an')) { briefZu(); return; }
  let hit; const wichtig = [...(S.fach ? [kurbel, brief].filter(o => o && o.visible && o.parent === lade) : []), ...(S.tuer && !S.rad && radAblage && radAblage.visible ? [radAblage] : [])];   // v1.7.2: auch Ersatzrad   // kleine Teile in der Schublade zuerst (Trefffläche ~44 px)
  if (wichtig.length) for (const [dx, dy] of NAH) { maus.set((x + dx) / innerWidth * 2 - 1, -((y + dy) / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera); hit = ray.intersectObjects(wichtig, true)[0]; if (hit) break; }
  if (!hit) for (const [dx, dy] of NAH) { hit = treffer(x + dx, y + dy); if (hit) break; }
  if (!hit) { gewaehlt = null; invZeigen(); return; }
  const n = hit.object.name; log('Tipp ' + n); letzteAktion = performance.now(); faden = FADEN(n);
  busy = true; try { await handle(n, hit.object, hit.point); } finally { busy = false; }
  speichern();
}
let zustand = 'spiel';
async function handle(n, o, punkt) {
  // --- Faden A: Pendel ---
  if (n === 'M_hebel') {
    if (S.arret) { ton('klopf', .3, 1.5); return; }
    if (!pastOK()) { ton('klopf', .5, 1.1); zucke(hebel, .003); melde('Der Hebel ist festgerostet.'); return; }
    ton('ratsche', .8, .8); await tween(.6, t => hebel.rotation.z = 1.15 * t, federn); ton('schloss', .4, 1.4); S.arret = true;
    geloest('arret', 'Der Hebel gibt das Pendel frei. Drüben, und damit auch hier.'); return;
  }
  if (n === 'M_gewicht') {
    if (S.pendel) { melde('Es läuft. Lass es laufen.'); return; }
    S.kerbe = (S.kerbe + 1) % 4; ton('ratsche', .6, 1.4 - S.kerbe * .15); const y0 = gewicht.position.y, y1 = KERBEN[S.kerbe] - 2.1;
    await tween(.45, t => gewicht.position.y = y0 + (y1 - y0) * t, federn); ton('klopf', .35, 1.8); return;
  }
  if (n === 'E_pendel') {
    if (S.pendel) { melde('Tick … tack. Das Werk atmet.'); return; }
    if (!S.arret) { ton('klopf', .4, 1.3); zucke(pendel, .004); melde('Das Pendel ist festgeklemmt.'); return; }
    if (schwingAmp > .02) return;
    schwingT0 = performance.now(); schwingAmp = .16; schwingAus = S.kerbe !== KERBE_OK; ton('holz', .4, 1.6);
    if (schwingAus) { await warte(1.2); melde('Der Takt stolpert gegen die Glocke. Das Pendel läuft sich tot.'); }
    else { await warte(PERIODE[KERBE_OK]); ton('glocke_turm', .55, 1.0); S.pendel = true; geloest('pendel', 'Der Takt trifft die Glocke. Das Werk atmet.'); await pruefeFinale(); }
    return;
  }
  if (n === 'ziffern') { melde(S.zeit > .7 ? 'Frisch gravierte Ziffern um den Knauf, keine abgegriffen.' : 'Um den Knauf stehen Ziffern. Die 3, die 5 und die 7 sind blank gegriffen, als hätte jemand sie tausendmal gedreht.', 7000); return; }
  if (n === 'zettel') { if (!S.zettel) { S.zettel = true; speichern(); } melde('„Für Ilse, falls ich fort bin: Wie die Uhr – zurück – wie die Uhr. Erst die kleinste Zahl, dann die größte, dann die übrige. Welche, wissen Deine Finger. — Vater“', 12000); return; }
  if (n === 'inschrift') { melde(S.zeit > .25 && S.zeit < .75 ? 'Zwischen den Zeiten fügt sich die Schrift zusammen.' : 'Eine Inschrift. Es fehlen Buchstaben.'); return; }
  if (n === 'M_glocke') { ton('glocke_turm', .6, 1); glockeSchlag = .6; return; }
  // --- Faden B: Werk ---
  if (n === 'H_tuer' || n === 'M_tuerknopf') {
    if (S.tuer) { ton('knarren', .2, 1.4); return; }
    if (!pastOK()) { ton('knarren', .4, 1.5); zucke(tuer, .004, 'z'); melde('Die Tür klemmt. Das Holz hat sich verzogen.'); return; }
    ton('knarren', 1, 1); await tween(1.9, t => tuer.rotation.y = knopf.rotation.y = 1.6 * t, schwer); S.tuer = true;
    geloest('tuer', 'Damals ging sie leicht auf. Sie steht noch offen.'); blick.zYaw = .9; return;
  }
  if (n === 'M_rad_bruch') { ton('klopf', .5, 1.6); melde('Ein Rad mit ausgebrochenen Zähnen. So läuft hier nichts.'); return; }
  if (n === 'M_rad_ablage') {
    if (!pastOK() || S.rad) return;
    if (!S.tuer) { ton('schluessel', .3, 1.2); zucke(radAblage, .004); melde('Das Rad bleibt in seiner Zeit. Es gehört in das Werk, nicht in Deine Tasche.'); return; }
    ton('schluessel', .7, 1.1); const p0 = radAblage.position.clone(), q0 = radAblage.quaternion.clone(), p1 = radHeil.position.clone();
    await tween(1.6, t => { radAblage.position.lerpVectors(p0, p1, t).y += Math.sin(t * Math.PI) * .5; radAblage.quaternion.slerpQuaternions(q0, radHeil.quaternion, t); });
    ton('ratsche', .9, 1); ton('schloss', .5, 1.3, .1); S.rad = true; radHeil.visible = true; radBruch.visible = false; radAblage.visible = false; radAblage.position.copy(p0); radAblage.quaternion.copy(q0);
    blick.zYaw = .9; blick.zDist = Math.min(blick.zDist, 5); zucke(radHeil, .004);   // v1.7.1: Blick aufs Werk, damit man das eingesetzte Rad sieht
    geloest('rad', 'Das Rad wandert ins Werk und sitzt – die Schale ist leer. Es bleibt eingesetzt, in dieser Zeit und in Deiner.'); await pruefeFinale(); return;
  }
  if (/^M_rad|^E_innen/.test(n) && S.tuer) { ton('klopf', .25, 1.7); return; }
  // --- Faden C: Federschloss ---
  if (n === 'knauf') {
    if (S.fach) { ton('ratsche', .2, 1.5); return; }
    schlossAuf(); return;
  }
  if (n === 'kurbel' && kurbel.parent === lade) { ton('schluessel', .6, 1.4); kurbel.visible = false; S.inv.push('kurbel'); invZeigen(); geloest('kurbel', 'Eine Aufzugkurbel, abgegriffen.'); return; }
  if (n === 'brief') { briefAuf(); return; }
  // --- Engstelle: Kurbel ins Zifferblatt, Zeiger stellen ---
  if ((n === 'loch' || n === 'blatt') && !S.kurbelDrin && !S.offen) {
    if (gewaehlt !== 'kurbel') { ton('klopf', .3, 1.6); melde(n === 'loch' ? 'Ein Aufzugsloch.' : 'Die Zeiger stehen auf eins.'); return; }
    S.inv = S.inv.filter(i => i !== 'kurbel'); gewaehlt = null; invZeigen(); S.kurbelDrin = true; kurbelEinsetzen(true); ton('schluessel', 1, .9);
    geloest('einsetzen', S.rad ? 'Die Kurbel greift.' : 'Die Kurbel sitzt, aber sie greift ins Leere.'); return;
  }
  if ((n === 'kurbel' || n === 'loch' || n === 'blatt') && S.kurbelDrin && !S.offen) {
    if (!S.rad) { ton('ratsche', .5, 2.2); await tween(.5, t => kurbel.rotation.y = -t * Math.PI * 2); melde('Die Kurbel dreht leer. Im Werk fehlt etwas.'); return; }
    S.zeiger = (S.zeiger + 1) % 48; ton('ratsche', .7, 1.1); if (S.zeiger % 4 === 0) ton('glocke_turm', .22, 1, .2);
    await zeigerStellen(true); rad1.rotation.x -= .3; rad3.rotation.x += .65; radHeil.rotation.x += .42;
    if (S.zeiger === ZIEL_ZEIT) { if (!S.pendel) melde('Drei Viertel vier. Aber das Pendel ruht. Nicht weiterdrehen – sonst überdreht die Feder.'); await pruefeFinale(); }
    if (S.zeiger === ZIEL_ZEIT + 1 && (S.ueber || 0) < 3) { S.ueber = (S.ueber || 0) + 1; ueberdreht('K1 Kurbel'); ton('knarren', .6, .7); melde('Das Werk ächzt. Zu weit gedreht – die Feder merkt es sich.'); speichern(); }
    if (S.zeiger > ZIEL_ZEIT) melde((S.zeiger === ZIEL_ZEIT + 1 ? 'Das Werk ächzt. Zu weit gedreht. ' : 'Schon vorbei. ') + 'Zurück geht nicht, nur im Kreis weiter: noch ' + (48 - S.zeiger + ZIEL_ZEIT) + ' Drehungen bis Viertel vor vier.');
    return;
  }
  if (n === 'figur' && S.offen) { S.fertig = true; zustand = 'ende'; ton('glocke_lang', .8); ende(); return; }
  ton('klopf', .25, 1.4);
}
async function pruefeFinale() {
  if (S.offen || !(S.pendel && S.rad && S.kurbelDrin && S.zeiger === ZIEL_ZEIT)) return;
  S.offen = true; speichern(); log('Finale');
  blick.zYaw = 0; blick.zPitch = .15; blick.zDist = 9; zielZ.set(0, 2.3, 0);
  await warte(.8); for (let i = 0; i < 3; i++) { ton('glocke_turm', .95, 1, 0); glockeSchlag = 1; await warte(1.3); }
  ton('glocke_turm', .7, 1.26); glockeSchlag = 1; await warte(1.2);
  ton('schloss', .9, .7); await tween(2.2, t => blattPivot.rotation.y = -1.9 * t, schwer);
  figur.visible = true; figur.traverse(o => { o.castShadow = false; }); funkenStart(); ton('knarren', .5, 1.2);   // v1.0: Figur ohne Schattenpass (Budget 60 Calls im Finale)
  await tween(2.4, t => { figur.position.z = .28 + .22 * t; figur.rotation.y = t * Math.PI * 2; });
  geloest('offen', 'Hinter dem Zifferblatt wartet eine kleine Figur aus Messing.');
}
function briefAuf() {
  const b = $('#brief'); b.querySelector('.alt').textContent = BRIEF_ALT; b.querySelector('.frisch').textContent = BRIEF_NEU; b.classList.add('an'); briefStellen();
  ton('schublade', .2, 2.2); log('Brief auf, zeit ' + S.zeit.toFixed(2));
}
function briefStellen() { const f = THREE.MathUtils.smoothstep(S.zeit, .5, .95); const b = $('#brief'); b.querySelector('.frisch').style.opacity = f; b.querySelector('.alt').style.opacity = .55 * (1 - f);
  if (f > .9 && !S.brief) { S.brief = true; geloest('brief'); } }
function briefZu() { $('#brief').classList.remove('an'); }
$('#brief').addEventListener('click', briefZu);
async function ende() {
  log('Kapitel 1 beendet in ' + Math.round(S.spielzeit) + ' s, Hinweise ' + S.hinweis); localStorage.setItem('uhrmacher_k1_fertig', '1'); sepiaZiel = 1; speichern();
  const min = Math.max(1, Math.round(S.spielzeit / 60));
  $('#bilanz').textContent = min + (min === 1 ? ' Minute · ' : ' Minuten · ') + (S.hinweis ? S.hinweis + (S.hinweis === 1 ? ' Hinweis' : ' Hinweise') : 'ohne Hinweis');
  await warte(2.5); $('#ende').classList.add('an');
}
let vz = 0, sepiaZiel = 0, sepia = 0, glockeSchlag = 0;
// Zeitrad
function zeitUI(an) {
  const z = $('#zeit'); z.classList.toggle('an', an); setzeZeit(S.zeit);
  if (z.dataset.ok) return; z.dataset.ok = 1;
  let ziehen = false; const setz = e => { const r = z.getBoundingClientRect(); setzeZeit(THREE.MathUtils.clamp(1 - (e.clientY - r.top) / r.height, 0, 1)); };
  z.addEventListener('pointerdown', e => { ziehen = true; z.setPointerCapture(e.pointerId); setz(e); e.stopPropagation(); });
  z.addEventListener('pointermove', e => ziehen && setz(e));
  z.addEventListener('pointerup', () => { ziehen = false; speichern(); });
}
let letzteRaste = -1;
function setzeZeit(v) {
  S.zeit = v; $('#zeit i').style.bottom = `calc(${v * 100}% - 22px)`;
  const r = Math.round(v * 12); if (r !== letzteRaste) { if (letzteRaste >= 0) { ton('ratsche', .22, 1.3 + r * .03); if (r === 0 || r === 12) ton('glocke', .18, r ? .75 : 1.5); } letzteRaste = r; }
  if ($('#brief').classList.contains('an')) briefStellen();
}
// Hinweise: 3 Stufen je offenem Ziel, Faden = zuletzt berührter Bereich
const HINWEISE = {
  arret: ['Das Pendel hängt fest. Nicht jedes Hindernis ist alt.', 'Der Hebel im Pendelfenster ist heute festgerostet. Wie war er 1889?', 'Zeitrad ganz nach oben (1889), dann den Hebel neben dem Pendel antippen.'],
  kerbe: ['Das Pendel braucht die richtige Länge.', 'Unter der Glocke steht eine Inschrift. Heute fehlt jeder zweite Buchstabe, 1889 auch – nur andere.', 'Zeitrad in die Mitte: „Das Pendel hängt in der dritten Kerbe“. Gewicht antippen, bis es in der dritten Kerbe von oben sitzt.'],
  stoss: ['Das Gewicht sitzt richtig.', 'Ein Pendel muss man anstoßen.', 'Tippe auf die Pendelstange.'],
  tuer: ['Das Werk liegt rechts hinter einer Tür.', 'Heute klemmt sie. Was Du drüben öffnest, bleibt offen.', 'Zeitrad nach oben (1889), dann die rechte Seitentür antippen.'],
  rad: ['Im Werk fehlt ein ganzes Rad.', 'In 1889 liegt auf der Messingschale am Sockel noch ein Rad. Mitnehmen kannst Du es nicht.', 'In 1889 mit offener Seitentür das Rad auf der Schale antippen – es wird drüben eingesetzt.'],
  schloss: ['Die Schublade hat ein Zahlenschloss. Tippe auf den Messingknauf, dann siehst Du die Scheibe groß. Sieh Dir die Ziffern heute und 1889 an.', 'Heute sind 3, 5 und 7 blank gegriffen. Links neben dem Knauf steckt ein Zettel des Vaters (in 1889 gut lesbar): „Wie die Uhr – zurück – wie die Uhr. Erst die kleinste Zahl, dann die größte, dann die übrige.“', 'Knauf antippen: „wie die Uhr“ bis 3, dann „zurück“ bis 7, dann „wie die Uhr“ bis 5. Unter der Scheibe muss ↻ 3 · ↺ 7 · ↻ 5 stehen. Dann „Schublade ziehen“.'],
  kurbel: ['In der Schublade liegt etwas.', 'Nimm die Kurbel, lies den Brief.', 'Kurbel antippen, Brief antippen (mit Zeitrad oben ist die Tinte frisch).'],
  einsetzen: ['Die Kurbel passt irgendwo am Turm.', 'Im Zifferblatt ist ein kleines Loch.', 'Kurbel unten wählen, dann das Loch im Zifferblatt antippen.'],
  zeiger: ['Ilse nennt eine Uhrzeit.', 'Lies Ilses Brief in 1889: Die Tinte ist dann frisch.', 'Kurbel drehen, bis die Zeiger auf drei Viertel vier stehen (3:45). Werk muss laufen: Rad drin, Pendel im Takt.'],
  figur: ['Etwas hat sich geöffnet.', 'Hinter dem Zifferblatt.', 'Tippe auf die kleine Figur.'] };
function offeneZiele() {
  const A = !S.arret ? 'arret' : S.pendel ? null : S.kerbe !== KERBE_OK ? 'kerbe' : 'stoss';
  const B = !S.tuer ? 'tuer' : !S.rad ? 'rad' : null;
  const C = !S.fach ? 'schloss' : (kurbel.parent === lade && kurbel.visible) || !S.brief ? 'kurbel' : null;
  const D = S.offen ? 'figur' : (S.inv.includes('kurbel') && !S.kurbelDrin) ? 'einsetzen' : S.kurbelDrin ? (S.zeiger !== ZIEL_ZEIT ? 'zeiger' : (A || B)) : null;
  return { pendel: A, werk: B, schloss: C, finale: D };
}
let hinweisZiel = null, hinweisStufe = 0;
// v1.5: Tipp-Kasten bleibt stehen, bis das Ziel gelöst ist, der nächste Tipp kommt oder er angetippt wird
const TIPPBOX = (() => { const st = document.createElement('style'); st.textContent = '#tippbox{position:fixed;z-index:8;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translate(-50%,20px);max-width:min(560px,86vw);padding:12px 40px 12px 18px;border-radius:20px;background:rgba(20,23,29,.78);-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);border:1px solid #e8c77a44;box-shadow:0 10px 40px #0009;color:#e9dcc0;font:15px/1.45 Georgia,serif;opacity:0;pointer-events:none;transition:opacity .45s,transform .55s cubic-bezier(.2,1.3,.3,1)}#tippbox.an{opacity:1;transform:translate(-50%,0);pointer-events:auto}#tippbox b{display:block;font:italic 12px Georgia,serif;color:#e8c77a;margin-bottom:3px;letter-spacing:.05em}#tippbox i{position:absolute;right:12px;top:9px;font-style:normal;color:#c9b38a99;font-size:18px}@media (prefers-reduced-motion:reduce){#tippbox{transition:opacity .2s}}'; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'tippbox'; el.setAttribute('role', 'status'); document.body.appendChild(el);
  el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => { e.stopPropagation(); el.classList.remove('an'); });
  return { zeigen(kopf, text) { el.innerHTML = '<b></b><span></span><i>×</i>'; el.querySelector('b').textContent = kopf; el.querySelector('span').textContent = text; el.classList.remove('an'); void el.offsetWidth; el.classList.add('an'); }, aus() { el.classList.remove('an'); }, get an() { return el.classList.contains('an'); } }; })();
setInterval(() => { if (TIPPBOX.an && hinweisZiel && !Object.values(offeneZiele()).includes(hinweisZiel)) TIPPBOX.aus(); }, 500);
function hinweis() {
  const z = offeneZiele(); const ziel_ = z[faden] || z.finale || z.pendel || z.werk || z.schloss; if (!ziel_) return;
  if (hinweisZiel !== ziel_) { hinweisZiel = ziel_; hinweisStufe = 0; }
  const h = HINWEISE[ziel_]; TIPPBOX.zeigen(hinweisStufe >= 2 ? 'Tipp 3 von 3 · Lösung' : 'Tipp ' + (hinweisStufe + 1) + ' von 3', h[Math.min(hinweisStufe, 2)]); S.hinweis++; log('Hinweis ' + ziel_ + '/' + hinweisStufe); hinweisStufe++; speichern();
}
let meldT; function melde(t, dauer = Math.max(4600, t.length * 75)) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('an'), dauer); }

// ---------- Hauptschleife ----------
kegel.raycast = () => { };
const NEU = new THREE.Color(0xe6c88a);   // frisch poliertes Messing: satt, nicht weißgelb
const uhr = new THREE.Clock(); let fpsN = 0, fpsT = 0, tickHalb = 0;
let letzteZeit = 0; const uhr2 = j => { const d = letzteZeit ? Math.min(.25, (j - letzteZeit) / 1000) : 0; letzteZeit = j; return d; };
function schleife() {
  requestAnimationFrame(schleife);
  if (window.__ruhe) return;   // nur Testwerkzeug (Software-Rendering ~1 fps): Bild kurz anhalten, damit ein Tipp sofort ankommt
  let dt = Math.min(uhr.getDelta(), .05); const zt = uhr.elapsedTime, jetzt = performance.now();
  if (window.__probe?.dtFest) dt = window.__probe.dtFest;
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const p = Math.min(1, (jetzt - tw.t0) / tw.dauer); tw.fn(tw.e(p)); if (p >= 1) { tweens.splice(i, 1); tw.r(); } }
  if (zeiger.size === 0) { blick.zYaw += blick.vy; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + blick.vp, -.1, 1.3); blick.vy *= .86; blick.vp *= .84; }
  const k = 1 - Math.pow(.001, dt);
  blick.yaw += (blick.zYaw - blick.yaw) * k; blick.pitch += (blick.zPitch - blick.pitch) * k; blick.dist += (blick.zDist - blick.dist) * k; ziel.lerp(zielZ, k);
  const gy = RM ? 0 : gyro.x * .18, gp = RM ? 0 : gyro.y * .1;
  const yaw = blick.yaw + gy, pitch = blick.pitch + gp;
  camera.position.set(ziel.x + Math.sin(yaw) * Math.cos(pitch) * blick.dist, ziel.y + Math.sin(pitch) * blick.dist, ziel.z + Math.cos(yaw) * Math.cos(pitch) * blick.dist);
  camera.lookAt(ziel);
  const pa = staubGeo.attributes.position.array;
  for (let i = 0; i < STAUB; i++) { pa[i * 3 + 1] += (Math.sin(zt * .3 + sv[i] * 9) * .002 + .0015) * (RM ? .3 : 1); pa[i * 3] += Math.sin(zt * .2 + i) * .0015; if (pa[i * 3 + 1] > 6) pa[i * 3 + 1] = 0; }
  staubGeo.attributes.position.needsUpdate = true;
  funken.visible = funkAktiv > 0; if (funkAktiv > 0) { funkAktiv = Math.max(0, funkAktiv - dt * .25); funken.material.opacity = funkAktiv;
    for (let i = 0; i < FUNKEN; i++) { fv[i].y -= dt * .5; fp[i * 3] += fv[i].x * dt; fp[i * 3 + 1] += fv[i].y * dt; fp[i * 3 + 2] += fv[i].z * dt; }
    fGeo.attributes.position.needsUpdate = true; }
  const flack = 1;   // v0.9.2: kein Lampenflackern
  lampe.intensity = 300 * flack;
  if (pendel) {
    // Pendel: berechnete Schwingung (Periode je Kerbe), Ticken auf jedem Umkehrpunkt
    const T = PERIODE[S.kerbe]; let w = 0;
    if (S.pendel) { pAmp += (.12 - pAmp) * Math.min(1, dt * .6); w = Math.sin(((jetzt - schwingT0) / 1000) * Math.PI * 2 / T) * pAmp; }
    else if (schwingAmp > 0) { const t = (jetzt - schwingT0) / 1000; const amp = schwingAus ? schwingAmp * Math.exp(-t * .7) : schwingAmp; w = Math.sin(t * Math.PI * 2 / T) * amp; if (amp < .004) schwingAmp = 0; }
    pendel.rotation.z = w;
    const h = Math.floor((((jetzt - schwingT0) / 1000) * 2) / T); if ((S.pendel || schwingAmp > .01) && h !== tickHalb) { tickHalb = h; ton('pendel', S.pendel ? .55 : .35, (h % 2 ? 1.0 : .92) + (S.pendel ? 0 : Math.random() * .06)); }
    if (S.pendel && S.rad) { rad1.rotation.x -= dt * .08; rad3.rotation.x += dt * .17; radHeil.rotation.x += dt * .11; }
    glockeSchlag = Math.max(0, glockeSchlag - dt * .8); glocke.rotation.z = Math.sin(zt * 9) * .05 * glockeSchlag;
    if (S.offen && figur.visible && zustand !== 'ende') figur.rotation.y += dt * .4;
    // Zeitfeder: Materialien, Glas, Zifferblatt, Inschrift, Ersatzrad
    vz += (S.zeit - vz) * (RM ? 1 : Math.min(1, k * .4)); ALT_U.value = 1 - vz; const v = vz; pEnde.m.uniforms.verg.value = v; sepia += (sepiaZiel - sepia) * k * .3; pEnde.m.uniforms.sepia.value = sepia * .8;
    for (const m of zeitMats) { m.color.copy(m.userData.c0).lerp(NEU, v * .4); m.roughness = m.userData.r0 * (1 - v * .5); }
    glas.material.opacity = .26 - v * .16; glas.material.roughness = .42 - v * .38; glas.material.clearcoat = .1 + v * .5; blatt.material.clearcoatRoughness = .25 - v * .21; blattAltMat.opacity = 1 - THREE.MathUtils.smoothstep(v, .3, .9);
    if (zettel) { const zo = THREE.MathUtils.smoothstep(v, .55, .9); zettel.material.opacity = 1; zettel.material.color.setScalar(.62 + .38 * zo); zettel.material.emissiveIntensity = .25 + .2 * zo; zettel.visible = !S.fach; ziffer1889.material.opacity = zo; zifferHeute.material.opacity = 1 - zo; }
    inschrift[0].material.opacity = THREE.MathUtils.smoothstep(v, .2, .55); inschrift[0].visible = inschrift[0].material.opacity > .01; inschrift[1].visible = v < .8; if (S.offen) inschrift[0].visible = inschrift[1].visible = false; inschrift[1].material.opacity = 1 - THREE.MathUtils.smoothstep(v, .45, .8);   // v1.5: stand versehentlich im Kommentar
    ablageMat.opacity = THREE.MathUtils.smoothstep(v, .4, .75); radAblage.visible = !S.rad && ablageMat.opacity > .01;
    zeitDetailsStellen(v); glasBrechung(v);
  }
  if (performance.now() - letzteAktion > 25000 && !S.fertig) { letzteAktion = performance.now(); $('#hilfe').classList.add('puls'); }
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  if (window.__probe) window.__probe.calls = renderer.info.render.calls, window.__probe.tris = renderer.info.render.triangles;
  pHell.m.uniforms.t.value = rtMain.texture; renderer.setRenderTarget(rtA); renderer.render(pHell.s, quadCam);
  for (let i = 0; i < 3; i++) {
    pBlur.m.uniforms.t.value = rtA.texture; pBlur.m.uniforms.d.value.set((1 + i) / rtA.width, 0); renderer.setRenderTarget(rtB); renderer.render(pBlur.s, quadCam);
    pBlur.m.uniforms.t.value = rtB.texture; pBlur.m.uniforms.d.value.set(0, (1 + i) / rtA.height); renderer.setRenderTarget(rtA); renderer.render(pBlur.s, quadCam);
  }
  pEnde.m.uniforms.t.value = rtMain.texture; pEnde.m.uniforms.b.value = rtA.texture; pEnde.m.uniforms.zeit.value = zt % 10;
  renderer.setRenderTarget(null); renderer.render(pEnde.s, quadCam); ringFolgen();
  if (zustand !== 'ende' && !document.hidden && $('#titel').classList.contains('weg')) S.spielzeit += uhr2(jetzt);
  fpsN++; if (zt - fpsT > 1) { $('#fps').textContent = fpsN + ' fps' + (skal < 1 ? ' · ' + Math.round(skal * 100) + '%' : '');
    const alt = skal; langsam = fpsN < 31 ? langsam + 1 : 0; schnell = fpsN > 50 ? schnell + 1 : 0;
    if (langsam >= 3 && skal > .55) { skal = Math.max(.55, skal - .15); langsam = 0; } else if (schnell >= 10 && skal < 1) { skal = Math.min(1, skal + .15); schnell = 0; }
    if (alt !== skal) { groesse(); log('Auflösung ' + Math.round(skal * 100) + '% bei ' + fpsN + ' fps'); } fpsN = 0; fpsT = zt; }
}
schleife();

const hatStand = !!localStorage.getItem(SPEICHER) && !S.fertig;
$('#start').textContent = hatStand ? 'Fortsetzen' : 'Beginnen';
$('#start').onclick = () => { tonStart(); gyroAn(); $('#titel').classList.add('weg'); log('K1 gestartet');
  setTimeout(() => melde(hatStand ? 'Weiter, wo Du warst.' : 'Königsberg, die Werkstatt. Das Turmuhr-Modell steht still, seit 1889.'), 1600); };
$('#musik').classList.toggle('aus', musikAus);
$('#musik').onclick = e => { e.stopPropagation(); musikAus = !musikAus; localStorage.setItem('uhrmacher_musik', musikAus ? '0' : '1'); $('#musik').classList.toggle('aus', musikAus); tonStart(); musikStellen(false); log('Musik ' + (musikAus ? 'aus' : 'an')); };
$('#hilfe').onclick = e => { e.stopPropagation(); $('#hilfe').classList.remove('puls'); hinweis(); };
$('#neu').onclick = () => { localStorage.removeItem(SPEICHER); localStorage.removeItem(SPEICHER + '_b'); location.reload(); };
$('#weiter').onclick = () => { location.href = 'k2.html'; };
window.__probe = { teile, LOG, tippen, S, schlossAuf, get zettel() { return zettel; }, camera, handle, setzeZeit, blick, ziel, get knauf() { return knauf; }, knaufMitte, get kurbel() { return kurbel; }, pruefeFinale };
if (new URLSearchParams(location.search).has('dbg')) Object.defineProperty(window.__probe, 'dbg', { get: () => ({ glas, glasStaub, weben, renderer, scene, pEnde }) });   // nur mit ?dbg
