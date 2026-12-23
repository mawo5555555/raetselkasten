// Ortszeit – M0 Technikbeweis: begehbarer Raum mit festen Standpunkten, gebackenem Licht und Zeitrad.
import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { RGBELoader } from './lib/RGBELoader.js';
import { KTX2Loader } from './lib/KTX2Loader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { RAEUME } from './raeume.js';
import { kontorBauen, ZIELE, HINWEISE, NOTIZ } from './kontor.js';
import { tippZeigen, tippWeg, tippOffen, notizenText, karteOffen, karteSchliessen } from './spiel.js';
import { log, logText, lade, speichere, absturzPruefen, lies, schreib, weg } from './stand.js';

const VERSION = 'M1 v0.6.1';
const BAU = '2026-12-18a';   // bei jeder Datenänderung (Lichtkarten, Texturen) erhöhen -> neuer SW-Cache
const AENDERUNGEN = ['M1 v0.6.1 (18.12.2026): Kontor: Der Tipp zum Ortszeit-Ring nennt, dass das Werk laufen muss (Klinke in der Fassung, 1889 gesetzt); die Meldung an der festsitzenden Stellwelle sagt es ebenfalls.', 'M1 v0.6.0 (09.12.2026): Raum 1 Kontor spielbar – fünf Rätsel, Inventar, Notizbuch, Tipps in 3 Stufen. Bedienung nach Blindtests verbessert: Ziel-Karte beim Start, kurze Einführung, großzügige Bedienstellen, Karten mit großen Knöpfen, Zeitrad per Antippen, Hochformat breiter, Lade-Wächter mit „Neu laden“.', 'M0 v0.5.1 (08.12.2026): Bedienungs-Einführung beim ersten Start; nach kurzem Liegenlassen des Fingers kann man trotzdem umschauen.', 'M0 v0.5 (08.12.2026): Robustheit (Raumwechsel-Fehler, Sackgassen, hängende Finger, Objekt-Blick gespeichert), Pendel anstupsen, weiches Pendel/Zeitrad, Staub nur im Licht, Alterung „heute“ im Shader, Lichtkarten ohne Mips.', 'M0 v0.4 (08.12.2026): Grundstock-Texturen bleiben über Raumwechsel geladen (Wechsel schneller).', 'M0 v0.3 (07.12.2026): Fable-Prüfung eingearbeitet: Puffer-Deckel (iPad), Möbel antippbar, Ankunftsblick, Zeitrad relativ, Hilfe bleibt stehen, WebAudio, Bildwinkel wählbar, Stromspar-Erkennung.', 'M0 v0.2 (07.12.2026): Staub im Licht, Gasflackern, schwingendes Pendel, eine versteckte Überraschung.', 'M0 v0.1 (07.12.2026): Testraum Kontor + Treppenhaus, Standpunkte, Zeitrad, Messwerte.'];
const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MB = 1048576;

const absturzReihe = absturzPruefen();
const SPARSAM = absturzReihe >= 2;
$('#ver').textContent = VERSION + (SPARSAM ? ' · sparsam' : '');
log('Fenster inner ' + innerWidth + '×' + innerHeight + ' vv ' + Math.round(visualViewport?.width) + '×' + Math.round(visualViewport?.height) + ' client ' + document.documentElement.clientHeight + ' screen ' + screen.width + '×' + screen.height + ' standalone ' + (navigator.standalone ? 1 : 0));
log('Start ' + VERSION + ' ' + innerWidth + '×' + innerHeight + '@' + devicePixelRatio + (SPARSAM ? ' SPARSTUFE' : ''));

// ---------------------------------------------------------------- Renderer + Nachbearbeitung
const canvas = $('#c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); }
catch (e) { $('#lade').textContent = '3D-Grafik ist in diesem Browser abgeschaltet. Bitte in Safari öffnen.'; log('Kein WebGL'); throw e; }
// Deckel: höchstens 2,4 Mio. Bildpunkte im Arbeitspuffer (iPad 13" sonst > 300 MB), immer 2× MSAA
const DPR0 = Math.min(devicePixelRatio, 2, Math.sqrt(2.4e6 / (screen.width * screen.height)));
const MSAA = 2;
renderer.setPixelRatio(DPR0);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.info.autoReset = false;
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!document.hidden) schreib('s2_kontext_weg', '1'); log('FEHLER Grafik-Kontext verloren'); setTimeout(() => location.reload(), 800); });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020203);
const camera = new THREE.PerspectiveCamera(50, 1, .04, 40);
camera.rotation.order = 'YXZ';

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadGeo = new THREE.PlaneGeometry(2, 2);
const vsQ = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const pass = (fs, u) => { const m = new THREE.ShaderMaterial({ vertexShader: vsQ, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }); const s = new THREE.Scene(); s.add(new THREE.Mesh(quadGeo, m)); return { m, s, u }; };
const pHell = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
  void main(){ vec3 c=(texture2D(t,vUv+d).rgb+texture2D(t,vUv-d).rgb+texture2D(t,vUv+vec2(d.x,-d.y)).rgb+texture2D(t,vUv-vec2(d.x,-d.y)).rgb)*.25;
  float l=dot(c,vec3(.2126,.7152,.0722)); gl_FragColor=vec4(c*smoothstep(1.2,4.,l),1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
const pBlur = pass(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
const pEnde = pass(`uniform sampler2D t; uniform sampler2D b; uniform float belicht; uniform vec2 res; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=texture2D(t,vUv).rgb + texture2D(b,vUv).rgb*.28; c=aces(c*belicht); c=pow(c,vec3(1./2.2));
    float v=smoothstep(1.25,.3,length((vUv-.5)*vec2(min(res.x/res.y,1.6),1.))); c*=mix(.5,1.,v);
    c+=(hash(vUv*res)-.5)*.022; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, belicht: { value: 2.3 }, res: { value: new THREE.Vector2() } });

let skal = SPARSAM ? .75 : 1, rtMain, rtA, rtB, rtBytes = 0;
function ziele() {
  const w = Math.round(innerWidth * DPR0 * skal), h = Math.round(innerHeight * DPR0 * skal);
  rtMain?.dispose(); rtA?.dispose(); rtB?.dispose();
  const o = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
  rtMain = new THREE.WebGLRenderTarget(w, h, { ...o, samples: MSAA });
  const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2);
  rtA = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false }); rtB = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false });
  pEnde.u.res.value.set(w, h);
  // Farbe (MSAA + aufgelöst) + Tiefe + Weichzeichner + Bildschirmpuffer
  rtBytes = w * h * (8 * MSAA + 8 + 4 * MSAA) + 2 * bw * bh * 8 + innerWidth * DPR0 * innerHeight * DPR0 * 4;
  dirty = true;
}
function groesse() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; ziele(); radSetzen();
}

// ---------------------------------------------------------------- Zeitrad-Zustand und Hüllen-Shader
const U = {
  zeit: { value: 0 },
  flacker: { value: 1 },
  lampen: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  fensterOrt: { value: new THREE.Vector3() },
  halt: { value: new THREE.Vector4() }, haltA: { value: new THREE.Vector3(9, 9, 9) }, haltB: { value: new THREE.Vector3(9, 9, 9) }
};
const NOISE = `
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float zeitMaske(vec3 w, float z){ float n=vn(w*1.7)*.7+vn(w*7.)*.3; return smoothstep(n-.08,n+.08,z*1.2-.1); }
uniform vec4 halt; uniform vec3 haltA, haltB;
float zm(vec3 w, float z){ vec3 q=smoothstep(haltA-.015,haltA+.015,w)*(1.-smoothstep(haltB-.015,haltB+.015,w)); return mix(zeitMaske(w,z), halt.y, halt.x*q.x*q.y*q.z); }`;
const VS = `
#ifndef USE_UV1
attribute vec2 uv1;
#endif
varying vec2 vUv; varying vec2 vL; varying vec3 vW; varying vec3 vN;
void main(){ vUv=uv; vL=uv1; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `
uniform sampler2D alb0, alb1, nrm, orm, lm0, lm1; uniform float zeit; uniform float flacker; uniform vec3 lampen[3]; uniform vec3 fensterOrt;
varying vec2 vUv; varying vec2 vL; varying vec3 vW; varying vec3 vN;
${NOISE}
vec3 relief(vec3 N, vec3 m){ vec3 q0=dFdx(vW), q1=dFdy(vW); vec2 s0=dFdx(vUv), s1=dFdy(vUv);
  vec3 q1p=cross(q1,N), q0p=cross(N,q0); vec3 T=q1p*s0.x+q0p*s1.x, B=q1p*s0.y+q0p*s1.y;
  float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*k*m.x - B*k*m.y + N*m.z); }
void main(){
  float m=zm(vW,zeit);
  #if defined(TUCH) || defined(NURNEU)
  if(m < h3(vec3(gl_FragCoord.xy,1.))*.98+.01) discard;
  #endif
  #ifdef NURALT
  if(1.-m < h3(vec3(gl_FragCoord.xy,1.))*.98+.01) discard;
  #endif
  vec3 alb=mix(texture2D(alb0,vUv).rgb, texture2D(alb1,vUv).rgb, m);
  alb*=mix(.92,1.08,vn(vW*.9));
  vec3 l0=texture2D(lm0,vL).rgb, l1=texture2D(lm1,vL).rgb;
  vec3 L=mix(l0*l0*flacker, l1*l1, m)*4.;
  vec3 Ng=normalize(vN); if(!gl_FrontFacing) Ng=-Ng;
  vec3 mapN=texture2D(nrm,vUv).xyz*2.-1.; mapN.xy*=1.1;
  vec3 N=relief(Ng, mapN);
  vec3 o=texture2D(orm,vUv).rgb; float rau=clamp(o.g+m*.15,.12,1.), met=o.b;
  float liegt=m*smoothstep(.6,.95,Ng.y)*(.45+.55*vn(vW*11.)); alb=mix(alb, vec3(.42,.40,.36), liegt*.55); rau=mix(rau,.95,liegt);
  vec3 V=normalize(cameraPosition-vW);
  vec3 hd=vec3(0.); for(int i=0;i<3;i++){ vec3 d=lampen[i]-vW; hd+=normalize(d)*(1.-m)/(.3+dot(d,d)); }
  { vec3 d=fensterOrt-vW; hd+=normalize(d)*m*2./(.3+dot(d,d)); }
  vec3 haupt=normalize(hd+vec3(0.,1e-4,0.));
  float rel=clamp(1.+(dot(N,haupt)-dot(Ng,haupt))*.9, .45, 1.6);
  float gl=exp2((1.-rau)*8.)+4.;
  float spec=0.;
  for(int i=0;i<3;i++){ vec3 d=lampen[i]-vW; float a=1./(1.+dot(d,d)*.5); spec+=pow(max(dot(N,normalize(normalize(d)+V)),0.),gl)*a*(1.-m)*step(0.,dot(Ng,d)); }
  { vec3 d=fensterOrt-vW; spec+=pow(max(dot(N,normalize(normalize(d)+V)),0.),gl)*m*.7/(1.+dot(d,d)*.2); }
  float hell=dot(L,vec3(.25,.6,.15));
  vec3 licht=mix(vec3(1.,.72,.42), vec3(.8,.88,1.), m);
  vec3 F=mix(vec3(.04), alb, met);
  float fres=pow(1.-max(dot(N,V),0.),5.);
  vec3 R=reflect(-V,N);
  vec3 umg=mix(vec3(.10,.06,.035), vec3(.9,.7,.45), smoothstep(-.3,.9,R.y)) + licht*1.6*pow(max(0.,sin(R.x*6.)*sin(R.z*5.+1.7)),4.);
  vec3 c=alb*L*rel*(1.-met*.75);
  c+=F*licht*spec*(gl+8.)*.045*clamp(hell*1.4,0.,1.);
  c+=F*umg*clamp(hell,0.,1.2)*(met*(1.-rau*.6)) + fres*(1.-rau)*umg*hell*.25;
  gl_FragColor=vec4(c,1.);
}`;

// ---------------------------------------------------------------- Laden, Buchführung, Entladen
const ktx2 = new KTX2Loader().setTranscoderPath('lib/basis/').setWorkerLimit(2).detectSupport(renderer);
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let texBytes = 0, geoBytes = 0, dateiBytes = 0;
const ANISO = Math.min(4, renderer.capabilities.getMaxAnisotropy());

const bytesVon = t => t.mipmaps.reduce((s, m) => s + m.data.byteLength, 0);
let formatGemeldet = false; const LEER = new Uint8Array(0);
async function textur(url, wickeln = true) {
  const t = await ktx2.loadAsync(url);
  if (SPARSAM && t.mipmaps.length > 1 && t.image.width > 1024) { t.mipmaps.shift(); t.image.width >>= 1; t.image.height >>= 1; }
  t.wrapS = t.wrapT = wickeln ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = ANISO; const n = bytesVon(t); texBytes += n; t.userData.bytes = n;
  if (!formatGemeldet) { formatGemeldet = true; log('GPU-Format KTX2: ' + t.format + ' (' + (n * 8 / (t.image.width * t.image.height * 4 / 3)).toFixed(1) + ' bit/px)'); }
  t.onUpdate = () => { t.mipmaps = t.mipmaps.map(m => ({ width: m.width, height: m.height, data: LEER })); };   // JS-Kopie nach dem Hochladen freigeben
  return t;
}
const geoGroesse = g => Object.values(g.attributes).reduce((s, a) => s + (a.data ? 0 : a.array.byteLength), g.index?.array.byteLength || 0)
  + [...new Set(Object.values(g.attributes).filter(a => a.data).map(a => a.data))].reduce((s, d) => s + d.array.byteLength, 0);

// Grundstock (Holz, Messing, Tapete …) wird von allen Räumen geteilt und nie entladen (Plan 5.3)
const grund = new Map(); let stockBytes = 0;
function stockTex(url, w) {
  if (!grund.has(url)) grund.set(url, textur(url, w).then(t => { texBytes -= t.userData.bytes; stockBytes += t.userData.bytes; return t; }));
  return grund.get(url);
}
let raum = null;   // { id, def, gruppe, texturen[], materialien[], pendel[] }
async function ladeRaum(id) {
  log('ladeRaum ' + id + ' Beginn');
  const def = RAEUME[id], gruppe = new THREE.Group(), texturen = [], materialien = [], pendel = [];
  const [g, lm0, lm1] = await Promise.all([gltf.loadAsync(id + '/huelle.glb'), textur(id + '/licht_alt.ktx2', false), textur(id + '/licht_neu.ktx2', false)]);
  for (const t of [lm0, lm1]) { texBytes -= t.userData.bytes - t.mipmaps[0].data.byteLength; t.userData.bytes = t.mipmaps[0].data.byteLength; t.mipmaps.length = 1; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.anisotropy = 1; }
  texturen.push(lm0, lm1);
  log('Hülle + Lichtkarten geladen');
  const netze = [], teile = {}; g.scene.traverse(o => { if (o.isMesh) netze.push(o); });
  await Promise.all(netze.map(async o => {
    const roh = (o.name || o.parent.name).replace(/([.]\d+|_\d+)+$/, ''), [vorn, tag] = roh.split('@'), [name, nur] = vorn.split('_');
    if (tag) (teile[tag] = teile[tag] || []).push(o);
    let mat;
    if (name === 'lampe' || name === 'fenster') {
      mat = new THREE.ShaderMaterial({
        uniforms: { zeit: U.zeit, flacker: U.flacker }, side: THREE.DoubleSide,
        vertexShader: VS,
        fragmentShader: `uniform float zeit; uniform float flacker; varying vec2 vUv; varying vec3 vW; ${NOISE}
          void main(){ float m=zeitMaske(vW,zeit); ` + (name === 'lampe'
          ? 'gl_FragColor=vec4(mix(vec3(7.,3.9,1.5)*(flacker*3.-2.), vec3(.12,.11,.09), m),1.); }'
          : `float u=vUv.x, v=1.-vUv.y;  // Blick auf die Gasse: Häuser gegen Himmel
             float k=floor(u*7.); float dach=.46+h3(vec3(k,1.,2.))*.22 - abs(fract(u*7.)-.5)*.16*step(.5,h3(vec3(k,3.,4.)));
             float haus=smoothstep(dach-.006,dach+.006,v);   // v=0 oben
             vec2 f=vec2(fract(u*28.), fract(v*11.)); float fen=step(.28,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.8)*haus*step(v,.93);
             float an=step(.62,h3(vec3(floor(u*28.),floor(v*11.),5.)));
             vec3 nacht=mix(vec3(.05,.09,.22)+vn(vec3(u*9.,v*6.,1.))*.05, vec3(.012,.013,.02), haus) + fen*an*vec3(1.6,.9,.35);
             vec3 tag=mix(mix(vec3(2.1,2.3,2.7), vec3(2.8,2.7,2.5), v*1.6), vec3(.5,.42,.36)*(.7+.6*h3(vec3(k,5.,6.))), haus) - fen*vec3(.25,.22,.2);
             float laden=step(.62,abs(u-.5)+.14)*step(.35,fract(v*24.));  // heute: Läden halb zu
             gl_FragColor=vec4(mix(nacht, tag*(1.-laden*.92), smoothstep(.2,.8,zeit)),1.); }`)
      });
    } else {
      const t = await Promise.all(['alt', 'neu', 'nor', 'orm'].map(a => stockTex('tex/' + name + '_' + a + '.ktx2', name !== 'teppich')));   // Grundstock: bleibt über Raumwechsel geladen
      mat = new THREE.ShaderMaterial({
        vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, defines: name === 'tuch' ? { TUCH: 1 } : nur === 'neu' ? { NURNEU: 1 } : nur === 'alt' ? { NURALT: 1 } : {},
        uniforms: { alb0: { value: t[0] }, alb1: { value: t[1] }, nrm: { value: t[2] }, orm: { value: t[3] }, lm0: { value: lm0 }, lm1: { value: lm1 }, zeit: U.zeit, flacker: U.flacker, lampen: U.lampen, fensterOrt: U.fensterOrt, halt: U.halt, haltA: U.haltA, haltB: U.haltB }
      });
    }
    materialien.push(mat); o.material = mat; geoBytes += geoGroesse(o.geometry);
  }));
  gruppe.add(g.scene);

  // Messing-Einlagen als Wegpunkte
  const ringGeo = mergeGeometries([new THREE.RingGeometry(.085, .12, 40), new THREE.CircleGeometry(.03, 24)]).rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .2, .07), transparent: true, opacity: .6, depthWrite: false });
  materialien.push(ringMat);
  const ringe = new THREE.InstancedMesh(ringGeo, ringMat, Object.keys(def.sp).length), m4 = new THREE.Matrix4();
  Object.values(def.sp).forEach((s, i) => ringe.setMatrixAt(i, m4.makeTranslation(...s.boden)));
  gruppe.add(ringe);
  // Pendel (bewegt, echtes Licht)
  const messing = new THREE.MeshStandardMaterial({ color: 0x7a5c2a, metalness: 1, roughness: .38, envMapIntensity: .32 });
  materialien.push(messing);
  for (const [x, y, z, l, r] of def.pendel) {
    const p = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, l, 8), messing), li = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .016, 40).rotateX(Math.PI / 2), messing);
    st.position.y = -l / 2; li.position.y = -l; p.add(st, li); p.position.set(x, y, z); p.userData.l = l; gruppe.add(p); pendel.push(p);
  }
  // Hauptobjekt (Platzhalter aus Teil 1, Kopie)
  if (def.objekt) {
    const o = (await gltf.loadAsync('objekt.glb')).scene;
    const M = (color, metalness, roughness) => { const m = new THREE.MeshStandardMaterial({ color, metalness, roughness }); materialien.push(m); return m; };
    const silber = M(0xb9b4a8, 1, .32), blau = M(0x23346b, 1, .22), rubin = M(0x8a0f1f, .2, .12), samt = M(0x3a0c12, 0, .9), holz = M(0x2a140a, 0, .4);
    const ART = { M: messing, E: silber, B: blau, R: rubin, S: samt, H: holz };
    const fort = []; o.traverse(n => { if (/^(T_|F_|L_)/.test(n.name)) fort.push(n); }); fort.forEach(n => n.removeFromParent());   // Tisch/Boden aus Teil 1
    o.traverse(m => { if (!m.isMesh) return; m.material = ART[(m.name || m.parent.name)[0]] || messing; geoBytes += geoGroesse(m.geometry); });
    const kiste = new THREE.Box3().setFromObject(o), gr = kiste.getSize(new THREE.Vector3()), mitte = kiste.getCenter(new THREE.Vector3());
    const dreh = new THREE.Group(), halter = new THREE.Group();
    o.position.sub(mitte); dreh.add(o);
    const s = .17 / Math.max(gr.x, gr.y, gr.z);
    halter.add(dreh); halter.scale.setScalar(s); halter.position.set(...def.objekt.pos); halter.position.y += gr.y * s / 2;
    gruppe.add(halter);
  }
  const staub = staubBauen(def); gruppe.add(staub); materialien.push(staub.material);
  let zeiger2 = null;
  try {
    const bl = await (await fetch(id + '/blaetter.json')).json();
    const zm = new THREE.MeshStandardMaterial({ color: 0x1a0d08, metalness: .6, roughness: .35 }); materialien.push(zm);
    const zgeo = new THREE.BoxGeometry(.012, 1, .004).translate(0, .32, 0);
    zeiger2 = new THREE.InstancedMesh(zgeo, zm, bl.length); zeiger2.userData.bl = bl; zeiger2.frustumCulled = false; gruppe.add(zeiger2);
  } catch (e) { log('Zeiger: ' + e.message); }
  const vogel = def.stellen.kuckuck ? vogelBauen(def.stellen.kuckuck.pos, materialien) : null; if (vogel) gruppe.add(vogel);
  U.lampen.value.forEach((v, i) => v.set(...(def.lampen[i] || [0, 999, 0])));
  U.fensterOrt.value.set(...def.fensterLicht);
  if (def.halt) { U.haltA.value.set(...def.halt[0]); U.haltB.value.set(...def.halt[1]); } else { U.haltA.value.set(9, 9, 9); U.haltB.value.set(9, 9, 9); }
  U.halt.value.set(0, 0, 0, 0);
  let logik = null;
  if (id === 'kontor') {
    stand.k = stand.k || {};
    log('Materialien/Netze fertig, baue Rätsel-Logik'); logik = await kontorBauen({ THREE, gruppe, teile, U, k: stand.k, materialien, texturen, zeitig, log, merken: () => merken(), dirty: () => { dirty = true; },
      melde: t => ortZeigen(t, true, 4200), ton: (n, r, l) => spiele(toene[n], r, l), sp: () => stand.sp });
  }
  scene.add(gruppe);
  texBytes = texturen.reduce((a, t) => a + (t.userData.bytes || 0), 0);
  raum = { id, def, gruppe, texturen, materialien, pendel, ringe, staub, vogel, zeiger2, logik, stoss: 0, stossT: 0 };
  sekunden(performance.now() / 1000);
  renderer.compile(scene, camera);
  texturen.forEach(t => renderer.initTexture(t));
}
function entladeRaum() {
  if (!raum) return;
  scene.remove(raum.gruppe);
  raum.gruppe.traverse(o => o.geometry?.dispose());
  raum.materialien.forEach(m => m.dispose());
  raum.texturen.forEach(t => t.dispose());
  raum.logik?.dispose(); karteSchliessen(); tippWeg(); document.querySelector('#inv')?.replaceChildren();
  texBytes = 0; geoBytes = 0; raum = null;
}

// ---------------------------------------------------------------- Leben im Raum: Staub, Gasflackern, Überraschung
function staubBauen(def) {
  const n = 150, p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = i % 3 ? def.lampen[i % def.lampen.length] : def.fensterLicht;
    p.set([x * .9 + (Math.random() - .5) * .9, y - .15 - Math.random() * 1.1, z + (Math.random() - .5) * .9], i * 3); s[i] = Math.random() * 6.28;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, zeit: U.zeit, lampen: U.lampen, fensterOrt: U.fensterOrt }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float s; uniform float t; uniform float zeit; uniform vec3 lampen[3]; uniform vec3 fensterOrt; varying float a;
      void main(){ vec3 q=position+vec3(sin(t*.17+s)*.07, sin(t*.11+s*2.)*.09, cos(t*.13+s)*.07); vec4 v=modelViewMatrix*vec4(q,1.);
      float nah=0.; for(int i=0;i<3;i++){ vec3 d=q-lampen[i]; nah+=(1.-zeit)/(1.+dot(d,d)*6.); } vec3 df=q-fensterOrt; nah+=zeit*1.5/(1.+dot(df,df)*1.5);
      a=(.25+.75*pow(.5+.5*sin(t*.7+s*5.),3.))*clamp(nah,0.,1.); gl_PointSize=clamp(5./-v.z,1.,6.); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float zeit; varying float a; void main(){ float d=1.-smoothstep(.15,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(mix(vec3(1.,.7,.35),vec3(.75,.82,1.),zeit)*.5, d*a*.45); }`
  });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
}
function vogelBauen(pos, materialien) {
  const M = (c, me, r) => { const m = new THREE.MeshStandardMaterial({ color: c, metalness: me, roughness: r }); materialien.push(m); return m; };
  const gold = M(0xd8a645, 1, .3), rot = M(0x8a2a14, .3, .45), schwarz = M(0x050505, 0, .2);
  const v = new THREE.Group(), kugel = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); k.position.set(x, y, z); k.scale.set(sx, sy, sz); v.add(k); return k; };
  kugel(.035, gold, 0, 0, 0, .9, .85, 1.25); kugel(.023, rot, 0, .034, .033);
  kugel(.004, schwarz, -.015, .041, .05); kugel(.004, schwarz, .015, .041, .05);
  const schnabel = new THREE.Mesh(new THREE.ConeGeometry(.009, .028, 10).rotateX(Math.PI / 2), gold); schnabel.position.set(0, .03, .066); v.add(schnabel);
  const fl = [-1, 1].map(k => { const f = new THREE.Group(); f.position.set(k * .025, .008, -.005); const b = new THREE.Mesh(new THREE.SphereGeometry(.028, 16, 10), gold); b.scale.set(1, .18, .7); b.position.x = k * .024; f.add(b); v.add(f); return f; });
  v.position.set(pos[0], pos[1] + .16, pos[2]); v.visible = false; v.userData = { fl, z0: pos[2] - .08, t0: 0, n: 0 };
  return v;
}
// Live-Objekte verschwinden mit derselben Körnung wie die Hülle (nur 1889 / nur heute)
function zeitig(mat, art) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { zeit: U.zeit, halt: U.halt, haltA: U.haltA, haltB: U.haltB });
    sh.vertexShader = 'varying vec3 vW2;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW2=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = 'uniform float zeit; varying vec3 vW2;\n' + NOISE + '\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n float zmv=zm(vW2,zeit);\n' +
      (art === 'neu' ? ' if(zmv < h3(vec3(gl_FragCoord.xy,1.))*.98+.01) discard;\n' : art === 'alt' ? ' if(1.-zmv < h3(vec3(gl_FragCoord.xy,1.))*.98+.01) discard;\n' : ''));
  };
  mat.customProgramCacheKey = () => 'zeitig-' + art;
  return mat;
}
const toene = {};
let audio = null, glocke = null;   // WebAudio: Tonhöhe per playbackRate, kein Range-Problem mit dem Service Worker
function tonBereit() {
  if (audio) return; audio = new (window.AudioContext || window.webkitAudioContext)();
  fetch('../assets/sound/glocke.m4a').then(r => r.arrayBuffer()).then(b => audio.decodeAudioData(b)).then(d => glocke = toene.glocke = d).catch(e => log('Ton: ' + e.message));
  for (const n of ['knarren', 'holz', 'ratsche', 'schublade', 'schloss', 'schluessel', 'feder', 'tick']) fetch('../assets/sound/' + n + '.wav').then(r => r.arrayBuffer()).then(b => audio.decodeAudioData(b)).then(d => toene[n] = d).catch(e => log('Ton ' + n + ': ' + e.message));
}
function spiele(buf, rate, laut = .7) {
  if (!audio || !buf) return; audio.resume();
  const q = audio.createBufferSource(), g = audio.createGain(); q.buffer = buf; q.playbackRate.value = rate; g.gain.value = laut; q.connect(g).connect(audio.destination); q.start();
}
function ueberraschung() {
  const v = raum.vogel; if (!v || v.visible) return;
  v.userData.t0 = performance.now(); v.userData.n++; v.visible = true;
  const heil = U.zeit.value < .5;
  spiele(glocke, heil ? 1.7 : .55, heil ? .6 : .35);
  ortZeigen(heil ? 'Oh! Da wohnt jemand.' : 'Er ist müde geworden …', true); log('Überraschung gefunden (' + (heil ? '1889' : 'heute') + ')');
}
function leben(jetzt) {
  const t = jetzt / 1000;
  sekunden(t);
  raum.staub.material.uniforms.t.value = t;
  U.flacker.value = 1 + (Math.sin(t * 11.3) * Math.sin(t * 7.1) + Math.sin(t * 23.7) * .4) * .01;
  const grundA = .09 * (1 - THREE.MathUtils.smoothstep(U.zeit.value, .25, .6)), heilP = U.zeit.value < .5;
  const sS = (jetzt - raum.stossT) / 1000, extra = raum.stoss * Math.exp(-sS * (heilP ? .7 : 1.6)); if (raum.stoss && extra < .01) raum.stoss = 0;
  raum.pendel.forEach(p => { const w = Math.sqrt(9.81 / p.userData.l); p.rotation.z = Math.sin(t * w) * grundA + Math.sin(sS * w) * .25 * extra; });
  const v = raum.vogel;
  if (v?.visible) {
    const u = v.userData, s = (jetzt - u.t0) / 1000, heil = U.zeit.value < .5, dauer = heil ? 3 : 4.5;
    const raus = Math.min(1, s / (heil ? .35 : 1.8)) * Math.min(1, Math.max(0, dauer - s) / .4);
    v.position.z = u.z0 + raus * .24 + (heil ? Math.sin(s * 9) * .012 * raus : 0);
    v.rotation.x = heil ? Math.max(0, Math.sin(s * 8)) * -.25 : Math.min(.9, s * .3);
    u.fl.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * (heil && s > .4 && s < 2.2 ? Math.sin(s * 32) * .9 : -.15));
    if (s > dauer) v.visible = false;
  }
}

// Sekundenzeiger: 1889 ticken alle (jede Uhr ein wenig versetzt, mit Überschwinger), heute stehen sie, eine zuckt manchmal
const zM = new THREE.Matrix4(), zQ = new THREE.Quaternion(), zE = new THREE.Euler(), zP = new THREE.Vector3(), zS = new THREE.Vector3();
function sekunden(t) {
  const z = raum?.zeiger2; if (!z) return;
  const heil = U.zeit.value < .5;
  z.userData.bl.forEach(([x, y, zz, r, blickYaw], i) => {
    let w;
    if (heil) { const tt = t + i * .37, sek = Math.floor(tt), f = tt - sek, k = Math.min(1, f * 9); w = sek + k + Math.sin(Math.min(f * 9, Math.PI)) * .1 * Math.exp(-f * 6); }
    else w = i * 7 + (i === 3 && Math.sin(t * .9) > .985 ? Math.sin(t * 60) * .25 : 0);
    zE.set(0, blickYaw, -w * Math.PI / 30, 'YXZ');
    zM.compose(zP.set(x, y, zz), zQ.setFromEuler(zE), zS.set(Math.max(.25, r * 3.3), r * 1.05, 1)); z.setMatrixAt(i, zM);
  });
  z.instanceMatrix.needsUpdate = true;
}

// Licht für das, was nicht gebacken ist (Objekt, Pendel)
const hemi = new THREE.HemisphereLight(0xffffff, 0x201408, .5), key = new THREE.DirectionalLight(0xffffff, 1.6), fill = new THREE.PointLight(0xffffff, .6, 4);
key.position.set(-.6, 2, 1.2); scene.add(hemi, key, fill);
let envBytes = 0;
new RGBELoader().load('../assets/hdri/lythwood_lounge_1k.hdr', t => {
  t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(t).texture; envBytes = 768 * 1024 * 8; pm.dispose(); t.dispose(); dirty = true;
});
const warm = new THREE.Color(1, .7, .42), kalt = new THREE.Color(.78, .86, 1);
function zeitLicht() {
  const z = U.zeit.value;
  key.color.copy(warm).lerp(kalt, z); fill.color.copy(key.color);
  hemi.intensity = .35 + z * .35; fill.position.set(...(raum?.def.lampen[0] || [0, 2, 0]));
  pEnde.u.belicht.value = 2.3 * (1 + .22 * z);   // heute etwas heller belichten (Neuling-Blick: zu dunkel)
}

// ---------------------------------------------------------------- Ansicht, Standpunkte, Fahrten
let winkelLang = +(lies('s2_winkel') || 78);
let stand = { raum: 'kontor', sp: 'tuer', yaw: null, pitch: null, zoom: 1, ebene: 'raum', obj: { yaw: 0, pitch: .38, zoom: 1 }, zeit: 0, hilfe: false };
const verlauf = [];
let fahrt = null, dirty = true, wechselt = false;
const pos = new THREE.Vector3();
let yaw = 0, pitch = 0, vy = 0, vp = 0;
const SP = () => raum.def.sp[stand.sp];
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const winkel = a => Math.atan2(Math.sin(a), Math.cos(a));

function blickKlemmen() {
  if (stand.ebene === 'objekt') { yaw = klemm(yaw, -1.7, 1.7); pitch = klemm(pitch, .2, 1.45); return; }
  const s = SP(), y1 = s.yaw + klemm(winkel(yaw - s.yaw), -s.ly, s.ly), p1 = klemm(pitch, s.pitch - s.lp, s.pitch + s.lp);
  if (Math.abs(winkel(y1 - yaw)) > 1e-6) vy = 0; if (p1 !== pitch) vp = 0;
  yaw = y1; pitch = p1;
}
const zoomJetzt = () => stand.ebene === 'objekt' ? stand.obj.zoom : stand.zoom;
function zoomSetzen(z) { z = klemm(z, .85, 3.5); if (stand.ebene === 'objekt') stand.obj.zoom = z; else stand.zoom = z; dirty = true; merken(); }

function kameraSetzen() {
  if (stand.ebene === 'objekt' && !fahrt) {
    const o = raum.def.objekt;
    camera.position.set(o.pos[0] + Math.sin(yaw) * Math.cos(pitch) * o.dist, o.pos[1] + .08 + Math.sin(pitch) * o.dist, o.pos[2] + Math.cos(yaw) * Math.cos(pitch) * o.dist);
    camera.rotation.set(-pitch, yaw, 0);
  } else { camera.position.copy(pos); camera.rotation.set(pitch, yaw, 0); }
  // lange Bildkante 66°, Zoom verengt den Winkel
  const t = Math.tan(winkelLang / 2 * Math.PI / 180) / zoomJetzt(), a = camera.aspect;
  // Hochformat: Breite nie unter ~54° (sonst schneiden die für Querformat gesetzten Standpunkte die Möbel ab – Blindtest 09.12.)
  const tb = Math.tan(54 / 2 * Math.PI / 180) / zoomJetzt();
  camera.fov = 2 * Math.atan(a > 1 ? t / a : Math.max(t, tb / a)) * 180 / Math.PI;
  camera.updateProjectionMatrix();
}

function fahre(zielPos, zielYaw, zielPitch, dauer, nach) {
  const von = camera.position.clone(), y0 = camera.rotation.y, p0 = camera.rotation.x;
  const ende = () => { fahrt = null; pos.copy(zielPos); yaw = zielYaw; pitch = zielPitch; dirty = true; nach?.(); merken(); if (stand.hilfe) requestAnimationFrame(() => requestAnimationFrame(punkteBauen)); };
  pos.copy(von); yaw = y0; pitch = p0; vy = vp = 0;
  if (RM) { blende(true); const meine = fahrt = { ende, t: () => { } }; setTimeout(() => { if (fahrt === meine) fahrt.ende(); blende(false); }, 250); return; }
  const t0 = performance.now(), dy = winkel(zielYaw - y0);
  const e = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  fahrt = {
    ende, t: jetzt => {
      const t = Math.min(1, (jetzt - t0) / dauer);
      const b = e(Math.min(1, t / .75)), g = e(klemm((t - .18) / .82, 0, 1));
      yaw = y0 + dy * b; pitch = p0 + (zielPitch - p0) * b; pos.lerpVectors(von, zielPos, g);
      if (t >= 1) ende();
    }
  };
}
const blende = an => $('#blende').classList.toggle('an', an);

let ankuenfte = 0;
function gehe(id, merk = true) {
  const s = raum.def.sp[id];
  const sperre = raum.logik?.sperre(id); if (sperre) { ortZeigen(sperre, true, 6000); log('Weg gesperrt: ' + id); raum.logik.tipp?.('sperrHinweis'); return; }
  if (merk) verlauf.push({ sp: stand.sp });
  stand.sp = id; stand.ebene = 'raum'; stand.zoom = 1;
  punkteWeg(); ortZeigen(s.name);
  fahre(new THREE.Vector3(...s.pos), s.yaw, s.pitch, 760, () => { if (++ankuenfte <= 4 && !stand.hilfe) punkteZeigen(1100); });
  knoepfe();
}
function objektAuf() {
  verlauf.push({ sp: stand.sp, yaw, pitch, zoom: stand.zoom });
  punkteWeg(); ortZeigen(raum.def.stellen.uhr.name);
  const o = raum.def.objekt, y = stand.obj.yaw, p = stand.obj.pitch;
  const z = new THREE.Vector3(o.pos[0] + Math.sin(y) * Math.cos(p) * o.dist, o.pos[1] + .08 + Math.sin(p) * o.dist, o.pos[2] + Math.cos(y) * Math.cos(p) * o.dist);
  stand.ebene = 'objekt';
  fahre(z, y, -p, 700, () => { yaw = y; pitch = p; });
  knoepfe();
}
function zurueck() {
  if (fahrt) fahrt.ende();
  const v = verlauf.pop() || (stand.ebene === 'objekt' ? { sp: stand.sp } : null); if (!v) return;
  if (stand.ebene === 'objekt') {
    stand.obj.yaw = yaw; stand.obj.pitch = pitch;
    const s = raum.def.sp[v.sp];
    stand.ebene = 'raum'; stand.sp = v.sp; stand.zoom = v.zoom || 1; ortZeigen(s.name); punkteWeg();
    fahre(new THREE.Vector3(...s.pos), v.yaw ?? s.yaw, v.pitch ?? s.pitch, 650);
    knoepfe();
  } else gehe(v.sp, false);
}
const knoepfe = () => { $('#zurueck').disabled = !verlauf.length && stand.ebene !== 'objekt'; };

let ortT;
function ortZeigen(t, roh, ms = 2200) { const o = $('#ort'); o.textContent = roh ? t : raum.def.name + ' · ' + t; o.classList.add('an'); clearTimeout(ortT); ortT = setTimeout(() => o.classList.remove('an'), Math.max(ms, t.length * 55)); }

async function raumWechsel(nach, ziel, schnell, ankunft) {
  if (wechselt) return false; wechselt = true;
  const t0 = performance.now();
  punkteWeg(); blende(true); await new Promise(r => setTimeout(r, schnell ? 60 : 280));
  const vonId = raum.id;
  try {
    entladeRaum();
    await ladeRaum(nach);
  } catch (e) {
    log('FEHLER Raumwechsel: ' + e.message); entladeRaum(); ziel = null; ankunft = null; nach = vonId;
    try { await ladeRaum(vonId); } catch (e2) { log('FEHLER Zurückladen: ' + e2.message); jetztSpeichern(); location.reload(); return false; }
  }
  if (nach === stand.raum && ziel === null) ziel = stand.sp;
  stand.raum = nach; stand.sp = ziel || raum.def.start; stand.ebene = 'raum'; stand.zoom = 1; verlauf.length = 0;
  const s = SP(); pos.set(...s.pos); yaw = ankunft?.yaw ?? s.yaw; pitch = ankunft?.pitch ?? s.pitch; zeitLicht(); kameraSetzen(); bild();
  const ms = Math.round(performance.now() - t0);
  log('Raum ' + nach + ' in ' + ms + ' ms, GPU ' + gpuMB() + ' MB');
  letzterWechsel = ms; blende(false); ortZeigen(s.name); knoepfe(); merken(); wechselt = false; dirty = true;
  if (stand.hilfe) requestAnimationFrame(() => requestAnimationFrame(punkteBauen));
  return true;
}

// ---------------------------------------------------------------- Antippen, Gesten, Hilfe
const tmp = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2();
function schirm(p) {
  tmp.set(...p).project(camera);
  if (tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05) return null;
  return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight];
}
function sichtbareZiele() {
  if (!raum || stand.ebene !== 'raum') return [];
  const liste = [];
  for (const h of raum.logik?.stellen() || []) {
    if (h.an && !h.an.includes(stand.sp)) continue;
    const q = schirm(h.pos); if (q) liste.push({ id: h.id, art: 'aktion', name: h.name, p: q, r: radius(h.pos, h.r) });
  }
  for (const id of SP().ziele) {
    const st = raum.def.stellen[id], s = raum.def.sp[id];
    if (st) {
      if (st.an && st.an !== stand.sp) continue;
      const q = schirm(st.pos); if (q) liste.push({ id, art: st.spass ? 'spass' : st.objekt ? 'objekt' : 'tuer', name: st.name, p: q, r: radius(st.pos, st.r) });
    } else {
      if (raum.logik?.sperre?.(id)) continue;   // versperrter Weg (Pult hinter dem Schrank): kein Punkt, der den Schrank-Punkt überdeckt
      const welt = s.fokus || s.boden, q = schirm(welt);
      if (!q) continue;
      liste.push({ id, art: 'weg', name: s.name, p: q, r: radius(welt, .35) });
    }
  }
  return liste;
}
const radius = (p, r) => { const d = camera.position.distanceTo(tmp.set(...p)); return Math.max(26, Math.min(90, r / (d * Math.tan(camera.fov * Math.PI / 360)) * innerHeight / 2)); };

function tipp(x, y) {
  if (fahrt) { fahrt.ende(); return; }
  if (wechselt) return;
  if (stand.ebene === 'objekt') { zurueck(); return; }
  if (karteOffen()) return;   // offene Karte: Szene nicht bedienen
  const alle = sichtbareZiele().map(z => ({ ...z, d: Math.hypot(z.p[0] - x, z.p[1] - y) }));
  // Bedienstellen am eigenen Standpunkt haben Vorrang und gelten großzügig (bis 1,8 × Radius, Leitfaden P2/P3: kein Pixel-Hunting)
  const treffer = alle.filter(z => z.d < z.r).sort((a, b) => (a.art === 'weg') - (b.art === 'weg') || a.d / a.r - b.d / b.r)[0]
    || alle.filter(z => z.art === 'aktion' && z.d < z.r * 1.8).sort((a, b) => a.d / a.r - b.d / b.r)[0];
  if (!treffer && alle.some(z => z.art === 'aktion' && z.d < 220)) { // daneben getippt, aber hier gibt es etwas zu tun: nicht wegschwenken, Stellen zeigen
    punkteZeigen(2500); ortZeigen('Daneben. Die leuchtenden Punkte kannst du antippen.', true, 2500); log('Tipp daneben, Stellen gezeigt'); return;
  }
  if (!treffer) { // großzügig: Tipp irgendwo auf Möbel/Wand -> nächster Standpunkt, dessen Stelle dort liegt
    ray.setFromCamera(nd.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
    const hit = ray.intersectObject(raum.gruppe.children[0], true)[0];
    if (!hit) return;
    const best = SP().ziele.filter(id => raum.def.sp[id]).map(id => ({ id, d: hit.point.distanceTo(tmp.set(...(raum.def.sp[id].fokus || raum.def.sp[id].pos))) }))
      .sort((a, b) => a.d - b.d)[0];
    if (best && best.d < 2.2) gehe(best.id);
    return;
  }
  if (treffer.art === 'aktion') { raum.logik.tipp(treffer.id); log('Aktion ' + treffer.id); dirty = true; if (stand.hilfe) setTimeout(punkteBauen, 80); }
  else if (treffer.art === 'spass' && treffer.id === 'pendel') { raum.stoss = 1; raum.stossT = performance.now(); dirty = true; log('Pendel angestupst'); }
  else if (treffer.art === 'spass') ueberraschung();
  else if (treffer.art === 'objekt') objektAuf();
  else if (treffer.art === 'tuer') { const st = raum.def.stellen[treffer.id]; raumWechsel(st.nach, st.ankunft?.sp, false, st.ankunft); }
  else gehe(treffer.id);
}

let punkteBis = 0;
function punkteZeigen(ms = 2000) { punkteBis = performance.now() + ms; punkteBauen(); }
addEventListener('s2-stellen', e => punkteZeigen(e.detail || 4000));   // Raum-Logik kann die Stellen kurz zeigen (z. B. nach der Ziel-Karte)
function punkteBauen() {
  const box = $('#punkte'); box.textContent = '';
  if (!(stand.hilfe || performance.now() < punkteBis) || fahrt || wechselt) return;
  for (const z of sichtbareZiele()) {
    const i = document.createElement('i'); i.style.left = z.p[0] + 'px'; i.style.top = z.p[1] + 'px';
    const s = document.createElement('span'); s.textContent = z.name; i.append(s); box.append(i);
  }
  if (!stand.hilfe) setTimeout(() => { if (performance.now() >= punkteBis) punkteWeg(); }, punkteBis - performance.now() + 20);
}
const punkteWeg = () => { $('#punkte').textContent = ''; punkteBis = 0; };

const zeiger = new Map();
let tippInfo = null, pinch = 0, langT, langAktiv = false, start1 = null;
canvas.addEventListener('pointerdown', e => {
  if (e.isPrimary) zeiger.clear();
  try { canvas.setPointerCapture(e.pointerId); } catch { }
  zeiger.set(e.pointerId, [e.clientX, e.clientY]); vy = vp = 0;
  clearTimeout(langT);
  if (zeiger.size === 1) {
    tippInfo = { x: e.clientX, y: e.clientY, t: e.timeStamp }; start1 = [e.clientX, e.clientY];
    langAktiv = false;
    langT = setTimeout(() => { if (tippInfo) { langAktiv = true; punkteZeigen(2000); log('Hotspot-Hilfe (lang gedrückt)'); } }, 520);   // tippInfo bleibt: ob kurz getippt wurde, entscheidet erst pointerup per Zeitstempel (langsame Geräte)
  } else { tippInfo = null; const [a, b] = [...zeiger.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
});
let letzteBewegung = 0;
canvas.addEventListener('pointermove', e => {
  const alt = zeiger.get(e.pointerId); if (!alt || !raum) return;
  const dx = e.clientX - alt[0], dy = e.clientY - alt[1];
  zeiger.set(e.pointerId, [e.clientX, e.clientY]);
  if (zeiger.size >= 2) {
    const [a, b] = [...zeiger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch > 0 && !fahrt) zoomSetzen(zoomJetzt() * d / pinch);
    pinch = d; punkteWeg(); return;
  }
  if (langAktiv) { if (start1 && Math.hypot(e.clientX - start1[0], e.clientY - start1[1]) > 24) { langAktiv = false; punkteWeg(); } else return; }   // Hilfe bleibt bei Zittern stehen, echtes Ziehen schaut um
  if (tippInfo && Math.hypot(e.clientX - tippInfo.x, e.clientY - tippInfo.y) < 9) return;
  tippInfo = null; clearTimeout(langT);
  if (fahrt || wechselt) return;
  const k = camera.fov * Math.PI / 180 / innerHeight * 1.15;
  const sy = stand.ebene === 'objekt' ? -.006 : k, sp_ = stand.ebene === 'objekt' ? .006 : k;
  yaw += dx * sy; pitch += dy * sp_; vy = dx * sy; vp = dy * sp_; letzteBewegung = performance.now();
  blickKlemmen(); punkteWeg(); dirty = true; merken();
});
function los(e) {
  if (!zeiger.delete(e.pointerId)) return;
  clearTimeout(langT);
  if (tippInfo && e.type === 'pointerup' && e.timeStamp - tippInfo.t < 500 && raum) { if (langAktiv) { langAktiv = false; punkteWeg(); } tipp(e.clientX, e.clientY); }
  tippInfo = null; pinch = 0; if (langAktiv) { langAktiv = false; punkteZeigen(2000); }
  if (performance.now() - letzteBewegung > 80 || RM) vy = vp = 0;
  if (!zeiger.size && stand.hilfe) setTimeout(punkteBauen, 60);
}
canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
canvas.addEventListener('wheel', e => { e.preventDefault(); if (raum && !fahrt) zoomSetzen(zoomJetzt() * Math.exp(-e.deltaY * .0015)); }, { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault(), { passive: false });

// Zeitrad
const rad = $('#zeit'), knauf = rad.querySelector('i');
function radSetzen() { knauf.style.top = U.zeit.value * (rad.clientHeight - knauf.offsetHeight - 2) + 'px'; }
function zeitSetzen(z) { U.zeit.value = stand.zeit = klemm(z, 0, 1); radSetzen(); zeitLicht(); raum?.logik?.zeitGeaendert(); dirty = true; merken(); }
let radY0 = 0, radZ0 = 0;   // relativ ziehen: bloßes Antippen verändert nichts
const radZug = e => zeitSetzen(radZ0 + (e.clientY - radY0) / (rad.clientHeight - knauf.offsetHeight));
let radUm = false;
rad.addEventListener('pointerdown', e => { log('Zeitrad berührt, Karte ' + (karteOffen() ? 'offen' : 'zu')); if (karteOffen()) { ortZeigen('Erst die Karte schließen.', true); return; } try { rad.setPointerCapture(e.pointerId); } catch { } radY0 = e.clientY; radZ0 = U.zeit.value; radUm = true; });
rad.addEventListener('pointermove', e => { if (rad.hasPointerCapture(e.pointerId)) radZug(e); });
function zeitFahren(ziel) { if (karteOffen()) return; const z = U.zeit.value, t0 = performance.now(); const f = () => { const q = Math.min(1, (performance.now() - t0) / (RM ? 1 : 600)); zeitSetzen(z + (ziel - z) * q); if (q < 1) requestAnimationFrame(f); }; f(); log('Zeitrad-Knopf ' + (ziel ? 'heute' : '1889')); }
rad.querySelectorAll('b').forEach((b, i) => b.addEventListener('pointerdown', e => { e.stopPropagation(); zeitFahren(i); }));
rad.addEventListener('pointerup', e => { // Antippen (ohne Ziehen) schaltet um, sonst rastet es am näheren Ende ein
  if (radUm && Math.abs(e.clientY - radY0) < 10 && !fahrt) { radUm = false; zeitFahren(U.zeit.value < .5 ? 1 : 0); return; }
  radUm = false;
  const z = U.zeit.value, ziel = z < .5 ? 0 : 1;
  if (ziel !== null && z !== ziel) { const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 180); zeitSetzen(z + (ziel - z) * k); if (k < 1) requestAnimationFrame(f); }; f(); }
  log('Zeitrad ' + Math.round(U.zeit.value * 100) + ' %');
});

// ---------------------------------------------------------------- Speichern
let merkT = 0;
function merken() { if (!merkT) merkT = setTimeout(jetztSpeichern, 350); }
function jetztSpeichern() {
  clearTimeout(merkT); merkT = 0; if (!raum || wechselt) return;
  speichere({ ...stand, obj: stand.ebene === 'objekt' && !fahrt ? { ...stand.obj, yaw, pitch } : stand.obj, yaw: fahrt ? null : yaw, pitch: fahrt ? null : pitch, verlauf: verlauf.slice(-12), v: VERSION });
}
addEventListener('pagehide', jetztSpeichern);
addEventListener('blur', () => zeiger.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) jetztSpeichern(); else dirty = true; });

// ---------------------------------------------------------------- Messen, Tests, Logbuch
let calls = 0, tris = 0, fps = 0, bilder = 0, fpsT = performance.now(), messen = false, letzterWechsel = 0, langsam = 0, schnell = 0, testLaeuft = false;
const gpuMB = () => Math.round((texBytes + stockBytes + geoBytes + rtBytes + envBytes) / MB);
function werteText() {
  return `fps        ${fps}\nDraw Calls ${calls}\nDreiecke   ${(tris / 1000).toFixed(1)} Tsd\nGPU ges.   ${gpuMB()} MB\n  Texturen ${Math.round((texBytes + stockBytes) / MB)} (Grundstock ${Math.round(stockBytes / MB)})\n  Puffer   ${Math.round(rtBytes / MB)}\n  Geometrie ${Math.round(geoBytes / MB)}\nAuflösung  ${Math.round(skal * 100)} % (${rtMain.width}×${rtMain.height})\nRaumwechsel ${letzterWechsel || '–'} ms`;
}
const blatt = $('#blatt');
function blattZeigen(art) {
  if (blatt.dataset.art === art) { blatt.classList.remove('an'); blatt.dataset.art = ''; return; }
  blatt.dataset.art = art; blatt.textContent = '';
  const h = document.createElement('h2'), pre = document.createElement('pre'); blatt.append(h);
  const knopf = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; blatt.append(b); };
  const zu = () => { blatt.classList.remove('an'); blatt.dataset.art = ''; };
  if (art === 'log') {
    h.textContent = 'Logbuch';
    knopf('Schließen', zu);
    knopf('Kopieren', () => navigator.clipboard?.writeText(pre.textContent));
    knopf('Messwerte', () => { zu(); $('#bWerte').click(); });
    knopf('Technik-Tests', () => { blatt.dataset.art = ''; blattZeigen('tests'); });
    pre.textContent = AENDERUNGEN.join('\n') + '\n\n— Messwerte —\n' + werteText() + '\n\n' + logText();
  } else {
    h.textContent = 'Technik-Tests';
    knopf('20 Raumwechsel', () => { zu(); wechselTest(); });
    knopf('Überlast-Test', () => { zu(); ueberlast(); });
    knopf('Bildwinkel ' + winkelLang + '°', () => { winkelLang = winkelLang >= 90 ? 66 : winkelLang + 12; schreib('s2_winkel', String(winkelLang)); log('Bildwinkel ' + winkelLang); dirty = true; blatt.dataset.art = ''; blattZeigen('tests'); });
    knopf('Neu laden', () => location.reload());
    knopf('Von vorn', () => { weg('s2_stand_a'); weg('s2_stand_b'); removeEventListener('pagehide', jetztSpeichern); raum = null; location.reload(); });
    knopf('Schließen', zu);
    pre.textContent = '20 Raumwechsel: prüft, ob die Seite durchhält und der Speicher gleich bleibt (ca. 1 Minute).\n\nÜberlast-Test: füllt den Grafikspeicher, bis Safari die Seite neu lädt. Das ist gewollt – danach steht hier, bei wie viel MB.\n'
      + (lies('s2_ueberlast_ergebnis') ? '\nLetztes Überlast-Ergebnis: ' + lies('s2_ueberlast_ergebnis') + ' MB' : '')
      + (lies('s2_wechsel_ergebnis') ? '\nLetzter Wechsel-Test: ' + lies('s2_wechsel_ergebnis') : '');
  }
  blatt.append(pre); blatt.classList.add('an');
}
async function wechselTest() {
  if (testLaeuft || wechselt || !raum) return; testLaeuft = true;
  const heim = { raum: raum.id, sp: stand.sp }, start = gpuMB(), zeiten = [];
  log('Wechsel-Test Start, GPU ' + start + ' MB, Texturen im Renderer ' + renderer.info.memory.textures);
  const tex0 = renderer.info.memory.textures;
  for (let i = 0; i < 20; i++) { await raumWechsel(raum.id === 'kontor' ? 'treppe' : 'kontor', null, true); zeiten.push(letzterWechsel); ortZeigen('Test ' + (i + 1) + '/20'); }
  if (raum.id !== heim.raum) await raumWechsel(heim.raum, heim.sp, true);
  const erg = `20/20 ohne Neuladen, GPU ${start} → ${gpuMB()} MB, Texturobjekte ${tex0} → ${renderer.info.memory.textures}, Wechsel Ø ${Math.round(zeiten.reduce((a, b) => a + b) / 20)} ms, max ${Math.max(...zeiten)} ms`;
  schreib('s2_wechsel_ergebnis', erg); log('Wechsel-Test: ' + erg); testLaeuft = false;
  blatt.dataset.art = ''; blattZeigen('tests');
}
async function ueberlast() {
  if (testLaeuft) return; testLaeuft = true;
  const halde = [], rt = new THREE.WebGLRenderTarget(4, 4), mat = new THREE.MeshBasicMaterial(), s = new THREE.Scene();
  s.add(new THREE.Mesh(quadGeo, mat));
  const vorlage = await ktx2.loadAsync('tex/parkett_alt.ktx2');   // frische Kopie (Raum-Texturen haben ihre JS-Daten freigegeben)
  let extra = 0;
  while (gpuMB() + extra < 2000 && testLaeuft) {
    for (let i = 0; i < 8; i++) {
      const t = new THREE.CompressedTexture(vorlage.mipmaps, vorlage.image.width, vorlage.image.height, vorlage.format, vorlage.type);
      t.minFilter = vorlage.minFilter; t.needsUpdate = true; mat.map = t; mat.needsUpdate = !i;
      renderer.setRenderTarget(rt); renderer.render(s, quadCam); halde.push(t); extra += bytesVon(vorlage) / MB;
    }
    const gesamt = Math.round(gpuMB() + extra);
    schreib('s2_ueberlast_laeuft', String(gesamt)); ortZeigen('Überlast ' + gesamt + ' MB');
    const gl = renderer.getContext();
    if (gl.isContextLost()) { schreib('s2_ueberlast_ergebnis', 'Grafik-Kontext verloren bei ' + gesamt); log('Überlast: Kontextverlust bei ' + gesamt + ' MB'); weg('s2_ueberlast_laeuft'); testLaeuft = false; return; }
    if (gl.getError() === gl.OUT_OF_MEMORY) { log('Überlast: OUT_OF_MEMORY bei ' + gesamt + ' MB'); break; }
    await new Promise(r => setTimeout(r, 350));
  }
  const ende = Math.round(gpuMB() + extra);
  halde.forEach(t => t.dispose()); vorlage.dispose(); rt.dispose(); mat.dispose(); weg('s2_ueberlast_laeuft');
  schreib('s2_ueberlast_ergebnis', 'mindestens ' + ende); log('Überlast-Test ohne Absturz bis ' + ende + ' MB'); testLaeuft = false; dirty = true;
  blatt.dataset.art = ''; blattZeigen('tests');
}
$('#bHilfe').onclick = () => { stand.hilfe = !stand.hilfe; $('#bHilfe').classList.toggle('an', stand.hilfe); stand.hilfe ? punkteBauen() : punkteWeg(); merken(); };
function tippGeben() {
  const L = raum?.logik; if (!L) { ortZeigen('Hier gibt es nichts zu lösen.', true); return; }
  const offen = L.offen(); if (!offen.length) { ortZeigen('Alles gelöst. Weiter durch den Durchgang.', true); return; }
  const k = stand.k; k.tipp = k.tipp || {};
  const ziel = offen.includes(k.faden) ? k.faden : offen[0];
  const st = Math.min(2, (k.tipp[ziel] ?? -1) + (tippOffen() === ziel || k.tipp[ziel] === undefined ? 1 : 0));
  k.tipp[ziel] = st; tippZeigen('Tipp ' + (st + 1) + ' von 3', HINWEISE[ziel][st], ziel); log('Tipp ' + ziel + ' ' + (st + 1)); merken();
}
$('#bTipp').onclick = tippGeben;
$('#bNotiz').onclick = () => {
  if (blatt.dataset.art === 'notiz') { blatt.classList.remove('an'); blatt.dataset.art = ''; return; }
  blatt.dataset.art = 'notiz'; blatt.textContent = ''; const h = document.createElement('h2'); h.textContent = 'Notizbuch'; blatt.append(h);
  const b = document.createElement('button'); b.textContent = 'Schließen'; b.onclick = () => { blatt.classList.remove('an'); blatt.dataset.art = ''; }; blatt.append(b);
  blatt.append(notizenText((stand.k?.notiz || []).map(n => NOTIZ[n]).filter(Boolean))); blatt.classList.add('an');
};
$('#bHaus').onclick = () => { jetztSpeichern(); $('#start').textContent = 'Weiterspielen'; $('#titel').classList.remove('weg'); };
$('#bWerte').onclick = () => { messen = !messen; $('#werte').classList.toggle('an', messen); $('#bWerte').classList.toggle('an', messen); fpsT = performance.now(); bilder = 0; dirty = true; };
$('#bTest').onclick = () => blattZeigen('tests');
$('#bLog').onclick = () => blattZeigen('log');
$('#ver').onclick = () => blattZeigen('log');
$('#zurueck').onclick = zurueck;

// ---------------------------------------------------------------- Bildschleife: nur bei Änderung zeichnen
function bild() {
  renderer.info.reset();
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  calls = renderer.info.render.calls; tris = renderer.info.render.triangles;
  const d = pHell.u.d.value.set(1 / rtMain.width, 1 / rtMain.height);
  pHell.u.t.value = rtMain.texture; renderer.setRenderTarget(rtA); renderer.render(pHell.s, quadCam);
  pBlur.u.t.value = rtA.texture; d.set(1.5 / rtA.width, 0); pBlur.u.d.value.copy(d); renderer.setRenderTarget(rtB); renderer.render(pBlur.s, quadCam);
  pBlur.u.t.value = rtB.texture; pBlur.u.d.value.set(0, 1.5 / rtA.height); renderer.setRenderTarget(rtA); renderer.render(pBlur.s, quadCam);
  pEnde.u.t.value = rtMain.texture; pEnde.u.b.value = rtA.texture; renderer.setRenderTarget(null); renderer.render(pEnde.s, quadCam);
}
let fpsAlt = 0, drosselGemeldet = false;
let letztT = 0, aktivSeit = 0, warAktiv = false, ruheT = 0;
let testRuhe = false;
function schleife(jetzt) {
  requestAnimationFrame(schleife);
  const dt = Math.min(50, jetzt - letztT); letztT = jetzt;
  if (!raum || wechselt || testRuhe) return;   // testRuhe: nur Prüfskript (SwiftShader), damit ein Tipp nicht 2 s dauert
  if (fahrt) { fahrt.t(jetzt); dirty = true; if (!fahrt && stand.hilfe) punkteBauen(); }
  else if (!zeiger.size && (Math.abs(vy) > .0002 || Math.abs(vp) > .0002)) {
    const f = Math.pow(.93, dt / 16.7); yaw += vy * dt / 16.7; pitch += vp * dt / 16.7; vy *= f; vp *= f; blickKlemmen(); dirty = true; merken();
    if (Math.abs(vy) <= .0002 && Math.abs(vp) <= .0002 && stand.hilfe) setTimeout(punkteBauen, 20);
  }
  // Leuchtpunkte folgen der Kamera (Blindtest 4: Punkte wanderten, Tipps trafen daneben)
  if (dirty && $('#punkte').childElementCount && jetzt - (window.__pT || 0) > 90) { window.__pT = jetzt; punkteBauen(); }
  const dauerlauf = messen;   // beim Messen durchgehend zeichnen, damit fps etwas aussagen
  const lb = raum.logik ? raum.logik.leben(jetzt) : false;
  const bewegt = dirty || dauerlauf || raum.vogel?.visible || raum.stoss > 0 || lb;
  // in Ruhe lebt der Raum mit 30 Bildern/s weiter (Akku), bei „Bewegung reduzieren“ steht er
  if (!bewegt && (RM || jetzt - ruheT < 31)) { warAktiv = false; return; }
  ruheT = jetzt;
  if (!RM || raum.vogel?.visible || raum.stoss > 0) leben(jetzt);
  dirty = false;
  kameraSetzen(); bild(); bilder++;
  // fps + Auflösungsregelung nur über zusammenhängend gezeichnete Strecken
  if (!bewegt) return;
  if (!warAktiv) { fpsT = jetzt; bilder = 0; warAktiv = true; return; }
  if (jetzt - fpsT >= 700) {
    fps = Math.round(bilder * 1000 / (jetzt - fpsT)); fpsT = jetzt; bilder = 0;
    if (performance.now() - aktivSeit > 4000 && !testLaeuft) {
      const drossel = fps >= 27 && fps <= 32 && Math.abs(fps - fpsAlt) <= 2; fpsAlt = fps;
      if (drossel) { if (!drosselGemeldet) { log('Bildrate fest bei 30: Stromsparmodus? Auflösung bleibt'); drosselGemeldet = true; } }
      else if (fps < 45) { langsam++; schnell = 0; } else if (fps > 57) { schnell++; langsam = 0; } else langsam = schnell = 0;
      if (langsam >= 2 && skal > .55) { skal = Math.max(.55, skal - .15); ziele(); langsam = 0; }
      else if (schnell >= 4 && skal < 1) { skal = Math.min(1, skal + .1); ziele(); schnell = 0; }
    }
    if (messen) $('#werte').textContent = werteText();
  }
}

// ---------------------------------------------------------------- Start
const gespeichert = lade();
if (gespeichert && RAEUME[gespeichert.raum]?.sp[gespeichert.sp]) {
  const { yaw: y, pitch: p, verlauf: v, v: _v, ...rest } = gespeichert;
  stand = { ...stand, ...rest }; verlauf.push(...(v || []).filter(e => RAEUME[stand.raum].sp[e.sp]));
}
(async () => {
  groesse();
  await ladeRaum(stand.raum);
  const s = SP();
  if (stand.ebene === 'objekt' && raum.def.objekt) { yaw = stand.obj.yaw; pitch = stand.obj.pitch; }
  else { stand.ebene = 'raum'; yaw = gespeichert?.yaw ?? s.yaw; pitch = gespeichert?.pitch ?? s.pitch; }
  pos.set(...s.pos);
  zeitSetzen(stand.zeit); blickKlemmen(); kameraSetzen(); bild(); knoepfe();
  $('#bHilfe').classList.toggle('an', stand.hilfe);
  if (!matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches && !navigator.standalone && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) $('#lade').textContent = 'Tipp: Über „Teilen → Zum Home-Bildschirm“ starten, dann stört Safaris Rand-Wischen nicht.';
  const b = $('#start'); b.disabled = false; b.textContent = gespeichert ? 'Tippen zum Fortsetzen' : 'Betreten';
  $('#lade').textContent = gespeichert ? raum.def.name + ' · ' + s.name : '';
  log('Geladen in ' + Math.round(performance.now()) + ' ms, GPU ' + gpuMB() + ' MB');
  b.onclick = () => { tonBereit(); $('#titel').classList.add('weg'); aktivSeit = performance.now(); ortZeigen(SP().name); if (stand.hilfe) punkteBauen(); dirty = true; };
  requestAnimationFrame(schleife);
})().catch(e => { log('FEHLER beim Laden: ' + e.message); $('#lade').textContent = 'Fehler: ' + e.message; });

addEventListener('resize', () => { groesse(); punkteWeg(); if (stand.hilfe) setTimeout(punkteBauen, 100); });
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js?v=' + encodeURIComponent(VERSION + '-' + BAU)).catch(e => log('SW ' + e.message));
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.ready.then(() => navigator.storage?.estimate?.()).then(s => log('Offline bereit' + (s ? ', Speicher belegt ' + Math.round(s.usage / MB) + ' MB' : '')));
window.__s2 = {
  werte: () => ({ fps, calls, tris, gpu: gpuMB(), tex: Math.round((texBytes + stockBytes) / MB), rt: Math.round(rtBytes / MB), geo: Math.round(geoBytes / MB), skal }),
  spass: () => ueberraschung(),
  stand: () => ({ ...stand, yaw, pitch, fahrt: !!fahrt, wechselt, verlauf: verlauf.length, texturen: renderer.info.memory.textures }),
  gehe, objektAuf, zurueck, zeitSetzen, raumWechsel, wechselTest, ziele: sichtbareZiele, tippGeben,
  schaueAuf: p => { const d = new THREE.Vector3(...p).sub(camera.position); yaw = Math.atan2(-d.x, -d.z); pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); blickKlemmen(); dirty = true; },
  logik: () => raum?.logik, k: () => stand.k, schirm: p => schirm(p), karteOffen, ruhe: an => { testRuhe = !!an; }
};
