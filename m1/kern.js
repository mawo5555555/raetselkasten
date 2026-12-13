// Gemeinsamer Kern für Kapitel 2–4 (Renderer, Nachbearbeitung, Licht, Materialien/Patina, Ton, Kamera, Zeitrad,
// KERN v1.8 (07.12.2026): Perücke mit Strähnen-Normalkarte (beidseitig), Parkett-Kachelvariation, Kulisse ohne Spiegelnaht.
// KERN v1.7 (07.12.2026): KI-Texturen (Gemini: Nussbaum, Mahagoni, Messing, Stahl, Brokat, Samt, Parkett, Teppich), KI-Kulisse als Panoramazylinder, Teppich.
// KERN v1.6 (07.12.2026): Kopf/Perücke mit schwachem AO, Biskuit mit Eigenwärme.
// KERN v1.5 (07.12.2026): iPhone 2×MSAA + PCF-Schatten, Auflösungsboden wieder 55 %.
// KERN v1.4 (07.12.2026): Kleinteile ohne Echtzeitschatten, ruhigere Leerlauf-Kamera (Flackern).
// KERN v1.3 (06.12.2026): Auflösung mit Obergrenze nach Abstieg (kein Pendeln), Brokat-Material V.
// KERN v1.2 (06.12.2026): Hochformat 38° + Abstandsfaktor, Tisch ohne Echtzeitschatten, Biskuit wärmer.
// KERN v1.1 (06.12.2026): Boden-Kontaktschatten, Materialien F (Parkett), U (Stoff/Spitze), W (Perücke), Hochformat füllt die Breite.
// Inventar, Hinweise, Logbuch, Speicherstand, Endbild in Sepia). Aufbau wie k1.js (Vorlage), k1.js bleibt unverändert.
import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { RGBELoader } from './lib/RGBELoader.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
export { THREE, mergeGeometries };

export const $ = s => document.querySelector(s);
let HOCHF = 1;
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Logbuch (gemeinsam mit Prolog/K1) ----------
const LOG = JSON.parse(localStorage.getItem('uhrmacher_log') || '[]');
export function log(t) { LOG.push(new Date().toISOString().slice(11, 19) + ' ' + t); while (LOG.length > 300) LOG.shift(); localStorage.setItem('uhrmacher_log', JSON.stringify(LOG)); }
addEventListener('error', e => log('FEHLER ' + e.message));

// ---------- Überdrehen: über alle Kapitel gezählt, entscheidet im Finale mit über das Ende ----------
export const ueberdrehZahl = () => +(localStorage.getItem('uhrmacher_ueberdreht') || 0);
export function ueberdreht(wo) { const n = ueberdrehZahl() + 1; localStorage.setItem('uhrmacher_ueberdreht', String(n)); log('Überdreht (' + wo + '), gesamt ' + n); return n; }

export function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// Animationen
const tweens = [];
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const federn = t => 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);
export const schwer = RM ? ease : t => { const a = t < .7 ? Math.pow(t / .7, 2.4) * 1.02 : 1.02 - .02 * Math.cos((t - .7) / .3 * Math.PI * 1.5) * (1 - (t - .7) / .3); return t >= 1 ? 1 : Math.min(a, 1.03); };
export function tween(dauer, fn, e = ease, nach) { return new Promise(r => tweens.push({ t0: performance.now(), dauer: dauer * 1000 * (window.__probe?.schnell ? .15 : 1), fn, e, r: () => { nach?.(); r(); } })); }
export const warte = s => new Promise(r => setTimeout(r, s * 1000 * (window.__probe?.schnell ? .15 : 1)));
export function zucke(o, amp = .006, achse = 'x') { const p0 = o.position.clone(); return tween(.35, t => o.position[achse] = p0[achse] + Math.sin(t * 30) * amp * (1 - t), x => x).then(() => o.position.copy(p0)); }

// v1.5: Tipp-Kasten bleibt stehen, bis das Ziel gelöst ist, der nächste Tipp kommt oder er angetippt wird
const TIPPBOX = (() => { const st = document.createElement('style'); st.textContent = '#tippbox{position:fixed;z-index:8;left:50%;bottom:calc(env(safe-area-inset-bottom) + 96px);transform:translate(-50%,20px);max-width:min(560px,86vw);padding:12px 40px 12px 18px;border-radius:20px;background:rgba(20,23,29,.78);-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);border:1px solid #e8c77a44;box-shadow:0 10px 40px #0009;color:#e9dcc0;font:15px/1.45 Georgia,serif;opacity:0;pointer-events:none;transition:opacity .45s,transform .55s cubic-bezier(.2,1.3,.3,1)}#tippbox.an{opacity:1;transform:translate(-50%,0);pointer-events:auto}#tippbox b{display:block;font:italic 12px Georgia,serif;color:#e8c77a;margin-bottom:3px;letter-spacing:.05em}#tippbox i{position:absolute;right:12px;top:9px;font-style:normal;color:#c9b38a99;font-size:18px}.zring{position:fixed;z-index:4;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid #ffe6a8;box-shadow:0 0 22px #ffe6a8aa,inset 0 0 12px #ffe6a855;pointer-events:none;animation:zring 1.3s ease-out infinite}@keyframes zring{0%{transform:scale(1.6);opacity:0}35%{opacity:1}100%{transform:scale(.7);opacity:0}}@media (prefers-reduced-motion:reduce){.zring{animation:none;opacity:.9}}#tippbox b::after{content:" · antippen schließt";color:#c9b38a88}@media (prefers-reduced-motion:reduce){#tippbox{transition:opacity .2s}}'; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'tippbox'; el.setAttribute('role', 'status'); document.body.appendChild(el);
  el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => { e.stopPropagation(); el.classList.remove('an'); });
  return { zeigen(kopf, text) { el.innerHTML = '<b></b><span></span><i>×</i>'; el.querySelector('b').textContent = kopf; el.querySelector('span').textContent = text; el.classList.remove('an'); void el.offsetWidth; el.classList.add('an'); }, aus() { el.classList.remove('an'); }, get an() { return el.classList.contains('an'); } }; })();
let meldT; export function melde(t, dauer = Math.max(4600, t.length * 75)) { const m = $('#meldung'); m.textContent = t; m.classList.add('an'); clearTimeout(meldT); meldT = setTimeout(() => m.classList.remove('an'), dauer); }

/* cfg: { nr, version, aenderungen[], speicher, S0, glb, ladeText, kulisse:{hdr,blur,hell}, kamera:{yaw,pitch,dist,ziel,min,max}, licht:{ziel, innen:[[x,y,z,int,dist]]},
          musik, toene{}, startMeldung, hinweise{}, offeneZiele(S), faden(n), aufbauen(ctx), handle(n,o,p,ctx), schritt(dt,zt,v,ctx), endeText, weiter, icons{} } */
export function kapitel(cfg) {
  const VERSION = cfg.version; $('#ver').textContent = VERSION;
  if (localStorage.getItem('uhrmacher_ver_k' + cfg.nr) !== VERSION) { log('Neue Version K' + cfg.nr + ' ' + VERSION + ': ' + cfg.aenderungen[0]); localStorage.setItem('uhrmacher_ver_k' + cfg.nr, VERSION); }
  $('#ver').addEventListener('click', () => { const b = $('#logbuch'); b.classList.toggle('an'); b.textContent = cfg.aenderungen.join('\n') + '\n\n— Logbuch —\n' + LOG.slice(-80).reverse().join('\n'); });
  log('Start K' + cfg.nr + ' ' + VERSION + ' ' + navigator.userAgent.slice(0, 80));

  // ---------- Renderer ----------
  const canvas = $('#c'); let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
  catch (e) { $('#lade').textContent = 'Dieses Gerät/dieser Browser hat 3D-Grafik (WebGL) abgeschaltet. Bitte auf iPhone/iPad in Safari öffnen.'; log('Kein WebGL'); throw e; }
  const DPR0 = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(DPR0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x020203);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 100);
  new RGBELoader().load('../assets/hdri/lythwood_lounge_1k.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; pm.dispose(); log('HDRI geladen'); });
  const K = cfg.kulisse;
  if (!K.bild) new RGBELoader().load('../assets/hdri/' + K.hdr + '.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; scene.background = t; scene.backgroundBlurriness = K.blur; scene.backgroundIntensity = K.hell; scene.backgroundRotation?.set(0, K.dreh || 0, 0); log('Kulisse geladen'); });

  // ---------- Nachbearbeitung: HDR-Ziel, Bloom, ACES, Vignette, Korn, Sepia ----------
  const rtOpt = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
  let rtMain, rtA, rtB;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadGeo = new THREE.PlaneGeometry(2, 2);
  const vs = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const pass = (fs, uniforms) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); s.add(new THREE.Mesh(quadGeo, m)); return { m, s }; };
  const pHell = pass(`uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,vec3(.2126,.7152,.0722)); gl_FragColor=vec4(c*smoothstep(6.0,12.0,l),1.); }`, { t: { value: null } });
  const pBlur = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
    void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  const pEnde = pass(`uniform sampler2D t; uniform sampler2D b; uniform float zeit; uniform float belicht; uniform float verg; uniform float sepia; uniform vec2 res; varying vec2 vUv;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 o=(vUv-.5)*.0018; vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b);
      c+=texture2D(b,vUv).rgb*.10; c=aces(c*belicht); c=pow(c,vec3(1./2.2));
      float lu=dot(c,vec3(.299,.587,.114)); c=mix(c,vec3(lu)*vec3(1.12,.96,.74),clamp(verg*.3+sepia,0.,1.));
      float v=smoothstep(1.15,.25,length((vUv-.5)*vec2(res.x/res.y,1.)*.95)); c*=mix(.25,1.,v);
      c+=(hash(vUv*res+zeit)-.5)*.035; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, zeit: { value: 0 }, belicht: { value: cfg.belicht || 1.0 }, verg: { value: 0 }, sepia: { value: 0 }, res: { value: new THREE.Vector2() } });
  const HOCHDPR = devicePixelRatio >= 2.5;   // v1.5: iPhone – weniger MSAA (feine Pixel glätten selbst), dafür höhere Auflösung
  let skal = 1, langsam = 0, schnell = 0, decke = 1, tGeladen = 1e12;
  function groesse() {
    const w = innerWidth, h = innerHeight, DPR = DPR0 * skal;
    renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
    camera.aspect = w / h; { const voll = w < h ? 2 * Math.atan(Math.tan(12.5 * Math.PI / 180) / camera.aspect) : 0; camera.fov = w < h ? 38 : 25;   // Hochformat: engerer Winkel, Kamera dafür weiter weg (gleiche Bildbreite, weniger Verzerrung)
      HOCHF = w < h ? Math.tan(voll / 2) / Math.tan(38 * Math.PI / 360) * w / (w - 60) : 1; }   // 12.12.: Bildbreite passt in den Platz links vom Zeitrad
    if (w < h) camera.setViewOffset(w, h, 40, 0, w, h); else camera.clearViewOffset();   // 12.12.: Hochformat-Bild 40 px nach links, damit rechts nichts unter dem Zeitrad liegt
    camera.updateProjectionMatrix();
    rtMain?.dispose(); rtA?.dispose(); rtB?.dispose();
    rtMain = new THREE.WebGLRenderTarget(w * DPR, h * DPR, { ...rtOpt, samples: HOCHDPR ? 2 : 4 });
    const bw = Math.max(1, (w * DPR) >> 2), bh = Math.max(1, (h * DPR) >> 2);
    rtA = new THREE.WebGLRenderTarget(bw, bh, rtOpt); rtB = new THREE.WebGLRenderTarget(bw, bh, rtOpt);
    pEnde.m.uniforms.res.value.set(w * DPR, h * DPR);
  }
  addEventListener('resize', groesse); groesse();

  // ---------- Staub im Licht ----------
  function punktTextur() { return canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#fff8'); gr.addColorStop(1, '#0000'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }); }
  const STAUB = RM ? 60 : 200, staubGeo = new THREE.BufferGeometry(), sp = new Float32Array(STAUB * 3), sv = new Float32Array(STAUB);
  for (let i = 0; i < STAUB; i++) { sp[i * 3] = (Math.random() - .5) * 8; sp[i * 3 + 1] = Math.random() * 5; sp[i * 3 + 2] = (Math.random() - .5) * 8; sv[i] = Math.random(); }
  staubGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const staub = new THREE.Points(staubGeo, new THREE.PointsMaterial({ size: 0.018, map: punktTextur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0, opacity: 0.16 }));
  staub.raycast = () => { }; scene.add(staub);
  const FUNKEN = 50, fGeo = new THREE.BufferGeometry(), fp = new Float32Array(FUNKEN * 3), fv = []; for (let i = 0; i < FUNKEN; i++) fv.push(new THREE.Vector3());
  fGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const funken = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.022, map: punktTextur(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc070, opacity: 0 }));
  funken.raycast = () => { }; scene.add(funken); let funkAktiv = 0;
  function funkenStart(p) { for (let i = 0; i < FUNKEN; i++) { fp[i * 3] = p.x + (Math.random() - .5) * .4; fp[i * 3 + 1] = p.y; fp[i * 3 + 2] = p.z + (Math.random() - .5) * .3; fv[i].set((Math.random() - .5) * .5, .6 + Math.random() * 1.6, (Math.random() - .5) * .5); } funkAktiv = 1; }

  // ---------- Ton (echte Aufnahmen CC0/PD, assets/sound/QUELLEN.md) ----------
  const SND = '../assets/sound/';
  const TOENE = Object.assign({ holz: 'holz.wav', schublade: 'schublade.wav', schluessel: 'schluessel.wav', schloss: 'schloss.wav', feder: 'feder.wav', ratsche: 'ratsche.wav', knarren: 'knarren.wav', klopf: 'klopf.wav', glocke: 'glocke.m4a', glocke_lang: 'glocke_lang.m4a' }, cfg.toene || {});
  let AC = null, master, sfxBus, musikBus; const PUF = {};
  let musikAus = localStorage.getItem('uhrmacher_musik') === '0'; const MUSIK_LAUT = cfg.musikLaut || .16;
  function tonStart() {
    if (AC) { AC.resume?.(); return; }
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = .9; master.connect(AC.destination);
    sfxBus = AC.createGain(); sfxBus.connect(master); musikBus = AC.createGain(); musikBus.gain.value = 0; musikBus.connect(master);
    const leer = AC.createBufferSource(); leer.buffer = AC.createBuffer(1, 1, 22050); leer.connect(AC.destination); leer.start(0); AC.resume?.();
    const lade = f => fetch(SND + f).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no)));
    for (const [n, f] of Object.entries(TOENE)) lade(f).then(p => { PUF[n] = p; cfg.tonGeladen?.(n, ctx); }).catch(() => log('Ton fehlt: ' + n));
    lade(cfg.musik).then(p => { const s = AC.createBufferSource(); s.buffer = p; s.loop = true; s.connect(musikBus); s.start(); musikStellen(true); }).catch(() => log('Musik fehlt'));
    document.addEventListener('visibilitychange', () => { if (!AC) return; document.hidden ? AC.suspend() : AC.resume(); });
  }
  function musikStellen(sanft) { if (!AC) return; const t = AC.currentTime, g = musikBus.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(musikAus ? 0 : MUSIK_LAUT * (ctx.musikDaempf ?? 1), t + (sanft ? 6 : .6)); }
  function ton(n, laut = 1, rate = 1, verz = 0) { if (!AC || !PUF[n]) return null; const s = AC.createBufferSource(); s.buffer = PUF[n]; s.playbackRate.value = rate; const g = AC.createGain(); g.gain.value = laut; s.connect(g).connect(sfxBus); s.start(AC.currentTime + verz); return s; }
  function schleifeTon(n, laut) { if (!AC || !PUF[n]) return null; const s = AC.createBufferSource(); s.buffer = PUF[n]; s.loop = true; const g = AC.createGain(); g.gain.value = laut; s.connect(g).connect(sfxBus); s.start(); return { s, g }; }

  // ---------- Texturen + Materialien ----------
  const tl = new THREE.TextureLoader(); const A = '../assets/tex/';
  const tx = (n, srgb) => { const t = tl.load(A + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const satz = n => ({ map: tx(n + '_diff', true), normalMap: tx(n + '_nor'), roughnessMap: tx(n + '_rough') });
  const TX = { nuss: satz('walnut_veneer'), holz: satz('black_walnut_veneer_01'), tisch: satz('dark_wood'), leder: satz('brown_leather'), samt: satz('crepe_satin'), metall: satz('metal_plate') };
  const AI = { nuss: satz('ai/nussbaum'), nuss2: satz('ai/nussbaum2'), mahagoni: satz('ai/mahagoni'), messing: satz('ai/messing'), stahlb: satz('ai/stahl_blau'), brokat: satz('ai/brokat'), samt: satz('ai/samt'), parkett: satz('ai/parkett'), teppich: satz('ai/teppich'), rotgold: satz('ai/rotgold') };   // v1.7: KI-Texturen (Gemini) mit abgeleiteten Normal-/Rauheitskarten
  for (const k of ['map', 'normalMap', 'roughnessMap']) { AI.parkett[k].repeat.set(8, 8); AI.samt[k].repeat.set(6, 6); AI.brokat[k].repeat.set(3, 3); AI.messing[k].repeat.set(2, 2); AI.teppich[k].repeat.set(2, 2); }
  const HAAR = { n: tx('ai/haar_nor'), r: tx('ai/haar_rough') }; for (const t of [HAAR.n, HAAR.r]) { t.repeat.set(4, 4); t.center.set(.5, .5); t.rotation = Math.PI / 2; }   // v1.8: Perücken-Strähnen
  const holzSatz = cfg.holz === 'mahagoni' ? AI.mahagoni : AI.nuss, tischSatz = cfg.tischholz === 'mahagoni' ? AI.mahagoni : AI.nuss2;
  const F = '../assets/flow/'; const fx = (n, srgb, rep) => { const t = tl.load(F + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const FL = { messing: { normalMap: fx('messing_nor', false, 2), roughnessMap: fx('messing_rough', false, 2) } };
  for (const k of ['map', 'normalMap', 'roughnessMap']) TX.samt[k].repeat.set(8, 8);
  const AHORN = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#b98f62'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) { const v = Math.sin(x * .09) * .5 + Math.sin(x * .023 + 1.7) * .35 + Math.sin(x * .41) * .15; g.fillStyle = v > 0 ? `rgba(255,236,190,${v * .10})` : `rgba(110,60,20,${-v * .16})`; g.fillRect(x, 0, 1, h); }
    for (let k = 0; k < 260; k++) { const x = Math.random() * w; g.strokeStyle = `rgba(95,52,18,${Math.random() * .22})`; g.lineWidth = .6 + Math.random() * 1.4; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * .004 + k) * 6 + Math.sin(y * .02 + k * 3) * 1.5, y); g.stroke(); }
  }); AHORN.wrapS = AHORN.wrapT = THREE.RepeatWrapping; AHORN.repeat.set(1.4, 1.4);
  const ALT_U = { value: 0 };
  function patina(m, art) {
    const P = { H: ['vec3(.5,.42,.36)', '.7', 'vec3(1.5,1.38,1.25)', '.5', '.62', '.25'], M: ['vec3(.36,.36,.24)', '.85', 'vec3(1.3,1.2,1.0)', '.7', '.16', '.55'], E: ['vec3(.6,.4,.3)', '.5', 'vec3(3.,2.8,2.6)', '.6', '.3', '.2'], A: ['vec3(.55,.46,.38)', '.6', 'vec3(1.3,1.25,1.15)', '.35', '.4', '.25'] }[art];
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
  float stb = 0.;
  { vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float oben = smoothstep(.15, .85, dot(normal, upV)); float fl = 1., fuge = 0., grob = 1.;
#ifdef USE_AOMAP
    vec2 q = vAoMapUv * 180.; vec2 i0 = floor(q), f0 = fract(q); f0 = f0 * f0 * (3. - 2. * f0);
    float h00 = fract(sin(dot(i0, vec2(12.9898, 78.233))) * 43758.5), h10 = fract(sin(dot(i0 + vec2(1, 0), vec2(12.9898, 78.233))) * 43758.5);
    float h01 = fract(sin(dot(i0 + vec2(0, 1), vec2(12.9898, 78.233))) * 43758.5), h11 = fract(sin(dot(i0 + vec2(1, 1), vec2(12.9898, 78.233))) * 43758.5);
    fl = .45 + .55 * mix(mix(h00, h10, f0.x), mix(h01, h11, f0.x), f0.y);
    fuge = 1. - smoothstep(.3, .9, texture2D(aoMap, vAoMapUv).r);
    { vec2 g2 = vAoMapUv * 22.; vec2 j0 = floor(g2), j1 = fract(g2); j1 = j1 * j1 * (3. - 2. * j1);
      float a0 = fract(sin(dot(j0, vec2(41.3, 289.1))) * 17351.7), a1 = fract(sin(dot(j0 + vec2(1, 0), vec2(41.3, 289.1))) * 17351.7);
      float b0 = fract(sin(dot(j0 + vec2(0, 1), vec2(41.3, 289.1))) * 17351.7), b1 = fract(sin(dot(j0 + vec2(1, 1), vec2(41.3, 289.1))) * 17351.7);
      float n2 = mix(mix(a0, a1, j1.x), mix(b0, b1, j1.x), j1.y);
      float wisch = smoothstep(.55, .75, n2) * (.7 + .3 * sin(vAoMapUv.x * 520. + vAoMapUv.y * 170. + n2 * 60.));
      grob = (.55 + .7 * n2) * (1. - .55 * clamp(wisch, 0., 1.)); }
#endif
    stb = uAlt * clamp(oben * fl * grob * ${art === 'M' ? '.55' : '.75'} + fuge * .5, 0., 1.);
    ${art === 'M' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.23,.17), uAlt * fuge * .55);' : ''}
    ${art === 'E' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.32,.17,.08), uAlt * (fuge * .6 + .15));' : ''}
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
  const PARKETT = canvasTex(1024, 1024, (g, w) => { const pw = w / 16, pl = pw * 5;   // Fischgrät: Stäbe mit Farbschwankung, Fugen, Maser
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, w);
    for (let r = -6; r < 22; r++) for (let k = -6; k < 22; k++) for (const s of [0, 1]) { g.save(); g.translate(k * pw * 2 + s * pw, r * pw * 2 + k * pw * 2 - s * pw); g.rotate(s ? Math.PI / 4 : -Math.PI / 4);
      const f = 70 + Math.random() * 40; g.fillStyle = `rgb(${f + 40},${f * .7 + 18},${f * .45})`; g.fillRect(0, 0, pl, pw - 2);
      g.globalAlpha = .18; g.strokeStyle = '#1a0c06'; for (let i = 0; i < 6; i++) { g.beginPath(); const y = Math.random() * pw; g.moveTo(0, y); g.bezierCurveTo(pl * .3, y + 3, pl * .6, y - 3, pl, y); g.stroke(); } g.restore(); } });
  PARKETT.wrapS = PARKETT.wrapT = THREE.RepeatWrapping; PARKETT.repeat.set(5, 5);
  const SPITZE = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e4d8c0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,250,240,.5)'; g.lineWidth = 1.2;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 32 + (j % 2) * 16, j * 32, 10, 0, 7); g.stroke(); g.beginPath(); g.arc(i * 32 + (j % 2) * 16, j * 32, 4, 0, 7); g.stroke(); } });
  SPITZE.wrapS = SPITZE.wrapT = THREE.RepeatWrapping; SPITZE.repeat.set(4, 4);
  const BROKAT = canvasTex(512, 512, (g, w) => { g.fillStyle = '#d9c9a4'; g.fillRect(0, 0, w, w);   // Seidenbrokat: Damastmuster mit eingewebten Goldranken
    const ranke = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#a07a30'; g.fillStyle = '#b8903c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(40, -40, 40, 10, 0, 20); g.bezierCurveTo(-40, 10, -40, -40, 0, -60); g.fill();
      for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(k * 50, 30, k * 70, -10, k * 45, -30); g.stroke(); g.beginPath(); g.arc(k * 45, -30, 8, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(0, 20); g.lineTo(0, 60); g.stroke(); g.restore(); };
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) ranke(i * 128 + (j % 2) * 64 + 32, j * 128 + 64, .7);
    g.globalAlpha = .12; g.strokeStyle = '#fff6e0'; for (let y = 0; y < w; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  BROKAT.wrapS = BROKAT.wrapT = THREE.RepeatWrapping; BROKAT.repeat.set(3, 3);
  const MATS = {
    A: () => patina(new THREE.MeshPhysicalMaterial({ map: AHORN, color: 0x98806a, roughness: .46, clearcoat: .35, clearcoatRoughness: .28, envMapIntensity: .35, normalMap: TX.holz.normalMap, normalScale: new THREE.Vector2(.08, .08) }), 'A'),
    H: () => patina(new THREE.MeshPhysicalMaterial({ ...holzSatz, color: 0xc8b4a4, roughness: 1, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .32, normalScale: new THREE.Vector2(.45, .45) }), 'H'),
    L: () => new THREE.MeshPhysicalMaterial({ ...TX.leder, color: 0x7a3a28, roughness: 1, sheen: .4, sheenColor: 0x553322, envMapIntensity: .4 }),
    S: () => new THREE.MeshPhysicalMaterial({ normalMap: AI.samt.normalMap, roughnessMap: AI.samt.roughnessMap, color: 0x3a0710, roughness: 1, metalness: 0, sheen: 1, sheenRoughness: .45, sheenColor: 0xa8404e, envMapIntensity: .06, normalScale: new THREE.Vector2(.9, .9) }),
    M: () => patina(new THREE.MeshPhysicalMaterial({ normalMap: AI.messing.normalMap, roughnessMap: AI.messing.roughnessMap, color: 0x9a845e, metalness: 1, roughness: .5, envMapIntensity: .95, normalScale: new THREE.Vector2(.25, .25) }), 'M'),
    E: () => patina(new THREE.MeshPhysicalMaterial({ color: 0x55585e, roughness: .35, metalness: 1, envMapIntensity: .8 }), 'E'),
    B: () => patina(new THREE.MeshPhysicalMaterial({ map: AI.stahlb.map, normalMap: AI.stahlb.normalMap, color: 0x5a6890, metalness: .85, roughness: .3, envMapIntensity: .6, clearcoat: .6, clearcoatRoughness: .15 }), 'E'),   // gebläuter Stahl
    K: () => new THREE.MeshPhysicalMaterial({ color: 0xf8e8da, roughness: .46, clearcoat: .25, clearcoatRoughness: .3, sheen: .8, sheenColor: 0xffa088, sheenRoughness: .55, envMapIntensity: .5, emissive: 0x5a2010, emissiveIntensity: .12 }),   // v1.6: leichte Eigenwärme (Subsurface-Anmutung)   // Biskuit mit warmem Streulicht (Subsurface-Anmutung über Sheen)   // Porzellan/Biskuit
    P: () => new THREE.MeshPhysicalMaterial({ color: 0xd9c9a4, roughness: .9, sheen: .3, sheenColor: 0xfff0d8 }),   // Papier
    G: () => new THREE.MeshPhysicalMaterial({ color: 0x9a9080, transparent: true, opacity: .18, roughness: .04, envMapIntensity: .6, clearcoat: .6, clearcoatRoughness: .02, depthWrite: false }),
    T: () => new THREE.MeshPhysicalMaterial({ ...tischSatz, color: 0xb8a090, roughness: 1, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .3 }),
    F: () => { const m = new THREE.MeshStandardMaterial({ ...AI.parkett, color: 0x8a7464, roughness: 1, envMapIntensity: .25, normalScale: new THREE.Vector2(.6, .6) });   // v1.7: KI-Fischgrät
      m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 q = vMapUv * .23; vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);   // v1.8: großflächige Ton-/Glanzvariation gegen sichtbare Kachelwiederholung
          float h00 = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), h10 = fract(sin(dot(i + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5), h01 = fract(sin(dot(i + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5), h11 = fract(sin(dot(i + vec2(1, 1), vec2(127.1, 311.7))) * 43758.5);
          float nz = mix(mix(h00, h10, f.x), mix(h01, h11, f.x), f.y);
          diffuseColor.rgb *= mix(vec3(.78, .76, .74), vec3(1.12, 1.08, 1.02), nz); }`); };
      m.customProgramCacheKey = () => 'parkettVar'; return m; },   // Fischgrät-Parkett (Boden)
    U: () => new THREE.MeshPhysicalMaterial({ map: SPITZE, color: 0xe8dcc4, roughness: .85, sheen: .6, sheenColor: 0xfff4e0, sheenRoughness: .5, envMapIntensity: .3 }),   // Leinen/Spitze/Seide hell
    V: () => new THREE.MeshPhysicalMaterial({ ...AI.brokat, color: 0xf4ece0, roughness: .55, metalness: .15, sheen: .8, sheenColor: 0xffe2a0, sheenRoughness: .35, envMapIntensity: .6 }),   // Seidenbrokat (Weste)
    W: () => new THREE.MeshPhysicalMaterial({ normalMap: HAAR.n, roughnessMap: HAAR.r, normalScale: new THREE.Vector2(.7, .7), side: THREE.DoubleSide, color: 0xd2c8b8, roughness: .8, sheen: .8, sheenColor: 0xc89a6a, sheenRoughness: .35, envMapIntensity: .4 }),   // Perücke (Mohair)
    R: () => new THREE.MeshPhysicalMaterial({ color: 0x5a0d10, roughness: .55, clearcoat: .7, clearcoatRoughness: .2 }),   // Rubin/Lack
  };
  function messing(c = 0xe0c8a0, rough = .5) { return new THREE.MeshPhysicalMaterial({ normalMap: FL.messing.normalMap, roughnessMap: FL.messing.roughnessMap, normalScale: new THREE.Vector2(.25, .25), color: new THREE.Color(c).multiply(new THREE.Color(0xb8a078)), metalness: 1, roughness: rough }); }
  const stahl = () => new THREE.MeshPhysicalMaterial({ color: 0x8a8e96, metalness: 1, roughness: .28, envMapIntensity: .9 });

  // ---------- Licht ----------
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = devicePixelRatio >= 2.5 ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  const L = cfg.licht || {}; const LZ = L.ziel || [0, 1, 0];
  const lampe = new THREE.SpotLight(0xffc285, L.staerke || 300, 30, .42, .75, 2);
  lampe.position.set(...(L.pos || [-5, 10, 6])); lampe.target.position.set(...LZ); lampe.castShadow = true;
  lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -.0004; lampe.shadow.normalBias = .02; lampe.shadow.radius = 3; lampe.shadow.camera.near = 4; lampe.shadow.camera.far = 22;
  scene.add(lampe, lampe.target);
  const rand = new THREE.DirectionalLight(0xb0a090, .3); rand.position.set(6, 4, -6); scene.add(rand);
  scene.add(new THREE.HemisphereLight(0x302820, 0x050403, .12));
  const fuell = new THREE.DirectionalLight(0xffd8b0, .22); fuell.position.set(5, 2.5, 7); scene.add(fuell);
  const glanz = new THREE.DirectionalLight(0xfff0d8, .14); glanz.position.set(-4, 6, 5); scene.add(glanz);
  for (const [x, y, z, i, d] of (L.innen || [])) { const p = new THREE.PointLight(0xffb070, i, d, 2); p.position.set(x, y, z); scene.add(p); }
  if (L.kontakt) { const [w, h] = L.kontakt; const t = canvasTex(256, 256, (g, W, H) => { const r = g.createRadialGradient(W / 2, H / 2, W * .18, W / 2, H / 2, W * .5); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.55, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
    const ks = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, opacity: .8 })); ks.rotation.x = -Math.PI / 2; ks.position.y = .004; ks.renderOrder = 1; ks.raycast = () => { }; scene.add(ks); }
  if (L.boden) { const [w, h, y] = L.boden; const t = canvasTex(256, 256, (g, W, H) => { const r = g.createRadialGradient(W / 2, H / 2, W * .1, W / 2, H / 2, W * .5); r.addColorStop(0, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, opacity: .75 })); bs.rotation.x = -Math.PI / 2; bs.position.y = y + .005; bs.renderOrder = 1; bs.raycast = () => { }; scene.add(bs); }

  // ---------- Kamera ----------
  const KA = cfg.kamera;
  const blick = { yaw: KA.yaw, pitch: KA.pitch, dist: KA.dist, zYaw: KA.yaw, zPitch: KA.pitch, zDist: KA.dist, vy: 0, vp: 0 };
  const ziel = new THREE.Vector3(...KA.ziel), zielZ = ziel.clone();
  const gyro = { x: 0, y: 0, bx: null, by: null };
  const zeiger = new Map(); let ziehen = false, startXY = null, pinch0 = 0, nachPinch = false, letzteBew = 0, drehRef = 0;

// v1.5: Zoom zielt auf die Finger/den Mauszeiger, zwei Finger verschieben den Ausschnitt
const HEIM = zielZ.clone(); let mitte0 = null;
function verschiebe(px, py) {
  const w = 2 * blick.zDist * HOCHF * Math.tan(camera.fov * Math.PI / 360) / innerHeight / camera.zoom, m = camera.matrixWorld.elements;
  zielZ.x += (m[0] * px - m[4] * py) * w; zielZ.y += (m[1] * px - m[5] * py) * w; zielZ.z += (m[2] * px - m[6] * py) * w;
  zielZ.x = THREE.MathUtils.clamp(zielZ.x, -2.2, 2.2); zielZ.y = THREE.MathUtils.clamp(zielZ.y, -.6, 3.8); zielZ.z = THREE.MathUtils.clamp(zielZ.z, -1.6, 1.6);
}
function zoomAuf(mx, my, faktor) {
  const d0 = blick.zDist, d1 = THREE.MathUtils.clamp(d0 * faktor, KA.min, KA.max);
  if (d1 < d0) verschiebe((mx - innerWidth / 2) * (1 - d1 / d0), (my - innerHeight / 2) * (1 - d1 / d0));
  else if (d1 > d0) zielZ.lerp(HEIM, Math.min(1, (d1 - d0) / (KA.max * .8 - d0 > .1 ? KA.max * .8 - d0 : .1)));   // beim Herauszoomen zurück zur Mitte
  blick.zDist = d1;
}
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY }); startXY = { x: e.clientX, y: e.clientY }; ziehen = false; if (zeiger.size === 1) nachPinch = false;
    if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); mitte0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; } });
  canvas.addEventListener('pointermove', e => {
    if (!zeiger.has(e.pointerId)) return; const alt = zeiger.get(e.pointerId); const dx = e.clientX - alt.x, dy = e.clientY - alt.y; zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zeiger.size === 2) { nachPinch = true; blick.vy = blick.vp = 0; const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (mitte0) verschiebe(mitte0.x - mx, mitte0.y - my); zoomAuf(mx, my, pinch0 / d); pinch0 = d; mitte0 = { x: mx, y: my }; ziehen = true; return; }
    if (Math.hypot(e.clientX - startXY.x, e.clientY - startXY.y) > 8) ziehen = true;
    if (ziehen && !nachPinch) { drehRef = drehRef || blick.zDist; const f = THREE.MathUtils.clamp(blick.zDist / drehRef, .35, 1); const ry = -dx * .006 * f, rp = dy * .004 * f; blick.zYaw += ry; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + rp, -.1, 1.3); blick.vy = ry * .4; blick.vp = rp * .4; letzteBew = performance.now(); }
  });
  canvas.addEventListener('pointerup', e => { zeiger.delete(e.pointerId); if (performance.now() - letzteBew > 90) blick.vy = blick.vp = 0; if (!ziehen && startXY && zeiger.size === 0) tippen(e.clientX, e.clientY); });
  canvas.addEventListener('pointercancel', e => zeiger.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { zoomAuf(e.clientX, e.clientY, 1 + e.deltaY * .001); }, { passive: true });
  function gyroAn() { return; // v1.4: Neigen abgeschaltet (Nutzerwunsch)

    const an = () => addEventListener('deviceorientation', e => { if (e.beta == null) return; if (gyro.bx == null) { gyro.bx = e.gamma; gyro.by = e.beta; } gyro.x = THREE.MathUtils.clamp((e.gamma - gyro.bx) / 30, -1, 1); gyro.y = THREE.MathUtils.clamp((e.beta - gyro.by) / 30, -1, 1); });
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && an()).catch(() => { }); else an();
  }
  function schau(p, dist, yaw = null, pitch = null) { zielZ.set(...p); blick.zDist = dist; if (yaw !== null) blick.zYaw = yaw; if (pitch !== null) blick.zPitch = pitch; }

  // ---------- Speicherstand ----------
  const SPEICHER = cfg.speicher;
  const S = Object.assign(JSON.parse(JSON.stringify(cfg.S0)), { zeit: 0, hinweis: 0, spielzeit: 0, geloest: [], inv: [], fertig: false }, JSON.parse(localStorage.getItem(SPEICHER) || localStorage.getItem(SPEICHER + '_b') || '{}'));
  const speichern = () => { const j = JSON.stringify(S); localStorage.setItem(SPEICHER, j); localStorage.setItem(SPEICHER + '_b', j); };
  const geloest = (k, txt) => { if (!S.geloest.includes(k)) { S.geloest.push(k); log('K' + cfg.nr + ' gelöst ' + k + ' nach ' + Math.round(S.spielzeit) + ' s');  if (k === hinweisZiel) TIPPBOX.aus(); } if (txt) melde(txt); };

  // ---------- Inventar ----------
  let gewaehlt = null;
  function invZeigen() {
    const b = $('#inv'); b.innerHTML = '';
    S.inv.forEach(n => { const k = document.createElement('button'); k.className = 'slot' + (gewaehlt === n ? ' an' : ''); k.innerHTML = cfg.icons?.[n] || n; k.setAttribute('aria-label', n);
      k.onclick = () => { gewaehlt = gewaehlt === n ? null : n; ton('schluessel', .25, 1.8); invZeigen(); melde(gewaehlt ? 'In der Hand. Tippe jetzt die Stelle an, an der es gebraucht wird.' : 'Wieder eingesteckt.'); }; b.appendChild(k); });   // 12.12.: Rückmeldung beim Wählen
    b.classList.toggle('leer', !S.inv.length);
  }

  // ---------- Tippen ----------
  const ray = new THREE.Raycaster(), maus = new THREE.Vector2();
  let busy = false, letzteAktion = performance.now(), faden = Object.keys(cfg.offeneZiele(S))[0], zustand = 'spiel', geladen = false;
  const NAH = [[0,0],[12,0],[-12,0],[0,12],[0,-12],[20,0],[-20,0],[0,20],[0,-20],[15,15],[-15,15],[15,-15],[-15,-15]];
  async function tippen(x, y) {
    if (!geladen || busy || zustand === 'ende') return;
    if ($('#blatt').classList.contains('an')) { blattZu(); return; }
    let hit; const wl = (cfg.wichtig?.(ctx) || []).filter(o => o && o.visible !== false);   // v2.x: kleine, wichtige Teile zuerst (Trefffläche ~44 px)
    if (wl.length) { let best = 1e9; const v = new THREE.Vector3(), bx = new THREE.Box3();   // unter allen getroffenen wichtigen Teilen das, dessen Mitte dem Finger am nächsten liegt
      for (const [dx, dy] of NAH) { maus.set((x + dx) / innerWidth * 2 - 1, -((y + dy) / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera);
        for (const h of ray.intersectObjects(wl, true)) { let w = h.object; while (w.parent && !wl.includes(w)) w = w.parent; bx.setFromObject(w).getCenter(v).project(camera);
          const d = Math.hypot((v.x + 1) / 2 * innerWidth - x, (1 - v.y) / 2 * innerHeight - y); if (d < best) { best = d; hit = h; } } } }
    if (!hit) for (const [dx, dy] of NAH) { maus.set((x + dx) / innerWidth * 2 - 1, -((y + dy) / innerHeight) * 2 + 1); ray.setFromCamera(maus, camera);   // Trefffläche ~44 px
      hit = ray.intersectObjects(scene.children, true).find(h => { if (!h.object.isMesh) return false; let v = true; h.object.traverseAncestors(a => { if (a.visible === false) v = false; }); return v && h.object.visible && !(h.object.material?.opacity === 0) && !h.object.userData.durch; }); if (hit) break; }
    if (!hit) { gewaehlt = null; invZeigen(); return; }
    const n = hit.object.userData.namen?.[hit.instanceId] ?? hit.object.name; log('Tipp ' + n); letzteAktion = performance.now(); faden = cfg.faden(n) || faden;
    await handle(n, hit.object, hit.point);
  }
  async function handle(n, o, p) { busy = true; try { await cfg.handle(n, o, p || new THREE.Vector3(), ctx); } finally { busy = false; } speichern(); }

  // ---------- Papier-Ansicht (Brief, Notenblatt, Musterblatt) ----------
  function blattAuf(alt, frisch, schwelle = [.5, .95]) { const b = $('#blatt'); b.querySelector('.alt').innerHTML = alt; b.querySelector('.frisch').innerHTML = frisch; b.dataset.s0 = schwelle[0]; b.dataset.s1 = schwelle[1]; b.classList.add('an'); blattStellen(); ton('schublade', .2, 2.2); }
  function blattStellen() { const b = $('#blatt'); if (!b.classList.contains('an')) return; const f = cfg.blattMix ? cfg.blattMix(S.zeit) : THREE.MathUtils.smoothstep(S.zeit, +b.dataset.s0, +b.dataset.s1);
    b.querySelector('.frisch').style.opacity = f; b.querySelector('.alt').style.opacity = cfg.blattMix ? 1 : .55 * (1 - f); cfg.blattGelesen?.(S.zeit, ctx); }
  function blattZu() { $('#blatt').classList.remove('an'); }
  $('#blatt').addEventListener('click', blattZu);

  // ---------- Zeitrad ----------
  let letzteRaste = -1;
  function setzeZeit(v) {
    S.zeit = v; $('#zeit i').style.bottom = `calc(${v * 100}% - 22px)`;
    const r = Math.round(v * 12); if (r !== letzteRaste) { if (letzteRaste >= 0) { ton('ratsche', .22, 1.3 + r * .03); if (r === 0 || r === 12) ton('glocke', .18, r ? .75 : 1.5); } letzteRaste = r; }
    blattStellen(); cfg.zeitGeaendert?.(v, ctx);
  }
  function zeitUI(an) {
    const z = $('#zeit'); z.classList.toggle('an', an); setzeZeit(S.zeit);
    if (z.dataset.ok) return; z.dataset.ok = 1; let zz = false;
    const setz = e => { const r = z.getBoundingClientRect(); setzeZeit(THREE.MathUtils.clamp(1 - (e.clientY - r.top) / r.height, 0, 1)); };
    z.addEventListener('pointerdown', e => { zz = true; z.setPointerCapture(e.pointerId); setz(e); e.stopPropagation(); });
    z.addEventListener('pointermove', e => zz && setz(e)); z.addEventListener('pointerup', () => { zz = false; speichern(); });
  }

  // ---------- Hinweise: 3 Stufen je offenem Ziel, Faden = zuletzt berührter Bereich ----------
  let hinweisZiel = null, hinweisStufe = 0;
  setInterval(() => { if (TIPPBOX.an && hinweisZiel && !Object.values(cfg.offeneZiele(S)).includes(hinweisZiel)) TIPPBOX.aus(); }, 500);
  function zeigeAuf(name, dist, yaw = null, pitch = null) {
    let o = null; scene.traverse(x => { if (!o && x.name === name && x.visible !== false && !(x.material && x.material.opacity === 0)) o = x; }); if (!o) return;
    const v = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); schau([v.x, v.y, v.z], Math.min(blick.zDist, dist), yaw, pitch);
    document.querySelectorAll('.zring').forEach(r => r.remove());
    const r = document.createElement('div'); r.className = 'zring'; r.style.display = 'none'; document.body.appendChild(r); const t0 = performance.now();   // 12.12.: Ring folgt dem Teil, bis man die Szene antippt (höchstens 60 s)
    const weg = () => { r.remove(); removeEventListener('pointerdown', aus, true); }, aus = e => { if (e.target.tagName === 'CANVAS') weg(); };
    addEventListener('pointerdown', aus, true);
    const lauf = () => { if (!r.isConnected) return; if (performance.now() - t0 > 60000) return weg(); const q = v.clone().project(camera);
      r.style.display = q.z > 1 ? 'none' : ''; r.style.left = (q.x + 1) / 2 * innerWidth + 'px'; r.style.top = (1 - q.y) / 2 * innerHeight + 'px'; requestAnimationFrame(lauf); };
    setTimeout(lauf, RM ? 100 : 600);
  }
  function hinweis() {
    const z = cfg.offeneZiele(S); const ziel_ = z[faden] || Object.values(z).find(x => x); if (!ziel_) return;
    if (hinweisZiel !== ziel_) { hinweisZiel = ziel_; hinweisStufe = 0; }
    const zg = typeof cfg.zeige?.[ziel_] === 'function' ? cfg.zeige[ziel_](S) : cfg.zeige?.[ziel_]; if (hinweisStufe >= 2 && zg) zeigeAuf(...zg);   // 12.12.: Lösungs-Tipp fährt zum Teil und markiert es
    const h = cfg.hinweise[ziel_]; TIPPBOX.zeigen(hinweisStufe >= 2 ? 'Tipp 3 von 3 · Lösung' : 'Tipp ' + (hinweisStufe + 1) + ' von 3', h[Math.min(hinweisStufe, 2)]); S.hinweis++; log('K' + cfg.nr + ' Hinweis ' + ziel_ + '/' + hinweisStufe); hinweisStufe++; speichern();
  }

  // ---------- Ende ----------
  let sepiaZiel = 0, sepia = 0, vz = S.zeit;
  async function ende(text, titel) {
    zustand = 'ende'; S.fertig = true; sepiaZiel = 1; localStorage.setItem('uhrmacher_k' + cfg.nr + '_fertig', '1'); speichern();
    log('Kapitel ' + cfg.nr + ' beendet in ' + Math.round(S.spielzeit) + ' s, Hinweise ' + S.hinweis);
    const min = Math.max(1, Math.round(S.spielzeit / 60));
    $('#bilanz').textContent = min + ' Minuten · ' + (S.hinweis ? S.hinweis + (S.hinweis === 1 ? ' Hinweis' : ' Hinweise') : 'ohne Hinweis') + (cfg.bilanzExtra ? ' · ' + cfg.bilanzExtra() : '');
    if (text) $('#ende em').textContent = text; if (titel) $('#ende h1').textContent = titel;
    await warte(2.5); $('#ende').classList.add('an');
  }

  // ---------- Kontext für das Kapitel ----------
  const teile = {}, zeitMats = [];
  const ctx = { THREE, scene, camera, renderer, S, teile, MATS, messing, stahl, patina, TX, FL, canvasTex, ton, schleifeTon, tween, warte, zucke, ease, federn, schwer, melde, log, geloest, speichern,
    invZeigen, zeigeAuf, get gewaehlt() { return gewaehlt; }, set gewaehlt(v) { gewaehlt = v; }, setzeZeit, blick, ziel: zielZ, schau, blattAuf, blattZu, ende, funkenStart, ueberdreht, ueberdrehZahl, zeitMats,
    get zustand() { return zustand; }, get AC() { return AC; }, musikDaempf: 1, musikStellen: () => musikStellen(false), pastOK: () => S.zeit > .8, heuteOK: () => S.zeit < .2, mitteOK: () => S.zeit > .3 && S.zeit < .7, get vz() { return vz; } };

  // ---------- Modell laden ----------
  new GLTFLoader().load(new URLSearchParams(location.search).get('glb') || cfg.glb, g => {
    const root = g.scene;
    root.traverse(o => {
      if (o.name) teile[o.name] = o; if (!o.isMesh) return;
      const ao = o.material.map; const typ = (o.name[0] in MATS && o.name[1] === '_') ? o.name[0] : 'H';
      const m = MATS[typ]();
      if (ao && o.geometry.attributes.uv1 && typ !== 'G') { ao.channel = 1; ao.colorSpace = THREE.NoColorSpace; m.aoMap = ao; m.aoMapIntensity = (typ === 'K' || typ === 'W') ? .35 : 1; }   // v1.6: Kopf/Perücke kaum AO (kein Schattenstreifen am Haaransatz)
      if ((typ === 'H' || typ === 'A' || typ === 'K') && o.geometry.attributes.color) m.vertexColors = true;
      o.material = m; o.castShadow = typ !== 'G' && typ !== 'F' && typ !== 'T';   // Tisch wirft keinen Echtzeitschatten (Bodenschatten = Kontaktfläche) o.receiveShadow = true; if (typ === 'G') { o.userData.durch = true; o.renderOrder = 2; }
    });
    scene.add(root); root.updateMatrixWorld(true);
    if (K.bild) {   // v1.7: KI-Kulisse als unscharfer Panoramazylinder (4× gespiegelt), Unterkante unter dem Boden
      const fb = teile.F_boden ? new THREE.Box3().setFromObject(teile.F_boden).max.y : -1, R = 13, n = 2, h = 2 * Math.PI * R / n * 1144 / 2048;
      const t = tl.load('../assets/tex/ai/' + K.bild + '.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(n, 1);   // fest in der Welt (Zylinder um den Ursprung), Spiegelnaht hinten t.anisotropy = 4;
      const z = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, 96, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, color: new THREE.Color().setScalar(K.bildHell ?? .5), fog: false, depthWrite: false }));
      z.position.y = fb - (K.bildUnten ?? 4) * 2 + h / 2; z.rotation.y = (K.dreh || 0) - Math.PI / 2; z.renderOrder = -1; z.userData.durch = true; z.name = 'kulisse'; scene.add(z); log('KI-Kulisse ' + K.bild); }
    if (cfg.teppich && teile.F_boden) { const [w, d, x = 0, zz = 0] = cfg.teppich, fb = new THREE.Box3().setFromObject(teile.F_boden).max.y;   // v1.7: KI-Teppich unter dem Tisch
      const tp = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ ...AI.teppich, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,  color: 0xb8a8a0, roughness: 1, envMapIntensity: .15, normalScale: new THREE.Vector2(.8, .8) })); tp.rotation.x = -Math.PI / 2; tp.position.set(x, fb + .003, zz); tp.receiveShadow = true; tp.userData.durch = true; tp.name = 'teppich'; scene.add(tp); }
    cfg.aufbauen(ctx);
    scene.traverse(o => { if (o.isMesh && o.castShadow) { const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (n < (cfg.schattenMin ?? 400)) o.castShadow = false; } });   // v1.4: Kleinteile ohne Echtzeitschatten (spart Draw Calls)
    scene.traverse(o => { if (o.isMesh && o.material?.metalness === 1 && !zeitMats.includes(o.material)) zeitMats.push(o.material); });
    zeitMats.forEach(m => { m.userData.c0 = m.color.clone(); m.userData.r0 = m.roughness; });
    invZeigen(); zeitUI(true); geladen = true; tGeladen = performance.now();
    $('#lade').textContent = ''; $('#start').disabled = false; log('K' + cfg.nr + ' Modell geladen');
  }, p => { if (p.total) $('#lade').textContent = cfg.ladeText + ' ' + Math.round(p.loaded / p.total * 100) + ' %'; }, e => { $('#lade').textContent = 'Fehler beim Laden'; log('Ladefehler ' + e); });

  // ---------- Hauptschleife ----------
  const NEU = new THREE.Color(0xfff0c8);
  const uhr = new THREE.Clock(); let fpsN = 0, fpsT = 0, letzteZeit = 0;
  const uhr2 = j => { const d = letzteZeit ? Math.min(.25, (j - letzteZeit) / 1000) : 0; letzteZeit = j; return d; };
  function schleife() {
    requestAnimationFrame(schleife);
    if (window.__ruhe) return;   // nur Testwerkzeug (Software-Rendering ~1 fps): Bild kurz anhalten, damit ein Tipp sofort ankommt
    const dt = Math.min(uhr.getDelta(), .05), zt = uhr.elapsedTime, jetzt = performance.now();
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const p = Math.min(1, (jetzt - tw.t0) / tw.dauer); tw.fn(tw.e(p)); if (p >= 1) { tweens.splice(i, 1); tw.r(); } }
    if (zeiger.size === 0) { blick.zYaw += blick.vy; blick.zPitch = THREE.MathUtils.clamp(blick.zPitch + blick.vp, -.1, 1.3); blick.vy *= .86; blick.vp *= .84; }
    const k = 1 - Math.pow(.001, dt);
    blick.yaw += (blick.zYaw - blick.yaw) * k; blick.pitch += (blick.zPitch - blick.pitch) * k; blick.dist += (blick.zDist - blick.dist) * k; ziel.lerp(zielZ, k);
    const yaw = blick.yaw + (RM ? 0 : gyro.x * .18 + Math.sin(zt * .13) * (cfg.wanken ?? .003)), pitch = blick.pitch + (RM ? 0 : gyro.y * .1);
    const dd = blick.dist * HOCHF; camera.position.set(ziel.x + Math.sin(yaw) * Math.cos(pitch) * dd, ziel.y + Math.sin(pitch) * dd, ziel.z + Math.cos(yaw) * Math.cos(pitch) * dd); camera.lookAt(ziel);
    const pa = staubGeo.attributes.position.array;
    for (let i = 0; i < STAUB; i++) { pa[i * 3 + 1] += (Math.sin(zt * .3 + sv[i] * 9) * .002 + .0015) * (RM ? .3 : 1); pa[i * 3] += Math.sin(zt * .2 + i) * .0015; if (pa[i * 3 + 1] > 5) pa[i * 3 + 1] = 0; }
    staubGeo.attributes.position.needsUpdate = true;
    funken.visible = funkAktiv > 0;
    if (funkAktiv > 0) { funkAktiv = Math.max(0, funkAktiv - dt * .25); funken.material.opacity = funkAktiv; for (let i = 0; i < FUNKEN; i++) { fv[i].y -= dt * .5; fp[i * 3] += fv[i].x * dt; fp[i * 3 + 1] += fv[i].y * dt; fp[i * 3 + 2] += fv[i].z * dt; } fGeo.attributes.position.needsUpdate = true; }
    if (geladen) {
      vz += (S.zeit - vz) * (RM ? 1 : Math.min(1, k * .4)); ALT_U.value = 1 - vz; pEnde.m.uniforms.verg.value = vz; sepia += (sepiaZiel - sepia) * k * .3; pEnde.m.uniforms.sepia.value = sepia * .8;
      for (const m of zeitMats) { m.color.copy(m.userData.c0).lerp(NEU, vz * .55); m.roughness = m.userData.r0 * (1 - vz * .45); }
      cfg.schritt?.(dt, zt, vz, ctx);
    }
    if (performance.now() - letzteAktion > 25000 && !S.fertig) { letzteAktion = performance.now(); $('#hilfe').classList.add('puls'); }
    renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
    if (window.__probe) { window.__probe.calls = renderer.info.render.calls; window.__probe.tris = renderer.info.render.triangles; }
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
      const boden = .55; if (performance.now() - tGeladen < 8000) langsam = 0;   // v1.5: Shader-Kompilieren/Laden nicht als Dauerlast werten
      if (langsam >= 4 && skal > boden) { decke = skal - .1; skal = Math.max(boden, skal - .1); langsam = 0; } else if (schnell >= 20 && skal < decke) { skal = Math.min(decke, skal + .1); schnell = 0; }   // Hysterese: nie zurück auf eine zu langsame Stufe → kein Pendeln
      if (alt !== skal) { groesse(); log('Auflösung ' + Math.round(skal * 100) + '% bei ' + fpsN + ' fps'); } fpsN = 0; fpsT = zt; }
  }
  schleife();

  const hatStand = !!localStorage.getItem(SPEICHER) && !S.fertig;
  $('#start').textContent = hatStand ? 'Fortsetzen' : 'Beginnen';
  $('#start').onclick = () => { tonStart(); gyroAn(); $('#titel').classList.add('weg'); log('K' + cfg.nr + ' gestartet'); setTimeout(() => melde(hatStand ? 'Weiter, wo Du warst.' : cfg.startMeldung), 1600); };
  $('#musik').classList.toggle('aus', musikAus);
  $('#musik').onclick = e => { e.stopPropagation(); musikAus = !musikAus; localStorage.setItem('uhrmacher_musik', musikAus ? '0' : '1'); $('#musik').classList.toggle('aus', musikAus); tonStart(); musikStellen(false); log('Musik ' + (musikAus ? 'aus' : 'an')); };
  $('#hilfe').onclick = e => { e.stopPropagation(); $('#hilfe').classList.remove('puls'); hinweis(); };
  $('#neu').onclick = () => { localStorage.removeItem(SPEICHER); localStorage.removeItem(SPEICHER + '_b'); location.reload(); };
  $('#weiter').onclick = () => { location.href = cfg.weiter; };
  window.__probe = Object.assign({ teile, LOG, S, handle, setzeZeit, blick, ziel: zielZ, ctx, tippen }, cfg.probe || {});
  return ctx;
}
