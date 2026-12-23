// Raum 1 „Kontor“: Rätsel 1.1 Schrank, 1.2 Kraxe, 1.3 Klinke, K2 Zwei Pendel, 1.4 Uhrenvergleich.
// Bauplan: staffel2/BAUPLAN-KONTOR.md. Jede Lösung hat eine Spur im Raum, Tipps in 3 Stufen.
import { inventar, lesen, karteOeffnen, karteSchliessen, karteOffen, el, tippZeigen, tippWeg, tippOffen } from './spiel.js';

export const ZIELE = ['schrank', 'kraxe', 'klinke', 'pendel', 'ring', 'bund'];
export const HINWEISE = {
  schrank: ['Im Kontor versperrt der große Ladenschrank das Pult. Sieh auf den Boden davor.', 'Die Schiene unter dem Schrank war 1889 noch blank. Was man 1889 bewegt, bleibt bis heute so.', 'Zeitrad auf 1889, den Ladenschrank antippen – er rollt nach rechts ans Regal. Zurück auf heute: der Weg zum Pult ist frei.'],
  kraxe: ['Die Kraxe hängt an der Wand gleich neben der Eingangstür – am Eingang stehend hinter Dir (umdrehen: wischen). Sie hängt schief, daneben steht eine Kiste mit Gewichten.', '1889 war die Kraxe beladen. Lies die Plomben an den kleinen Uhren – die Gewichte heute tragen dieselben Lot-Zahlen.', 'Heute an die Haken hängen (von der Mitte nach außen): links 4, 5, 2 Lot – rechts 3, 1 Lot. Dann hängt die Kraxe gerade und das Fach springt auf.'],
  klinke: ['Am rechten Regulator sitzt seitlich eine Messing-Fassung mit dem Zeichen der Sperrklinke. Eine Klinke kann nur ein Werk festhalten, das gerade läuft.', 'Die Klinke hält eine Stelle in der Zeit fest, in der sie gesetzt wird. Setz sie, während das Werk läuft – also 1889.', 'Zeitrad auf 1889, unten die Sperrklinke antippen, dann die Fassung am Regulator antippen. Zurück auf heute: Das Werk von 1889 läuft im offenen Gehäuse.'],
  pendel: ['Die beiden Regulatoren hängen am selben Wandbalken. Der Stich daneben erzählt von Huygens.', 'Der Balken muss nachgeben dürfen (Flügelschrauben), und beide Pendel müssen gleich lang sein (Reguliermutter).', 'Heute beide Flügelschrauben am Balken lösen, die Reguliermutter von Regulator II auf Marke III stellen – wie bei Regulator I. Dann kurz zusehen. (Regulator I muss laufen: Klinke 1889 gesetzt.)'],
  ring: ['Zwei Schriftstücke im Kontor nennen Minuten – eines je Zeit: das Kursbuch auf dem Pult und heute das weiße Emailleschild rechts neben den beiden Regulatoren.', 'Königsberg geht 29 Minuten vor Berlin (12.22 gegen 11.53). Berlin selbst wurde 1893 um 7 Minuten vorgestellt.', '29 − 7 = 22: Mit dem Stellschlüssel den Ortszeit-Ring am rechten Regulator 22 Minuten vorstellen und einrasten. Das Werk muss dabei laufen (Klinke in der Fassung, 1889 gesetzt) – sonst sitzt die Stellwelle fest.'],
  bund: ['Unter dem rechten Regulator ist eine Schublade aufgesprungen.', 'In der Schublade liegt etwas Klimperndes.', 'Den Schlüsselbund in der Schublade unter Regulator I antippen.']
};
const DINGE = {
  klinke: { name: 'Sperrklinke', kurz: 'Klinke', icon: 'klinke' },
  schluessel: { name: 'Stellschlüssel', kurz: 'Stellschl.', icon: 'schluessel' },
  bund: { name: 'Schlüsselbund', kurz: 'Bund', icon: 'bund' }
};
export const NOTIZ = {
  plan: { titel: 'Ladenplan (Anselm, 1889)', text: 'Der große Ladenschrank läuft auf der Bodenschiene. Im Frühjahr rollt er nach rechts ans Regal, im Herbst zurück vors Pult.' },
  regel: { titel: 'Zeitrad', text: 'Was 1889 verändert wird, ist heute auch verändert. Was man heute tut, bleibt in heute.' },
  spur: { titel: 'Schleifspur (heute)', text: 'Kratzer im Parkett, vom Ladenschrank nach rechts zum Regal. Heute sind die Rollen festgerostet.' },
  plomben: { titel: 'Kraxe 1889', text: 'Plomben an den Uhren, von der Mitte nach außen – links: 4, 5, 2 Lot · rechts: 3, 1 Lot · außen rechts die große Uhr (5 Lot), die heute noch hängt.' },
  zettel: { titel: 'Ilses Zettel (im Kraxenfach)', text: '„Halt fest, was laufen soll.“ – Auf dem Zettel ist dasselbe Sperrrad gezeichnet wie auf der Klinke.' },
  klinkeR: { titel: 'Sperrklinke', text: 'Eine Stelle mit Klinkenfassung bleibt in der Zeit, in der die Klinke gesetzt wurde. Es gibt nur eine Klinke.' },
  fassung: { titel: 'Fassung am Regulator', text: 'Seitlich am rechten Regulator: eine Messing-Fassung mit eingraviertem Sperrrad.' },
  kursbuch: { titel: 'Kursbuch 1889 (Pult)', text: 'Mittagszug: Berlin ab 11.53 (Berliner Zeit) – zur selben Zeit zeigt die Königsberger Uhr 12.22. Randnotiz Ilse: „Erst Berlin, dann der Rest.“' },
  schild: { titel: 'Emailleschild 1893 (heute)', text: '„Ab 1. April 1893 gilt im Reich die Mitteleuropäische Zeit. … Berliner Uhren 7 Minuten vor.“' },
  stich: { titel: 'Stich „Huygens 1665“', text: 'Zwei Pendeluhren am selben Balken schwingen nach einer Weile im Gegentakt – wenn der Balken nachgeben kann und die Pendel gleich lang sind.' },
  marke: { titel: 'Regulator I', text: 'Die Reguliermutter von Regulator I steht auf Marke III.' }
};

export async function kontorBauen(c) {
  const { THREE, gruppe, teile, U, k, melde, log, merken, ton, zeitig, materialien } = c;
  const mats = [];
  const HELL = .42;   // Live-Teile an die gebackene Hülle angleichen (Echtzeitlicht wäre sonst ~2–5× heller, Screenshot-Prüfung 09.12.)
  const M = (o, art) => { const m = new THREE.MeshStandardMaterial(o); m.color.multiplyScalar(HELL); m.envMapIntensity = (o.envMapIntensity ?? 1) * HELL; if (art) zeitig(m, art); materialien.push(m); mats.push(m); return m; };
  const messing = M({ color: 0x8a6a32, metalness: 1, roughness: .32 }), messingN = M({ color: 0x5e4a2a, metalness: 1, roughness: .55 }, 'neu');
  const stahl = M({ color: 0x15100c, metalness: .7, roughness: .3 }), blei = M({ color: 0x55575c, metalness: .8, roughness: .5 });
  const glas = (art) => M({ color: 0xffffff, metalness: 0, roughness: .05, transparent: true, opacity: .06, envMapIntensity: .08, depthWrite: false }, art);
  const heute = () => U.zeit.value >= .5;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // Standardwerte (Spielstand bleibt bei Updates)
  Object.assign(k, { schrank: 0, gew: {}, fach: 0, inv: [], wahl: null, klinke: null, schr: [0, 0], marke: 5, sync: 0, ring: 0, lade: 0, geloest: {}, notiz: ['plan', 'regel'], gelesen: {}, faden: null, ...k });

  // ---------- Hüllen-Gruppen mit Drehpunkt
  const piv = (tag, p) => { const g = new THREE.Group(); g.position.copy(p); gruppe.add(g); g.updateMatrixWorld(); (teile[tag] || []).forEach(m => g.attach(m)); return g; };
  const gSchrank = piv('schrank', V(0, 0, 0));
  const gKraxe = piv('kraxe', V(2.2, 2.3, 2.42));
  const gFach = new THREE.Group(); gFach.position.set(2.1, 1.225, 2.276);   // Scharnier unten: Deckel klappt nach vorn-unten, zeigt seine gebackene Vorderseite gKraxe.attach(gFach); gFach.updateMatrixWorld(); (teile.kraxefach || []).forEach(m => gFach.attach(m));
  const gTuer2 = piv('reg2tuer', V(-.6675, 0, -2.128));
  const gLade = piv('lade', V(0, 0, 0));

  // ---------- Schrift-Texturen (exakte Zahlen, deshalb prozedural)
  const tex = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; c.texturen.push(t); return t; };
  const bild = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  const [imgSchild, imgPapier, imgStich] = await Promise.all([bild('tex/schild_grund.jpg'), bild('tex/papier_grund.jpg'), bild('tex/stich_grund.jpg')]);   // Fotogrund von Gemini, Schrift exakt per Canvas
  const papierGrund = (g, w, h, gelb) => {
    if (imgPapier) { g.drawImage(imgPapier, 0, 0, w, h); if (!gelb) { g.fillStyle = 'rgba(255,248,225,.35)'; g.fillRect(0, 0, w, h); } else { g.fillStyle = 'rgba(120,80,20,.12)'; g.fillRect(0, 0, w, h); } return; }
    const gr = g.createRadialGradient(w / 2, h / 2, h * .1, w / 2, h / 2, h * .8); gr.addColorStop(0, gelb ? '#d9c391' : '#efe3c4'); gr.addColorStop(1, gelb ? '#a8884f' : '#d8c59a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(90,60,20,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  };
  const deckel = (t, b, h, pos, rot, art, opt = {}) => {
    const m = M({ map: t, transparent: true, roughness: opt.rau ?? .85, metalness: opt.met ?? 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false }, art);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(b, h), m); me.position.copy(pos); me.rotation.set(...rot, 'YXZ'); return me;
  };
  // Kursbuch (1889 frisch, heute vergilbt)
  const kursbuch = gelb => tex(512, 700, (g, w, h) => {
    papierGrund(g, w, h, gelb); g.fillStyle = '#2a1a0c'; g.textAlign = 'center';
    g.font = 'bold 30px Georgia'; g.fillText('Kursbuch der Ostbahn', w / 2, 60); g.font = 'italic 22px Georgia'; g.fillText('Winterfahrplan 1889/90', w / 2, 92);
    g.fillRect(40, 110, w - 80, 2); g.textAlign = 'left'; g.font = '22px Georgia';
    const z = [['Berlin Schles. Bhf.', 'ab', '11.53', 'Berl. Zeit'], ['Cüstrin', 'an', '1.38', ''], ['Dirschau', 'an', '7.12', ''], ['Königsberg i. Pr.', '', '', '']];
    z.forEach((r, i) => { const y = 160 + i * 44; g.fillText(r[0], 46, y); g.fillText(r[1], 290, y); g.fillText(r[2], 340, y); g.font = 'italic 16px Georgia'; g.fillText(r[3], 410, y); g.font = '22px Georgia'; });
    g.fillRect(40, 330, w - 80, 1);
    g.font = 'bold 22px Georgia'; g.fillText('Zur Beachtung:', 46, 372); g.font = '21px Georgia';
    ['Wenn der Mittagszug in Berlin um', '11.53 Uhr Berliner Zeit abfährt,', 'zeigt die Uhr in Königsberg', 'zur selben Zeit 12.22 Uhr Ortszeit.'].forEach((t, i) => g.fillText(t, 46, 408 + i * 32));
    g.save(); g.translate(300, 590); g.rotate(-.12); g.fillStyle = '#1d2c6b'; g.font = 'italic 30px "Snell Roundhand", "Apple Chancery", cursive'; g.fillText('Erst Berlin,', -40, 0); g.fillText('dann der Rest.  – I.', -10, 38); g.restore();
    if (gelb) { g.fillStyle = 'rgba(110,70,20,.18)'; g.beginPath(); g.ellipse(120, 640, 110, 50, .3, 0, 7); g.fill(); }
  });
  const kb0 = deckel(kursbuch(false), .205, .28, V(1.718, 1.0832, -1.17), [-Math.PI / 2, .12, 0], 'alt');
  const kb1 = deckel(kursbuch(true), .205, .28, V(1.718, 1.0834, -1.17), [-Math.PI / 2, .12, 0], 'neu');
  // Emailleschild 1893 (nur heute), oben rechts abgerissen
  const schildT = tex(640, 440, (g, w, h) => {
    if (imgSchild) g.drawImage(imgSchild, 0, 0, w, h); else { g.fillStyle = '#f2efe4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1e3a7a'; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32); }
    g.fillStyle = '#1e3a7a'; g.textAlign = 'center'; g.font = 'bold 34px Georgia'; g.fillText('BEKANNTMACHUNG', w / 2, 82);
    g.font = '27px Georgia'; g.fillText('Ab 1. April 1893 gilt im Reich die', w / 2, 140); g.fillText('Mitteleuropäische Zeit.', w / 2, 178);
    g.font = 'bold 36px Georgia'; g.fillText('Berliner Uhren 7 Minuten vor.', w / 2, 262);
    g.font = '24px Georgia'; g.fillText('Königsberger Uhren', w / 2, 330);
    // Riss + Rost: oberer Teil und rechte Hälfte unten unleserlich
    g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(0, 100); for (let x = 0; x <= w; x += 20) g.lineTo(x, 100 + Math.sin(x * .07) * 14 + (x % 60 ? 6 : -8)); g.lineTo(w, 0); g.lineTo(0, 0); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 16) g.lineTo(x, 96 + Math.sin(x * .07) * 14 + (x % 48 ? 4 : -10)); g.lineTo(w, 0); g.fill();
    g.beginPath(); g.moveTo(w * .3, h); for (let y = h; y > 290; y -= 12) g.lineTo(w * .3 + Math.sin(y) * 18 + (h - y) * .2, y); g.lineTo(w, 290); g.lineTo(w, h); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${120 + Math.random() * 60},${60 + Math.random() * 30},20,${Math.random() * .4})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 6, 0, 7); g.fill(); }
  });
  const schild = deckel(schildT, .42, .29, V(1.17, 1.52, -2.4825), [0, 0, 0], 'neu', { rau: .7 });   // matt: glänzend überstrahlte der Lichtreflex den Text
  // Huygens-Stich
  const stichT = tex(480, 620, (g, w, h) => {
    papierGrund(g, w, h, false);
    if (imgStich) { g.drawImage(imgStich, 0, imgStich.height * .02, imgStich.width, imgStich.height * .8, 20, 70, w - 40, 340); }
    else { g.strokeStyle = '#3a2814'; g.lineWidth = 2; for (const x of [130, 330]) { g.strokeRect(x - 40, 120, 80, 260); g.beginPath(); g.arc(x, 165, 28, 0, 7); g.stroke(); } g.fillStyle = '#5a3a1a'; g.fillRect(60, 96, 360, 16); }
    g.fillStyle = '#2a1a0c'; g.textAlign = 'center'; g.font = 'italic 24px Georgia'; g.fillText('Chr. Huygens · 1665', w / 2, 60);
    g.font = '19px Georgia';
    ['Zwei Uhren am selben Balken', 'schwingen nach einer Weile', 'im Gegentakt –', 'wenn der Balken nachgeben kann', 'und die Pendel gleich lang sind.'].forEach((t, i) => g.fillText(t, w / 2, 440 + i * 28));
    g.font = 'italic 20px "Snell Roundhand", "Apple Chancery", cursive'; g.fillText('„Das Haus soll mitschwingen.“ – A. K.', w / 2, 592);
  });
  const stich = deckel(stichT, .335, .43, V(-1.12, 1.78, -2.4655), [0, 0, 0], null);
  // Sperrrad-Zeichen
  const radZeichen = tex(128, 128, (g, w) => {
    g.fillStyle = '#00000000'; g.clearRect(0, 0, w, w); g.strokeStyle = '#2a1a08'; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i <= 12; i++) { const a = i / 12 * 6.283, a2 = (i + .7) / 12 * 6.283; g.lineTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34); g.lineTo(64 + Math.cos(a2) * 46, 64 + Math.sin(a2) * 46); }
    g.stroke(); g.beginPath(); g.moveTo(40, 14); g.lineTo(104, 4); g.lineTo(72, 28); g.stroke(); g.beginPath(); g.arc(64, 64, 8, 0, 7); g.stroke();
  });
  const fassZ = deckel(radZeichen, .06, .06, V(.6075, 1.25, -2.2), [0, Math.PI / 2, 0], null, { rau: .4 });
  // Schleifspur (heute) vom Schrank nach rechts
  const spurT = tex(512, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${200 + Math.random() * 40},${170 + Math.random() * 30},130,${.25 + Math.random() * .35})`; g.lineWidth = .6 + Math.random() * 1.6; const y = 8 + Math.random() * 48; g.beginPath(); g.moveTo(Math.random() * 40, y); g.bezierCurveTo(w * .3, y + (Math.random() - .5) * 8, w * .6, y + (Math.random() - .5) * 10, w - Math.random() * 60, y + (Math.random() - .5) * 12); g.stroke(); }
  });
  const spur = deckel(spurT, .95, .09, V(2.28, .0035, -.305), [-Math.PI / 2, 0, 0], 'neu', { rau: .6 });
  const schatten = deckel(tex(128, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), 1.15, .62, V(1.4, .016, -.5), [-Math.PI / 2, 0, 0], null);
  schatten.material.color.setScalar(1);
  gruppe.add(kb0, kb1, schild, stich, fassZ, spur, schatten);

  // ---------- Regulator I + II: Pendel, Zeiger, Ring, Glas
  const pendel = (x, art) => {
    const p = new THREE.Group(); p.position.set(x, 1.72, -2.215);
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .62, 8), art ? messingN : messing); stange.position.y = -.31;
    const linse = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .018, 40).rotateX(Math.PI / 2), art ? messingN : messing); linse.position.y = -.62;
    const skala = deckel(tex(64, 256, (g, w, h) => { g.fillStyle = '#c9a45a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a08'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; ['V', 'IV', 'III', 'II', 'I'].forEach((t, i) => { g.fillText(t, w / 2 + 6, 40 + i * 48); g.fillRect(4, 30 + i * 48, 10, 3); }); }), .026, .13, V(.012, -.46, .006), [0, 0, 0], art);
    const mutter = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .016, 6), art ? messingN : messing); mutter.position.y = -.5;
    p.add(stange, linse, skala, mutter); p.userData = { mutter, l: .62 }; gruppe.add(p); return p;
  };
  const p1 = pendel(.35, null), p2 = pendel(-.45, 'neu');
  const setzeMutter = (p, m) => { p.userData.mutter.position.y = -.513 + (m - 1) * .0245; };   // Marke I unten … V oben
  setzeMutter(p1, 3); setzeMutter(p2, k.marke);
  // Zeiger + Ring an Regulator I (Ortszeit), gravierte Punkte bei ¾ 4
  const dial = V(.35, 2.03, -2.133);
  const zStd = new THREE.Mesh(new THREE.BoxGeometry(.011, .1, .003).translate(0, .042, 0), stahl), zMin = new THREE.Mesh(new THREE.BoxGeometry(.007, .155, .003).translate(0, .066, 0), stahl);
  zStd.position.copy(dial).add(V(0, 0, .004)); zMin.position.copy(dial).add(V(0, 0, .007));
  const ringT = tex(512, 512, (g, w) => {
    g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2); g.fillStyle = '#b8924a';
    g.beginPath(); g.arc(0, 0, 250, 0, 7); g.arc(0, 0, 218, 0, 7, true); g.fill();
    g.fillStyle = '#2a1a08'; g.font = 'bold 20px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * 6.283); g.fillRect(-1, -248, 2, i % 5 ? 8 : 16); if (i % 10 === 0) { g.fillText(i ? '+' + i : '0', 0, -228 + 6); } g.restore(); }
    g.fillStyle = '#7a1010'; g.beginPath(); g.moveTo(0, -252); g.lineTo(-7, -238); g.lineTo(7, -238); g.fill();
  });
  const ring = deckel(ringT, .55, .55, dial.clone().add(V(0, 0, .002)), [0, 0, 0], null, { rau: .35, met: .6 });
  const punkte = deckel(tex(256, 256, (g, w) => {
    g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2);
    const dot = (a, r) => { g.fillStyle = '#7a5418'; g.beginPath(); g.arc(Math.sin(a) * r, -Math.cos(a) * r, 6, 0, 7); g.fill(); g.strokeStyle = '#f4d48a'; g.lineWidth = 2; g.stroke(); };
    dot(3.75 / 12 * 6.283, 128 * .52); dot(45 / 60 * 6.283, 128 * .8);
  }), .4, .4, dial.clone().add(V(0, 0, .0025)), [0, 0, 0], null, { rau: .5 });
  gruppe.add(zStd, zMin, ring, punkte);
  const zeigerSetzen = (off) => {
    const min = 23 + off, std = 3 + min / 60;
    zMin.rotation.z = -min / 60 * Math.PI * 2; zStd.rotation.z = -std / 12 * Math.PI * 2; ring.rotation.z = off / 60 * Math.PI * 2;
  };
  zeigerSetzen(k.ring);
  const glas1a = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.4), glas('alt')); glas1a.position.set(.35, 1.02, -2.128);
  const glas1n = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.4), glas('neu')); glas1n.position.set(.35 - .225, 1.02, -2.13 + .215); glas1n.rotation.y = Math.PI / 2;
  const glas2 = new THREE.Mesh(new THREE.PlaneGeometry(.4, 1.4), glas('neu')); glas2.position.set(.2175, 1.02, 0); gTuer2.add(glas2);
  gruppe.add(glas1a, glas1n);
  // Flügelschrauben
  const schraube = x => {
    const g = new THREE.Group(); g.position.set(x, 2.64, -2.352);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.012, .014, .02, 12).rotateX(Math.PI / 2), messing);
    const f = new THREE.Mesh(new THREE.BoxGeometry(.075, .018, .006), messing); f.position.z = .006; g.add(m, f); gruppe.add(g); return g;
  };
  const sch = [schraube(-.8), schraube(.7)];
  const schraubeSetzen = (i, los) => { sch[i].rotation.z = los ? Math.PI / 2 : 0; sch[i].position.z = -2.352 + (los ? .012 : 0); };
  schraubeSetzen(0, k.schr[0]); schraubeSetzen(1, k.schr[1]);
  // Sperrklinke (in der Fassung oder im Fach), Stellschlüssel (in Reg. II), Schlüsselbund (Schublade)
  const klinkeMesh = () => {
    const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(.012, .07, .014), messing); a.position.y = .03; a.rotation.z = .35;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .016, 14).rotateX(Math.PI / 2), messing); g.add(a, b); return g;
  };
  const klinkeF = klinkeMesh(); klinkeF.position.set(.618, 1.25, -2.2); klinkeF.rotation.y = Math.PI / 2; gruppe.add(klinkeF);
  const fachInnen = new THREE.Mesh(new THREE.PlaneGeometry(.2, .13), M({ color: 0x8a6238, roughness: .9, emissive: 0x5a3a1c, emissiveIntensity: .9 })); fachInnen.position.set(2.1, 1.3, 2.3); fachInnen.rotation.y = Math.PI; gruppe.add(fachInnen);   // Fach wurde zu gebacken -> Innenraum live
  const klinkeK = klinkeMesh(); klinkeK.position.set(2.13, 1.29, 2.262); klinkeK.rotation.y = Math.PI; gruppe.add(klinkeK);
  const zettel = deckel(tex(128, 96, (g, w, h) => { papierGrund(g, w, h); g.fillStyle = '#1d2c6b'; g.font = 'italic 17px "Snell Roundhand",cursive'; g.fillText('Halt fest,', 10, 36); g.fillText('was laufen soll.', 10, 62); }), .07, .052, V(2.06, 1.27, 2.266), [0, Math.PI, .1], 'neu');
  gruppe.add(zettel);
  const stellS = new THREE.Group(); { const a = new THREE.Mesh(new THREE.BoxGeometry(.016, .016, .05), messing), b = new THREE.Mesh(new THREE.BoxGeometry(.05, .008, .008), messing); a.position.z = -.02; stellS.add(a, b); }
  stellS.position.set(-.45, .45, -2.24); gruppe.add(stellS);
  const bund = new THREE.Group(); { const r = new THREE.Mesh(new THREE.TorusGeometry(.025, .003, 8, 24), messing); bund.add(r); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.008, .055, .003), messing); s.position.set(Math.sin(i - 1) * .03, -.04, 0); s.rotation.z = (i - 1) * .4; bund.add(s); } }
  bund.position.set(.35, .2, -2.03); bund.rotation.x = -1.3; gruppe.add(bund);

  // ---------- Kraxe: Gewichte, Plomben, Zeiger
  const HAKEN = { L1: -.09, L2: -.18, L3: -.27, R1: .09, R2: .18 };   // u (Spieler-rechts positiv); x = 2.2 - u
  const ARM = { L1: -1, L2: -2, L3: -3, R1: 1, R2: 2 };
  const LOTS = [1, 2, 3, 4, 5];
  const gewMat = M({ color: 0x9c7a3c, metalness: 1, roughness: .38 }, 'neu');
  const gewMatHell = M({ color: 0xd8b060, metalness: 1, roughness: .25, emissive: 0x6a4010, emissiveIntensity: .8 }, 'neu');
  const zahlTex = n => tex(64, 64, (g, w) => { g.fillStyle = '#9c7a3c'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a1a08'; g.font = 'bold 40px Georgia'; g.textAlign = 'center'; g.fillText(String(n), w / 2, 46); });
  const gewichte = {};
  for (const n of LOTS) {
    const r = .016 + n * .0022, h = .026 + n * .005, g = new THREE.Group();
    const kor = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 24), gewMat); kor.position.y = -h / 2 - .012;
    const oese = new THREE.Mesh(new THREE.TorusGeometry(.007, .0018, 6, 14), gewMat); oese.position.y = -.006;
    const z = deckel(zahlTex(n), r * 1.2, r * 1.2, V(0, -h / 2 - .012, -r - .0015), [0, Math.PI, 0], 'neu', { met: .9, rau: .4 });
    g.add(kor, oese, z); g.userData = { n, r, h, kor }; gewichte[n] = g;
  }
  const KISTE = { 1: [2.64, 2.13], 2: [2.72, 2.13], 3: [2.8, 2.13], 4: [2.67, 2.23], 5: [2.77, 2.23] };
  const plomben = [];
  for (const [hk, lot] of [['L1', 4], ['L2', 5], ['L3', 2], ['R1', 3], ['R2', 1]]) {
    const u = HAKEN[hk], r = .035 + lot * .006;
    const t = deckel(tex(96, 64, (g, w, h) => { papierGrund(g, w, h); g.fillStyle = '#2a1a0c'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText(lot + ' Lot', w / 2, 42); g.strokeStyle = '#555'; g.strokeRect(2, 2, w - 4, h - 4); }), .048, .032, V(2.2 - u, .9 - r * 2.6 - .03, 2.5 - .182), [0, Math.PI, 0], 'alt');
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .005, 12).rotateX(Math.PI / 2), blei); zeitig(pl.material, 'alt'); pl.position.set(2.2 - u, .9 - r * 2.6 - .008, 2.5 - .18);
    gKraxe.attach(t); gKraxe.attach(pl); plomben.push({ hk, lot, pos: () => t.getWorldPosition(new THREE.Vector3()) });
  }
  const zeigerK = new THREE.Mesh(new THREE.BoxGeometry(.006, .2, .003).translate(0, -.1, 0), stahl); zeigerK.position.set(2.2, .71, 2.452); gruppe.add(zeigerK);   // pendelt zur schweren Seite (Spieler-rechts = −x)
  const skalaT = deckel(tex(512, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#2a1a08'; g.font = 'italic 24px Georgia'; g.textAlign = 'left'; g.fillText('links schwer', 8, 40); g.textAlign = 'right'; g.fillText('rechts schwer', w - 8, 40); g.textAlign = 'center'; g.font = 'bold 22px Georgia'; g.fillText('▼', w / 2, 26); }), .44, .055, V(2.2, .455, 2.462), [0, Math.PI, 0], null, { rau: .4 });
  gruppe.add(skalaT);

  const drehmoment = () => { let m = 3 * 5; for (const [hk, n] of Object.entries(k.gew)) m += ARM[hk] * n; return m; };   // >0: rechts schwer
  const alleDran = () => Object.keys(k.gew).length === 5;
  const legeGewichte = () => {
    for (const n of LOTS) {
      const g = gewichte[n], hk = Object.keys(k.gew).find(h => k.gew[h] === n);
      if (hk) { gKraxe.add(g); g.position.set(2.2 - HAKEN[hk] - 2.2, .955 - 2.3 - .002, 2.5 - .155 - 2.42); }
      else { gruppe.add(g); const [x, z] = KISTE[n]; g.position.set(x, .552 + g.userData.h + .012 + (wahlG === n ? .06 : 0), z); }
      g.userData.kor.material = wahlG === n ? gewMatHell : gewMat;
    }
  };
  let wahlG = null; legeGewichte();

  // ---------- Zustände, Animationen
  let schrankX = k.schrank ? .8 : 0, schrankZiel = schrankX, wackel = 0, fachW = k.fach ? 1 : 0, tuer2W = k.sync ? 1 : 0, ladeW = k.lade ? 1 : 0;
  let kipp = 0, a2 = 0, ph2 = 0, stolper = 0, syncT = 0, letzteMeldung = '', meldT = 0, federT = -9;
  const halt = () => { U.halt.value.set(k.klinke ? 1 : 0, k.klinke === 'neu' ? 1 : 0, 0, 0); };
  halt();
  const werkLaeuft = () => (k.klinke ? k.klinke === 'alt' : !heute());
  const invZeigen = () => inventar(k.inv, DINGE, k.wahl, w => { if (w === 'bund') { melde('Schlüssel für die Telegrafenstube und die Werkstatt – die liegen oben im Haus, übers Treppenhaus.'); return; } k.wahl = w; invZeigen(); merken(); if (w) melde(DINGE[w].name + ' in der Hand – jetzt die passende Stelle antippen.'); });
  invZeigen();
  const geben = id => { if (!k.inv.includes(id)) k.inv.push(id); k.wahl = null; invZeigen(); ton('schluessel', 1, .5); if (!k.gelesen.invErkl) { k.gelesen.invErkl = 1; const erkl = () => { if (karteOffen()) return setTimeout(erkl, 400); lesen('Gefunden: ' + DINGE[id].name, ['Gefundene Dinge liegen unten in der Leiste.', 'Antippen = in die Hand nehmen (leuchtet). Dann die Stelle im Raum antippen, wo es hingehört. Nochmal antippen = weglegen.']); }; setTimeout(erkl, 900); } };
  const nehmen = id => { k.inv = k.inv.filter(i => i !== id); if (k.wahl === id) k.wahl = null; invZeigen(); };
  const notiz = id => { if (!k.notiz.includes(id)) { k.notiz.push(id); log('Notiz ' + id); } };
  const geloest = id => { if (!k.geloest[id]) { k.geloest[id] = Date.now(); log('Rätsel gelöst: ' + id); if (tippOffen() === id) tippWeg(); } };
  const faden = id => { k.faden = id; };

  function meldeEinmal(t) { if (t === letzteMeldung && performance.now() - meldT < 1500) return; letzteMeldung = t; meldT = performance.now(); melde(t); }   // nur 1,5 s Sperre: jeder Tipp braucht Rückmeldung (Blindtest 09.12.)

  // ---------- Bedienstellen (je Standpunkt sichtbar)
  function stellen() {
    const z = heute(), L = [];
    const s = (id, name, pos, r, an) => L.push({ id, name, pos, r, an });
    const schrankPos = [1.4 + schrankX, 1.1, -.29];
    s('schrank', 'Ladenschrank', schrankPos, .4, ['tuer', 'durchgang', 'uhrenwand', 'theke']);
    if (z && !k.gelesen.spur) s('spur', 'Kratzer im Parkett', [2.2, .02, -.3], .14, ['tuer', 'durchgang']);
    else if (z) s('spur', 'Kratzer', [2.25, .02, -.3], .12, ['tuer', 'durchgang']);
    s('kursbuch', 'Kursbuch', [1.718, 1.09, -1.17], .14, ['pult']);
    if (z) s('schild', 'Emailleschild', [1.17, 1.52, -2.48], .16, ['uhrenwand', 'regler']);
    s('stich', 'Stich', [-1.12, 1.78, -2.46], .18, ['uhrenwand', 'regler']);
    // Regulatoren
    s('fassung', k.klinke ? 'Sperrklinke' : 'Fassung', [.615, 1.25, -2.2], .06, ['regler']);
    s('werk', 'Regulator I', [.35, 1.5, -2.15], .14, ['regler']);
    s('stellwelle', 'Zifferblatt', [.35, 2.03, -2.13], .1, ['regler', 'uhrenwand']);
    s('schraube0', k.schr[0] ? 'Schraube (lose)' : 'Flügelschraube', [-.8, 2.64, -2.34], .06, ['regler']);
    s('schraube1', k.schr[1] ? 'Schraube (lose)' : 'Flügelschraube', [.7, 2.64, -2.34], .06, ['regler']);
    s('mutter1', 'Reguliermutter I', [.35, 1.25, -2.205], .05, ['regler']);
    if (z) s('mutter2', 'Reguliermutter II', [-.45, 1.25, -2.205], .05, ['regler']);
    if (z && k.sync && !k.inv.includes('schluessel') && !k.geloest.schluesselGenommen) s('stellschl', 'Stellschlüssel', [-.45, .45, -2.2], .07, ['regler']);
    if (k.lade && !k.geloest.bund) s('bund', 'Schlüsselbund', [.35, .22, -2.0], .08, ['regler', 'uhrenwand']);
    // Kraxe
    if (z) {
      // Haken und Gewichte über EINE Karte mit großen Knöpfen (Leitfaden P2/P4: keine 3-cm-Ziele, Knopf statt Zielen)
      if (!k.fach) {
        s('kiste', 'Gewichtskiste', [2.72, .62, 2.18], .2, ['kraxe']);
        const w = new THREE.Vector3(0, .93 - 2.3, 2.345 - 2.42); gKraxe.localToWorld(w);
        s('kraxe', 'Haken der Kraxe', [w.x, w.y, w.z], .22, ['kraxe']);
      }
      if (k.fach && !k.geloest.klinkeGenommen) s('fach', 'Fach', [2.1, 1.3, 2.3], .07, ['kraxe']);
    } else {
      { const w = new THREE.Vector3(0, .93 - 2.3, 2.345 - 2.42); gKraxe.localToWorld(w); s('plomben', 'Plomben an den Haken', [w.x, w.y, w.z], .22, ['kraxe']); }
    }
    s('skala', 'Skala', [2.2, .48, 2.45], .1, ['kraxe']);
    return L;
  }

  function tipp(id) {
    const z = heute(), w = k.wahl;
    if (id === 'sperrHinweis') { faden('schrank'); return; }
    // Gegenstand in der Hand an falscher Stelle
    if (w && !['fassung'].includes(id) && !(w === 'schluessel' && id === 'stellwelle')) { meldeEinmal(DINGE[w].name + ' passt hier nicht. Wieder in die Leiste gelegt.'); k.wahl = null; invZeigen(); merken(); return; }
    if (id === 'schrank') {
      faden('schrank');
      if (!z) {
        schrankZiel = k.schrank ? 0 : .8; k.schrank = k.schrank ? 0 : 1; ton('knarren', .8, .8); setTimeout(() => ton('holz', .7, .5), 900);
        melde(k.schrank ? 'Der Schrank rollt auf der blanken Schiene nach rechts ans Regal.' : 'Der Schrank rollt zurück vors Pult.');
        if (k.schrank) geloest('schrank');
      } else { wackel = 1; ton('holz', .5, .6); meldeEinmal(k.schrank ? 'Er steht seit 1889 am Regal. Die Rollen sind festgerostet.' : 'Der Schrank ruckelt nur. Die Rollen sind festgerostet.'); }
    } else if (id === 'spur') { k.gelesen.spur = 1; notiz('spur'); faden('schrank'); lesen('Kratzer im Parkett', [k.schrank ? 'Die Schleifspuren enden am Ladenschrank – er steht jetzt rechts am Regal.' : 'Lange Schleifspuren laufen vom Ladenschrank nach rechts, Richtung Regal. Jemand hat ihn dort entlanggezerrt – mit festgerosteten Rollen.']); }
    else if (id === 'kursbuch') { notiz('kursbuch'); faden('ring'); lesen('Kursbuch der Ostbahn 1889/90', ['Mittagszug: Berlin ab 11.53 Uhr (Berliner Zeit).', 'Zur selben Zeit zeigt die Uhr in Königsberg 12.22 Uhr Ortszeit.'], 'Randnotiz: „Erst Berlin, dann der Rest.“ – I.'); }
    else if (id === 'schild') { notiz('schild'); faden('ring'); lesen('Emailleschild von 1893', ['Oben und rechts abgerissen, Rost frisst die Schrift.', '„Ab 1. April 1893 gilt im Reich die Mitteleuropäische Zeit.“', 'Darunter, groß: „Berliner Uhren 7 Minuten vor.“']); }
    else if (id === 'stich') { notiz('stich'); faden('pendel'); lesen('Stich: Chr. Huygens, 1665', ['Zwei Pendeluhren hängen am selben Balken.', 'Nach einer Weile schwingen sie im Gegentakt – wenn der Balken nachgeben kann und die Pendel gleich lang sind.'], '„Das Haus soll mitschwingen.“ – A. K.'); }
    else if (id === 'fassung') {
      faden('klinke');
      if (k.klinke) { k.klinke = null; halt(); geben('klinke'); ton('ratsche', .8, .6); melde('Klinke abgenommen. Die Stelle folgt wieder dem Zeitrad.'); }
      else if (w === 'klinke') {
        k.klinke = z ? 'neu' : 'alt'; nehmen('klinke'); halt(); ton('ratsche', 1.1, .8); notiz('klinkeR');
        melde(z ? 'Die Klinke sitzt. Das verharzte Werk bleibt so stehen – heute.' : 'Die Klinke rastet ein. Das laufende Werk bleibt in 1889 – auch wenn Du die Zeit drehst.');
        if (!z) geloest('klinke');
      } else { notiz('fassung'); lesen('Fassung am Regulator', ['Eine Messing-Fassung an der Seite des Gehäuses. Eingraviert: ein Sperrrad mit Klinke.']); }
    } else if (id === 'werk') {
      faden(k.klinke === 'alt' ? 'pendel' : 'klinke');
      const offen = z, laeuft = werkLaeuft();
      if (!offen) meldeEinmal(laeuft ? 'Das Werk läuft. Die Glastür ist verschlossen.' : 'Das Werk steht – die Klinke hält es im verharzten Zustand von heute. Die Glastür ist verschlossen.');
      else if (!laeuft) { federT = performance.now(); ton('feder', 1.3, .5); meldeEinmal('Verharzt. Der Zeiger federt zurück.'); }
      else meldeEinmal('Das Werk von 1889 läuft im offenen Gehäuse von heute.');
    } else if (id === 'stellwelle') {
      faden('ring');
      if (!z) meldeEinmal('Die Glastür ist verschlossen.');
      else if (k.lade) meldeEinmal('Der Ring ist gestellt: 22 Minuten vor.');
      else if (!werkLaeuft()) { federT = performance.now(); ton('feder', 1.3, .5); meldeEinmal('Das Werk ist verharzt, die Stellwelle sitzt fest. Nur ein laufendes Werk lässt sich stellen: Die Sperrklinke muss 1889 in der Fassung sitzen.'); }
      else if (w !== 'schluessel' && !k.inv.includes('schluessel')) meldeEinmal('Die Stellwelle hat einen Vierkant. Dafür fehlt ein Schlüssel.');
      else { k.wahl = null; invZeigen(); ringKarte(); }
    } else if (id === 'schraube0' || id === 'schraube1') {
      faden('pendel'); const i = +id.slice(-1); k.schr[i] = k.schr[i] ? 0 : 1; schraubeSetzen(i, k.schr[i]); ton('ratsche', k.schr[i] ? .9 : 1.2, .6);
      melde(k.schr[i] ? 'Flügelschraube gelöst. Der Balken hat etwas Spiel.' : 'Flügelschraube festgezogen.');
    } else if (id === 'mutter1') { notiz('marke'); faden('pendel'); lesen('Reguliermutter von Regulator I', ['Die Mutter unter der Pendelstange steht auf Marke III.']); }
    else if (id === 'mutter2') { faden('pendel'); mutterKarte(); }
    else if (id === 'stellschl') { k.geloest.schluesselGenommen = 1; geben('schluessel'); melde('Ein Stellschlüssel mit Vierkant.'); }
    else if (id === 'bund') { k.geloest.bund = 1; geben('bund'); ende(); }
    else if ((id === 'kiste' || id === 'kraxe') && z) { faden('kraxe'); kraxeKarte(); }
    else if (id[0] === 'g' && z) { faden('kraxe'); const n = +id.slice(1); wahlG = wahlG === n ? null : n; legeGewichte(); ton('holz', 1.6, .3); if (wahlG) melde(n + ' Lot in der Hand – jetzt einen Haken antippen.'); }
    else if (id[0] === 'h' && z) {
      faden('kraxe'); const hk = id.slice(1);
      if (k.gew[hk] && wahlG) { const n = k.gew[hk]; k.gew[hk] = wahlG; wahlG = null; legeGewichte(); ton('schluessel', .7, .5); melde(n + ' Lot zurück in die Kiste.'); pruefeKraxe(); }
      else if (k.gew[hk]) { const n = k.gew[hk]; delete k.gew[hk]; wahlG = null; legeGewichte(); ton('holz', 1.3, .3); melde(n + ' Lot zurück in die Kiste.'); }
      else if (wahlG) { k.gew[hk] = wahlG; wahlG = null; legeGewichte(); ton('schluessel', .7, .5); pruefeKraxe(); }
      else meldeEinmal('Erst ein Gewicht aus der Kiste antippen.');
    } else if (id === 'plomben') { faden('kraxe'); for (const q of plomben) k.gelesen['pl' + q.hk] = 1; notiz('plomben');
      const ord = ['L3', 'L2', 'L1', 'R1', 'R2'].map(hk => plomben.find(q => q.hk === hk)).filter(Boolean);
      lesen('Plomben an der Kraxe (1889)', ['An jedem Haken hängt eine Bleiplombe mit einer Lot-Zahl – so war die Kraxe damals bestückt:', ord.map(q => (q.hk[0] === 'L' ? 'links ' : 'rechts ') + q.hk[1] + ': ' + q.lot + ' Lot').join(' · '), 'Steht jetzt im Notizbuch.']);
    } else if (id.startsWith('pl')) { faden('kraxe'); const p = plomben.find(q => 'pl' + q.hk === id); k.gelesen[id] = 1; const nGel = plomben.filter(q => k.gelesen['pl' + q.hk]).length; if (nGel === 5) notiz('plomben'); melde('Plombe an der Uhr (' + (p.hk[0] === 'L' ? 'links' : 'rechts') + ', ' + p.hk[1] + '. Haken von der Mitte): ' + p.lot + ' Lot' + (nGel === 5 ? ' – alle fünf stehen jetzt im Notizbuch.' : ' (' + nGel + ' von 5 gelesen)')); }
    else if (id === 'skala') { faden('kraxe'); const m = drehmoment(); meldeEinmal(!heute() ? 'Die Kraxe hängt 1889 genau waagerecht.' : m === 0 ? 'Die Kraxe hängt waagerecht.' : (m > 0 ? 'Rechts zu schwer' : 'Links zu schwer') + (Math.abs(m) > 6 ? ' – deutlich.' : ' – nur ein wenig.')); }
    else if (id === 'fach') { k.geloest.klinkeGenommen = 1; geben('klinke'); notiz('zettel'); notiz('klinkeR'); lesen('Im Fach der Kraxe', ['Eine Sperrklinke aus Messing – auf ihr ist ein Sperrrad eingraviert.', 'Darunter ein Zettel:'], '„Halt fest, was laufen soll.“'); }
    merken(); c.dirty();
  }

  function pruefeKraxe() {
    const m = drehmoment();
    if (m === 0 && alleDran()) { if (!k.fach) { k.fach = 1; geloest('kraxe'); ton('schublade', 1.2, .8); setTimeout(() => melde('Klack! Die Kraxe hängt gerade – ihr Fach springt auf.'), 600); } }
    else melde(m === 0 ? 'Waagerecht – aber in der Kiste liegt noch etwas.' : (m > 0 ? 'Die Kraxe kippt nach rechts.' : 'Die Kraxe kippt nach links.'));
  }

  // ---------- Detailkarten
  function kraxeKarte() {   // Haken oben, Kiste unten – alles große Knöpfe, Karte bleibt offen und zeigt den Kipp-Zustand
    const box = el('div', '');
    const bau = () => {
      box.textContent = '';
      const m = drehmoment(), voll = alleDran();
      box.append(el('p', '', m === 0 ? (voll ? 'Die Kraxe hängt waagerecht.' : 'Waagerecht – aber in der Kiste liegt noch etwas.') : 'Die Kraxe kippt nach ' + (m > 0 ? 'rechts' : 'links') + (Math.abs(m) > 6 ? ' – deutlich.' : ' – nur ein wenig.')));
      box.append(el('p', '', wahlG ? wahlG + ' Lot in der Hand – jetzt einen Haken wählen.' : 'Erst ein Gewicht aus der Kiste nehmen, dann einen Haken wählen. Belegter Haken = Gewicht zurück.'));
      const hz = el('div', 'knoepfe'); hz.style.cssText = 'display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px';
      for (const hk of ['L3', 'L2', 'L1', 'R1', 'R2']) {
        const b = el('button', '', (hk[0] === 'L' ? 'links ' : 'rechts ') + hk[1] + ': ' + (k.gew[hk] ? k.gew[hk] + ' Lot' : '–'));
        b.style.cssText = 'padding:8px 2px;font-size:12px;min-width:0;line-height:1.25'; b.setAttribute('aria-label', 'Haken ' + hk); b.onclick = () => { stellen_haken(hk); if (k.fach) { karteSchliessen(); c.dirty(); return; } bau(); }; hz.append(b);
      }
      box.append(el('p', '', 'Haken (von links nach rechts):'), hz);
      const frei = LOTS.filter(n => !Object.values(k.gew).includes(n));
      if (frei.length) {
        const kn = el('div', 'knoepfe'); kn.style.cssText = 'display:grid;grid-template-columns:repeat(' + LOTS.length + ',minmax(0,1fr));gap:4px';
        for (const n of LOTS) { const b = el('button', wahlG === n ? 'haupt' : '', n + ' Lot'); if (!frei.includes(n)) { b.disabled = true; b.style.opacity = .25; } b.onclick = () => { wahlG = wahlG === n ? null : n; legeGewichte(); ton('holz', 1.6, .3); c.dirty(); bau(); }; kn.append(b); }
        box.append(el('p', '', 'In der Kiste:'), kn);
      }
      const kn2 = el('div', 'knoepfe'), ok = el('button', 'haupt', 'Fertig – ansehen'); ok.onclick = () => { karteSchliessen(); c.dirty(); }; kn2.append(ok); box.append(kn2);
    };
    bau(); karteOeffnen('Kraxe', [box]);
  }
  function stellen_haken(hk) {
    if (k.gew[hk] && wahlG) { const n = k.gew[hk]; k.gew[hk] = wahlG; wahlG = null; legeGewichte(); ton('schluessel', .7, .5); pruefeKraxe(); melde(n + ' Lot zurück in die Kiste.'); }
    else if (k.gew[hk]) { const n = k.gew[hk]; delete k.gew[hk]; wahlG = null; legeGewichte(); ton('holz', 1.3, .3); melde(n + ' Lot zurück in die Kiste.'); }
    else if (wahlG) { k.gew[hk] = wahlG; wahlG = null; legeGewichte(); ton('schluessel', .7, .5); pruefeKraxe(); }
    else meldeEinmal('Erst ein Gewicht aus der Kiste nehmen.');
    merken(); c.dirty();
  }
  function kisteKarte() {   // große Nahansicht statt 8 cm kleiner Gewichte im Raum
    const frei = LOTS.filter(n => !Object.values(k.gew).includes(n));
    const kn = el('div', 'knoepfe');
    for (const n of frei) { const b = el('button', wahlG === n ? 'haupt' : '', n + ' Lot'); b.onclick = () => { wahlG = n; legeGewichte(); ton('holz', 1.6, .3); karteSchliessen(); melde(n + ' Lot in der Hand – jetzt einen Haken an der Kraxe antippen.'); c.dirty(); }; kn.append(b); }
    const kn2 = el('div', 'knoepfe'), weg = el('button', '', wahlG ? 'Zurücklegen' : 'Nichts nehmen');
    weg.onclick = () => { wahlG = null; legeGewichte(); karteSchliessen(); c.dirty(); }; kn2.append(weg);
    karteOeffnen('Gewichtskiste', ['Messinggewichte, auf jedem steht die Lot-Zahl. Eins nehmen, dann einen Haken an der Kraxe antippen.', kn, kn2]);
  }
  function mutterKarte() {
    const ROEM = ['I', 'II', 'III', 'IV', 'V'];
    const z = el('div', 'zeile'), w = el('span', '', ''), aktual = () => { w.textContent = 'Marke ' + ROEM[k.marke - 1]; setzeMutter(p2, k.marke); merken(); c.dirty(); };
    z.append(w); aktual();
    const kn = el('div', 'knoepfe'), runter = el('button', '', '▼ tiefer'), hoch = el('button', '', '▲ höher'), ok = el('button', 'haupt', 'Fertig');
    runter.onclick = () => { if (k.marke > 1) { k.marke--; ton('ratsche', 1.4, .3); aktual(); } };
    hoch.onclick = () => { if (k.marke < 5) { k.marke++; ton('ratsche', 1.4, .3); aktual(); } };
    ok.onclick = karteSchliessen; kn.append(runter, hoch); const kn2 = el('div', 'knoepfe'); kn2.append(ok);
    karteOeffnen('Reguliermutter – Regulator II', ['Die Mutter hebt oder senkt die Pendellinse. Marken I (unten) bis V (oben).', z, kn, kn2]);
  }
  function ringKarte() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-110 -110 220 220'); svg.setAttribute('class', 'scheibe');
    svg.innerHTML = `<defs><radialGradient id="zb"><stop offset="0" stop-color="#f6edd6"/><stop offset="1" stop-color="#d9c79f"/></radialGradient></defs>
      <circle r="106" fill="#6a4a1c"/><g id="rg"></g><circle r="78" fill="url(#zb)" stroke="#8a6a32" stroke-width="2"/>
      <g id="zf"></g><circle id="p1" r="4.5" fill="#7a5418" stroke="#f4d48a" stroke-width="1.4"/><circle id="p2" r="4.5" fill="#7a5418" stroke="#f4d48a" stroke-width="1.4"/>
      <line id="hs" stroke="#1a0d08" stroke-width="5" stroke-linecap="round"/><line id="hm" stroke="#1a0d08" stroke-width="3" stroke-linecap="round"/><circle r="5" fill="#8a6a32"/>`;
    const rg = svg.querySelector('#rg'), zf = svg.querySelector('#zf');
    let ringHtml = '<circle r="104" fill="#b8924a"/>';
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, l = i % 5 ? 4 : 9; ringHtml += `<line x1="${Math.sin(a) * 102}" y1="${-Math.cos(a) * 102}" x2="${Math.sin(a) * (102 - l)}" y2="${-Math.cos(a) * (102 - l)}" stroke="#2a1a08" stroke-width="1.2"/>`; if (i % 10 === 0) ringHtml += `<text x="${Math.sin(a) * 87}" y="${-Math.cos(a) * 87 + 4}" font-size="11" font-family="Georgia" text-anchor="middle" fill="#2a1a08">${i ? '+' + i : '0'}</text>`; }
    rg.innerHTML = ringHtml;
    let zfh = ''; for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; zfh += `<text x="${Math.sin(a) * 64}" y="${-Math.cos(a) * 64 + 6}" font-size="15" font-family="Georgia" text-anchor="middle" fill="#2a1a08">${['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i % 12]}</text>`; }
    zf.innerHTML = zfh;
    const pol = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
    const [a1x, a1y] = pol(3.75 / 12 * 6.283, 40), [a2x, a2y] = pol(45 / 60 * 6.283, 62);
    svg.querySelector('#p1').setAttribute('cx', a1x); svg.querySelector('#p1').setAttribute('cy', a1y);
    svg.querySelector('#p2').setAttribute('cx', a2x); svg.querySelector('#p2').setAttribute('cy', a2y);
    const anz = el('div', 'zeile');
    const zeichnen = () => {
      const min = 23 + k.ring, std = 3 + min / 60;
      const [mx, my] = pol(min / 60 * 6.283, 66), [sx, sy] = pol(std / 12 * 6.283, 44);
      const hm = svg.querySelector('#hm'), hs = svg.querySelector('#hs');
      hm.setAttribute('x1', 0); hm.setAttribute('y1', 0); hm.setAttribute('x2', mx); hm.setAttribute('y2', my);
      hs.setAttribute('x1', 0); hs.setAttribute('y1', 0); hs.setAttribute('x2', sx); hs.setAttribute('y2', sy);
      rg.setAttribute('transform', `rotate(${-k.ring * 6})`);
      anz.textContent = 'Ring: ' + (k.ring > 0 ? '+' : '') + k.ring + ' min'; zeigerSetzen(k.ring); c.dirty();
    };
    const dreh = d => { k.ring = Math.max(-59, Math.min(59, k.ring + d)); ton('tick', 1, .25); zeichnen(); merken(); };
    // Kreiswischen auf der Scheibe: 6° = 1 Minute
    let wa = null, rest = 0;
    const winkelVon = e => { const r = svg.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); };
    svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); wa = winkelVon(e); rest = 0; });
    svg.addEventListener('pointermove', e => { if (wa === null) return; const a = winkelVon(e); let d = a - wa; d = Math.atan2(Math.sin(d), Math.cos(d)); wa = a; rest += d * 180 / Math.PI / 6; const n = Math.trunc(rest); if (n) { rest -= n; dreh(n); } });
    const los = () => { wa = null; }; svg.addEventListener('pointerup', los); svg.addEventListener('pointercancel', los);
    const kn = el('div', 'knoepfe'), zur = el('button', '', '↺ zurück'), vor = el('button', '', 'vor ↻'), ein = el('button', 'haupt', 'Einrasten');
    zur.dataset.d = -1; vor.dataset.d = 1;
    zur.onclick = () => dreh(-1); vor.onclick = () => dreh(1);
    ein.onclick = () => {
      if (k.ring === 22) { karteSchliessen(); geloest('ring'); k.lade = 1; nehmen('schluessel'); ton('schloss', 1, .8); setTimeout(() => { ton('schublade', 1, .8); melde('Die Zeiger stehen genau über den Punkten. Klack – unter dem Regulator springt eine Schublade auf.'); }, 500); merken(); }
      else { const kk = document.querySelector('#karte'); kk.classList.remove('falsch'); void kk.offsetWidth; kk.classList.add('falsch'); ton('feder', .8, .5); anz.textContent = 'Ring: ' + (k.ring > 0 ? '+' : '') + k.ring + ' min – die Zeiger stehen neben den Punkten.'; }
    };
    kn.append(zur, vor); const kn2 = el('div', 'knoepfe'); kn2.append(ein);
    karteOeffnen('Ortszeit-Ring', ['Mit dem Stellschlüssel dreht sich der Ring – die Zeiger wandern mit. Auf der Scheibe im Kreis wischen oder die Knöpfe nutzen.', svg, anz, kn, kn2]);
    zeichnen();
  }
  function ende() {
    lesen('Kontor – die erste Uhr ist gestellt', ['Im Schlüsselbund: Schlüssel für die Telegrafenstube und die Werkstatt.', 'Regulator I zeigt jetzt Anselms Ortszeit – 22 Minuten vor der Zeit, die alle halten. Er läuft erst, wenn das Zeitsignal kommt.'], '„Vater wartet zur falschen Zeit.“ – I.');
    log('Kontor gelöst');
  }

  // ---------- Leben (jedes Bild)
  let tAlt = 0;
  function leben(jetzt) {
    const t = jetzt / 1000, dt = Math.min(.3, tAlt ? t - tAlt : 0); tAlt = t;   // .3: auch bei sehr niedriger Bildrate läuft die Logik in Echtzeit
    let bewegt = false;
    // Schrank
    if (Math.abs(schrankZiel - schrankX) > 1e-4) { schrankX += Math.sign(schrankZiel - schrankX) * Math.min(Math.abs(schrankZiel - schrankX), dt * .65); bewegt = true; }
    else schrankZiel = k.schrank ? .8 : 0, schrankX = schrankZiel;
    let wx = 0; if (wackel > 0) { wackel = Math.max(0, wackel - dt * 2.2); wx = Math.sin(t * 60) * .006 * wackel; bewegt = true; }
    gSchrank.position.x = schrankX + wx; schatten.position.x = 1.4 + schrankX + wx;
    // Kraxe: 1889 waagerecht, heute nach Drehmoment
    const ziel = heute() ? Math.max(-.14, Math.min(.14, drehmoment() * .012)) : 0;   // >0: +x (Spieler-links) hebt sich, rechts sinkt
    if (Math.abs(ziel - kipp) > 1e-4) { kipp += (ziel - kipp) * Math.min(1, dt * 3); bewegt = true; }
    gKraxe.rotation.z = kipp + Math.sin(t * 2.3) * .0015 * (heute() ? 1 : 0); zeigerK.rotation.z = -kipp * 2.5;
    const fz = k.fach && heute() ? 1 : 0; if (Math.abs(fachW - fz) > .001) { fachW += (fz - fachW) * Math.min(1, dt * 4); bewegt = true; }
    gFach.rotation.x = -fachW * 1.35; klinkeK.visible = !!k.fach && !k.geloest.klinkeGenommen && heute(); zettel.visible = !!k.fach && heute(); fachInnen.visible = fachW > .5;
    klinkeF.visible = !!k.klinke;
    // Regulator I
    const laeuft = werkLaeuft();
    const w1 = Math.sqrt(9.81 / .62), A1 = laeuft ? .07 : 0;
    p1.rotation.z = Math.sin(t * w1) * A1;
    const feder = Math.max(0, 1 - (jetzt - federT) / 700); zMin.rotation.z = -(23 + k.ring) / 60 * Math.PI * 2 - Math.sin(feder * Math.PI) * .12 * feder;
    // K2: Kopplung über den Balken
    const regII = heute(), lose = k.schr[0] && k.schr[1], gleich = k.marke === 3;
    let zielA = 0;
    if (regII && laeuft && lose && gleich) zielA = .07;
    if (regII && laeuft && lose && !gleich) { stolper += dt; zielA = .018 * Math.abs(Math.sin(stolper * .9)); }
    a2 += (zielA - a2) * Math.min(1, dt * (zielA > a2 ? .35 : .8));
    const w2 = Math.sqrt(9.81 / (.62 - (k.marke - 3) * .03));   // Mutter höher = Pendel kürzer = schneller
    if (lose && gleich && laeuft) ph2 += (t * w1 + Math.PI - ph2) * Math.min(1, dt * .5); else ph2 = t * w2;
    p2.rotation.z = (k.sync ? (regII && laeuft && lose && gleich ? .07 : a2) : a2) * Math.sin(ph2);
    if (k.sync && regII && laeuft && lose && gleich) p2.rotation.z = .07 * Math.sin(t * w1 + Math.PI);
    if (!k.sync && zielA === .07 && a2 > .06) { syncT += dt; if (syncT > 2.5) { k.sync = 1; geloest('pendel'); ton('glocke', 1.25, .7); melde('Gleichtakt! Die Pendel schwingen gegeneinander – und die Tür von Regulator II springt auf. Unten darin liegt ein Stellschlüssel.'); dispatchEvent(new CustomEvent('s2-stellen', { detail: 6000 })); merken(); } }
    else if (zielA !== .07) syncT = 0;
    if (regII && !laeuft && lose && !k.sync && performance.now() - meldT > 4000 && c.sp() === 'regler') meldeEinmal('Regulator I steht – nichts stößt den Balken an.');
    if (regII && laeuft && !k.sync && performance.now() - meldT > 4000 && c.sp() === 'regler') {
      if (lose && !gleich && a2 > .01) meldeEinmal('Pendel II zuckt mit – und stolpert. Die Takte passen nicht.');
      else if (!lose && gleich && !k.sync) meldeEinmal('Der Balken sitzt starr – nichts überträgt sich.');
      else if (zielA === .07 && !k.sync && a2 > .02) meldeEinmal('Pendel II schwingt an … die Pendel finden zueinander.');
    }
    const tz = k.sync ? 1 : 0; if (Math.abs(tuer2W - tz) > .001) { tuer2W += (tz - tuer2W) * Math.min(1, dt * 3); bewegt = true; }
    gTuer2.rotation.y = -tuer2W * 1.75;
    stellS.visible = !!k.sync && !k.geloest.schluesselGenommen && heute();
    const lz = k.lade ? 1 : 0; if (Math.abs(ladeW - lz) > .001) { ladeW += (lz - ladeW) * Math.min(1, dt * 3); bewegt = true; }
    gLade.position.z = ladeW * .22; bund.visible = !!k.lade && !k.geloest.bund; bund.position.z = -2.03 + ladeW * .2 - .2;
    if (k.lade) zeigerSetzen(22);
    return bewegt || A1 > 0 || a2 > .001 || feder > 0;
  }

  function sperre(spId) { return spId === 'pult' && !k.schrank ? 'Der Ladenschrank versperrt den Weg zum Pult. Er muss erst zur Seite – tippe den Schrank an. (Tipp-Knopf hilft.)' : null; }
  function offen() {
    const o = [];
    if (!k.schrank) o.push('schrank');
    if (!k.geloest.kraxe) o.push('kraxe');
    else if (!k.geloest.klinke || (k.klinke !== 'alt' && !k.lade)) o.push('klinke');
    else if (!k.geloest.pendel) o.push('pendel');
    else if (!k.geloest.ring) o.push('ring');
    else if (!k.geloest.bund) o.push('bund');
    return o;
  }
  function zeitGeaendert() { halt(); if (wahlG && !heute()) { wahlG = null; legeGewichte(); } }
  function dispose() { mats.length = 0; }
  // Startkarte mit Ziel und erster Aufgabe (Neuling-Befund 09.12.: das Spiel sagte nirgends, was man tun soll)
  if (!k.gelesen.ziel) {
    const warteStart = () => { if (document.querySelector('#einf.an') || !localStorage.getItem('ortszeit_einfuehrung_v1') || !document.querySelector('#titel.weg') || karteOffen()) return setTimeout(warteStart, 800); k.gelesen.ziel = 1; merken();
      const kn = el('div', 'knoepfe'), b = el('button', 'haupt', 'Los'); b.onclick = karteSchliessen; kn.append(b);
      karteOeffnen('Dein Ziel im Kontor', [el('p', '', 'Stelle die große Standuhr (Regulator I) auf die richtige Ortszeit. Dafür löst du fünf kleine Rätsel.'), el('p', '', 'Das Rad rechts wechselt die Zeit: antippen = 1889 ↔ heute. Was du 1889 veränderst, gilt auch heute.'), el('p', '', 'Fang an beim Ladenschrank – er leuchtet gleich auf. Wenn du nicht weiterkommst: Knopf „Tipp“ oben.'), kn],
        () => { faden('schrank'); dispatchEvent(new CustomEvent('s2-stellen', { detail: 5000 })); }); };
    setTimeout(warteStart, 1500);
  }
  return { stellen, tipp, leben, sperre, offen, zeitGeaendert, dispose, k, intern: { drehmoment, gewichte, p1, p2, gKraxe, gSchrank, HAKEN } };
}
