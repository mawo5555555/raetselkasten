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
const AENDERUNGEN = ['M2 v1.7.4 (18.12.2026): Acht Verbesserungen: klarere Hinweise an Kurbel, Inschrift, Tasten, Stiften, Tintenfass und Tempo; ehrlicher Schlusstext.', 'M2 v1.7.3 (12.12.2026): Im Hochformat liegt das Bild etwas weiter links, damit nichts Wichtiges unter dem Zeitrad verschwindet; Zeitrad fängt keine Tipps neben sich mehr ab.', 'M2 v1.7.2 (11.12.2026): Klopfen gibt auch ohne Ton eine Textrückmeldung, kleine Teile in Kapitel 1 leichter zu treffen, ausgeblendete Einführungskarte schluckt keine Tipps mehr.', 'M2 v1.7.1 (09.12.2026): deutlichere Rückmeldungen – falsche Einstellung an Rätseln wird gemeldet, eingesetzte Teile zeigt die Kamera.', 'M2 v1.7 (09.12.2026): Bedienung nach Spieldesign-Leitfaden: jeder Tipp zeigt einen Ring (auch ins Leere), kleine Teile lassen sich leichter treffen, Knöpfe mind. 44 px, Tipp-Knopf leuchtet schon nach 25 s Stillstand, dritter Tipp als „Lösung“ gekennzeichnet, Einführung verdeckt das Menü nicht mehr, Lade-Wächter statt ewigem „lade …“.', 'M2 v1.6 (08.12.2026): Bewegen ruhiger: Zoom gleitet zum Finger statt zu springen, nach dem Zoomen dreht der übrig gebliebene Finger nicht mehr ungewollt, Drehen herangezoomt feiner, kein Nachschwingen nach Stillhalten.', 'M2 v1.5 (07.12.2026): Hauptmenü-Knopf oben links (Kapitelwahl), Zoom zielt auf die Finger, mit zwei Fingern verschieben; Tipp-Knopf beschriftet, Tipps bleiben stehen bis gelöst (antippen schließt). Kapitel 1: Federschloss per Kreiswischen drehen, Zahlenring 0–9 mit Rastenanzeige, Hinweis korrigiert.', 'M2 v1.4 (07.12.2026): Zoom bleibt stehen (Safari-Seitenzoom gesperrt), Bewegungssteuerung per Neigen abgeschaltet. Neuer Name „Ilses Uhr“, neues App-Symbol (Taschenuhr).', 'M2 v1.3 (07.12.2026): Parkett warm und großes Fischgrät, Tischplatte heller mit weichem Lackglanz.', 'M2 v1.2 (07.12.2026): Tischholz warmbraun (Umgebungsglanz gedämpft), Mahagoni ruhig und dunkel, Teppich mit Medaillon scharf + Normal-/Rauheitskarte.', 'M2 v1.1 (07.12.2026): Gemini-Bilder: Nussbaum, Mahagoni, Messing, Parkett, Teppich, Akanthus, Werkstatt-Kulisse.', 'M2 v1.0 (07.12.2026): Eck-Rosetten als geschnitzte Blüten, Feinschliff.', 'M2 v0.9.9 (07.12.2026): Prolog beginnt nah an der Kassette und fährt langsam zurück; Tischschnitzerei als echtes Relief; Boden läuft weich in den Raum aus.', 'M2 v0.9.8 (07.12.2026): Prolog: Tisch neu geschnitzt (Akanthus-Fries, Profile, gedrechselte Beine) und ganz im Bild, dynamische Auflösung für flüssige 30 fps.', 'M2 v0.9.7 (07.12.2026): Prolog ohne Flimmern, Tisch mit Beinen ganz im Bild, Überdrehen der Feder wird gezählt.', 'M2 v0.9.6 (06.12.2026): Prolog: Tisch mit gedrechselten Beinen und Schnitzzarge, Dielenboden mit Teppich, Kamera etwas weiter weg.', 'M2 v0.9.5 (06.12.2026): Kapitel 1: hellere Werkstatt-Kulisse, ruhigere Glasbrechung, Bronzeglocke, schneller auf dem Handy.', 'M2 v0.9.4 (06.12.2026): Prolog: kein greller Glanz mehr an der oberen Messingkante der Kassette. Kapitel 1: eigene Werkstatt-Kulisse, Glas mit Brechung, Bronzeglocke, deutlichere Alterung heute.', 'M2 v0.9.3 (06.12.2026): Prolog: kein Leuchtschleier mehr am Messing (Bloom nur für echte Lichtquellen), Messing satter; Kassette passt im Hochformat ganz ins Bild.', 'M2 v0.8 (06.12.2026): Kapitel 1 „Werkstatt Königsberg“ (Turmuhr-Modell, 10 Rätsel) spielbar, Kapitelwahl auf dem Titel, Weiter-Knopf am Prolog-Ende.', 'M1 v0.7 (06.12.2026): echte Aufnahmen statt Synthesizer-Töne (CC0/PD), Klaviermusik Satie mit Musik-Schalter, Offline-PWA (Service Worker, Icons), Hinweiszähler, Endbild mit Bilanz, Logbuch per Tipp auf die Versionsmarke.', 'M1 v0.6.2: Geheimfach-Licht, Feinschliff Prolog.'];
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
const DPR0 = Math.min(devicePixelRatio, MOBIL ? 1.4 : 2); let DPR = DPR0, skal = 1, langsam = 0, schnell = 0;   // v0.9.8: dynamische Auflösung wie K1
renderer.setPixelRatio(DPR);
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
// Kulisse: eigenes CC0-HDRI (Poly Haven) als Hintergrund, unscharf aber erkennbar; Spiegelungen bleiben von der Lounge
const KULISSE = { hdr: 'kulisse_notariat', blur: .035, hell: .22, dreh: 0.6 };
function kulisseBake(hdr) {   // v1.1: Prolog-Hintergrund = HDRI + Werkstatt-Leinwand, einmal in Würfel gebacken
  const ks = new THREE.Scene(); ks.background = hdr; ks.backgroundIntensity = 1; if (!kulissenBild(ks, false)) return null; ks.children[0].material.color.set(0xc8a888);
  const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 80, rt); cc.position.set(0, 2.5, 0); cc.update(renderer, ks); ks.children[0].geometry.dispose();
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose(); return tex; }
aiBereit.then(() => new RGBELoader().load('../assets/hdri/' + KULISSE.hdr + '.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; scene.background = kulisseBake(t) || t; scene.backgroundBlurriness = KULISSE.blur; scene.backgroundIntensity = KULISSE.hell; log('Kulisse geladen'); }));

// ---------- Nachbearbeitung: HDR-Ziel, Bloom, ACES, Vignette, Korn ----------
const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
let HOCH = 1; let rtMain, rtA, rtB;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const vs = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (fs, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); s.add(new THREE.Mesh(quadGeo, m)); return { m, s }; };
const pHell = pass(`uniform sampler2D t; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); gl_FragColor=vec4(c*smoothstep(4.0,9.0,l),1.); }`, { t: { value: null } });
const pBlur = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb*.227;
    c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;
    c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
const pEnde = pass(`uniform sampler2D t; uniform sampler2D b; uniform float zeit; uniform float belicht; uniform float verg; uniform float sepia; uniform vec2 res; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 o=(vUv-.5)*.0018;
    vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
    c+=texture2D(b,vUv).rgb*.14;
    c=aces(c*belicht);
    c=pow(c,vec3(1./2.2));
    float lu=dot(c,vec3(.299,.587,.114)); c=mix(c,vec3(lu)*vec3(1.12,.96,.74),clamp(verg*.3+sepia,0.,1.));
    float v=smoothstep(1.15,.25,length((vUv-.5)*vec2(res.x/res.y,1.)*.95));
    c*=mix(.25,1.,v);
    c+=(hash(vUv*res+zeit)-.5)*.035;
    gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, zeit: { value: 0 }, belicht: { value: 1.0 }, verg: { value: 0 }, sepia: { value: 0 }, res: { value: new THREE.Vector2() } });

function groesse() {
  const w = innerWidth, h = innerHeight; DPR = DPR0 * skal;
  renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 40 : 25; HOCH = w < h ? Math.max(1, .78 * Math.tan(THREE.MathUtils.degToRad(13.5)) / (Math.tan(THREE.MathUtils.degToRad(20)) * camera.aspect)) : 1; if (w < h) camera.setViewOffset(w, h, 40, 0, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();   // 12.12.: Bild weg vom Zeitrad   // Hochformat: Kamera weiter weg statt Weitwinkel, Kassette passt in die Breite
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
const TOENE = { holz: 'holz.wav', schublade: 'schublade.wav', schluessel: 'schluessel.wav', schloss: 'schloss.wav', feder: 'feder.wav', ratsche: 'ratsche.wav', knarren: 'knarren.wav', klopf: 'klopf.wav', tick: 'tick.wav', glocke: 'glocke.m4a', glocke_lang: 'glocke_lang.m4a' };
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

// ---------- Kassette laden (v2: echte PBR-Materialien, Live-Licht) ----------
const teile = {}; let pivot = null, zahnrad = null;
const tl = new THREE.TextureLoader(); const A = '../assets/tex/';
const tx = (n, srgb) => { const t = tl.load(A + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const satz = n => ({ map: tx(n + '_diff', true), normalMap: tx(n + '_nor'), roughnessMap: tx(n + '_rough') });
const TX = { holz: satz('ai_nussbaum'), tisch: satz('ai_mahagoni'), leder: satz('brown_leather'), samt: satz('crepe_satin'), metall: satz('metal_plate') };   // v1.1: Gemini-Nussbaum/Mahagoni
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
  H: () => new THREE.MeshPhysicalMaterial({ ...FL.walnuss, color: 0x93705a, roughness: 1, clearcoat: .5, clearcoatRoughness: .18, envMapIntensity: .28, normalScale: new THREE.Vector2(.22, .22) }),
  L: () => new THREE.MeshPhysicalMaterial({ ...TX.leder, color: 0x7a3a28, roughness: 1, sheen: .4, sheenColor: 0x553322, envMapIntensity: .4 }),
  S: () => new THREE.MeshPhysicalMaterial({ ...TX.samt, color: 0x3a0710, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: .45, sheenColor: 0xa8404e, envMapIntensity: .06, normalScale: new THREE.Vector2(.9, .9) }),
  M: () => new THREE.MeshPhysicalMaterial({ ...FL.messing, color: 0xb09670, metalness: 1, roughness: 1, envMapIntensity: .9, normalScale: new THREE.Vector2(.35, .35) }),
  E: () => new THREE.MeshStandardMaterial({ color: 0x050403, roughness: .5, metalness: .3 }),
  T: () => new THREE.MeshPhysicalMaterial({ ...TX.tisch, color: new THREE.Color(0xffe2cc).multiplyScalar(1.4), roughness: 1, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .045 }),
};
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
// Überdreh-Zähler (gemeinsam mit kern.js, K2/K3): localStorage uhrmacher_ueberdreht
const ueberdreht = wo => { const n = +(localStorage.getItem('uhrmacher_ueberdreht') || 0) + 1; localStorage.setItem('uhrmacher_ueberdreht', String(n)); log('Überdreht (' + wo + '), gesamt ' + n); return n; };
new GLTFLoader().load(new URLSearchParams(location.search).get('glb') || 'kassette3.glb', g => aiBereit.then(() => {
  const root = g.scene;
  root.traverse(o => {
    if (o.name) teile[o.name] = o;
    if (!o.isMesh) return;
    const ao = o.material.map; const typ = o.name.startsWith('H_') && o.name.includes('_fut') ? 'A' : (o.name[0] in MATS && o.name[1] === '_') ? o.name[0] : 'H';
    const m = MATS[typ]();
    if (ao && o.geometry.attributes.uv1) { ao.channel = 1; ao.colorSpace = THREE.NoColorSpace; m.aoMap = ao; m.aoMapIntensity = 1; }
    o.material = m; o.castShadow = typ !== 'T'; o.receiveShadow = true;
  });
  scene.add(root); root.updateMatrixWorld(true);
  if (teile.T_tisch) { const t = teile.T_tisch, kb = new THREE.Box3().setFromObject(teile.H_korpus || root), tb = new THREE.Box3().setFromObject(t);   // Platte auf Tischmaß, Kante + Beine sichtbar
    const kw = kb.max.x - kb.min.x, kd = kb.max.z - kb.min.z; t.scale.x *= Math.min(1, kw * 2.0 / (tb.max.x - tb.min.x)); t.scale.z *= Math.min(1, Math.max(kd * 2.6, kw * 1.5) / (tb.max.z - tb.min.z)); t.updateMatrixWorld(true);
    scene.add(tischUnterbau(new THREE.Box3().setFromObject(t), t.material)); }
  // v0.9.4: Deckel-Oberkante blendete (scharfer Klarlack im Gegenlicht) → Lack weicher, Gegenlicht-Glanz gedämpft
  for (const n of ['H_deckel', 'M_rahmen']) teile[n]?.traverse(o => { const m = o.material; if (!o.isMesh || !m) return; if (m.clearcoat) { m.clearcoat = .22; m.clearcoatRoughness = .42; } if (m.metalness === 1) { m.color.multiplyScalar(.72); m.roughnessMap = null; m.roughness = .5; } m.envMapIntensity *= .55; m.specularIntensity = .55; log('Kante gedämpft ' + o.name); });
  const sp = teile['M_schloss']; if (sp) { const b = new THREE.Box3().setFromObject(sp), gr = b.getSize(new THREE.Vector3());
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(gr.x * .96, gr.y * .96), new THREE.MeshPhysicalMaterial({ map: fx('schlossplatte', true, 1), normalMap: fx('schlossplatte_nor', false, 1), roughnessMap: fx('schlossplatte_rough', false, 1), metalness: 1, roughness: 1, color: 0xe8d8c0, normalScale: new THREE.Vector2(.6, .6) }));
    pl.position.set((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, b.max.z + .002); pl.receiveShadow = true; pl.name = 'schloss_decal'; teile.schloss_decal = pl; sp.parent.attach ? sp.parent.attach(pl) : scene.add(pl); }
  const pk = teile['M_plakette']; if (pk) { const b = new THREE.Box3().setFromObject(pk), gr = b.getSize(new THREE.Vector3());
    const [tc, tb] = plakettenTex(); const pl = new THREE.Mesh(new THREE.PlaneGeometry(gr.x * .97, gr.z * .9), new THREE.MeshPhysicalMaterial({ map: tc, bumpMap: tb, bumpScale: 1.6, roughnessMap: FL.messing.roughnessMap, metalness: 1, roughness: .9, color: 0xc8b49c }));
    pl.rotation.x = Math.PI / 2; pl.position.set((b.min.x + b.max.x) / 2, b.min.y - .0015, (b.min.z + b.max.z) / 2); pl.name = 'M_plakette_decal'; pk.parent.attach(pl); }
  { const z = new THREE.Mesh(new THREE.PlaneGeometry(1.03, 1.26, 8, 8), new THREE.MeshStandardMaterial({ map: zeichnungTex(), roughness: .93, color: 0x8c806c }));
    const zp = z.geometry.attributes.position; for (let i = 0; i < zp.count; i++) zp.setZ(i, .0025 + Math.sin(zp.getX(i) * 3.1) * .0012 + Math.sin(zp.getY(i) * 2.3 + 1) * .001);
    z.geometry.computeVertexNormals(); z.rotation.x = Math.PI / 2; z.position.set(-.735, 1.4565, -.07); z.receiveShadow = true; z.name = 'zeichnung'; teile.deckel_pivot.attach(z); }
  pivot = teile['deckel_pivot']; zahnrad = teile['M_zahnrad'];
  zahnrad.material = zahnrad.material.clone(); zahnrad.material.emissive = new THREE.Color(0xffa040); zahnrad.material.emissiveIntensity = 0;
  aufbauen(); $('#lade').textContent = ''; $('#start').disabled = false; log('Modell v3 geladen, Schritt ' + S.schritt);
}), p => { if (p.total) $('#lade').textContent = 'lade Kassette … ' + Math.round(p.loaded / p.total * 100) + ' %'; }, e => { $('#lade').textContent = 'Fehler beim Laden'; log('Ladefehler ' + e); });

// Live-Licht: warme Lampe mit weichem Schatten, kühles Randlicht
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const lampe = new THREE.SpotLight(0xffc285, 260, 30, .42, .75, 2);
lampe.position.set(-5, 10, 6); lampe.target.position.set(0, .6, 0); lampe.castShadow = true;
lampe.shadow.mapSize.setScalar(MOBIL ? 1024 : 2048); lampe.shadow.bias = -.0004; lampe.shadow.normalBias = .02; lampe.shadow.radius = 3; lampe.shadow.camera.near = 4; lampe.shadow.camera.far = 22;
scene.add(lampe, lampe.target);
const rand = new THREE.DirectionalLight(0xb0a090, .3); rand.position.set(6, 4, -6); scene.add(rand);
scene.add(new THREE.HemisphereLight(0x302820, 0x050403, .12));
const fuell = new THREE.DirectionalLight(0xffd8b0, .22); fuell.position.set(5, 2.5, 7); scene.add(fuell);
// Kontaktschatten: weicher dunkler Fleck direkt unter der Kassette
{ const t = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const ks = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); ks.rotation.x = -Math.PI / 2; ks.position.y = .004; scene.add(ks); }
const nischenLicht = new THREE.PointLight(0xffc89a, 0, 2.2, 1.2); nischenLicht.position.set(2.45, 1.0, .55); scene.add(nischenLicht);
const innenLicht = new THREE.PointLight(0xffa860, 0, 1.6, 2); innenLicht.position.set(-.72, 1.75, .22); scene.add(innenLicht);

// ---------- Kamera-Steuerung ----------
const blick = { yaw: -0.5, pitch: 0.34, dist: 8.8, zYaw: -0.5, zPitch: 0.3, zDist: 8.8, vy: 0, vp: 0 };
const ziel = new THREE.Vector3(0, .85, 0);
let fahrt = null;   // v0.9.9: Kamerafahrt beim Start – nah an der Kassette, dann langsamer Rückzug, Tisch mit Beinen bleibt sichtbar
let gyro = { x: 0, y: 0, bx: null, by: null };
const zeiger = new Map(); let ziehen = false, startXY = null, pinch0 = 0, nachPinch = false, letzteBew = 0, drehRef = 0;

// v1.5: Zoom zielt auf die Finger/den Mauszeiger, zwei Finger verschieben den Ausschnitt
const HEIM = ziel.clone(), zielZ = ziel.clone(); let mitte0 = null;
function verschiebe(px, py) {
  const w = 2 * blick.zDist * HOCH * Math.tan(camera.fov * Math.PI / 360) / innerHeight / camera.zoom, m = camera.matrixWorld.elements;
  zielZ.x += (m[0] * px - m[4] * py) * w; zielZ.y += (m[1] * px - m[5] * py) * w; zielZ.z += (m[2] * px - m[6] * py) * w;
  zielZ.x = THREE.MathUtils.clamp(zielZ.x, -2.2, 2.2); zielZ.y = THREE.MathUtils.clamp(zielZ.y, -.6, 3.8); zielZ.z = THREE.MathUtils.clamp(zielZ.z, -1.6, 1.6);
}
function zoomAuf(mx, my, faktor) {
  fahrt = null; const d0 = blick.zDist, d1 = THREE.MathUtils.clamp(d0 * faktor, 3.2, 20);
  if (d1 < d0) verschiebe((mx - innerWidth / 2) * (1 - d1 / d0), (my - innerHeight / 2) * (1 - d1 / d0));
  else if (d1 > d0) zielZ.lerp(HEIM, Math.min(1, (d1 - d0) / (20 * .8 - d0 > .1 ? 20 * .8 - d0 : .1)));   // beim Herauszoomen zurück zur Mitte
  blick.zDist = d1;
}
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY }); startXY = { x: e.clientX, y: e.clientY, t: performance.now() }; ziehen = false; if (zeiger.size === 1) nachPinch = false;
  if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); mitte0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; } });
canvas.addEventListener('pointermove', e => {
  if (!zeiger.has(e.pointerId)) return; const alt = zeiger.get(e.pointerId); const dx = e.clientX - alt.x, dy = e.clientY - alt.y;
  zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (zeiger.size === 2) { nachPinch = true; blick.vy = blick.vp = 0; const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (mitte0) verschiebe(mitte0.x - mx, mitte0.y - my); zoomAuf(mx, my, pinch0 / d); pinch0 = d; mitte0 = { x: mx, y: my }; ziehen = true; return; }
  if (Math.hypot(e.clientX - startXY.x, e.clientY - startXY.y) > 8) ziehen = true;
  if (ziehen && !nachPinch) { drehRef = drehRef || blick.zDist; const f = THREE.MathUtils.clamp(blick.zDist / drehRef, .35, 1); const ry = -dx * .006 * f, rp = dy * .004 * f; blick.zYaw += ry; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + rp, .05, 1.35); blick.vy = ry * .4; blick.vp = rp * .4; letzteBew = performance.now(); }
});
const hoch = e => { zeiger.delete(e.pointerId); if (performance.now() - letzteBew > 90) blick.vy = blick.vp = 0; if (!ziehen && startXY && zeiger.size === 0) tippen(e.clientX, e.clientY); };
canvas.addEventListener('pointerup', hoch); canvas.addEventListener('pointercancel', e => zeiger.delete(e.pointerId));
canvas.addEventListener('wheel', e => { zoomAuf(e.clientX, e.clientY, 1 + e.deltaY * .001); }, { passive: true });
function gyroAn() { return; // v1.4: Neigen abgeschaltet (Nutzerwunsch)

  const an = () => addEventListener('deviceorientation', e => { if (e.beta == null) return; if (gyro.bx == null) { gyro.bx = e.gamma; gyro.by = e.beta; }
    gyro.x = THREE.MathUtils.clamp((e.gamma - gyro.bx) / 30, -1, 1); gyro.y = THREE.MathUtils.clamp((e.beta - gyro.by) / 30, -1, 1); });
  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && an()).catch(() => { });
  else an();
}

// ---------- Prolog: Rätsel ----------
const ray = new THREE.Raycaster(); const maus = new THREE.Vector2();
let zustand = 'zu';
const LOESUNG = [1, 4, 2];          // Mond, Rad, Stern
const SYM = ['Sonne', 'Mond', 'Stern', 'Welle', 'Rad', 'Auge'];
const SPEICHER = 'uhrmacher_prolog_v1';
const S = Object.assign({ schritt: 0, klopf: 0, inv: [], scheiben: [0, 0, 3], feder: false, zeit: 0, hinweis: 0, spielzeit: 0 }, JSON.parse(localStorage.getItem(SPEICHER) || '{}'));
const speichern = () => { localStorage.setItem(SPEICHER, JSON.stringify(S)); localStorage.setItem(SPEICHER + '_b', JSON.stringify(S)); };
let gewaehlt = null; const klickbar = []; const extra = {};
// schritt: 0 Geheimfach suchen · 1 Schlüssel liegt frei · 2 Schlüssel nutzen · 3 Schublade offen, Feder nehmen · 4 Feder einsetzen · 5 Scheiben stellen · 6 Deckel offen · 7 Ende

function zeichneSym(g, i, cx, cy, r) {
  g.save(); g.translate(cx, cy); g.lineWidth = r * .13; g.lineCap = 'round'; g.beginPath();
  if (i === 0) { g.arc(0, 0, r * .4, 0, 7); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.moveTo(Math.cos(a) * r * .58, Math.sin(a) * r * .58); g.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); } }
  if (i === 1) { g.arc(0, 0, r * .75, Math.PI * .3, Math.PI * 1.7); g.arc(r * .35, 0, r * .55, Math.PI * 1.55, Math.PI * .45, true); }
  if (i === 2) { for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .36 : r * .85; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } }
  if (i === 3) { for (let k = -1; k <= 1; k++) { g.moveTo(-r * .8, k * r * .4); g.bezierCurveTo(-r * .3, k * r * .4 - r * .35, r * .3, k * r * .4 + r * .35, r * .8, k * r * .4); } }
  if (i === 4) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, b = a + Math.PI / 8; const p = (w, r2) => [Math.cos(w) * r2, Math.sin(w) * r2];
      const [x1, y1] = p(a - .2, r * .62), [x2, y2] = p(a - .2, r * .88), [x3, y3] = p(a + .2, r * .88), [x4, y4] = p(a + .2, r * .62), [x5, y5] = p(b + .2, r * .62);
      g[k ? 'lineTo' : 'moveTo'](x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.lineTo(x5, y5); } g.closePath();
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; g.moveTo(Math.cos(a) * r * .14, Math.sin(a) * r * .14); g.lineTo(Math.cos(a) * r * .55, Math.sin(a) * r * .55); } g.moveTo(r * .14, 0); g.arc(0, 0, r * .14, 0, 7); }
  if (i === 5) { g.moveTo(-r * .85, 0); g.quadraticCurveTo(0, -r * .75, r * .85, 0); g.quadraticCurveTo(0, r * .75, -r * .85, 0); g.moveTo(r * .25, 0); g.arc(0, 0, r * .25, 0, 7); }
  g.stroke(); g.restore();
}
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Konstruktionszeichnung (Tinte auf altem Papier) für die Deckel-Innenseite
function zeichnungTex() {
  return canvasTex(820, 1000, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 100, w / 2, h / 2, 700); gr.addColorStop(0, '#dccaa2'); gr.addColorStop(1, '#a88d5c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(90,60,25,${Math.random() * .07})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(120,80,30,${.04 + Math.random() * .06})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 50, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(80,60,40,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    const ink = 'rgba(38,26,14,.85)'; g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
    const rad = (cx, cy, r, z, l) => { g.lineWidth = l; g.beginPath();
      for (let i = 0; i <= z * 4; i++) { const a = i / (z * 4) * Math.PI * 2, rr = (i % 4 < 2) ? r : r * .86; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke();
      g.lineWidth = l * .6; g.beginPath(); g.arc(cx, cy, r * .62, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, r * .14, 0, 7); g.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .14, cy + Math.sin(a) * r * .14); g.lineTo(cx + Math.cos(a) * r * .62, cy + Math.sin(a) * r * .62); g.stroke(); } };
    g.font = 'italic 44px Georgia'; g.fillText('Federwerk  No. 7', 60, 90); g.lineWidth = 2; g.beginPath(); g.moveTo(60, 106); g.lineTo(440, 106); g.stroke();
    rad(300, 380, 170, 24, 3); rad(560, 245, 82, 12, 2.4); rad(565, 520, 60, 10, 2.2);
    g.lineWidth = 1.6; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(300, 380); g.lineTo(560, 245); g.moveTo(300, 380); g.lineTo(565, 520); g.stroke(); g.setLineDash([]);
    g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 260; k++) { const a = k * .12, r = 6 + k * .38; g[k ? 'lineTo' : 'moveTo'](230 + Math.cos(a) * r, 760 + Math.sin(a) * r); } g.stroke();
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(130, 590); g.lineTo(470, 590); g.moveTo(130, 580); g.lineTo(130, 600); g.moveTo(470, 580); g.lineTo(470, 600); g.stroke();
    g.font = 'italic 24px Georgia'; g.fillText('34 Linien', 255, 578); g.fillText('Rast', 640, 250); g.fillText('Hemmung ?', 630, 530);
    g.font = 'italic 28px Georgia'; ['Die Feder trägt die Zeit,', 'das Rad nur den Weg.', '', 'nie über die dritte Raste.'].forEach((t, i) => g.fillText(t, 400, 720 + i * 40));
    g.font = 'italic 26px Georgia'; g.fillText('A. K.  III. 89', 600, 940);
  });
}
// Messingplakette im Deckel: graviert (Farbe + Relief)
function plakettenTex() {
  const zeichne = (g, w, h, relief) => {
    if (relief) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
    else { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a8854c'); gr.addColorStop(.5, '#c9a566'); gr.addColorStop(1, '#8a6a38'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 1800; k++) { g.fillStyle = `rgba(40,25,5,${Math.random() * .08})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); } }
    const ink = relief ? '#000' : 'rgba(40,24,6,.92)';
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 5; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 2; g.strokeRect(30, 30, w - 60, h - 60);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic 92px Georgia'; g.fillText('A. K.', w / 2, h * .40);
    g.font = 'bold 34px Georgia'; g.fillText('UHRMACHER · KÖNIGSBERG · 1889', w / 2, h * .76);
    g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + sx * 150, h * .40); g.lineTo(w / 2 + sx * 330, h * .40); g.stroke(); g.beginPath(); g.arc(w / 2 + sx * 345, h * .40, 9, 0, 7); g.stroke(); }
  };
  const c = canvasTex(1024, 232, (g, w, h) => zeichne(g, w, h, false));
  const b = canvasTex(1024, 232, (g, w, h) => zeichne(g, w, h, true)); b.colorSpace = THREE.NoColorSpace;
  return [c, b];
}
// Scheibe: Messingrosette, 6 Symbole graviert, Zeiger oben fest
function baueScheibe(i, pos) {
  const tex = canvasTex(512, 512, (g, w) => {
    const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#b8955a'); gr.addColorStop(.85, '#8a6a3a'); gr.addColorStop(1, '#4a3618');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#3a2810'; g.lineWidth = 6; for (const r of [240, 200, 70]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + k * Math.PI / 3; g.strokeStyle = '#2c1d0a'; zeichneSym(g, k, 256 + Math.cos(a) * 135, 256 + Math.sin(a) * 135, 46); }
    for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36; g.beginPath(); g.moveTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222); g.lineTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); g.lineWidth = 3; g.stroke(); }
  });
  const m = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 1, roughness: .38, roughnessMap: FL.messing.roughnessMap, normalMap: FL.messing.normalMap, normalScale: new THREE.Vector2(.2, .2), color: 0xffffff });
  const sch = new THREE.Mesh(new THREE.CylinderGeometry(.13, .135, .025, 48), [new THREE.MeshPhysicalMaterial({ color: 0x8a6a3a, metalness: 1, roughness: .4 }), m, m]);
  sch.rotation.x = Math.PI / 2; sch.position.copy(pos); sch.name = 'scheibe' + i; sch.castShadow = true;
  const halter = new THREE.Group(); halter.position.copy(pos); scene.add(halter); halter.add(sch); sch.position.set(0, 0, 0);
  const zeiger = new THREE.Mesh(new THREE.ConeGeometry(.018, .04, 3), new THREE.MeshPhysicalMaterial({ color: 0x2a1a08, metalness: .6, roughness: .5 }));
  zeiger.position.set(pos.x, pos.y + .155, pos.z + .01); zeiger.rotation.z = Math.PI; scene.add(zeiger);
  sch.rotation.y = Math.PI / 2 + S.scheiben[i] * Math.PI / 3; // Symbol k nach oben
  klickbar.push(sch); return sch;
}
// Schlüssel (Messing, zwei Bärte) aus Lathe + Boxen
function baueSchluessel() {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ ...FL.messing, color: 0xe0c8a0, metalness: 1, roughness: 1 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.06, .014, 12, 32), m); ring.position.x = -.16; g.add(ring);
  const schaft = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .26, 16), m); schaft.rotation.z = Math.PI / 2; schaft.position.x = .02; g.add(schaft);
  for (const [x, h] of [[.11, .05], [.13, .035]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.018, h, .01), m); b.position.set(x, -h / 2, 0); g.add(b); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.name = 'schluessel'; } }); return g;
}
// Zeitfeder: Flügel-Aufzugsschlüssel mit Spirale
function baueFeder() {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ ...FL.messing, color: 0xf0d8a8, metalness: 1, roughness: 1 });
  const fl = new THREE.Shape(); fl.moveTo(0, 0); fl.bezierCurveTo(.09, .02, .1, .1, 0, .09); fl.bezierCurveTo(-.1, .1, -.09, .02, 0, 0);
  const flu = new THREE.Mesh(new THREE.ExtrudeGeometry(fl, { depth: .012, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2 }), m); flu.position.y = .07; g.add(flu);
  const sch = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .12, 16), m); sch.position.y = .01; g.add(sch);
  const pts = []; for (let k = 0; k < 110; k++) { const a = k * .3, r = .006 + k * .00042; pts.push(new THREE.Vector3(Math.cos(a) * r, -.115 + Math.sin(a) * r, .008)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .0025, 6), new THREE.MeshPhysicalMaterial({ color: 0x5a6070, metalness: 1, roughness: .3 })));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.name = 'feder'; } }); return g;
}
// Brief im Inneren
function baueBrief() {
  const tex = canvasTex(512, 660, (g, w, h) => {
    g.fillStyle = '#e6d6b4'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(90,60,20,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = '#2a1a0a'; g.font = 'italic 30px Georgia'; const z = ['Mein liebes Kind,', '', 'wenn Du dies liest, hat die Kassette', 'Dich angenommen. Die Feder kennt', 'nun Deine Hand.', '', 'Was Du drüben verstellst, bleibt', 'verstellt. Was Du trägst, bleibt', 'bei Dir. Und zwischen den Zeiten', 'siehst Du beides.', '', 'Zieh sie nie ganz auf.', '', '— A. K., Königsberg 1889'];
    z.forEach((t, i) => g.fillText(t, 36, 70 + i * 40));
  });
  const geo = new THREE.BoxGeometry(.62, .0025, .8, 40, 1, 48); const pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i);
    const f = Math.max(0, Math.abs(z) - .8 / 6);            // Drittelfaltung, halb aufgeklappt
    const y = f * Math.tan(.13) + Math.pow(x / .31, 2) * .006 + Math.sin(z * 9 + x * 4) * .0012 + (z > .3 ? Math.pow((z - .3) / .1, 2) * .01 : 0);
    pa.setY(i, pa.getY(i) + y); }
  geo.computeVertexNormals();
  const papier = new THREE.MeshStandardMaterial({ color: 0x8e8270, roughness: .95 });
  const p = new THREE.Mesh(geo, [papier, papier, new THREE.MeshStandardMaterial({ map: tex, roughness: .92, color: 0x9c907a }), papier, papier, papier]);
  p.castShadow = true; p.receiveShadow = true;
  // Siegellack (gebrochen, zwei Hälften) mit Prägung
  const st = canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.strokeStyle = '#000'; g.fillStyle = '#000'; g.lineWidth = 10;
    g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke(); g.font = 'italic bold 92px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AK', 128, 134); }); st.colorSpace = THREE.NoColorSpace;
  const wachs = new THREE.MeshPhysicalMaterial({ color: 0x6a0c0c, roughness: .32, clearcoat: .6, clearcoatRoughness: .25, bumpMap: st, bumpScale: 2.5 });
  const g = new THREE.Group(); g.add(p);
  for (const [sx, rot] of [[-1, .0], [1, .25]]) { const sg = new THREE.CylinderGeometry(.048, .052, .01, 28, 1, false, sx < 0 ? 0 : Math.PI, Math.PI);
    const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const r = Math.hypot(sp.getX(i), sp.getZ(i)); if (r > .045) { const k = 1 + Math.sin(Math.atan2(sp.getZ(i), sp.getX(i)) * 7) * .06; sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k); } }
    sg.computeVertexNormals(); const s = new THREE.Mesh(sg, wachs); s.position.set(.17 + sx * .006, .033, .335); s.rotation.set(.13, rot, 0); s.castShadow = true; g.add(s); }
  g.traverse(o => { if (o.isMesh) o.name = 'brief'; }); return g;
}
// Gravur der Lösung auf dem Deckel: nur in der Vergangenheit sichtbar
let gravurMat = null;
function baueGravur() {
  const tex = canvasTex(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#f3d79a'; g.shadowColor = '#ffcf80'; g.shadowBlur = 10;
    LOESUNG.forEach((s, i) => zeichneSym(g, s, 260 + i * 252, 256, 90)); g.lineWidth = 3; g.strokeRect(70, 90, w - 140, h - 180); });
  gravurMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), gravurMat); p.rotation.x = -Math.PI / 2; return p;
}

const SCHL_X = 1.337;
let lade = null, feldR = null, scheiben = [], schluessel = null, feder = null, brief = null;
const zeitMats = [];
function aufbauen() {
  feldR = teile['H_feld_r'];
  // Schublade als Gruppe
  lade = new THREE.Group(); scene.add(lade);
  for (const n of Object.keys(teile)) if (/^(H_lade|M_ladegriff|S_lade)/.test(n) && teile[n].isMesh) lade.attach(teile[n]);
  // Scheiben auf der linken Vorderfüllung
  const fz = .84, z = 1.9 / 2 + .025;
  scheiben = [-1.12, -.78, -.44].map((x, i) => baueScheibe(i, new THREE.Vector3(x, fz, z)));
  // Schlüssel im Geheimfach
  schluessel = baueSchluessel(); schluessel.position.set(SCHL_X, .84, 0); schluessel.rotation.set(0, Math.PI / 2, 0); /* liegt in der Samt-Mulde der Nische */ scene.add(schluessel);
  schluessel.traverse(o => { if (o.isMesh) { o.userData.wichtig = 1; klickbar.push(o); } }); schluessel.visible = S.schritt >= 1 && !S.inv.includes('schluessel') && S.schritt < 3;
  // Zeitfeder in der Schublade
  feder = baueFeder(); feder.position.set(.3, .332, .7); feder.rotation.set(Math.PI / 2, 0, .6); lade.add(feder);
  feder.traverse(o => { if (o.isMesh) { o.userData.wichtig = 1; klickbar.push(o); } }); feder.visible = S.schritt >= 3 && !S.inv.includes('feder') && !S.feder;
  // Brief + Gravur
  brief = baueBrief(); brief.position.set(.67, 1.077, .22); brief.rotation.y = -.07; scene.add(brief); brief.traverse(o => o.isMesh && klickbar.push(o));
  const grav = baueGravur(); grav.position.set(0, 1.3 + .36 + .006, 0); scene.add(grav); pivot.attach(grav);
  // Materialien für den Zeitwechsel merken
  scene.traverse(o => { if (o.isMesh && o.material?.metalness === 1 && !zeitMats.includes(o.material)) zeitMats.push(o.material); });
  zeitMats.forEach(m => { m.userData.c0 = m.color.clone(); m.userData.r0 = m.roughness; });
  for (const o of Object.values(teile)) if (o.isMesh && !o.name.startsWith('T_')) klickbar.push(o);
  zustandAnwenden();
}
// Spielstand ohne Animation herstellen (Laden)
function zustandAnwenden() {
  if (S.schritt >= 1) feldR.position.y += .52;
  if (S.schritt >= 3) lade.position.z = .45;
  if (S.feder) federSteckt();
  if (S.schritt >= 6) { pivot.rotation.x = -1.86; scheinA = 1; zustand = 'offen'; }
  if (S.schritt >= 5 || S.feder) zeitUI(true);
  invZeigen();
}
function federSteckt() {
  if (!feder.parent || feder.parent === lade) { scene.attach(feder); }
  feder.visible = true; feder.position.set(-1.53, .84, 0); feder.rotation.set(0, 0, Math.PI / 2);
}
// Inventar (schwebende Glasleiste)
const ICON = {
  schluessel: '<svg viewBox="0 0 48 48"><circle cx="13" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M21 24h22M36 24v7M41 24v5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  feder: '<svg viewBox="0 0 48 48"><path d="M24 8c8 0 10 8 0 10c-10-2-8-10 0-10zM24 18v12" stroke="currentColor" stroke-width="3" fill="none"/><path d="M24 34a3 3 0 1 0 3 3a6 6 0 1 0-6 6" stroke="currentColor" stroke-width="2.5" fill="none"/></svg>' };
function invZeigen() {
  const b = $('#inv'); b.innerHTML = '';
  S.inv.forEach(n => { const k = document.createElement('button'); k.className = 'slot' + (gewaehlt === n ? ' an' : ''); k.innerHTML = ICON[n]; k.setAttribute('aria-label', n);
    k.onclick = () => { gewaehlt = gewaehlt === n ? null : n; ton('schluessel', .25, 1.8); invZeigen(); }; b.appendChild(k); });
  b.classList.toggle('leer', !S.inv.length);
}
// Klopf-Ton: hohl = tiefer Nachhall
function klopf(hohl) { ton('klopf', hohl ? .9 : .55, hohl ? .78 : 1.25); if (hohl) ton('klopf', .35, .7, .13); }
function zucke(o, amp = .006) { const p0 = o.position.clone(); tween(.35, t => o.position.x = p0.x + Math.sin(t * 30) * amp * (1 - t), x => x).then(() => o.position.copy(p0)); }
const pastOK = () => S.zeit > .8;

const NAH = [[0,0],[12,0],[-12,0],[0,12],[0,-12],[20,0],[-20,0],[0,20],[0,-20],[15,15],[-15,15],[15,-15],[-15,-15]];
async function tippen(x, y) {
  if (!pivot || busy) return;
  fahrt = null;   // v1.7: Tippen beendet die Startfahrt (sonst zieht die Kamera wieder zurück)
  let hit; const wichtig = klickbar.filter(o => o.userData.wichtig && o.visible !== false);
  for (const [dx, dy] of NAH) { maus.set((x + dx) / innerWidth * 2 - 1, -((y + dy) / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera);   // kleine wichtige Teile zuerst (Trefffläche ~44 px)
    hit = ray.intersectObjects(wichtig, false).find(h => { let v = true; h.object.traverseAncestors(a => { if (a.visible === false) v = false; }); return v; }); if (hit) break; }
  if (!hit) for (const [dx, dy] of NAH) { maus.set((x + dx) / innerWidth * 2 - 1, -((y + dy) / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera);   // Trefffläche ~44 px auch für kleine Teile
    hit = ray.intersectObjects(klickbar.filter(o => o.visible !== false), false).find(h => { let v = true; h.object.traverseAncestors(a => { if (a.visible === false) v = false; }); return v; }); if (hit) break; }
  if (!hit) { gewaehlt = null; invZeigen(); return; }
  const n = hit.object.name; log('Tipp ' + n + ' s' + S.schritt); letzteAktion = performance.now();
  busy = true; try { await handle(n, hit.object); } finally { busy = false; }
  speichern();
}
let busy = false, letzteAktion = performance.now();
async function handle(n, o) {
  // Holzfüllungen abklopfen
  if (n.startsWith('H_feld') || n === 'H_korpus') {
    const hohl = n === 'H_feld_r'; klopf(hohl); zucke(o, hohl ? .008 : .002);
    if (!hohl && S.schritt === 0) melde('Tock. Massives Holz.');   // v1.7.2: Klopfen auch ohne Ton verständlich
    if (hohl && S.schritt === 0) {
      S.klopf++; if (S.klopf === 1) melde('Tonk … Das klingt hohl. Dahinter ist Platz.');
      if (S.klopf >= 2) { await warte(.4); ton('holz', 1, 1.1); const y0 = o.position.y; await tween(1.1, t => o.position.y = y0 + .52 * t, federn); S.schritt = 1; schluessel.visible = true; ton('glocke', .12, 2); }
    } return;
  }
  if (n === 'schluessel' && S.schritt === 1) { ton('schluessel', .6, 1.3); await tween(.6, t => schluessel.position.x = SCHL_X + t * .5); schluessel.visible = false; S.inv.push('schluessel'); S.schritt = 2; invZeigen(); melde('Ein kleiner Schlüssel mit zwei Bärten.'); return; }
  if (n === 'M_schloss' || n === 'schloss_decal') {
    if (S.schritt === 2 && gewaehlt === 'schluessel') {
      S.inv = S.inv.filter(i => i !== 'schluessel'); gewaehlt = null; invZeigen();
      const sk = baueSchluessel(); sk.scale.setScalar(.8); sk.rotation.y = -Math.PI / 2; sk.position.set(0, 1.12, 1.15); scene.add(sk);
      await tween(.6, t => sk.position.z = 1.15 - t * .14); ton('schluessel', 1);
      for (let i = 0; i < 2; i++) { await tween(.35, t => sk.rotation.z = (i + t) * Math.PI / 2, federn); ton('ratsche', .7, 1.2 - i * .25); }
      await warte(.3); ton('schloss', 1); await warte(.25); ton('schublade', 1);
      await tween(1.2, t => lade.position.z = .45 * t, federn); S.schritt = 3; feder.visible = true;
      blick.zPitch = .5; return;
    }
    ton('schloss', .3, 1.6); melde(S.schritt < 2 ? 'Verschlossen. Ein feines Schlüsselloch.' : 'Das Schloss ist offen.'); return;
  }
  if (n === 'feder' && S.schritt === 3 && feder.parent === lade) { ton('schluessel', .6, 1.6); feder.visible = false; S.inv.push('feder'); S.schritt = 4; invZeigen(); melde('Ein Aufzugschlüssel. Er ist warm.'); return; }
  if ((n === 'M_buchse' || n === 'E_buchse_loch') && S.feder) { if ((S.ueber || 0) < 3) { S.ueber = (S.ueber || 0) + 1; ueberdreht('Prolog Feder'); } ton('ratsche', .5, .7); melde('Die Feder ist längst gespannt. Zu weit gedreht – sie knackt.'); return; }
  if ((n === 'M_buchse' || n === 'E_buchse_loch') && S.schritt === 4) {
    if (gewaehlt !== 'feder') { ton('klopf', .3, 1.6); melde('Eine Buchse. Etwas gehört hier hinein.'); return; }
    S.inv = S.inv.filter(i => i !== 'feder'); gewaehlt = null; invZeigen(); federSteckt(); S.feder = true; S.schritt = 5;
    ton('feder', 1); ton('glocke', .55, 1, .15); zeitUI(true); blick.zYaw = -1.1; melde('Die Feder greift. Am Rand regt sich ein Rad.'); return;
  }
  if (n.startsWith('scheibe')) {
    const i = +n.slice(7);
    if (S.schritt >= 5.5) { ton('ratsche', .3, .8); return; }
    if (i === 2 && !pastOK()) { klopf(false); zucke(o.parent, .003); melde('Festgerostet.'); return; }
    if (blick.zDist > 5.5) { zielZ.set(-.78, .9, .9); blick.zDist = 3.6; blick.zYaw = 0; blick.zPitch = .12; }   // v1.7: heranfahren, damit man die Zeichen sieht
    S.scheiben[i] = (S.scheiben[i] + 1) % 6; const r0 = o.rotation.y; ton('ratsche', .8, .9 + i * .12);
    await tween(.3, t => o.rotation.y = r0 + Math.PI / 3 * t, federn);
    melde('Scheiben oben: ' + S.scheiben.map(v => SYM[v]).join(' · '));
    if (S.schritt === 5 && S.scheiben.every((v, k) => v === LOESUNG[k])) { await warte(.4); ton('schloss', 1, .8); ton('glocke', .3, 1.33, .1); melde('Im Deckel löst sich ein Riegel.'); S.schritt = 5.5; }
    else if (S.schritt === 5 && S.scheiben.every(v => v !== 0)) melde('Scheiben oben: ' + S.scheiben.map(v => SYM[v]).join(' · ') + ' – der Deckel rührt sich nicht. Stimmen die Zeichen mit dem Deckel überein?');   // v1.7.1: Rückmeldung bei falscher Stellung
    return;
  }
  if ((n === 'M_knauf' || n.startsWith('H_deckel') || n === 'L_einlage' || n.startsWith('M_rahmen')) && S.schritt === 5.5) { S.schritt = 6; await oeffnen(); return; }
  if (n === 'brief' && S.schritt >= 6) { zoomBrief(); return; }
  if (n === 'M_zahnrad' && S.schritt >= 6) { S.schritt = 7; zustand = 'ende'; ton('glocke_lang', .8); ende(); return; }
  ton('klopf', .25, 1.4);
}
function zoomBrief() { blick.zPitch = 1.3; blick.zDist = 6; blick.zYaw = 0; zielZ.set(.67, 1.1, .22); melde('Ein Brief, mit Tinte, die nach Eisen riecht.'); setTimeout(() => ziel.set(0, 1.0, 0), 9000); }
async function ende() {
  localStorage.setItem('uhrmacher_prolog_fertig', '1'); log('Prolog beendet in ' + Math.round(S.spielzeit) + ' s, Hinweise ' + S.hinweis); sepiaZiel = 1; speichern();
  const min = Math.max(1, Math.round(S.spielzeit / 60));
  $('#bilanz').textContent = min + (min === 1 ? ' Minute · ' : ' Minuten · ') + (S.hinweis ? S.hinweis + (S.hinweis === 1 ? ' Hinweis' : ' Hinweise') : 'ohne Hinweis');
  await warte(2.5); $('#ende').classList.add('an');
}
let sepiaZiel = 0, sepia = 0;
// Zeitrad am Rand
function zeitUI(an) {
  const z = $('#zeit'); z.classList.toggle('an', an); const knopf = z.querySelector('i'); setzeZeit(S.zeit);
  if (z.dataset.ok) return; z.dataset.ok = 1;
  let ziehen = false; const setz = e => { const r = z.getBoundingClientRect(); setzeZeit(THREE.MathUtils.clamp(1 - (e.clientY - r.top) / r.height, 0, 1)); };
  z.addEventListener('pointerdown', e => { ziehen = true; z.setPointerCapture(e.pointerId); setz(e); e.stopPropagation(); });
  z.addEventListener('pointermove', e => ziehen && setz(e));
  z.addEventListener('pointerup', () => { ziehen = false; speichern(); });
}
let letzteRaste = 0;
function setzeZeit(v) {
  S.zeit = v; $('#zeit i').style.bottom = `calc(${v * 100}% - 22px)`;
  const r = Math.round(v * 12); if (r !== letzteRaste) { letzteRaste = r; ton('ratsche', .22, 1.3 + r * .03); if (r === 0 || r === 12) ton('glocke', .18, r ? .75 : 1.5); }
}
// Hinweise: 3 Stufen je Schritt
const HINWEISE = {
  0: ['Nicht jede Füllung ist gleich.', 'Klopfe auf die Holzfelder, auch an den Seiten der Kiste, und hör genau hin.', 'Dreh die Kiste nach rechts: Die rechte Seitenfüllung klingt hohl. Tippe zweimal darauf.'],
  1: ['Im Fach liegt etwas.', 'Tippe auf das, was im Seitenfach glänzt.', 'Nimm den Schlüssel aus dem rechten Seitenfach.'],
  2: ['Wo passt ein Schlüssel?', 'Wähle den Schlüssel unten und tippe aufs Schloss.', 'Schlüssel unten antippen, dann die Messing-Schlossplatte vorn.'],
  3: ['Die Schublade hat etwas freigegeben.', 'Sieh in die offene Schublade.', 'Tippe auf den kleinen Aufzugschlüssel in der offenen Schublade (ggf. mit zwei Fingern heranzoomen).'],
  4: ['Wo lässt sich etwas aufziehen?', 'Schau dir die linke Seite an.', 'Feder unten wählen, dann die Messingbuchse links antippen.'],
  5: ['Die Scheiben wollen drei Zeichen. Die dritte klemmt.', 'Dreh das Zeitrad am Rand nach oben und sieh dir den Deckel von oben an. Was Du dort verstellst, bleibt verstellt.', 'Jedes Antippen dreht eine Scheibe um ein Zeichen weiter. Stelle Mond, Rad, Stern ein (wie auf dem Deckel); die rechte Scheibe nur mit dem Zeitrad oben auf 1889.'],
  5.5: ['Etwas hat sich gelöst.', 'Der Deckel.', 'Tippe auf den Deckel oder den Griff vorn.'],
  6: ['Im Inneren liegt etwas.', 'Lies den Brief, dann sieh Dir das Zahnrad an.', 'Tippe auf das leuchtende Zahnrad.'] };
let hinweisSchritt = -1, hinweisStufe = 0;
// v1.5: Tipp-Kasten bleibt stehen, bis das Ziel gelöst ist, der nächste Tipp kommt oder er angetippt wird
const TIPPBOX = (() => { const st = document.createElement('style'); st.textContent = '#tippbox{position:fixed;z-index:8;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translate(-50%,20px);max-width:min(560px,86vw);padding:12px 40px 12px 18px;border-radius:20px;background:rgba(20,23,29,.78);-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);border:1px solid #e8c77a44;box-shadow:0 10px 40px #0009;color:#e9dcc0;font:15px/1.45 Georgia,serif;opacity:0;pointer-events:none;transition:opacity .45s,transform .55s cubic-bezier(.2,1.3,.3,1)}#tippbox.an{opacity:1;transform:translate(-50%,0);pointer-events:auto}#tippbox b{display:block;font:italic 12px Georgia,serif;color:#e8c77a;margin-bottom:3px;letter-spacing:.05em}#tippbox i{position:absolute;right:12px;top:9px;font-style:normal;color:#c9b38a99;font-size:18px}@media (prefers-reduced-motion:reduce){#tippbox{transition:opacity .2s}}'; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'tippbox'; el.setAttribute('role', 'status'); document.body.appendChild(el);
  el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => { e.stopPropagation(); el.classList.remove('an'); });
  return { zeigen(kopf, text) { el.innerHTML = '<b></b><span></span><i>×</i>'; el.querySelector('b').textContent = kopf; el.querySelector('span').textContent = text; el.classList.remove('an'); void el.offsetWidth; el.classList.add('an'); }, aus() { el.classList.remove('an'); }, get an() { return el.classList.contains('an'); } }; })();
setInterval(() => { if (TIPPBOX.an && hinweisSchritt !== S.schritt) TIPPBOX.aus(); }, 500);
function hinweis() {
  if (hinweisSchritt !== S.schritt) { hinweisSchritt = S.schritt; hinweisStufe = 0; }
  const h = HINWEISE[S.schritt]; if (!h) return; TIPPBOX.zeigen(hinweisStufe >= 2 ? 'Tipp 3 von 3 · Lösung' : 'Tipp ' + (hinweisStufe + 1) + ' von 3', h[Math.min(hinweisStufe, 2)]); S.hinweis++; log('Hinweis ' + S.schritt + '/' + hinweisStufe); hinweisStufe++;
}
let meldT; function melde(t, dauer = Math.max(4600, t.length * 75)) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('an'), dauer); }

// ---------- Animationen ----------
const tweens = [];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const federn = t => 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);
function tween(dauer, fn, e = ease, nach) { return new Promise(r => tweens.push({ t0: performance.now(), dauer: dauer * 1000, fn, e, r: () => { nach?.(); r(); } })); }
const warte = s => new Promise(r => setTimeout(r, s * 1000));
let scheinA = 0, funkAktiv = 0;
async function oeffnen() {
  zustand = 'dreht'; log('Öffnen');
  blick.zDist = Math.min(blick.zDist, 9); blick.zPitch = .3; blick.zYaw = 0;
  await warte(.25); ton('schloss', .9, .7); vibr(30);
  melde('Etwas gibt nach …');
  await tween(.35, t => pivot.rotation.x = -.06 * t);
  await warte(.4);
  scheinA = 0; funkenStart();
  blick.zPitch = .75; blick.zDist = 8; ton('knarren', 1, .8); ton('knarren', .5, .6, .7);
  tween(3.6, t => { pivot.rotation.x = -.06 - 1.8 * t; scheinA = t; zahnrad.material.emissiveIntensity = t * .12; }, federn);
  await warte(3.6); zustand = 'offen'; melde('Ein Brief. Und ein Zahnrad, das von selbst leuchtet.');
}
function funkenStart() {
  for (let i = 0; i < FUNKEN; i++) { fp[i * 3] = (Math.random() - .5) * 2.4; fp[i * 3 + 1] = 1.65; fp[i * 3 + 2] = (Math.random() - .5) * 1.6; fv[i].set((Math.random() - .5) * .6, 1 + Math.random() * 2.2, (Math.random() - .5) * .6); }
  funkAktiv = 1;
}

// ---------- Hauptschleife ----------
const NEU = new THREE.Color(0xfff0c8);
const uhr = new THREE.Clock(); let fpsN = 0, fpsT = 0;
let letzteZeit = 0; const uhr2 = j => { const d = letzteZeit ? Math.min(.25, (j - letzteZeit) / 1000) : 0; letzteZeit = j; return d; };
function schleife() {
  requestAnimationFrame(schleife);
  if (window.__ruhe) return;   // nur Testwerkzeug (Software-Rendering ~1 fps): Bild kurz anhalten, damit ein Tipp sofort ankommt
  let dt = Math.min(uhr.getDelta(), .05); const zt = uhr.elapsedTime, jetzt = performance.now();
  if (window.__probe?.dtFest) dt = window.__probe.dtFest; // nur Test: Kamera sofort einrasten (langsamer Software-Renderer)
  for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const p = Math.min(1, (jetzt - tw.t0) / tw.dauer); tw.fn(tw.e(p)); if (p >= 1) { tweens.splice(i, 1); tw.r(); } }
  // Trägheit
  if (zeiger.size === 0) { blick.zYaw += blick.vy; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + blick.vp, .05, 1.35); blick.vy *= .86; blick.vp *= .84; }
  const k = 1 - Math.pow(.001, dt);
  blick.yaw += (blick.zYaw - blick.yaw) * k; blick.pitch += (blick.zPitch - blick.pitch) * k; blick.dist += (blick.zDist - blick.dist) * k; ziel.lerp(zielZ, k);
  if (fahrt) { const f = RM ? 1 : Math.min(1, dt * .32); blick.zDist += (fahrt.d - blick.zDist) * f; ziel.y += (fahrt.y - ziel.y) * f; if (Math.abs(fahrt.d - blick.zDist) < .02) fahrt = null; }
  const gy = RM ? 0 : gyro.x * .18, gp = RM ? 0 : gyro.y * .1;
  const yaw = blick.yaw + gy, pitch = blick.pitch + gp;
  { const dd = blick.dist * HOCH; camera.position.set(ziel.x + Math.sin(yaw) * Math.cos(pitch) * dd, ziel.y + Math.sin(pitch) * dd, ziel.z + Math.cos(yaw) * Math.cos(pitch) * dd); }
  camera.lookAt(ziel);
  // Staub treibt
  const pa = staubGeo.attributes.position.array;
  for (let i = 0; i < STAUB; i++) { pa[i * 3 + 1] += (Math.sin(zt * .3 + sv[i] * 9) * .002 + .0015) * (RM ? .3 : 1); pa[i * 3] += Math.sin(zt * .2 + i) * .0015; if (pa[i * 3 + 1] > 6) pa[i * 3 + 1] = 0; }
  staubGeo.attributes.position.needsUpdate = true;
  // Funken
  if (funkAktiv > 0) { funkAktiv = Math.max(0, funkAktiv - dt * .25); funken.material.opacity = funkAktiv;
    for (let i = 0; i < FUNKEN; i++) { fv[i].y -= dt * .5; fp[i * 3] += fv[i].x * dt; fp[i * 3 + 1] += fv[i].y * dt; fp[i * 3 + 2] += fv[i].z * dt; }
    fGeo.attributes.position.needsUpdate = true; }
  // Kerzenflackern im gebackenen Licht
  const flack = 1; // v1.3: kein Flackern
  lampe.intensity = 260 * flack; nischenLicht.intensity += (((S.schritt >= 1 && S.schritt < 3) ? .7 : 0) - nischenLicht.intensity) * k * .5; innenLicht.intensity = scheinA * 1.3 * .92;
  if (zahnrad && zustand !== 'zu' && zustand !== 'dreht') { zahnrad.rotation.y += dt * .25; zahnrad.material.emissiveIntensity = .1; }
  scheinMat.uniforms.a.value = scheinA; scheinMat.uniforms.zeit.value = zt; kegelMat.uniforms.zeit.value = zt;
  schein.rotation.y = zt * .05;
  // Zeitfeder: Material- und Bildwechsel
  const v = S.zeit; pEnde.m.uniforms.verg.value = v; sepia += (sepiaZiel - sepia) * k * .3; pEnde.m.uniforms.sepia.value = sepia * .8;
  for (const m of zeitMats) { m.color.copy(m.userData.c0).lerp(NEU, v * .55); m.roughness = m.userData.r0 * (1 - v * .45); }
  if (gravurMat) gravurMat.opacity = THREE.MathUtils.smoothstep(v, .45, .95) * .9;
  if (performance.now() - letzteAktion > 25000 && S.schritt < 7) { letzteAktion = performance.now(); $('#hilfe').classList.add('puls'); }
  // Rendern
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  pHell.m.uniforms.t.value = rtMain.texture; renderer.setRenderTarget(rtA); renderer.render(pHell.s, quadCam);
  for (let i = 0; i < 3; i++) {
    pBlur.m.uniforms.t.value = rtA.texture; pBlur.m.uniforms.d.value.set((1 + i) / rtA.width, 0); renderer.setRenderTarget(rtB); renderer.render(pBlur.s, quadCam);
    pBlur.m.uniforms.t.value = rtB.texture; pBlur.m.uniforms.d.value.set(0, (1 + i) / rtA.height); renderer.setRenderTarget(rtA); renderer.render(pBlur.s, quadCam);
  }
  pEnde.m.uniforms.t.value = rtMain.texture; pEnde.m.uniforms.b.value = rtA.texture; pEnde.m.uniforms.zeit.value = zt % 10;
  renderer.setRenderTarget(null); renderer.render(pEnde.s, quadCam);
  if (zustand !== 'ende' && !document.hidden && $('#titel').classList.contains('weg')) S.spielzeit += uhr2(jetzt);
  fpsN++; if (zt - fpsT > 1) { $('#fps').textContent = fpsN + ' fps' + (skal < 1 ? ' · ' + Math.round(skal * 100) + '%' : '');
    const alt = skal; langsam = fpsN < 30 ? langsam + 1 : 0; schnell = fpsN > 50 ? schnell + 1 : 0;
    if (langsam >= 3 && skal > .55) { skal = Math.max(.55, skal - .15); langsam = 0; } else if (schnell >= 10 && skal < 1) { skal = Math.min(1, skal + .15); schnell = 0; }
    if (alt !== skal) { groesse(); log('Auflösung ' + Math.round(skal * 100) + '% bei ' + fpsN + ' fps'); } fpsN = 0; fpsT = zt; }
}
schleife();

$('#start').onclick = () => { if (!S.schritt) setTimeout(() => { HEIM.y = -.25; fahrt = { d: 10.5, y: -.25 }; }, 900); else { HEIM.y = -.25; blick.zDist = 10.5; ziel.y = -.25; } tonStart(); gyroAn(); $('#titel').classList.add('weg'); log('Gestartet'); setTimeout(() => melde(S.schritt ? 'Weiter, wo Du warst.' : 'Die Kassette aus dem Nachlass. Sie ist schwerer, als sie aussieht.'), 1600); };
$('#musik').classList.toggle('aus', musikAus);
$('#musik').onclick = e => { e.stopPropagation(); musikAus = !musikAus; localStorage.setItem('uhrmacher_musik', musikAus ? '0' : '1'); $('#musik').classList.toggle('aus', musikAus); tonStart(); musikStellen(false); log('Musik ' + (musikAus ? 'aus' : 'an')); };
$('#hilfe').onclick = e => { e.stopPropagation(); $('#hilfe').classList.remove('puls'); hinweis(); };
$('#weiter').onclick = () => { location.href = 'k1.html'; };
if (S.schritt >= 7 || localStorage.getItem('uhrmacher_prolog_fertig') || location.hash === '#kapitel') $('#kapwahl').classList.add('an');
$('#neu').onclick = () => { localStorage.removeItem(SPEICHER); localStorage.removeItem(SPEICHER + '_b'); location.reload(); };
window.__probe = { teile, LOG, oeffnen, tippen, S, handle, setzeZeit, blick, ziel, scene_scheibe: i => scheiben[i] };
