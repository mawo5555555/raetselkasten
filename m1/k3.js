// Kapitel 3 „Das Automatenkabinett in Wien“ – Schreibender Automat: Programmieren mit Nockenscheiben.
import { kapitel, THREE, canvasTex, RM, mergeGeometries } from './kern.js';

const VERSION = 'K3 v2.6';
const AENDERUNGEN = ['K3 v2.6 (18.12.2026): Nach dem Versiegeln verschiebt auch ein Tipp auf den Glasdeckel das Tintenfass (der Hinweis „Tintenfass antippen“ konnte vorher ins Leere führen).', 'K3 v2.5 (12.12.2026): Die Meldung zu den Nockenscheiben bleibt länger stehen. Der Lösungs-Tipp zur Rückwand dreht die Kamera nach hinten. Hält man den Schlüssel an die falsche Stelle, dreht die Kamera zum Schlüsselloch und ein Ring markiert es. Der Schlüssel unter der angehobenen Unterlage lässt sich jetzt nehmen (Papier und Unterlage fangen den Tipp nicht mehr ab); beim Drehen der Scheiben steht das ganze gelesene Wort in der Meldung; der Hebel vorn rechts lässt sich leichter treffen; ein gewählter Schlüssel sagt, wo er nicht passt; Aufziehen meldet den Federstand. Im Hochformat liegt nichts Wichtiges mehr unter dem Zeitrad. Der Lösungs-Tipp (3 von 3) fährt zum gesuchten Teil und markiert es mit einem Leuchtring.', 'K3 v2.4 (09.12.2026): Bedienung nach Spieldesign-Leitfaden: jeder Tipp zeigt einen Ring (auch ins Leere), kleine Teile lassen sich leichter treffen, Knöpfe mind. 44 px, Tipp-Knopf leuchtet schon nach 25 s Stillstand, dritter Tipp als „Lösung“ gekennzeichnet, Einführung verdeckt das Menü nicht mehr, Lade-Wächter statt ewigem „lade …“.', 'K3 v2.3 (08.12.2026): Bewegen ruhiger: Zoom gleitet zum Finger statt zu springen, nach dem Zoomen dreht der übrig gebliebene Finger nicht mehr ungewollt, Drehen herangezoomt feiner, kein Nachschwingen nach Stillhalten.', 'K3 v2.2 (07.12.2026): Hauptmenü-Knopf oben links, Zoom zielt auf die Finger, mit zwei Fingern verschieben; Tipp-Knopf beschriftet, Tipps bleiben stehen bis gelöst (antippen schließt).', 'K3 v2.1 (07.12.2026): Zoom bleibt stehen (Safari-Seitenzoom gesperrt), Bewegungssteuerung per Neigen abgeschaltet.', 'K3 v2.0 (07.12.2026): Perückenrand an den Wangen als weicher Bogen, Scheitelhöcker entfernt, Hals im Kinnton der Fototextur, Halsschrauben entfernt.', 'K3 v1.9 (07.12.2026): Hals tailliert und fließend in den Kiefer, Schatten unter dem Kinn; Perücke mit Wandstärke, runder Kante, höherem Toupet und Schläfenrollen.', 'K3 v1.8 (07.12.2026): Gesicht nahtlos überblendet, Hals im Porzellanton, braune Augen tiefer, Perücke mit Strähnen-Normalkarte.', 'K3 v1.7 (07.12.2026): Porzellangesicht nach KI-Vorlage (Gemini) projiziert, KI-Texturen (Nussbaum, Brokat, Parkett, Teppich), Kabinett-Kulisse als Bild.', 'K3 v1.6 (07.12.2026): modellierte Lippen, Wangenröte, Biskuit mit Eigenwärme, kein Schattenstreifen am Haaransatz.', 'K3 v1.5 (07.12.2026): Gesicht modelliert (weicher Nasenrücken, Nasenflügel, Philtrum), Hals mit Übergang, sauberer Haaransatz, iPhone schärfer.', 'K3 v1.4 (07.12.2026): Brauen deutlich gemalt (feinerer Kopf), weiche Perücke mit runden Locken.', 'K3 v1.3 (06.12.2026): Weste aus Seidenbrokat mit Goldranken, kräftigere Brauen.', 'K3 v1.2 (06.12.2026): Figur weicher: Perückenkante unter der Haut, Jabot als fallender Spitzenstoff, schlanke Manschetten, linke Hand liegt auf dem Pult, Brauen/Lidstrich, Oberlider mit Wimpernkante, leichtes Lächeln, wärmerer Biskuitton.', 'K3 v1.1 (06.12.2026): neue Figur (modelliertes Biskuitgesicht mit Bemalung, Glasaugen, Perücke mit Locken und Zopfschleife, Samtrock mit Falten, Jabot, Spitzenmanschetten, Messing-Gelenkringe, gegliederte Finger), Pult-Schnitzerei, Kabinett-Tisch + Parkett, Dreiviertel-Startansicht.', 'K3 v1.0 (06.12.2026): Kapitel 3 „Automatenkabinett Wien“ spielbar: Schreibautomat (Blender, AO-Bake) mit Porzellankopf und schreibendem Arm (berechnete Gelenke), vier Nockenscheiben mit Buchstaben, Fühlhebel, Tintenfass, Rückwand, Musterblatt; Kulisse Museum (Poly Haven, CC0), Musik Beethoven „Für Elise“ (PD).'];

// Nockenscheiben: 8 Buchstaben je Scheibe; geschrieben wird, was der Fühlhebel GEGENÜBER der Marke liest (Index + 4)
const NOCKEN = [['A', 'L', 'O', 'R', 'E', 'S', 'T', 'N'], ['M', 'E', 'I', 'U', 'H', 'K', 'D', 'W'], ['R', 'O', 'B', 'A', 'Z', 'F', 'G', 'P'], ['N', 'C', 'T', 'V', 'I', 'Y', 'X', 'L']];
const WORT = 'LEBT';
const liest = (S, k) => NOCKEN[k][(S.nocken[k] + 4) % 8];
const wortAus = S => [0, 1, 2, 3].map(k => liest(S, k)).join('');
const TINTE_X = [.12, 0, -.12], TINTE_OK = 2;
const S0 = { rueck: false, unterlage: false, schluessel: false, steckt: false, feder: 0, versiegelt: false, tpos: 0, muster: false, probe: false, nocken: [0, 0, 0, 0], lade: false, ueber: 0 };

const HINWEISE = {
  rueck: ['Hinten am Automaten ist eine Tür.', 'Heute hat sie sich verzogen. 1889 ging sie leicht.', 'Zeitrad ganz nach oben (1889), dann die Rückwand antippen – die Kamera dreht dorthin, der Ring zeigt sie. Klemmt sie noch, steht das Rad nicht weit genug oben.'],
  schluessel: ['Der Automat braucht einen Aufzugsschlüssel.', 'Unter der Lederunterlage liegt heute etwas.', 'Zeitrad nach unten, Unterlage antippen, dann den Schlüssel nehmen.'],
  aufziehen: ['Rechts am Pult ist ein Schlüsselloch.', 'Schlüssel unten wählen, dann das Loch rechts antippen. Danach aufziehen.', 'Schlüssel unten wählen, dann das Loch an der rechten Seite des Pults antippen (die Kamera dreht dorthin, der Ring zeigt es), dann den steckenden Schlüssel viermal antippen. Nicht weiter – Überdrehen merkt sich die Feder.'],
  tinte: ['Die Tinte heute ist zu Schorf eingetrocknet.', 'In 1889 steht das Tintenfass offen. Was Du drüben verschließt, bleibt verschlossen.', 'Zeitrad nach oben (1889), den Glasdeckel des Tintenfasses antippen.'],
  tpos: ['Die Feder muss die Tinte erreichen.', 'Heute sieht man auf dem Pult einen alten Tintenring. Dort stand das Fass.', 'Zeitrad nach unten. Tintenfass (oder den Glasdeckel darauf) antippen, bis es auf dem dunklen Ring steht (ganz links).'],
  muster: ['Ilse hat dem Automaten ein Wort aufgeschrieben.', 'Das Musterblatt rechts vorn: Jede Zeit zeigt nur eine Hälfte der Buchstaben.', 'Musterblatt antippen, Zeitrad in die Mitte: „LEBT“.'],
  probe: ['Was schreibt der Automat jetzt?', 'Aufziehen, dann den Hebel vorn rechts antippen. Achte auf die leuchtenden Fühlrollen hinten.', 'Hebel antippen – er schreibt, was die Rollen gegenüber der Marke lesen.'],
  nocken: ['Die Nockenscheiben bestimmen die Buchstaben.', 'Nur in 1889 lassen sie sich drehen. Geschrieben wird der Buchstabe gegenüber der Messingmarke – vier Schritte weiter.', 'In 1889 die Scheiben (von unten) so drehen, dass an der Marke S, K, G, X steht. Dann liest die Rolle L, E, B, T.'],
  schreiben: ['Alles ist eingestellt.', 'Er soll für Dich schreiben, nicht für damals. Lass ihn in der Gegenwart schreiben.', 'Zeitrad nach unten, Hebel vorn rechts antippen.'],
  uhr: ['Die Pultlade ist aufgesprungen.', 'Darin liegt etwas, das tickt.', 'Tippe die Taschenuhr an.'],
};
function offeneZiele(S) {
  const werk = !S.rueck ? 'rueck' : !S.schluessel ? 'schluessel' : S.feder < 4 ? 'aufziehen' : null;
  const tinte = !S.versiegelt ? 'tinte' : S.tpos !== TINTE_OK ? 'tpos' : null;
  const wort = !S.muster ? 'muster' : !S.probe ? 'probe' : wortAus(S) !== WORT ? 'nocken' : null;
  const finale = S.lade ? 'uhr' : (!werk && !tinte && !wort) ? 'schreiben' : null;
  return { werk, tinte, wort, finale };
}
const FADEN = n => /rueck|unterlage|schluessel|aufzug/i.test(n) ? 'werk' : /tinte|tfdeckel|fleck/i.test(n) ? 'tinte' : /muster|nocke|hebel|papier/i.test(n) ? 'wort' : /lade|uhr/i.test(n) ? 'finale' : null;

let T, rueck, unterlage, schluessel, schluesselLoch, tinte, tdeckel, tFlaeche, fleck, muster, nocken = [], rollen = [], lade, uhr, oarm, uarm, hand, kopf, papier, papierCtx, papierTex, laeuft = false, schreibt = null;
const SH = new THREE.Vector3(), L1 = .3, L2 = .465;

function aufbauen(c) {
  T = c.teile; const S = c.S;
  { const o = T.M_hebel; if (o && o.geometry) {   // 12.12.: Hebel leichter zu treffen (unsichtbare Hülle für den Vorrang-Strahl)
    o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, gr = bb.getSize(new THREE.Vector3()), m = bb.getCenter(new THREE.Vector3());
    const h = new THREE.Mesh(new THREE.BoxGeometry(Math.max(gr.x, .05) * 1.6, Math.max(gr.y, .05) * 1.6, Math.max(gr.z, .05) * 1.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    h.position.copy(m); h.name = o.name; o.add(h); } }
  { const r = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .008, 24), c.messing()); r.rotation.z = Math.PI / 2; r.position.set(1.064, .62, -.15); r.name = 'E_aufzugloch'; c.scene.add(r);   // 13.12.: sichtbares Schlüsselloch rechts am Pult (Rosette) + große unsichtbare Trefferfläche
    const l = new THREE.Mesh(new THREE.BoxGeometry(.04, .01, .014), new THREE.MeshBasicMaterial({ color: 0x050403 })); l.position.y = -.003; l.name = 'E_aufzugloch'; r.add(l);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.06, .16, .16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); h.position.set(1.075, .62, -.15); h.name = 'E_aufzugloch'; c.scene.add(h); T.E_aufzugloch = h; }
  rueck = T.H_rueck; rueck.attach(T.M_rknopf);
  unterlage = new THREE.Group(); unterlage.position.copy(T.L_unterlage.position); c.scene.add(unterlage); unterlage.attach(T.L_unterlage); unterlage.attach(T.M_unterlage);
  // Tintenfass auf der Schiene: Schale, Glas, Tintenspiegel, Deckel wandern gemeinsam
  tinte = new THREE.Group(); tinte.position.copy(T.M_tinte.position); c.scene.add(tinte);
  for (const n of ['M_tinte', 'G_tfglas', 'M_tfdeckel']) tinte.attach(T[n]);
  tdeckel = T.M_tfdeckel;
  tFlaeche = new THREE.Mesh(new THREE.CircleGeometry(.058, 32), new THREE.MeshPhysicalMaterial({ color: 0x050308, roughness: .05, clearcoat: 1, clearcoatRoughness: .02 }));
  tFlaeche.rotation.x = -Math.PI / 2; tFlaeche.position.y = .06; tFlaeche.name = 'tinte'; tinte.add(tFlaeche);
  // Alter Tintenring auf dem Pult (nur heute sichtbar) an der richtigen Stelle
  fleck = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, map: canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 60, 128, 128, 120); r.addColorStop(0, 'rgba(10,6,20,0)'); r.addColorStop(.55, 'rgba(10,6,20,.55)'); r.addColorStop(.75, 'rgba(10,6,20,.8)'); r.addColorStop(1, 'rgba(10,6,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128 + Math.cos(i) * 110, 128 + Math.sin(i * 2) * 100, 6 + i * 2, 0, 7); g.fillStyle = 'rgba(10,6,20,.5)'; g.fill(); } }) }));
  fleck.rotation.x = -Math.PI / 2; fleck.position.set(TINTE_X[TINTE_OK], 1.0035, .15); fleck.name = 'fleck'; fleck.raycast = () => { }; c.scene.add(fleck);
  // Schlüssel unter der Unterlage (nur heute)
  schluessel = baueSchluessel(c); schluessel.position.set(-.42, 1.006, .05); schluessel.rotation.set(-Math.PI / 2, 0, .6); c.scene.add(schluessel);
  // Papier mit Schreibfläche (Canvas wird beschrieben)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; papierCtx = cv.getContext('2d'); papierTex = new THREE.CanvasTexture(cv); papierTex.colorSpace = THREE.SRGBColorSpace; papierLeeren();
  papier = new THREE.Mesh(new THREE.PlaneGeometry(.44, .275), new THREE.MeshPhysicalMaterial({ map: papierTex, roughness: .9, sheen: .3, sheenColor: 0xfff0d8, color: 0xb8ab94 }));
  papier.rotation.x = -Math.PI / 2; papier.position.set(-.4, 1.0145, .04); papier.name = 'papier'; papier.receiveShadow = true; c.scene.add(papier); unterlage.attach(papier);   // v2.5: Papier liegt auf der Unterlage und hebt sich mit ihr
  // Musterblatt rechts vorn
  muster = new THREE.Mesh(new THREE.PlaneGeometry(.26, .18), new THREE.MeshPhysicalMaterial({ roughness: .9, color: 0xa89878, map: canvasTex(512, 360, (g, w, h) => { g.fillStyle = '#e2d2ae'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(20, h / 2); for (let x = 20; x < w - 20; x += 12) g.lineTo(x, h / 2 + Math.sin(x) * 6); g.stroke(); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(90,60,20,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }) }));
  muster.rotation.set(-Math.PI / 2, 0, -.25); muster.position.set(.55, 1.003, .3); muster.name = 'muster'; c.scene.add(muster);
  // Nockenscheiben hinter der Rückwand + Fühlrollen (leuchten beim Lesen)
  for (let k = 0; k < 4; k++) { const n = baueNocke(c, k); n.position.set(0, .42 + k * .12, -.35); c.scene.add(n); nocken.push(n); n.rotation.y = S.nocken[k] * Math.PI / 4;
    const r = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xffa040, emissiveIntensity: 0, transparent: true, opacity: .9 })); r.position.set(0, .42 + k * .12, -.35 + .155); r.raycast = () => { }; c.scene.add(r); rollen.push(r); }
  // Arm: Schulter → Ellbogen → Hand (+ Schreibfeder), berechnete Gelenke
  oarm = new THREE.Group(); oarm.position.copy(T.S_oarm.position); SH.copy(oarm.position); c.scene.add(oarm); T.S_oarm.position.set(0, 0, 0); oarm.add(T.S_oarm);
  uarm = new THREE.Group(); uarm.position.set(0, -L1, 0); oarm.add(uarm); T.S_uarm.position.set(0, 0, 0); uarm.add(T.S_uarm);
  hand = new THREE.Group(); hand.position.set(0, -.3, 0); uarm.add(hand); T.K_hand.position.set(0, 0, 0); hand.add(T.K_hand);
  hand.add(baueFeder(c));
  for (const n of ['U_uarm', 'M_uarm']) if (T[n]) { T[n].position.set(0, 0, 0); uarm.add(T[n]); }
  kopf = new THREE.Group(); kopf.position.copy(T.K_kopf.position); c.scene.add(kopf);
  for (const n of ['K_kopf', 'W_haar', 'S_schleife', 'H_haar']) if (T[n]) { T[n].position.set(0, 0, 0); kopf.add(T[n]); }
  // v1.7: Porzellangesicht (KI-Vorlage k3_gesicht_front) planar von vorn projiziert; Hautoval weich in die Vertexbemalung überblendet
  { const km = T.K_kopf, g = km.geometry, P = g.attributes.position, C = g.attributes.color, S = 2.37e-4, uv = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      let px = 450 - z / S, py = 535 - (y - .137) / S;
      const dx = (px - 450) / 255, dy = (py - 615) / 375, d = Math.hypot(dx, dy);
      let w = Math.min(1, Math.max(0, (1 - d) / .32)); w = w * w * (3 - 2 * w); w *= Math.min(1, Math.max(0, (x - .02) / .03));   // nur Vorderseite
      if (x < .03) { const k = 1.6 / Math.max(.05, d); px = 450 + (px - 450) * k; py = 615 + (py - 615) * k; }   // Rückseite: radial ins weiße Außenfeld
      uv[i * 2] = Math.min(1, Math.max(0, px / 896)); uv[i * 2 + 1] = 1 - Math.min(1, Math.max(0, py / 1200));
      if (C) { let r = C.getX(i), gg = C.getY(i), b = C.getZ(i);
        if (y < .06) { const sh = (.62 + .3 * (1 - Math.exp(-(((y - .045) / .022) ** 2)))) * (.82 + .18 * Math.max(0, x / .04)); /* Schatten direkt unter dem Kinn */ r = .69 * sh; gg = .52 * sh; b = .43 * sh;   /* v2.0: Kinnfarbe aus der Fototextur abgetastet (linear) */ }   // v1.8: Hals im Porzellanton mit Schattierung (unter dem Kinn dunkler)
        C.setXYZ(i, r * (1 - w) + w, gg * (1 - w) + w, b * (1 - w) + w); } }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (C) C.needsUpdate = true;
    const tx = new THREE.TextureLoader().load('../assets/tex/ai/k3_gesicht.jpg'); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    km.material = km.material.clone(); km.material.map = tx; km.material.color.set(0xfff6ee); km.material.needsUpdate = true; }
  // Glasaugen: Iris mit Strahlen, Pupille, Lichtreflex unter Klarlack (beide Augen eine Zeichenoperation)
  { const t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h);
      const cx = w * .5, cy = h * .5, r = h * .21; const gr = g.createRadialGradient(cx, cy, r * .2, cx, cy, r); gr.addColorStop(0, '#20140a'); gr.addColorStop(.45, '#6a4628'); gr.addColorStop(.9, '#3a2412'); gr.addColorStop(1, '#140c06');   // braun wie Vorlage
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,160,110,.3)'; for (let i = 0; i < 40; i++) { const a = i / 40 * 7; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .36, cy + Math.sin(a) * r * .36); g.lineTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); g.stroke(); }
      g.fillStyle = '#05070a'; g.beginPath(); g.arc(cx, cy, r * .34, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(cx - r * .3, cy - r * .35, r * .12, 0, 7); g.fill(); });
    const geos = [-1, 1].map(s => { const x = new THREE.SphereGeometry(.0106, 24, 16); x.translate(.0585, .137, s * .03); /* v1.8: kleiner, tiefer in der Höhle */ return x; });
    const augen = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshPhysicalMaterial({ map: t, roughness: .25, clearcoat: 1, clearcoatRoughness: .02 })); augen.name = 'K_kopf'; kopf.add(augen); }
  // Oberlider (Biskuit) mit gemalter Wimpernkante: halb gesenkt → wacher, weicher Blick statt Puppenstarre
  { const t = canvasTex(64, 64, (g, w) => { g.fillStyle = '#f3e1d2'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a1608'; g.fillRect(0, w * .78, w, w * .22); });
    const geos = [-1, 1].map(s => { const x = new THREE.SphereGeometry(.0116, 20, 8, 0, Math.PI * 2, 0, Math.PI * .42); x.rotateZ(-.32); x.translate(.0585, .137, s * .03); return x; });
    const lid = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshPhysicalMaterial({ map: t, roughness: .5, sheen: .6, sheenColor: 0xffa890 })); lid.name = 'K_kopf'; kopf.add(lid); }
  armZiel(new THREE.Vector3(-.45, 1.06, .1));
  // Pultlade mit Ilses Taschenuhr
  lade = T.H_pultlade; lade.attach(T.M_plschild); uhr = baueUhr(c); uhr.position.set(0, -.045, -.22); lade.add(uhr);
  // Zustand
  if (S.rueck) rueck.rotation.y = -1.7;
  if (S.unterlage) unterlage.rotation.x = -.5;
  if (S.steckt) schluesselEinsetzen();
  tinte.position.x = TINTE_X[S.tpos];
  tdeckel.rotation.z = S.versiegelt ? 0 : 2.2;
  if (S.lade) lade.position.z += .3;
}
function baueSchluessel(c) {
  const g = new THREE.Group(), m = c.messing(0xf0d090, .35);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.03, .007, 8, 24), m); ring.position.y = .08; g.add(ring);
  const sch = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .07, 10), m); sch.position.y = .03; g.add(sch);
  const vk = new THREE.Mesh(new THREE.BoxGeometry(.014, .02, .014), m); vk.position.y = -.01; g.add(vk);
  g.traverse(o => { if (o.isMesh) { o.name = 'schluessel'; o.castShadow = true; } }); return g;
}
function schluesselEinsetzen() { schluessel.visible = true; schluessel.position.set(1.07, .62, -.15); schluessel.rotation.set(0, 0, -Math.PI / 2); schluesselLoch = true; }
function baueFeder(c) {   // Gänsekiel mit Stahlspitze; Spitze = Ende der Rechenkette (L2)
  const g = new THREE.Group(); const sp = new THREE.Mesh(new THREE.ConeGeometry(.005, .03, 8), c.stahl()); sp.position.y = -.15; sp.rotation.x = Math.PI; g.add(sp);
  const kiel = new THREE.Mesh(new THREE.CylinderGeometry(.003, .004, .2, 8), new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: .6 })); kiel.position.y = -.04; g.add(kiel);
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.bezierCurveTo(.03, .03, .03, .12, .005, .16); fs.bezierCurveTo(-.01, .1, -.015, .04, 0, 0);
  const fahne = new THREE.Mesh(new THREE.ShapeGeometry(fs, 12), new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: .8, side: THREE.DoubleSide })); fahne.position.y = -.08; g.add(fahne);
  g.position.y = -.015; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function baueNocke(c, k) {
  const g = new THREE.Group(), sh = new THREE.Shape();
  for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = .128 + .012 * Math.sin(a * 3 + k * 1.3) + .006 * Math.sin(a * 8 + k); i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const h = new THREE.Path(); h.absarc(0, 0, .016, 0, Math.PI * 2, true); sh.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .018, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 8 }); geo.rotateX(-Math.PI / 2); geo.translate(0, -.009, 0);
  const m = new THREE.Mesh(geo, c.messing(0xe8cc90, .4)); m.name = 'nocke' + k; m.castShadow = true; g.add(m);
  const t = canvasTex(512, 512, (x, w) => { x.clearRect(0, 0, w, w); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 54px Georgia';
    NOCKEN[k].forEach((L, i) => { const f = i * Math.PI / 4; x.save(); x.translate(w / 2 + Math.sin(f) * w * .38, w / 2 - Math.cos(f) * w * .38); x.rotate(f + Math.PI); x.fillStyle = 'rgba(40,24,6,.9)'; x.fillText(L, 0, 0); x.restore(); });
    x.strokeStyle = 'rgba(40,24,6,.6)'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, w / 2, w * .3, 0, 7); x.stroke(); });
  const top = new THREE.Mesh(new THREE.CircleGeometry(.125, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); top.geometry.rotateX(-Math.PI / 2); top.position.y = .0115; top.name = 'nocke' + k; g.add(top);
  return g;
}
function baueUhr(c) {   // Ilses Taschenuhr (Sprungdeckel geschlossen) mit Kette
  const g = new THREE.Group(), m = c.messing(0xffe0a0, .25);
  const geh = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .03, 48), m); g.add(geh);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(.07, 32, 8, 0, Math.PI * 2, 0, .5), m); w.scale.y = .25; w.position.y = s * .015; if (s < 0) w.rotation.x = Math.PI; g.add(w); }
  const kr = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .02, 16), m); kr.rotation.z = Math.PI / 2; kr.position.x = .08; g.add(kr);
  const bg = new THREE.Mesh(new THREE.TorusGeometry(.018, .004, 8, 16), m); bg.position.x = .1; bg.rotation.x = Math.PI / 2; g.add(bg);
  for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.008, .002, 6, 10), m); r.position.set(.12 + i * .012, -.012, Math.sin(i * .6) * .03); r.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(r); }
  g.updateMatrixWorld(true); const geos = []; g.children.forEach(o => { const x = o.geometry.clone(); x.applyMatrix4(o.matrix); x.deleteAttribute('uv'); geos.push(x.index ? x.toNonIndexed() : x); });
  const u = new THREE.Group(), me = new THREE.Mesh(mergeGeometries(geos), m); me.name = 'uhr'; me.castShadow = true; u.add(me); return u;
}
// Zwei-Gelenk-Rechnung (Schulter fest): Federspitze an Punkt p
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0);
function armZiel(p) {
  const d = _a.copy(p).sub(SH); let dist = Math.min(d.length(), L1 + L2 - .001); d.setLength(dist);
  const cosA = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), A = Math.acos(THREE.MathUtils.clamp(cosA, -1, 1));
  const axis = _b.copy(d).cross(new THREE.Vector3(0, 0, 1)).normalize();   // Ellbogen nach oben/außen
  const e = d.clone().normalize().applyAxisAngle(axis, -A).multiplyScalar(L1);
  oarm.quaternion.setFromUnitVectors(DOWN, e.clone().normalize());
  const f = d.clone().sub(e).normalize().applyQuaternion(_q.copy(oarm.quaternion).invert());
  uarm.quaternion.setFromUnitVectors(DOWN, f);
}
function papierLeeren() { const g = papierCtx; const w = 1024, h = 640; g.fillStyle = '#ece0c4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(110,80,40,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = 'rgba(120,100,70,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(60, 420); g.lineTo(w - 60, 420); g.stroke(); papierTex.needsUpdate = true; }
// Papier-Koordinaten: x 0..1 (links→rechts), Weltpunkt auf dem Blatt
const papierPunkt = (u, v) => new THREE.Vector3(-.4 - .22 + u * .44, 1.02, .04 + (v - .5) * .275);

async function schreiben(c, wort, nass) {
  laeuft = true; c.musikDaempf = .3; c.musikStellen(); papierLeeren();
  // Tintenfass: Automat hebt den Deckel, taucht ein
  const tp = tinte.position.clone().add(new THREE.Vector3(0, .1, 0)); const reich = tp.distanceTo(SH) < L1 + L2 + .02;
  await c.tween(.6, t => tdeckel.rotation.z = (c.S.versiegelt ? 0 : 2.2) + t * (c.S.versiegelt ? 1.6 : 0));
  await armFahrt(c, tp, .8); c.ton('holz', .2, 2.2); await c.warte(.3);
  if (!reich) c.melde('Die Feder greift ins Leere neben dem Tintenfass.');
  const tinteDa = nass && reich;
  for (let i = 0; i < wort.length; i++) {
    const k = i; rollen[k].material.emissiveIntensity = 3; c.ton('ratsche', .25, 1.8 + k * .1);
    const u0 = .14 + i * .19; await armFahrt(c, papierPunkt(u0, .42), .5);
    c.ton('schreiben', .5, 1); schreibt = { u0, L: wort[i], t0: performance.now(), nass: tinteDa };
    await c.tween(1.3, t => { const p = papierPunkt(u0 + t * .14, .42 + Math.sin(t * 22) * .05); p.y += Math.abs(Math.sin(t * 22)) * .006; armZiel(p); buchstabe(u0, wort[i], t, tinteDa); }, x => x);
    schreibt = null; rollen[k].material.emissiveIntensity = 0;
  }
  await armFahrt(c, new THREE.Vector3(-.45, 1.1, .1), .7);
  await c.tween(.6, t => tdeckel.rotation.z = (c.S.versiegelt ? 1.6 * (1 - t) : 2.2));
  laeuft = false; c.musikDaempf = 1; c.musikStellen();
}
let armJetzt = new THREE.Vector3(-.45, 1.06, .1);
function armFahrt(c, ziel, d) { const p0 = armJetzt.clone(); return c.tween(d, t => { armJetzt.lerpVectors(p0, ziel, t); armJetzt.y += Math.sin(t * Math.PI) * .06; armZiel(armJetzt); }).then(() => armJetzt.copy(ziel)); }
function buchstabe(u0, L, t, nass) {   // Buchstabe wird mit dem Schreibfortschritt freigelegt (Schreibschrift)
  const g = papierCtx, x = u0 * 1024, w = 150;
  g.save(); g.beginPath(); g.rect(x - 10, 150, (w + 30) * t, 330); g.clip();
  g.font = 'italic 300px Georgia'; g.textBaseline = 'alphabetic'; g.fillStyle = nass ? 'rgba(18,10,30,.92)' : 'rgba(90,70,50,.25)'; g.fillText(L, x, 420); g.restore(); papierTex.needsUpdate = true;
}

async function handle(n, o, p, c) {
  const S = c.S;
  if (c.gewaehlt === 'schluessel' && !(n === 'M_aufzug' || n === 'E_aufzugloch' || (n === 'M_beschlag' && p.x > .98))) { c.ton('klopf', .2, 2); c.zeigeAuf('E_aufzugloch', 2.6, .95, .2); c.melde('Hier passt er nicht. Das Schlüsselloch sitzt an der rechten Seite des Pults – dort, wo der Ring leuchtet. Tippe es an.'); return; }   // 13.12.: Kamera dreht zur verdeckten rechten Seite   // 12.12.: Rückmeldung statt Stille
  if (n === 'H_rueck' || n === 'M_rknopf') {
    if (S.rueck) { c.ton('knarren', .2, 1.4); return; }
    if (!c.pastOK()) { c.ton('knarren', .4, 1.5); c.zucke(rueck, .004, 'x'); c.melde('Die Rückwand klemmt. Das Holz hat sich verzogen – heute geht sie nicht auf.'); return; }
    c.ton('knarren', 1, 1); await c.tween(1.9, t => rueck.rotation.y = -1.7 * t, c.schwer); S.rueck = true; c.schau([0, .65, -.3], 3.4, Math.PI, .35);
    c.geloest('rueck', 'Hinter der Rückwand: vier Nockenscheiben mit Buchstaben.'); return;
  }
  if (n === 'papier') n = 'M_unterlage';   // v2.5: Papier deckt die Unterlage ab, Tipp darauf meint die Unterlage
  if ((n === 'L_unterlage' || n === 'M_unterlage') && S.unterlage && !S.schluessel && c.S.zeit < .5) n = 'schluessel';   // v2.5: angehobene Unterlage verdeckt den Schlüssel nicht mehr
  if (n === 'L_unterlage' || n === 'M_unterlage') {
    if (S.unterlage) { await c.tween(.6, t => unterlage.rotation.x = -.5 * (1 - t)); S.unterlage = false; c.ton('holz', .3, 1.4); return; }
    c.ton('holz', .4, 1.2); await c.tween(.7, t => unterlage.rotation.x = -.5 * t, c.federn); S.unterlage = true;
    c.melde(c.S.zeit < .5 && !S.schluessel ? 'Darunter liegt ein kleiner Schlüssel.' : S.schluessel ? 'Nur Staub und ein Stück Löschpapier.' : 'Nur Staub und ein Stück Löschpapier. Was hier heute liegt, kam erst später dazu.'); return;
  }
  if (n === 'schluessel' && !S.schluessel) {
    if (!S.unterlage || c.S.zeit > .5) return;
    c.ton('schluessel', .7, 1.2); S.schluessel = true; S.inv.push('schluessel'); schluessel.visible = false; c.invZeigen(); c.geloest('schluessel', 'Ein Aufzugsschlüssel mit Vierkant.'); return;
  }
  if (n === 'M_aufzug' || n === 'E_aufzugloch' || (n === 'schluessel' && S.steckt) || (n === 'M_beschlag' && p.x > .98)) {
    if (!S.steckt) {
      if (c.gewaehlt !== 'schluessel') { c.ton('klopf', .3, 1.6); c.melde(S.schluessel ? 'Ein Schlüsselloch. Schlüssel unten wählen.' : 'Ein Schlüsselloch mit Vierkant.'); return; }
      S.inv = S.inv.filter(i => i !== 'schluessel'); c.gewaehlt = null; c.invZeigen(); S.steckt = true; schluesselEinsetzen(); c.ton('schluessel', 1, .9); c.geloest('einsetzen', 'Der Schlüssel sitzt im Loch. Tippe ihn an, um die Feder aufzuziehen.'); return;
    }
    if (S.feder >= 4) { if (S.ueber < 3) { S.ueber++; c.ueberdreht('K3 Schlüssel'); } c.ton('knarren', .7, .6); c.zucke(schluessel, .01, 'y'); c.melde('Die Feder knackt. Sie ist längst voll – zu weit gedreht.'); return; }
    c.ton('ratsche', .7, 1 + S.feder * .08); c.ton('ratsche', .5, 1.15 + S.feder * .08, .2);
    const r0 = schluessel.rotation.x; await c.tween(.6, t => schluessel.rotation.x = r0 + t * Math.PI); S.feder++;
    if (S.feder === 4) c.geloest('aufziehen', 'Die Feder ist voll. Im Inneren tickt es leise.'); else c.melde('Die Feder spannt sich (' + S.feder + ' von 4).'); return;
  }
  if (n === 'M_tfdeckel' && S.versiegelt && !c.pastOK()) n = 'tinte';   // v2.6: nach dem Versiegeln liegt der Deckel über der Tintenfläche – Tipp darauf verschiebt das Fass wie ein Tipp auf die Tinte
  if (n === 'M_tfdeckel' || ((n === 'tinte' || n === 'M_tinte') && !S.versiegelt && c.pastOK())) {
    if (S.versiegelt) { c.ton('klopf', .2, 2.2); return; }
    if (!c.pastOK()) { c.ton('klopf', .3, 2); c.melde('Heute ist die Tinte längst zu Schorf getrocknet.'); return; }
    c.ton('schloss', .5, 2); await c.tween(.6, t => tdeckel.rotation.z = 2.2 * (1 - t), c.federn); S.versiegelt = true;
    c.geloest('tinte', 'Der Glasdeckel sitzt. Unter ihm bleibt die Tinte flüssig – bis heute.'); return;
  }
  if (n === 'tinte' || n === 'M_tinte') {
    if (laeuft) return; S.tpos = (S.tpos + 1) % 3; c.ton('holz', .3, 1.8); const x0 = tinte.position.x;
    await c.tween(.5, t => tinte.position.x = x0 + (TINTE_X[S.tpos] - x0) * t, c.federn);
    if (S.tpos === TINTE_OK) c.geloest('tpos'); return;
  }
  if (n === 'muster') { c.blattAuf(MUSTER(false), MUSTER(true)); return; }
  if (n === 'M_hebel') {
    if (laeuft) return;
    c.ton('holz', .4, 1.6); const h = T.M_hebel; await c.tween(.3, t => h.rotation.z = -.5 * Math.sin(t * Math.PI));
    if (S.feder < 4) { c.ton('feder', .4, .6); c.melde(S.feder ? 'Der Arm zuckt und sinkt zurück. Zu wenig Kraft – die Feder ist erst zu ' + S.feder + ' von 4 gespannt.' : 'Nichts. Die Feder ist schlaff.' + (S.steckt ? ' Der Schlüssel rechts am Pult zieht sie auf.' : ' Rechts am Pult ist ein Schlüsselloch.')); return; }
    const heute = S.zeit < .5, nass = heute ? S.versiegelt : true, w = wortAus(S);
    c.schau([-.3, 1.15, .1], 2.4, -.25, .55);
    await schreiben(c, w, nass);
    if (!S.probe) { S.probe = true; c.geloest('probe', 'Er schreibt „' + w + '“. Hinten leuchten die Fühlrollen.'); }
    if (w !== WORT) return;
    if (!nass || S.tpos !== TINTE_OK) { c.melde(!nass ? 'Die Feder kratzt trocken über das Papier.' : 'Die Feder findet die Tinte nicht.'); return; }
    if (!heute) { c.melde('„LEBT“. In 1889 bleibt die Pultlade zu. Das Wort ist für später bestimmt.'); return; }
    await ladeAuf(c); return;
  }
  if (/^nocke/.test(n)) {
    const k = +n.slice(5);
    if (!S.rueck) return;
    if (!c.pastOK()) { c.ton('klopf', .3, 2); c.zucke(nocken[k], .003); c.melde('Die Scheiben sind heute verharzt.'); return; }
    S.nocken[k] = (S.nocken[k] + 1) % 8; c.ton('ratsche', .5, 1.4 + k * .1); const r0 = nocken[k].rotation.y;
    await c.tween(.3, t => nocken[k].rotation.y = r0 + Math.PI / 4 * t, c.federn);
    rollen[k].material.emissiveIntensity = 2.5; setTimeout(() => rollen[k].material.emissiveIntensity = 0, 500);
    c.melde('Scheibe ' + (k + 1) + ' von unten: Marke ' + NOCKEN[k][S.nocken[k]] + ' · Rolle liest ' + liest(S, k) + ' – zusammen: „' + wortAus(S) + '“', 15000);   // v2.5: ganzes Wort zeigen
    if (wortAus(S) === WORT) c.geloest('nocken'); return;
  }
  if (n === 'uhr' && S.lade) { c.ton('glocke_lang', .7); c.ende(ENDE); return; }
  if (n === 'K_kopf' || n === 'H_haar' || n === 'W_haar' || n === 'S_schleife') { c.ton('klopf', .2, 2.4); c.melde(S.zeit > .5 ? 'Frisch bemaltes Porzellan. Die Augen folgen Dir.' : 'Haarrisse im Porzellan. Ein Auge ist eingetrübt.'); return; }
  c.ton('klopf', .25, 1.4);
}
async function ladeAuf(c) {
  c.S.lade = true; c.speichern(); c.log('K3 Finale'); c.ton('schloss', .9, .8); c.schau([0, .55, .7], 3.2, 0, .35);
  await c.tween(1.1, t => lade.position.z = .55 + .3 * t, c.schwer); c.funkenStart(new THREE.Vector3(0, .5, .85));
  c.geloest('lade', 'Die Pultlade springt auf. Darin: eine Taschenuhr.');
}
const MUSTER = frisch => `<svg viewBox="0 0 400 200"><defs><clipPath id="o${frisch}"><rect x="0" y="0" width="400" height="${frisch ? 112 : 0}"/><rect x="0" y="${frisch ? 400 : 112}" width="400" height="200"/></clipPath></defs>
<text x="200" y="150" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="120" fill="#1d1206" clip-path="url(#o${frisch})">LEBT</text></svg>
${frisch ? 'Lass ihn das schreiben, wenn ich nicht mehr da bin.' : '… schreiben … nicht mehr …'}\n\n                                — Ilse`;
const ENDE = 'Vier Buchstaben, feucht glänzend: LEBT. Die Puppe hebt den Kopf, als lausche sie. Aus der Pultlade tickt es – Ilses Taschenuhr, die seit 1889 niemand aufgezogen hat. Und doch läuft sie.';

function schritt(dt, zt, v, c) {
  const S = c.S;
  schluessel.visible = S.steckt || (!S.schluessel && v < .5);
  fleck.material.opacity = 1 - THREE.MathUtils.smoothstep(v, .2, .6);
  const nass = v > .5 || S.versiegelt; tFlaeche.material.color.setHex(nass ? 0x050308 : 0x3a2a1c); tFlaeche.material.roughness = nass ? .05 : .95; tFlaeche.material.clearcoat = nass ? 1 : 0;
  tdeckel.rotation.z = laeuft ? tdeckel.rotation.z : (S.versiegelt ? 0 : 2.2);
  kopf.rotation.y = RM ? 0 : Math.sin(zt * .4) * .08 + (laeuft ? -.35 : 0); kopf.rotation.z = laeuft ? -.25 : Math.sin(zt * .3) * .03;
  if (!laeuft && !RM) { armJetzt.y = 1.06 + Math.sin(zt * .8) * .004; armZiel(armJetzt); }
}

kapitel({
  nr: 3, version: VERSION, aenderungen: AENDERUNGEN, speicher: 'uhrmacher_k3_v1', S0, glb: 'automat.glb', ladeText: 'lade Schreibautomat …',
  kulisse: { hdr: 'kulisse_kabinett', blur: .04, hell: .22, bild: 'kulisse_k3', bildHell: .42 }, teppich: [4.6, 3.4], kamera: { yaw: -.75, pitch: .14, dist: 4.4, ziel: [-.25, 1.15, 0], min: 1.6, max: 11 },
  licht: { ziel: [0, 1, 0], kontakt: [3, 2], boden: [8, 6, -3], innen: [[0, .6, -.3, .14, 1.1], [-.4, 1.5, .5, .05, 1.2]] },
  musik: 'musik_k3.m4a', toene: { schreiben: 'schreiben.wav' }, startMeldung: 'Wien, ein Automatenkabinett. Die Schreibpuppe hält die Feder seit 1889 still.',
  zeige: { rueck: ['H_rueck', 4, Math.PI - .4, .3], schluessel: ['L_unterlage', 3], aufziehen: ['E_aufzugloch', 2.6, .95, .2], tinte: ['M_tfdeckel', 3], tpos: ['fleck', 3], muster: ['muster', 3], probe: ['M_hebel', 3.2], nocken: ['nocke', 3], schreiben: ['M_hebel', 3.2], uhr: ['uhr', 3] }, hinweise: HINWEISE, offeneZiele, faden: FADEN, aufbauen, handle, schritt, weiter: 'k4.html', wichtig: c => [...(c.S.unterlage && !c.S.schluessel && schluessel.visible ? [schluessel] : []), ...(T.M_hebel ? [T.M_hebel] : []), ...(c.S.schluessel && !c.S.steckt && T.E_aufzugloch ? [T.E_aufzugloch] : [])],
  icons: { schluessel: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="16" cy="16" r="8"/><path d="M22 22l16 16M32 32l4-4M36 36l4-4"/></svg>' },
  bilanzExtra: () => { const n = +(localStorage.getItem('uhrmacher_ueberdreht') || 0); return n ? n + '× überdreht' : 'nie überdreht'; },
  blattGelesen: (z, c) => { const b = document.querySelector('#blatt'); b.querySelector('.alt').style.opacity = 1 - THREE.MathUtils.smoothstep(z, .55, .9); b.querySelector('.frisch').style.opacity = THREE.MathUtils.smoothstep(z, .1, .45);
    if (z > .3 && z < .7 && b.classList.contains('an') && !c.S.muster) { c.S.muster = true; c.geloest('muster', 'Zwischen den Zeiten: „LEBT“.'); } },
  probe: { NOCKEN, wortAus, get nocken() { return nocken; } },
});
