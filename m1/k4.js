// Finale „Die Werkstatt, heute“ – Ilses Taschenuhr: Zeitfeder, Zeiger, Repetition (Ton + Hämmer sichtbar), Unruh, Entscheidung, 3 Enden.
import { kapitel, THREE, canvasTex, RM, mergeGeometries, ueberdrehZahl } from './kern.js';

const VERSION = 'K4 v2.4';
const AENDERUNGEN = ['K4 v2.4 (18.12.2026): Der Heimkehr-Text ist ehrlich: „fast nie“ bei 1–2 Überdrehungen, „nie“ nur ohne Überdrehen. Hinter 3:45 meldet die Krone, wie viele Drücke bis 3:45 fehlen (es geht nur im Kreis weiter).', 'K4 v2.3 (12.12.2026): Das feine Teil an der Unruh, Krone und Schieber lassen sich leichter treffen; Antippen der Zeiger stellt sie heute wie die Krone; nach dem Öffnen nennt die Meldung, was es zu sehen gibt. Im Hochformat liegt nichts Wichtiges mehr unter dem Zeitrad. Der Lösungs-Tipp (3 von 3) fährt zum gesuchten Teil und markiert es mit einem Leuchtring.', 'K4 v2.2 (09.12.2026): Bedienung nach Spieldesign-Leitfaden: jeder Tipp zeigt einen Ring (auch ins Leere), kleine Teile lassen sich leichter treffen, Knöpfe mind. 44 px, Tipp-Knopf leuchtet schon nach 25 s Stillstand, dritter Tipp als „Lösung“ gekennzeichnet, Einführung verdeckt das Menü nicht mehr, Lade-Wächter statt ewigem „lade …“.', 'K4 v2.1 (09.12.2026): Nach dem Ende und Neuladen erscheinen die Entscheidungs-Knöpfe nicht mehr über dem Startknopf; ein gewähltes Ende kann nicht überschrieben werden.', 'K4 v2.0 (08.12.2026): Bewegen ruhiger: Zoom gleitet zum Finger statt zu springen, nach dem Zoomen dreht der übrig gebliebene Finger nicht mehr ungewollt, Drehen herangezoomt feiner, kein Nachschwingen nach Stillhalten.', 'K4 v1.9 (07.12.2026): Hauptmenü-Knopf oben links, Zoom zielt auf die Finger, mit zwei Fingern verschieben; Tipp-Knopf beschriftet, Tipps bleiben stehen bis gelöst (antippen schließt).', 'K4 v1.8 (07.12.2026): Zoom bleibt stehen (Safari-Seitenzoom gesperrt), Bewegungssteuerung per Neigen abgeschaltet.', 'K4 v1.7 (07.12.2026): KI-Texturen (Gemini), Werkstatt-Kulisse als Bild, Parkett.', 'K4 v1.5 (07.12.2026): iPhone schärfer (weniger MSAA, Auflösung ≥55 %).', 'K4 v1.4 (07.12.2026): ruhigere Kamera im Leerlauf (Flackern).', 'K4 v1.3 (06.12.2026): Gold satter (18 kt Gelbgold), Flacker-Prüfung.', 'K4 v1.2 (06.12.2026): Guilloche als weichgezeichnete Normalenkarte mit Mipmaps/Anisotropie (kein Moiré mehr), Hochformat mit engerem Bildwinkel.', 'K4 v1.1 (06.12.2026): Emaille-Zifferblatt mit Guilloche-Mitte, kleiner Sekunde und Fenstern für Unruh/Hämmer, gebläute Breguet-Zeiger, Rotgold gedämpft, Deckel mit Guilloche + Monogramm IK, Breguet-Spirale, Steine in Chatons, Nussbaumständer mit Samtkissen, Werkbank + Parkett, Werkstatt-Kulisse.', 'K4 v1.0 (06.12.2026): Finale „Werkstatt heute“ spielbar: Ilses Taschenuhr (Blender, AO-Bake) mit Sprungdeckel, Skelett-Zifferring, Repetition mit zwei Hämmern und Tonfedern, Unruh; Entscheidung mit 3 Enden (abhängig vom Überdrehen in allen Kapiteln); Kulisse Werkstatt (Poly Haven, CC0), Musik Bach BWV 1001 Adagio (CC0).'];
const ZIEL = 15;   // 3:45 in Viertelstunden
const S0 = { deckel: false, zeiger: 0, haar: false, gehoert: false, laeuft: false, wahl: null };
const HINWEISE = {
  deckel: ['Der Sprungdeckel ist verbeult.', 'Heute klemmt er. 1889 sprang er auf, wenn man die Krone drückte.', 'Zeitrad nach oben (1889), Krone oben antippen. Der Deckel bleibt auch heute offen.'],
  repetition: ['Die Uhr kann die Zeit schlagen.', 'Rechts am Band sitzt ein Schieber. 1889 schlägt die Uhr Ilses Augenblick – tiefe Schläge = Stunden, Doppelschläge = Viertel. Die Hämmer sind zu sehen.', 'Schieber in 1889: drei tiefe, drei doppelte Schläge = drei Viertel vier.'],
  zeiger: ['Die Zeiger heute stehen falsch.', 'Mit offenem Deckel stellt die Krone heute die Zeiger, eine Viertelstunde je Druck.', 'Zeitrad nach unten, Krone antippen, bis 3:45 erreicht ist (15 Mal).'],
  haar: ['Die Unruh rührt sich nicht.', 'Etwas Feines hat sich in ihr verfangen. Heute klebt es fest, 1889 noch nicht.', 'Zeitrad nach oben (1889), das Haar an der Unruh (rechts unten) antippen.'],
  wahl: ['Die Uhr läuft.', 'Jetzt entscheidest Du.', 'Wähle eine der beiden Möglichkeiten.'],
};
function offeneZiele(S) {
  const deckel = !S.deckel ? 'deckel' : null;
  const zeit = !S.gehoert ? 'repetition' : S.zeiger !== ZIEL ? 'zeiger' : null;
  const unruh = !S.haar ? 'haar' : null;
  const finale = S.laeuft ? 'wahl' : null;
  return { deckel, zeit, unruh, finale };
}
const FADEN = n => /deckel|krone|gravur/i.test(n) ? 'deckel' : /schieber|hammer|gong|zeiger|blatt/i.test(n) ? 'zeit' : /haar|unruh/i.test(n) ? 'unruh' : null;

let tickHalb = 0, sekunde;
function normalAus(hTex, staerke) {   // Höhenbild → weichgezeichnete Normalenkarte (mipmap-freundlich, kein Moiré wie bei bumpMap)
  const c = hTex.image, w = c.width, h = c.height, src = c.getContext('2d'); const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const tg = tmp.getContext('2d');
  tg.filter = 'blur(' + Math.max(1, w / 700) + 'px)'; tg.drawImage(c, 0, 0); const d = tg.getImageData(0, 0, w, h).data, o = tg.createImageData(w, h), od = o.data;
  const H = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) * staerke, dy = (H(x, y + 1) - H(x, y - 1)) * staerke, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    od[i] = (dx / l * .5 + .5) * 255; od[i + 1] = (dy / l * .5 + .5) * 255; od[i + 2] = (1 / l * .5 + .5) * 255; od[i + 3] = 255; }
  tg.filter = 'none'; tg.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(tmp); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
function guilloche(g, w, bump) {   // Rosenmuster einer Guillochiermaschine: verschobene, gewellte Kreise
  const C = w / 2; g.save(); g.translate(C, C); g.strokeStyle = bump ? '#202020' : 'rgba(120,100,70,.55)'; g.lineWidth = bump ? 5 : 1.6;
  for (let k = 0; k < 64; k++) { const r0 = C * .03 + k * C * .015; g.beginPath(); for (let i = 0; i <= 480; i++) { const a = i / 480 * Math.PI * 2, r = r0 * (1 + .03 * Math.sin(a * 18 + k * .3)); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  if (bump) { g.strokeStyle = '#c0c0c0'; g.lineWidth = 3; for (let k = 0; k < 64; k++) { const r0 = C * .0375 + k * C * .015; g.beginPath(); g.arc(0, 0, r0, 0, 7); g.stroke(); } }
  g.restore(); }
let T, deckel, krone, schieber, unruh, hammer = [], zeigerH, zeigerM, zeigerAltH, zeigerAltM, haar, gravur = [], tickTon = null;
function zeigerGeo(l, b, mond) {
  const s = new THREE.Shape(); s.moveTo(-b * .35, -l * .2); s.lineTo(-b * .25, l * .75); s.lineTo(0, l); s.lineTo(b * .25, l * .75); s.lineTo(b * .35, -l * .2); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 1 });
  const ring = new THREE.TorusGeometry(b * (mond ? .7 : .55), b * .14, 6, 24); ring.translate(0, l * (mond ? .7 : .62), .004);
  const nab = new THREE.CylinderGeometry(b * .6, b * .6, .012, 20); nab.rotateX(Math.PI / 2); nab.translate(0, 0, .004);
  const g = mergeGeometries([geo, ring, nab].map(x => { x.deleteAttribute('uv'); x.deleteAttribute('normal'); return x.index ? x.toNonIndexed() : x; })); g.computeVertexNormals(); return g;
}
function aufbauen(c) {
  T = c.teile; const S = c.S;
  deckel = T.M_deckel; krone = T.M_krone; schieber = T.M_schieber; unruh = T.M_unruh; hammer = [T.E_hammer0, T.E_hammer1];
  // Gold der Uhr: gedämpftes 18-kt-Rotgold statt gesättigtem Gelb
  c.scene.traverse(o => { if (o.isMesh && /^M_/.test(o.name) && o.material?.color) { o.material.color.setHex(0xa07c44); o.material.roughness = .3; } });
  // Sprungdeckel außen: Guilloche (Rosenmuster) + Monogramm „IK“ in Kartusche als Relief (bumpMap auf ebener Projektion)
  { const ge = deckel.geometry; ge.computeBoundingBox(); const bb = ge.boundingBox, ex = bb.max.clone().sub(bb.min); const ax = [0, 1, 2].sort((i, j) => ex.getComponent(j) - ex.getComponent(i));
    const p = ge.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getComponent(i, ax[0]) - bb.min.getComponent(ax[0])) / ex.getComponent(ax[0]); uv[i * 2 + 1] = (p.getComponent(i, ax[1]) - bb.min.getComponent(ax[1])) / ex.getComponent(ax[1]); }
    ge.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const bump = canvasTex(2048, 2048, (g, w) => { guilloche(g, w, true); g.save(); g.translate(w / 2, w / 2); g.fillStyle = '#9a9a9a'; g.beginPath(); g.ellipse(0, 0, w * .2, w * .15, 0, 0, 7); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.stroke(); g.font = `italic bold ${w * .16}px "Snell Roundhand", "Apple Chancery", Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0f0f0'; g.fillText('IK', 0, w * .01);
      g.lineWidth = 3; g.strokeStyle = '#303030'; g.strokeText('IK', 0, w * .01); g.restore(); }); bump.colorSpace = THREE.NoColorSpace;
    deckel.material.bumpMap = null; deckel.material.normalMap = normalAus(bump, 3); deckel.material.normalScale = new THREE.Vector2(.45, .45); deckel.material.iridescence = 0; deckel.material.sheen = 0; deckel.material.needsUpdate = true; }
  // Emaille-Zifferblatt: Kapitelring weiß (Feuer-Emaille), Mitte Guilloche unter Klarlack, kleine Sekunde, Fenster für Unruh und Repetitionshämmer
  const FU = [.4, -.38, .25], FH = [-.5, .5, .15];
  const zt = (g, w) => { const C = w / 2, s = C / .875; g.clearRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(C, C, C, 0, 7); g.clip();
    const gr = g.createRadialGradient(C, C, C * .3, C, C, C); gr.addColorStop(0, '#f6f1e6'); gr.addColorStop(1, '#e9e0cc'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); g.arc(C, C, C * .7, 0, 7); g.clip(); g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, w); guilloche(g, w, false); g.restore();
    g.translate(C, C); g.fillStyle = g.strokeStyle = '#17120c';
    g.lineWidth = 3; for (const r of [.97, .9, .7]) { g.beginPath(); g.arc(0, 0, C * r, 0, 7); g.stroke(); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, f = i % 5 === 0; g.lineWidth = f ? 7 : 2.5; g.beginPath(); g.moveTo(Math.sin(a) * C * .97, -Math.cos(a) * C * .97); g.lineTo(Math.sin(a) * C * (f ? .9 : .935), -Math.cos(a) * C * (f ? .9 : .935)); g.stroke(); if (f && i % 15) { } }
    const Z = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; g.font = `${C * .1}px "Didot", "Bodoni 72", "Times New Roman", serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    Z.forEach((z, i) => { g.save(); g.rotate(i / 12 * Math.PI * 2); g.translate(0, -C * .8); g.fillText(z, 0, 0); g.restore(); });
    g.font = `italic ${C * .045}px Didot, Georgia`; g.fillText('A. Korbach', 0, -C * .5); g.font = `${C * .03}px Didot, Georgia`; g.fillText('KÖNIGSBERG · RÉPÉTITION', 0, -C * .44);
    // kleine Sekunde bei 6
    g.save(); g.translate(0, C * .45); g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(0, 0, C * .16, 0, 7); g.fill(); g.fillStyle = '#17120c'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.lineWidth = i % 5 ? 1.5 : 3.5; g.beginPath(); g.moveTo(Math.sin(a) * C * .155, -Math.cos(a) * C * .155); g.lineTo(Math.sin(a) * C * (i % 5 ? .14 : .125), -Math.cos(a) * C * (i % 5 ? .14 : .125)); g.stroke(); }
    g.restore();
    // Fenster ausschneiden
    g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [FU, FH]) { g.beginPath(); g.arc(x * s, -y * s, r * s, 0, 7); g.fill(); }
    g.restore(); };
  const t = canvasTex(2048, 2048, zt);
  const tb = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2 * .7, 0, 7); g.clip(); guilloche(g, w, true); g.restore(); }); tb.colorSpace = THREE.NoColorSpace;
  const ring = new THREE.Mesh(new THREE.CircleGeometry(.875, 128), new THREE.MeshPhysicalMaterial({ map: t, normalMap: normalAus(tb, 2), normalScale: new THREE.Vector2(.35, .35), alphaTest: .5, roughness: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .5 }));
  ring.position.set(0, 1.3, .05); ring.name = 'blatt'; c.scene.add(ring);
  ring.raycast = function (rc, aus) { const tmp = []; THREE.Mesh.prototype.raycast.call(this, rc, tmp); for (const h of tmp) { const x = h.point.x, y = h.point.y - 1.3; if (![FU, FH].some(([fx, fy, r]) => Math.hypot(x - fx, y - fy) < r)) aus.push(h); } };   // durch die Fenster tippen (Haar, Hämmer)
  for (const [x, y, r] of [FU, FH]) { const f = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 8, 64), c.messing(0xd8b880, .3)); f.position.set(x, 1.3 + y, .055); f.name = 'blatt'; c.scene.add(f); }
  // kleine Sekunde (gebläut)
  sekunde = new THREE.Mesh(zeigerGeo(.13, .025, false), new THREE.MeshPhysicalMaterial({ color: 0x1b2f6e, metalness: .9, roughness: .22, clearcoat: 1 })); sekunde.position.set(0, 1.3 - .45 * .875 / .875 * .875 / .875 * 1, .06);
  sekunde.position.y = 1.3 - .45 * .875; sekunde.name = 'zeiger'; c.scene.add(sekunde);
  // Zeiger: heute (gestellt) und 1889 (stehen auf Ilses Augenblick) – je Zeit sichtbar
  const zm = new THREE.MeshPhysicalMaterial({ color: 0x14245a, metalness: .85, roughness: .28, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .55, transparent: true });   // gebläuter Stahl (Breguet)
  const zm2 = zm.clone();
  const mk = (l, b, mond, m, z) => { const g = new THREE.Group(); g.position.set(0, 1.3, z); const me = new THREE.Mesh(zeigerGeo(l, b, mond), m); me.name = 'zeiger'; me.castShadow = true; g.add(me); c.scene.add(g); return g; };
  zeigerH = mk(.5, .07, false, zm, .07); zeigerM = mk(.78, .05, true, zm, .085); zeigerAltH = mk(.5, .07, false, zm2, .07); zeigerAltM = mk(.78, .05, true, zm2, .085);
  stellen(zeigerAltH, zeigerAltM, ZIEL); stellen(zeigerH, zeigerM, S.zeiger);
  // Haar in der Unruh
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector3(.4 + Math.cos(u * 9) * (.05 + u * .15), .92 + Math.sin(u * 9) * (.05 + u * .12) - u * .1, .015 + Math.sin(u * 20) * .004)); }
  haar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .003, 5), new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: .5, transparent: true }));
  haar.name = 'haar'; haar.visible = !S.haar; c.scene.add(haar);
  for (const o of [krone, schieber]) if (o && o.geometry) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, gr = bb.getSize(new c.THREE.Vector3()), m = bb.getCenter(new c.THREE.Vector3());   // v2.3: größere Trefferhülle
    const h = new c.THREE.Mesh(new c.THREE.BoxGeometry(Math.max(gr.x, .06) * 1.5, Math.max(gr.y, .06) * 1.5, Math.max(gr.z, .06) * 1.5), new c.THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); h.position.copy(m); h.name = o.name; o.add(h); }
  { haar.geometry.computeBoundingBox(); const bb = haar.geometry.boundingBox, gr = bb.getSize(new c.THREE.Vector3()), m = bb.getCenter(new c.THREE.Vector3());   // v2.3: Trefferhülle ums feine Haar
    const h = new c.THREE.Mesh(new c.THREE.BoxGeometry(Math.max(gr.x, .05) * 1.4, Math.max(gr.y, .05) * 1.4, Math.max(gr.z, .05) * 1.4), new c.THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); h.position.copy(m); h.name = 'haar'; haar.add(h); }
  // Gravur im Deckel: 1889 frisch, heute abgegriffen
  for (const teil of [0, 1]) {
    const tx = canvasTex(1024, 1024, (g, w) => { g.clearRect(0, 0, w, w); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = teil ? 'rgba(80,60,30,.35)' : 'rgba(40,24,8,.85)'; g.font = 'italic 64px Georgia';
      (teil ? ['F r Il e', '', '3. M  z 18 9'] : ['Für Ilse', 'damit Du heimfindest', '3. März 1889']).forEach((s, i) => g.fillText(s, w / 2, 400 + i * 100));
      g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, w / 2, 440, 0, 7); g.stroke(); });
    const m = new THREE.Mesh(new THREE.CircleGeometry(.85, 64), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 }));
    m.rotation.y = Math.PI; m.position.set(1.03, 0, .175 - teil * .001); m.name = 'gravur'; deckel.add(m); gravur.push(m);
  }
  if (S.deckel) deckel.rotation.y = -2.0;
  if (S.laeuft && !S.wahl) { const nachStart = () => { if (c.S.wahl) return; if (!document.querySelector('#titel')?.classList.contains('weg')) return setTimeout(nachStart, 500); setTimeout(() => { if (!c.S.wahl) wahlZeigen(c); }, 1500); }; nachStart(); }   // erst nach dem Startknopf, nie über ihm
}
function stellen(h, m, q, anim, c) {
  const zm = -(q % 4) / 4 * Math.PI * 2, zh = -(q / 48) * Math.PI * 2;
  if (!anim) { m.rotation.z = zm; h.rotation.z = zh; return Promise.resolve(); }
  const m0 = m.rotation.z, h0 = h.rotation.z; let dm = zm - m0; while (dm > .01) dm -= Math.PI * 2;
  return c.tween(.45, t => { m.rotation.z = m0 + dm * t; h.rotation.z = h0 + (zh - h0) * t; }, c.federn);
}
async function schlag(c, k, rate) { const h = hammer[k], r0 = h.rotation.z; c.ton('glocke', .55, rate); await c.tween(.18, t => h.rotation.z = r0 + Math.sin(t * Math.PI) * .25, x => x); }
async function repetition(c, q) {   // Stunden tief, Viertel als Doppelschlag (sichtbar an den Hämmern)
  const st = Math.floor(q / 4) || 12, vi = q % 4; c.schau([-.2, 1.55, 0], 3.4, 0, .1);
  for (let i = 0; i < st; i++) { await schlag(c, 0, .5); await c.warte(.45); }
  await c.warte(.5);
  for (let i = 0; i < vi; i++) { await schlag(c, 0, .5); await c.warte(.14); await schlag(c, 1, .75); await c.warte(.5); }
}
async function handle(n, o, p, c) {
  const S = c.S;
  if (S.wahl) return;
  if (n === 'zeiger' && S.deckel) {   // v2.3: Zeiger antippen = an der Krone stellen (heute) bzw. erklären (1889)
    if (c.pastOK()) { c.melde('So standen sie 1889. Heute zeigen sie etwas anderes.'); return; }
    n = 'M_krone';
  }
  if (n === 'M_krone') {
    if (!S.deckel) {
      if (!c.pastOK()) { c.ton('klopf', .4, 2); c.zucke(krone, .01, 'y'); c.melde('Der Deckel ist verbeult. Die Krone gibt nicht nach.'); return; }
      c.ton('schloss', .7, 2.2); await c.tween(.12, t => krone.position.y = T.M_krone.position.y - .02 * Math.sin(t * Math.PI));
      await c.tween(1.2, t => deckel.rotation.y = -2.0 * t, c.federn); S.deckel = true; c.schau([0, 1.3, 0], 5.5, -.2, .1);
      c.geloest('deckel', 'Der Deckel springt auf. Innen eine Gravur. Rechts am Band ein Schieber, unten rechts die Unruh.'); return;
    }
    if (c.pastOK()) { c.ton('klopf', .3, 2.2); c.melde('1889 ist die Krone gesperrt. Ilses Zeit steht.'); return; }
    if (S.laeuft) return;
    S.zeiger = (S.zeiger + 1) % 48; c.ton('ratsche', .6, 1.5); await stellen(zeigerH, zeigerM, S.zeiger, true, c);
    if (S.zeiger === ZIEL) { c.geloest('zeiger', 'Drei Viertel vier.'); await pruefe(c); }
    else if (S.zeiger > ZIEL) c.melde('Vorbei an Viertel vor vier. Die Krone dreht nur vorwärts: noch ' + (48 - S.zeiger + ZIEL) + ' Drücke im Kreis.'); return;
  }
  if (n === 'M_schieber') {
    c.ton('holz', .3, 2); await c.tween(.4, t => schieber.rotation.z = -.25 * Math.sin(t * Math.PI));
    const alt = c.S.zeit > .5; await repetition(c, alt ? ZIEL : S.zeiger);
    if (alt && !S.gehoert) { S.gehoert = true; c.geloest('repetition', 'Drei tief, drei doppelt: drei Viertel vier.'); } return;
  }
  if (n === 'M_unruh' && !S.haar) n = 'haar';   // v2.3: wer die Unruh trifft, meint das Haar
  if (n === 'haar') {
    if (S.haar) return;
    if (!c.pastOK()) { c.ton('klopf', .2, 2.4); c.melde('Ein Haar, festgebacken im alten Öl.'); return; }
    c.ton('feder', .4, 1.6); await c.tween(1, t => { haar.material.opacity = 1 - t; haar.position.z = t * .2; }); haar.visible = false; S.haar = true;
    c.geloest('haar', 'Ein langes Haar, kastanienbraun. Die Unruh ist frei.'); await pruefe(c); return;
  }
  if (n === 'gravur') { c.melde(c.S.zeit > .5 ? '„Für Ilse – damit Du heimfindest. 3. März 1889“' : 'Die Gravur ist abgegriffen.'); return; }
  if (/hammer|gong/i.test(n)) { await schlag(c, n.endsWith('1') ? 1 : 0, n.endsWith('1') ? .75 : .5); return; }
  c.ton('klopf', .25, 1.4);
}
async function pruefe(c) {
  const S = c.S; if (S.laeuft || !(S.deckel && S.zeiger === ZIEL && S.haar)) return;
  S.laeuft = true; c.speichern(); c.log('K4 Uhr läuft'); c.setzeZeit(0);
  c.ton('glocke_lang', .5, 1); c.funkenStart(new THREE.Vector3(.4, .95, .2));
  c.geloest('laeuft', 'Die Unruh schwingt. Ilses Uhr geht.'); c.schau([0, 1.3, 0], 6, 0, .1);
  await c.warte(3.5); if (!c.S.wahl) wahlZeigen(c);
}
function wahlZeigen(c) {
  const w = document.querySelector('#wahl'); w.innerHTML = '<em>Die Feder in Ilses Uhr ist nicht ganz aufgezogen. Zieh sie ganz auf, und vielleicht kommt sie zurück – wenn die Feder es aushält. Oder halte die Unruh an, und der Mechanismus kommt zur Ruhe.</em>';
  const b1 = document.createElement('button'), b2 = document.createElement('button'); b1.id = 'wahlA'; b2.id = 'wahlB';
  b1.textContent = 'Feder ganz aufziehen – Ilse zurückholen'; b2.textContent = 'Die Unruh anhalten – den Mechanismus stillen';
  b1.onclick = () => entscheiden(c, 'aufziehen'); b2.onclick = () => entscheiden(c, 'anhalten'); w.append(b1, b2); w.classList.add('an');
}
async function entscheiden(c, was) {
  const S = c.S; document.querySelector('#wahl').classList.remove('an'); if (S.wahl) return; const ue = ueberdrehZahl();
  const ende = was === 'anhalten' ? 'stille' : ue <= 2 ? 'heimkehr' : 'augenblick'; S.wahl = ende; localStorage.setItem('uhrmacher_ende', ende); c.speichern(); c.log('Ende ' + ende + ' (überdreht ' + ue + ')');
  if (was === 'aufziehen') { for (let i = 0; i < 6; i++) { c.ton('ratsche', .6, 1 + i * .1); await c.tween(.25, t => krone.rotation.y += .5 * t); }
    if (ende === 'augenblick') { c.ton('knarren', 1, .5); c.ton('feder', 1, .5); } else c.ton('glocke_lang', .8, 1.12); }
  else { c.ton('klopf', .5, 1); }
  c.ende(ende === 'heimkehr' && ue === 0 ? ENDEN[ende][1].replace('fast nie', 'nie') : ENDEN[ende][1], ENDEN[ende][0]);   // v2.4: „nie“ nur, wenn wirklich nie überdreht wurde
}
const ENDEN = {
  heimkehr: ['Heimkehr', 'Die Feder spannt sich bis zum letzten Zahn – und hält. Zwischen zwei Schlägen der Unruh steht jemand in der Werkstatt: eine junge Frau im Kleid von 1889, die Dich ansieht, als kenne sie Dich längst. „Du hast fast nie zu weit gedreht“, sagt sie. Irgendwo schlägt es drei Viertel vier.'],
  augenblick: ['Ein Augenblick', 'Die Feder spannt sich – und reißt. Zu oft wurde zu weit gedreht. Für einen einzigen Augenblick steht Ilse im Licht der Lampe und legt ihre Hand auf die Uhr. Dann ist da nur noch das Ticken und ein Hauch von Kerzenwachs.'],
  stille: ['Stille', 'Du legst den Finger auf die Unruh. Sie steht. Im Deckel erscheint eine Zeile, die eben noch nicht da war: „Danke. Jetzt kann ich bleiben, wo ich bin.“ Die Werkstatt ist still, und zum ersten Mal fühlt sich das richtig an.'],
};
function schritt(dt, zt, v, c) {
  const S = c.S;
  const alt = THREE.MathUtils.smoothstep(v, .4, .6);
  zeigerH.children[0].material.opacity = 1 - alt; zeigerAltH.children[0].material.opacity = alt;
  zeigerH.visible = zeigerM.visible = alt < .99; zeigerAltH.visible = zeigerAltM.visible = alt > .01;
  gravur[0].material.opacity = THREE.MathUtils.smoothstep(v, .5, .9); gravur[1].material.opacity = 1 - THREE.MathUtils.smoothstep(v, .3, .7);
  if (haar.visible && !S.haar) haar.material.color.setHex(v > .5 ? 0x6a3818 : 0x8a8478);
  if (S.laeuft && S.wahl !== 'stille') { const h = Math.floor(zt * 5); if (h !== tickHalb) { tickHalb = h; c.ton('uhr_tick_loop', .3, h % 2 ? 1 : .9); } }
  if (S.laeuft && S.wahl !== 'stille') sekunde.rotation.z = -Math.floor(zt * 5) / 5 / 60 * Math.PI * 2;
  if (S.laeuft && S.wahl !== 'stille') unruh.rotation.z = Math.sin(zt * Math.PI * 2.5) * (RM ? .3 : 1.6);
  else if (!S.laeuft && S.haar) unruh.rotation.z = Math.sin(zt * 3) * .02;
}
kapitel({
  nr: 4, version: VERSION, aenderungen: AENDERUNGEN, speicher: 'uhrmacher_k4_v1', S0, glb: 'taschenuhr.glb', ladeText: 'lade Taschenuhr …',
  kulisse: { hdr: 'kulisse_werkstatt', blur: .06, hell: .18, bild: 'kulisse_k4', bildHell: .38 }, kamera: { yaw: -.3, pitch: .18, dist: 7, ziel: [0, 1.25, 0], min: 1.8, max: 11 },
  licht: { staerke: 190, ziel: [0, 1.2, 0], kontakt: [2.6, 2], boden: [9, 6, -3], innen: [[0, 1.3, .6, .12, 1.4]] },
  musik: 'musik_k4.m4a', toene: { uhr_tick_loop: 'uhr_tick.wav' }, startMeldung: 'Die Werkstatt, heute. Auf der Matte liegt Ilses Taschenuhr. Sie steht.',
  wanken: .002,
  zeige: { deckel: ['M_krone', 3], repetition: ['M_schieber', 3], zeiger: ['M_krone', 3], haar: ['haar', 2.4] }, hinweise: HINWEISE, offeneZiele, faden: FADEN, aufbauen, handle, schritt, weiter: 'index.html', wichtig: c => [krone, schieber, ...(haar && haar.visible && c.S.deckel ? [haar] : [])],
  bilanzExtra: () => { const n = ueberdrehZahl(); return (n ? n + '× überdreht' : 'nie überdreht'); },
  probe: { ZIEL, entscheiden: (was) => entscheiden(window.__probe.ctx, was) },
});
