// Kapitel 2 „Der Spieluhren-Salon“ – Orchestrion: Ton-/Walzenrätsel. Jede Ton-Information ist auch sichtbar (Zinke schwingt + leuchtet, Stifte, Notenbild am Kammstock).
import { kapitel, THREE, mergeGeometries, canvasTex, RM } from './kern.js';

const VERSION = 'K2 v2.3';
const AENDERUNGEN = ['K2 v2.3 (18.12.2026): Die vier Tasten tragen sichtbare Ziffern 1–4; der Tipp zum Tastenschloss verlässt sich nicht mehr auf „von links“. Tipps zu den Walzenstiften erscheinen erst, wenn Ilses Notenblatt gelesen ist (bis dahin führt der Tipp zum nächsten offenen Ziel, dem Notenblatt). Wer die Tempo-Inschrift liest, nachdem „Andante“ schon eingestellt ist, bekommt jetzt die Rückmeldung „gelöst“.', 'K2 v2.2 (12.12.2026): Kurbel, Klinke, Starthebel, Tempo-Regler und Tasten lassen sich leichter treffen; jede Taste meldet, welche Zinke sie zupft und ob das Schloss einrastet; von weitem zoomt ein Tipp erst an die Tasten heran; Kurbel und Starthebel melden, wie weit die Feder gespannt ist; Bleigewicht und Stimmgabel leichter zu treffen; Tipps folgen dem Spielstand; die schiefe Zinke reagiert auch durch die Glasscheibe; der erste Tipp sagt, wo die Kurbel sitzt; in der Vergangenheit greift die Sperrklinke schon beim Antippen der Kurbel; der Lösungs-Tipp zeigt beim Tastenschloss jeweils die nächste Taste, ein Tipp knapp daneben zählt. Im Hochformat liegt nichts Wichtiges mehr unter dem Zeitrad. Der Lösungs-Tipp (3 von 3) fährt zum gesuchten Teil und markiert es mit einem Leuchtring.', 'K2 v2.1 (09.12.2026): Bedienung nach Spieldesign-Leitfaden: jeder Tipp zeigt einen Ring (auch ins Leere), kleine Teile lassen sich leichter treffen, Knöpfe mind. 44 px, Tipp-Knopf leuchtet schon nach 25 s Stillstand, dritter Tipp als „Lösung“ gekennzeichnet, Einführung verdeckt das Menü nicht mehr, Lade-Wächter statt ewigem „lade …“.', 'K2 v2.0 (08.12.2026): Bewegen ruhiger: Zoom gleitet zum Finger statt zu springen, nach dem Zoomen dreht der übrig gebliebene Finger nicht mehr ungewollt, Drehen herangezoomt feiner, kein Nachschwingen nach Stillhalten.', 'K2 v1.9 (07.12.2026): Hauptmenü-Knopf oben links, Zoom zielt auf die Finger, mit zwei Fingern verschieben; Tipp-Knopf beschriftet, Tipps bleiben stehen bis gelöst (antippen schließt). Spuren für verstimmte Zinke und Tastenschloss.', 'K2 v1.8 (07.12.2026): Zoom bleibt stehen (Safari-Seitenzoom gesperrt), Bewegungssteuerung per Neigen abgeschaltet.', 'K2 v1.7 (07.12.2026): KI-Texturen (Gemini: Nussbaum, Mahagoni-Tisch, Messing, Samt, Parkett, Teppich), Salon-Kulisse als Bild.', 'K2 v1.6 (07.12.2026): dunkler Grund unter dem Kamm, Leistung Walze/Deckel.', 'K2 v1.5 (07.12.2026): Kamm aus blankem Federstahl, weniger Schattenwerfer, iPhone schärfer.', 'K2 v1.4 (07.12.2026): Kleinteile ohne Echtzeitschatten (weniger Draw Calls), Auflösung bis 40 % auf dem iPhone.', 'K2 v1.3 (06.12.2026): Flacker-Prüfung, Auflösungsregelung ohne Pendeln.', 'K2 v1.2 (06.12.2026): Leistung: Tisch ohne Echtzeitschatten, kleine Teile werfen keinen Schatten; Hochformat mit engerem Bildwinkel.', 'K2 v1.1 (06.12.2026): Schnitzerei (Akanthus-Füllungen, Pilaster-Ranken, Eckschuhe), Deckel-Intarsie mit Lyra, feiner Stahlkamm (32 Zähne), Bohrraster auf der Walze, Salontisch mit kannelierten Beinen + Parkett, Kamera näher.', 'K2 v1.0 (06.12.2026): Kapitel 2 „Spieluhren-Salon“ spielbar: Orchestrion (Blender, AO-Bake), Walze mit setzbaren Stiften, Stahlkamm mit 8 schwingenden Zinken, Stimmgabel mit sichtbarer Schwebung, Tastenschloss, Tempo-Regler, Sperrklinke, Deckel, Notenblatt, Vogel im Geheimfach; Kulisse Ballsaal (Poly Haven, CC0), Musik Satie Gnossienne 3 (PD).'];

// Tonleiter des Kamms (C-Dur, 8 Zinken) – Kammtöne = echte Glockenaufnahme, per Abspielrate gestimmt
const HALB = [0, 2, 4, 5, 7, 9, 11, 12], BASIS = .62;
const rate = k => BASIS * Math.pow(2, HALB[k] / 12);
const MELODIE = [2, 4, 7, 5, 3, 1, 4, 0];          // Ilses Melodie: E G C' A F D G C
const VOGELRUF = [5, 2, 7, 3];                      // alte Spur in 1889: A E C' F
const TASTE_ZINKE = [2, 7, 3, 5];                   // Taste k zupft diese Zinke
const TASTEN_LOES = VOGELRUF.map(z => TASTE_ZINKE.indexOf(z));   // [3,0,1,2]
const BLEI_OK = 4, TEMPO_OK = 1, TEMPO = ['Largo', 'Andante', 'Presto'], TEMPO_DAUER = [1.0, .55, .28];
const ZX = k => -0.42 + k * 0.12;                   // x der Zinke k
const WALZE_R = .14, ALPHA = c => (-60 + c * 20) * Math.PI / 180, ALPHA_V = c => (110 + c * 20) * Math.PI / 180;

const S0 = { klinke: false, feder: 0, deckel: false, tempo: 2, tempoGelesen: false, vogelruf: false, tasten: [], lade: false, noten: false, blei: 1, stifte: [0, 0, 0, 0, 0, 0, 0, 0], fach: false, ueber: 0 };
const stifteOK = S => S.stifte.every((m, c) => m === (1 << MELODIE[c]));

const HINWEISE = {
  klinke: ['Rechts am Gehäuse sitzt eine Kurbel. Sie dreht leer zurück – etwas hält die Feder nicht.', 'Neben der Kurbel sitzt eine Sperrklinke. Heute ist sie abgebrochen – 1889 nicht.', 'Zeitrad nach oben (1889). Die Kurbel sitzt an der rechten Seite des Gehäuses – dorthin drehen (wischen). Dann die Kurbel (oder die kleine Klinke darüber) antippen – in 1889 rastet die Klinke ein und greift dann auch heute.'],
  aufziehen: ['Das Werk braucht Kraft.', 'Kurbel rechts drehen, bis der Zeiger am Federhaus (links in der Nische) voll anzeigt.', 'Viermal die Kurbel antippen. Nicht weiter – Überdrehen merkt sich die Feder.'],
  deckel: ['Unter dem Deckel steht etwas geschrieben.', 'Heute ist der Deckel verzogen. 1889 war er es nicht.', 'Zeitrad nach oben (1889), Deckel antippen. Er bleibt auch heute offen.'],
  tempo: ['Wie schnell soll die Walze laufen?', 'Unter dem Deckel steht eine Tempoangabe – lesbar nur 1889.', '1889: „Andante“. Den Regler rechts neben der Nische in die Mitte stellen (antippen, bis er senkrecht steht).'],
  probelauf: ['Die Walze in 1889 trägt noch eine alte, kurze Spur.', 'Aufziehen, Zeitrad auf 1889, dann den Starthebel links antippen. Achte auf die Zinken, die aufleuchten.', 'Der Vogelruf zupft vier Zinken: 6, 3, 8, 4 (von links gezählt). Starthebel in 1889.'],
  tasten: ['Die Schublade hat ein Tastenschloss.', 'Jede Taste zupft eine Zinke. Spiel den Vogelruf nach – Ton oder Leuchten der Zinke genügt.', 'Vogelruf = Zinken 6, 3, 8, 4 → Tasten 4, 1, 2, 3 (die Ziffer steht über jeder Taste; jeder Tipp meldet „Taste N zupft Zinke M“).'],
  noten: ['In der Schublade liegt ein Notenblatt.', 'Antippen und mit dem Zeitrad lesen: Die Tinte ist 1889 frisch.', 'Notenblatt antippen, Zeitrad nach oben.'],
  stimmen: ['Eine Zinke klingt schief.', 'Tippe die Stimmgabel an (sie liegt vorn rechts auf dem Samt): Die sechste Zinke schwingt mit und pulsiert (Schwebung). Je langsamer das Pulsieren, desto reiner. Das Bleigewicht lässt sich nur 1889 verschieben.', 'Zeitrad auf 1889, dann auf den Stahlkamm hinter der Glasscheibe tippen, wo der Leuchtring sitzt (sechste Zinke). Jedes Antippen schiebt das Bleigewicht eine Stellung weiter – bei Stellung 5 von 7 klingt sie rein.'],
  stifte: ['Ilses Melodie muss auf die Walze.', 'Die Notenköpfe am Kammstock zeigen, welche Zinke welcher Note gehört. Stifte setzen geht nur 1889; die unterste Reihe (Ziffer 1) spielt zuerst.', 'In 1889 auf die Walze tippen: Jede Reihe 1–8 (die unterste zuerst) bekommt einen Stift über dieser Zinke: 3, 5, 8, 6, 4, 2, 5, 1. Nochmal antippen nimmt den Stift wieder heraus.'],
  abspielen: ['Alles ist bereit.', 'Ilses Fach gibt es nur heute. Spiel ihre Melodie in der Gegenwart.', 'Zeitrad nach unten (heute), Starthebel antippen.'],
  vogel: ['Etwas ist aufgesprungen.', 'Rechts unten am Orchestrion.', 'Tippe den Vogel an.'],
};
function offeneZiele(S) {
  const werk = !S.klinke ? 'klinke' : S.feder < 4 ? 'aufziehen' : null;
  const deckel = !S.deckel ? 'deckel' : S.tempo !== TEMPO_OK ? 'tempo' : null;
  const kamm = S.lade ? (!S.noten ? 'noten' : S.blei !== BLEI_OK ? 'stimmen' : null) : S.vogelruf ? 'tasten' : werk ? null : 'probelauf';   // 12.12.: Tipps folgen dem Stand (Probelauf braucht erst das Werk; offene Lade überspringt Vogelruf)
  const walze = !stifteOK(S) && S.noten ? 'stifte' : null;   // 18.12.: Stifte-Tipps erst, wenn das Notenblatt gelesen ist (sonst nennen sie eine Melodie, die man noch nicht kennt)
  const finale = S.fach ? 'vogel' : (!werk && !deckel && !kamm && !walze) ? 'abspielen' : null;
  return { werk, deckel, kamm, walze, finale };
}
const FADEN = n => /kurbel|klinke|federhaus/i.test(n) ? 'werk' : /deckel|inschrift|regler/i.test(n) ? 'deckel' : /taste|lade|noten|blei|gabel|zinke|kamm/i.test(n) ? 'kamm' : /walze/i.test(n) ? 'walze' : /start|fach|vogel/i.test(n) ? 'finale' : null;

// ---------- Bewegliche Teile ----------
let T, deckel, lade, fach, fachDecke, kurbel, klinke, regler, start, walze, windfang, zinken = [], zinkMesh, blei, gabel, stiftMesh, vogel, nadel, inschrift = [], notenblatt, laeuft = false;
const schwing = Array.from({ length: 8 }, () => ({ a: 0, t: 0 })); let gabelA = 0, gabelT = 0;

function aufbauen(c) {
  T = c.teile; const S = c.S;
  // Deckel: Holz + Intarsie + Griff um das Scharnier
  deckel = new THREE.Group(); const dh = T.H_deckel; deckel.position.copy(dh.position); c.scene.add(deckel);
  for (const n of ['H_deckel', 'A_deckel', 'M_deckelgriff']) { const o = T[n]; o.position.sub(dh.position.clone()); deckel.add(o); }
  for (const n of ['H_deckel', 'A_deckel', 'M_deckelgriff']) { T[n].position.set(0, 0, 0); }
  // Intarsie auf dem Deckelfeld (Ahorn, Buchs, Ebenholz, Rosenholz; sandschattiert) – eine Zeichenoperation, mit Patina
  { const t = canvasTex(2048, 720, (g, w, h) => { intarsie(g, w, h); });
    const im = c.patina(new THREE.MeshPhysicalMaterial({ map: t, alphaTest: .5, roughness: .42, clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: .35 }), 'A');
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .56), im); m.rotation.x = -Math.PI / 2; m.position.set(0, .1062, .7); m.name = 'H_deckel'; m.receiveShadow = true; deckel.add(m); }
  // Inschrift unter dem Deckel: 1889 frische Vergoldung, heute abgerieben
  for (const teil of [0, 1]) {
    const t = canvasTex(1024, 256, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle';
      if (teil === 0) { g.fillStyle = '#e8c66e'; g.shadowColor = '#ffcf80'; g.shadowBlur = 10; g.font = 'italic 64px Georgia'; g.fillText('Für Ilse · Andante', w / 2, 90); g.font = 'italic 40px Georgia'; g.fillText('A. Korbach, Salon Königsberg 1889', w / 2, 180); }
      else { g.fillStyle = 'rgba(200,180,140,.55)'; g.font = 'italic 64px Georgia'; g.fillText('F  r  I    ·   n  a    e', w / 2, 90); g.font = 'italic 40px Georgia'; g.fillText('A.   o  b    ,     l  n     ig  b    1 8', w / 2, 180); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .375), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 }));
    m.rotation.x = Math.PI / 2; m.position.set(0, -.012 - teil * .001, .7); m.name = 'inschrift'; deckel.add(m); inschrift.push(m);
  }
  // Schublade (Front, Boden, Knopf) und Notenblatt darin
  lade = new THREE.Group(); lade.position.set(0, .32, .65); c.scene.add(lade);
  for (const n of ['H_lade', 'A_lade', 'M_lade']) lade.attach(T[n]);
  notenblatt = baueBlatt(); notenblatt.position.set(.05, -.07, -.26); notenblatt.rotation.y = .1; lade.add(notenblatt);
  // Geheimfach: nur heute sichtbar (1889 glatt furniert), Vogel darin
  fach = T.H_fach; if (T.M_fachschild) fach.attach(T.M_fachschild);
  fachDecke = new THREE.Mesh(new THREE.PlaneGeometry(.36, .22), c.MATS.H()); fachDecke.material.transparent = true; fachDecke.position.set(.975, .45, .667); fachDecke.name = 'fachdecke'; c.scene.add(fachDecke);
  vogel = baueVogel(c); vogel.position.set(0, -.07, -.2); vogel.scale.setScalar(.85); fach.add(vogel);
  kurbel = T.M_kurbel; klinke = T.M_klinke; regler = T.M_regler; start = T.M_start; walze = T.M_walze; windfang = T.E_windfang;
  [.13, .1, .07, .04].forEach((dx, k) => { const o = T['M_taste' + k]; if (o) { o.position.x += dx; o.scale.multiplyScalar(.8); o.material = o.material.clone(); o.material.aoMap = null; o.material.lightMap = null; o.material.needsUpdate = true; } });
  for (const o of [kurbel, klinke, start, regler, T.M_taste0, T.M_taste1, T.M_taste2, T.M_taste3]) if (o && o.geometry) {   // v2.2: unsichtbare, größere Trefferhülle (nur für den Vorrang-Strahl, kern übergeht Deckkraft 0)
    o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, gr = bb.getSize(new c.THREE.Vector3()), m = bb.getCenter(new c.THREE.Vector3());
    const h = new c.THREE.Mesh(new c.THREE.BoxGeometry(Math.max(gr.x, .05) * 1.5, Math.max(gr.y, .05) * 1.5, Math.max(gr.z, .05) * 1.5), new c.THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    h.position.copy(m); h.name = o.name; o.add(h); }
  // Kammzinken: je eine Gruppe mit Drehpunkt am Kammstock
  const zm = new THREE.MeshPhysicalMaterial({ color: 0x7d858e, metalness: .55, roughness: .28, envMapIntensity: .12, specularColor: 0xe8f0ff, specularIntensity: 1, clearcoat: .5, clearcoatRoughness: .12 });   // v1.5: blanker Federstahl, kühl (metalness < 1 → keine Zeitpatina-Tönung)
  // v1.4: alle 8 Zinken als ein InstancedMesh (1 statt 8 Zeichenoperationen); Gruppen bleiben als unsichtbare Drehpunkte
  const teile = [], L0 = .235;
  for (let j = 0; j < 4; j++) { const len = L0 - j * .0018, x = (j - 1.5) * .029;
    const geo = new THREE.BoxGeometry(.021, .006, len); geo.translate(x, 0, -len / 2); teile.push(geo);
    const kg = new THREE.BoxGeometry(.021, .009, .014); kg.translate(x, -.0015, -len + .007); teile.push(kg); }
  const steg = new THREE.BoxGeometry(.118, .007, .012); steg.translate(0, 0, -.006); teile.push(steg);
  zinkMesh = new THREE.InstancedMesh(mergeGeometries(teile.map(x => x.toNonIndexed())), zm, 8); zinkMesh.name = 'zinke'; zinkMesh.castShadow = true;
  zinkMesh.userData.namen = []; c.scene.add(zinkMesh);
  for (let k = 0; k < 8; k++) {
    const g = new THREE.Group(); g.position.set(ZX(k), .662, .565); g.userData.sz = (L0 - k * 4 * .0018) / L0; c.scene.add(g);
    zinken.push(g); zinkMesh.userData.namen.push('zinke' + k); zinkMesh.setColorAt(k, new THREE.Color(1, 1, 1));
  }
  zinkenSetzen(); zinkMesh.computeBoundingSphere();
  { const u = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .26), new THREE.MeshStandardMaterial({ color: 0x14110e, roughness: .9 })); u.rotation.x = -Math.PI / 2; u.position.set((ZX(0) + ZX(7)) / 2, .655, .44); u.userData.durch = true; c.scene.add(u); }   // v1.6: dunkler Grund unter den Zinken (keine roten Streifen)
  // Bleigewicht unter Zinke 6 (Index 5): Stellung 0–6 entlang der Zinke
  blei = new THREE.Mesh(new THREE.BoxGeometry(.05, .018, .03), new THREE.MeshStandardMaterial({ color: 0x3c3f45, roughness: .55, metalness: .5 })); blei.name = 'blei';
  blei.position.y = -.012; zinken[5].add(blei); bleiStellen(S.blei);
  // Notenbild am Kammstock: je Zinke ein kleines Liniensystem mit Notenkopf und Ziffer (Ton sichtbar)
  { const t = canvasTex(2048, 160, (g, w, h) => { g.fillStyle = '#c8a868'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,24,6,.85)'; g.fillStyle = 'rgba(40,24,6,.9)';
      for (let k = 0; k < 8; k++) { const cx = (ZX(k) + .58) / 1.16 * w; g.lineWidth = 2;
        for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(cx - 70, 30 + l * 18); g.lineTo(cx + 70, 30 + l * 18); g.stroke(); }
        const y = 30 + 4 * 18 - (HALB_POS[k]) * 9; g.beginPath(); g.ellipse(cx, y, 12, 9, -.35, 0, 7); g.fill();
        if (HALB_POS[k] < 0) { g.beginPath(); g.moveTo(cx - 20, 30 + 5 * 18); g.lineTo(cx + 20, 30 + 5 * 18); g.stroke(); }
        g.font = 'bold 34px Georgia'; g.textAlign = 'center'; g.fillText(String(k + 1), cx + 92, 70); } });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.14, .075), new THREE.MeshPhysicalMaterial({ map: t, metalness: .9, roughness: .45, color: 0xd8c8a8 })); pl.position.set(0, .6, .661); pl.name = 'kamm'; c.scene.add(pl); }
  // Stimmgabel (A) auf dem Samt
  gabel = new THREE.Group(); gabel.position.set(.4, .522, .47); gabel.rotation.set(0, -.4, 0); c.scene.add(gabel);
  { const st = new THREE.CylinderGeometry(.008, .008, .12, 10); st.rotateZ(Math.PI / 2); st.translate(-.1, 0, 0);
    const bo = new THREE.TorusGeometry(.025, .007, 8, 16, Math.PI); bo.rotateZ(Math.PI / 2); bo.translate(-.04, 0, 0);
    const zi = [-1, 1].map(s => { const z = new THREE.BoxGeometry(.18, .012, .012); z.translate(.05, 0, s * .025); return z; });
    const g = mergeGeometries([st, bo, ...zi].map(x => { x.deleteAttribute('uv'); return x.index ? x.toNonIndexed() : x; })); const me = new THREE.Mesh(g, c.stahl()); gabel.add(me); gabel.userData.mesh = me;
    gabel.traverse(o => { if (o.isMesh) { o.name = 'gabel'; o.castShadow = true; } }); }
  for (const [o, f] of [[blei, 2.4], [gabel.userData.mesh, 1.4]]) if (o && o.geometry) {   // 12.12.: Bleigewicht und Gabel leichter zu treffen
    o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, gr = bb.getSize(new THREE.Vector3()), m = bb.getCenter(new THREE.Vector3());
    const h = new THREE.Mesh(new THREE.BoxGeometry(Math.max(gr.x, .04) * f, Math.max(gr.y, .04) * f, Math.max(gr.z, .04) * f), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    h.position.copy(m); h.name = o.name; o.add(h); }
  // Federhaus-Anzeige vorn links auf dem Nischenboden
  { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#e9dcc0'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#2a1a08'; g.lineWidth = 6; g.stroke();
      g.lineWidth = 4; for (let i = 0; i <= 4; i++) { const a = (-135 + i * 67.5) * Math.PI / 180; g.beginPath(); g.moveTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.stroke(); }
      g.fillStyle = '#7a1a10'; g.beginPath(); g.arc(128, 128, 104, -Math.PI / 2 + .72, -Math.PI / 2 + 2.36); g.arc(128, 128, 112, -Math.PI / 2 + 2.36, -Math.PI / 2 + .72, true); g.fill();
      g.fillStyle = '#2a1a08'; g.font = 'italic 26px Georgia'; g.textAlign = 'center'; g.fillText('Feder', 128, 190); });
    const d = new THREE.Mesh(new THREE.CircleGeometry(.06, 32), new THREE.MeshPhysicalMaterial({ map: t, roughness: .35, clearcoat: .8 })); d.position.set(-.64, .58, .6); d.rotation.x = -.5; d.name = 'federhaus'; c.scene.add(d);
    const r = new THREE.Mesh(new THREE.TorusGeometry(.062, .006, 6, 32), c.messing()); r.position.copy(d.position); r.rotation.copy(d.rotation); r.name = 'federhaus'; c.scene.add(r);
    nadel = new THREE.Mesh(new THREE.BoxGeometry(.006, .05, .004), new THREE.MeshStandardMaterial({ color: 0x101826, metalness: .8, roughness: .3 })); nadel.geometry.translate(0, .022, 0);
    const np = new THREE.Group(); np.position.copy(d.position); np.rotation.copy(d.rotation); np.translateZ(.004); np.add(nadel); c.scene.add(np); }
  // Walze: Lochraster mit Spaltenziffern (sichtbar, wo Stifte hingehören) + Stifte als InstancedMesh (eine Zeichenoperation)
  { const t = canvasTex(2048, 1024, (g, w, h) => { g.clearRect(0, 0, w, h);
      // feines Bohrraster über die ganze Walze (32 Zahnspuren, 96 Teilungen) – leere Stiftlöcher, dazu Drehspuren
      for (let j = 0; j < 32; j++) { const v = (ZX(j >> 2) + ((j & 3) - 1.5) * .029 + .55) / 1.1, y = (1 - v) * h; g.fillStyle = 'rgba(40,26,8,.10)'; g.fillRect(0, y - .5, w, 1);
        for (let a = 0; a < 96; a++) { g.fillStyle = 'rgba(30,18,6,.38)'; g.beginPath(); g.arc((a + (j % 2) * .5) / 96 * w, y, 1.6, 0, 7); g.fill(); } }
      g.scale(2, 2); w /= 2; h /= 2;
      for (let cI = 0; cI < 8; cI++) { const u = ((-ALPHA(cI) / (2 * Math.PI)) % 1 + 1) % 1, x = u * w;
        for (let k = 0; k < 8; k++) { const v = (ZX(k) + .55) / 1.1, y = (1 - v) * h; g.fillStyle = 'rgba(30,18,6,.75)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(30,18,6,.9)'; g.font = 'bold 22px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(cI + 1), x, (1 - (-.52 + .55) / 1.1) * h); } });
    const ov = new THREE.Mesh(new THREE.CylinderGeometry(WALZE_R + .0012, WALZE_R + .0012, 1.1, 96, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    ov.geometry.rotateZ(-Math.PI / 2); ov.name = 'M_walze'; walze.add(ov);
    const sg = new THREE.CylinderGeometry(.006, .007, .03, 8); sg.translate(0, WALZE_R + .012, 0);
    stiftMesh = new THREE.InstancedMesh(sg, c.messing(0xfff0c0, .3), 8 * 8 + 4); stiftMesh.name = 'M_walze'; stiftMesh.castShadow = false; walze.add(stiftMesh); }
  stifteZeigen(c);
  // Beschriftung von Regler und Starthebel (graviert)
  const schild = (txt, x, y, w, h) => { const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = '#b8955a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1a06'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic ${Math.round(H * (W === H ? .7 : .28))}px Georgia`;
      if (Array.isArray(txt)) txt.forEach((s, i) => { g.save(); g.translate(W / 2, H * .95); g.rotate((i - 1) * .55); g.fillText(s, 0, -H * .62); g.restore(); }); else g.fillText(txt, W / 2, H * (W === H ? .52 : .25)); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: t, metalness: .9, roughness: .45, color: 0xd8c8a8 })); m.position.set(x, y, .6635); c.scene.add(m); };
  schild(['Largo', 'Andante', 'Presto'], .975, .9, .25, .15); schild('Spiel', -.975, .9, .19, .15);
  for (let k = 0; k < 4; k++) { const o = T['M_taste' + k]; if (!o) continue; const p = o.getWorldPosition(new c.THREE.Vector3()); schild(String(k + 1), p.x, p.y + .062, .036, .036); }   // v2.3: Ziffer über jeder Taste (Tipp nennt die Nummern)   // 13.12.: Taste 1 steckte in der Säule → vier Tasten enger, alle sichtbar
  // Gespeicherten Zustand anwenden
  if (S.deckel) deckel.rotation.x = -1.75;
  if (S.lade) lade.position.z += .4;
  vogel.visible = !!S.fach;   // v1.4: verborgen, solange das Geheimfach zu ist (spart Draw Calls)
  if (S.fach) { fach.position.z += .3; vogel.position.y = .02; }
  if (S.klinke) klinke.rotation.x = 0; else klinke.rotation.x = .55;
  regler.rotation.z = (1 - S.tempo) * .45;
  if (S.noten) notenblatt.userData.gelesen = true;
}
function intarsie(g, w, h) {
  const holz = (c0, c1, x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; };
  const maser = (x, y, W, H, c, n = 60) => { g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.strokeStyle = c; for (let i = 0; i < n; i++) { g.lineWidth = .6 + Math.random() * 1.4; g.globalAlpha = .12 + Math.random() * .18; g.beginPath(); const yy = y + Math.random() * H; g.moveTo(x, yy); g.bezierCurveTo(x + W * .3, yy + (Math.random() - .5) * 18, x + W * .7, yy + (Math.random() - .5) * 18, x + W, yy + (Math.random() - .5) * 10); g.stroke(); } g.restore(); };
  const B = 34;   // Bandbreite
  // Rahmenband: Buchs mit Ebenholz-Adern, Querfurnier Rosenholz
  g.fillStyle = '#4a2416'; g.fillRect(0, 0, w, h); maser(0, 0, w, h, '#1c0c06', 140);
  g.clearRect(B * 2, B * 2, w - B * 4, h - B * 4);
  g.fillStyle = '#d9b77a'; for (const [x, y, W, H] of [[B * .5, B * .5, w - B, 6], [B * .5, h - B * .5 - 6, w - B, 6], [B * .5, B * .5, 6, h - B], [w - B * .5 - 6, B * .5, 6, h - B],
    [B * 1.5, B * 1.5, w - B * 3, 5], [B * 1.5, h - B * 1.5 - 5, w - B * 3, 5], [B * 1.5, B * 1.5, 5, h - B * 3], [w - B * 1.5 - 5, B * 1.5, 5, h - B * 3]]) g.fillRect(x, y, W, H);
  g.fillStyle = '#120806'; for (const [x, y, W, H] of [[B * .5 + 6, B * .5 + 6, w - B - 12, 2], [B * .5 + 6, h - B * .5 - 8, w - B - 12, 2], [B * .5 + 6, B * .5 + 6, 2, h - B - 12], [w - B * .5 - 8, B * .5 + 6, 2, h - B - 12]]) g.fillRect(x, y, W, H);
  // Eckfächer (Viertelfächer aus abwechselnd hellem/dunklem Furnier, sandschattiert)
  for (const [cx, cy, a0] of [[B * 2, B * 2, 0], [w - B * 2, B * 2, Math.PI / 2], [w - B * 2, h - B * 2, Math.PI], [B * 2, h - B * 2, Math.PI * 1.5]]) {
    for (let i = 0; i < 9; i++) { const a = a0 + i / 9 * Math.PI / 2, b = a0 + (i + 1) / 9 * Math.PI / 2;
      g.fillStyle = holz(i % 2 ? '#e2c48c' : '#c79a5c', '#6e4320', cx, cy, cx + Math.cos((a + b) / 2) * 150, cy + Math.sin((a + b) / 2) * 150);
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 150, a, b); g.closePath(); g.fill(); g.strokeStyle = '#1a0d06'; g.lineWidth = 1.5; g.stroke(); }
    g.strokeStyle = '#1a0d06'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 152, a0, a0 + Math.PI / 2); g.stroke(); }
  // Mitte: ovales Medaillon (Ahorn) mit Lyra, Lorbeer und Notenband
  const cx = w / 2, cy = h / 2, rx = 330, ry = 230;
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx + 16, ry + 16, 0, 0, 7); g.fillStyle = '#120806'; g.fill();
  g.beginPath(); g.ellipse(cx, cy, rx + 10, ry + 10, 0, 0, 7); g.fillStyle = '#d9b77a'; g.fill();
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = holz('#ead3a2', '#c9a46a', cx - rx, cy - ry, cx + rx, cy + ry); g.fill(); g.clip(); maser(cx - rx, cy - ry, rx * 2, ry * 2, '#8a6436', 90); g.restore();
  const blatt = (x, y, a, l, b) => { g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -b, 0, b); gr.addColorStop(0, '#4e5a2a'); gr.addColorStop(.5, '#8a8a46'); gr.addColorStop(1, '#3a4020'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -b, l, 0); g.quadraticCurveTo(l * .5, b, 0, 0); g.fill(); g.strokeStyle = 'rgba(20,14,6,.7)'; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); };
  for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) { const t = i / 10, a = Math.PI * (.62 + t * .62), x = cx + s * Math.cos(a) * -235, y = cy + Math.sin(a) * 160 + 30;
      blatt(x, y, s > 0 ? a + Math.PI * .5 : Math.PI * .5 - a, 46 - t * 14, 13); blatt(x, y, s > 0 ? a + Math.PI * 1.1 : -a - Math.PI * .1, 40 - t * 12, 11); } }
  // Lyra: zwei Hörner (Rosenholz, an den Rändern dunkel gebrannt), Joch, Saiten (Buchs)
  g.save(); g.translate(cx, cy + 10);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, 150); g.bezierCurveTo(s * 150, 110, s * 150, -40, s * 95, -120); g.bezierCurveTo(s * 80, -150, s * 120, -170, s * 135, -150);
    g.lineTo(s * 120, -140); g.bezierCurveTo(s * 110, -150, s * 95, -140, s * 108, -115); g.bezierCurveTo(s * 128, -40, s * 118, 95, s * 10, 128); g.closePath();
    const gr = g.createLinearGradient(s * 20, 0, s * 150, 0); gr.addColorStop(0, '#9a5a30'); gr.addColorStop(.7, '#6a3418'); gr.addColorStop(1, '#2a1208'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#140804'; g.lineWidth = 2.5; g.stroke(); }
  g.fillStyle = '#5a2c14'; g.fillRect(-120, -128, 240, 16); g.strokeRect(-120, -128, 240, 16);
  g.beginPath(); g.ellipse(0, 138, 46, 18, 0, 0, 7); g.fillStyle = '#3a1a0c'; g.fill(); g.stroke();
  g.strokeStyle = '#efe0bc'; g.lineWidth = 2.2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 13, -112); g.lineTo(i * 9, 124); g.stroke(); }
  g.restore();
  // Notenband unten
  g.save(); g.translate(cx, cy + 190); g.fillStyle = '#e9d6a8'; g.beginPath(); g.moveTo(-170, -10); g.quadraticCurveTo(0, 22, 170, -10); g.lineTo(170, 14); g.quadraticCurveTo(0, 46, -170, 14); g.closePath(); g.fill(); g.strokeStyle = '#140804'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#140804'; for (let i = 0; i < 9; i++) { const x = -140 + i * 35, y = 6 + Math.sin(i * 1.7) * 5 + (x * x) / 170 / 170 * 12; g.beginPath(); g.ellipse(x, y, 5, 3.5, -.4, 0, 7); g.fill(); g.fillRect(x + 4, y - 18, 1.5, 18); }
  g.restore();
}
const HALB_POS = [-2, -1, 0, 1, 2, 3, 4, 5];   // Position im Liniensystem (0 = unterste Linie E)
function bleiStellen(p) { blei.position.z = -.04 - p * .025; }
function stifteZeigen(c) {
  const S = c.S, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1); let n = 0;
  const setze = (k, a, sk = 1) => { e.set(Math.PI / 2 - a, 0, 0); q.setFromEuler(e); s.set(1, sk, 1); m.compose(new THREE.Vector3(ZX(k), 0, 0), q, s); stiftMesh.setMatrixAt(n++, m); };
  for (let cI = 0; cI < 8; cI++) for (let k = 0; k < 8; k++) if (S.stifte[cI] & (1 << k)) setze(k, ALPHA(cI));
  if (c.vz > .5) VOGELRUF.forEach((k, i) => setze(k, ALPHA_V(i)));
  stiftMesh.count = n; stiftMesh.instanceMatrix.needsUpdate = true; stiftMesh.computeBoundingSphere?.();
}
function baueBlatt() {
  const t = canvasTex(512, 360, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * .7); gr.addColorStop(0, '#e6d6b2'); gr.addColorStop(1, '#bfa576'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,40,15,.5)'; g.lineWidth = 1.5; for (let s = 0; s < 3; s++) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(30, 60 + s * 100 + l * 9); g.lineTo(w - 30, 60 + s * 100 + l * 9); g.stroke(); }
    for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(90,60,20,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  const geo = new THREE.BoxGeometry(.4, .002, .28, 16, 1, 12); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 18) * .002 + Math.max(0, p.getZ(i) - .08) * .05);
  geo.computeVertexNormals();
  const vorne = new THREE.MeshPhysicalMaterial({ map: t, roughness: .9, sheen: .3, sheenColor: 0xfff0d8, color: 0x9a8c76 }); const rand = new THREE.MeshStandardMaterial({ color: 0xa89878, roughness: .95 });
  const m = new THREE.Mesh(geo, [rand, rand, vorne, rand, rand, rand]); m.name = 'noten'; m.castShadow = false; return m;
}
function baueVogel(c) {   // Singvogel aus Messing auf gedrechseltem Sockel; Kopf, Schnabel und Flügel beweglich (feste Teile zusammengefasst, Federn graviert)
  const g = new THREE.Group(), m = c.messing(0xf4dca0, .35);
  m.bumpMap = canvasTex(256, 256, (x, w) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, w); x.strokeStyle = '#303030'; x.lineWidth = 2;
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 22 + (j % 2) * 11, j * 22, 12, .15 * Math.PI, .85 * Math.PI); x.stroke(); } }); m.bumpMap.colorSpace = THREE.NoColorSpace; m.bumpScale = 1.2;
  const L = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 24);
  const fest = (geo, px, py, pz, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Object3D(); o.position.set(px, py, pz); o.rotation.z = rz; o.scale.set(sx, sy, sz); o.updateMatrix(); const x = geo.index ? geo.toNonIndexed() : geo; x.applyMatrix4(o.matrix); return x; };
  const sockel = new THREE.Mesh(mergeGeometries([fest(L([[0, 0], [.06, 0], [.062, .01], [.045, .02], [.02, .03], [.012, .06], [0, .06]]), 0, 0, 0),
    fest(new THREE.SphereGeometry(.045, 20, 14), 0, .1, 0, 0, 1.5, 1, 1), fest(new THREE.BoxGeometry(.07, .006, .035), -.085, .115, 0, .4)]), m); g.add(sockel);
  const kopf = new THREE.Group(); kopf.position.set(.06, .135, 0); g.add(kopf);
  kopf.add(new THREE.Mesh(mergeGeometries([fest(new THREE.SphereGeometry(.028, 16, 12), 0, 0, 0), fest(new THREE.ConeGeometry(.008, .035, 8), .04, .004, 0, -Math.PI / 2)]), m));
  const su = new THREE.Mesh(new THREE.ConeGeometry(.008, .035, 8), m); su.rotation.z = -Math.PI / 2; su.position.set(.04, -.004, 0); kopf.add(su); g.userData.schnabel = su;
  kopf.add(new THREE.Mesh(mergeGeometries([-1, 1].map(s => fest(new THREE.SphereGeometry(.005, 8, 6), .016, .01, s * .022))), new THREE.MeshStandardMaterial({ color: 0x200505, roughness: .2 })));
  const fl = []; for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), m); f.scale.set(1.4, .35, .7); f.position.set(-.01, .11, s * .04); g.add(f); fl.push(f); }
  g.userData.kopf = kopf; g.userData.fluegel = fl;
  g.traverse(o => { if (o.isMesh) { o.name = 'vogel'; o.castShadow = true; } }); return g;
}

// ---------- Ton + sichtbares Zupfen ----------
function zupf(c, k, laut = .55, detune = 0) {
  const verstimmt = k === 5 && c.S.blei !== BLEI_OK && c.vz < .5 ? (c.S.blei - BLEI_OK) * .035 : 0;
  c.ton('glocke', laut, rate(k) * (1 + verstimmt + detune)); schwing[k].a = 1; schwing[k].t = performance.now();
}
async function walzeLaufen(c, heute) {
  if (laeuft) return; laeuft = true; c.musikDaempf = .25; c.musikStellen();
  const S = c.S, dauer = TEMPO_DAUER[S.tempo] * 18; const phi0 = 0; const gespielt = new Set();
  c.ton('feder', .5, .8);
  await c.tween(dauer, t => {
    const phi = phi0 + t * Math.PI * 2; walze.rotation.x = phi; windfang.rotation.y = t * 60 * (3 - S.tempo);
    for (let cI = 0; cI < 8; cI++) { const p = ALPHA(cI) + Math.PI / 2; if (phi >= p && !gespielt.has('i' + cI)) { gespielt.add('i' + cI); for (let k = 0; k < 8; k++) if (S.stifte[cI] & (1 << k)) zupf(c, k); } }
    if (!heute) VOGELRUF.forEach((k, i) => { const p = ALPHA_V(i) + Math.PI / 2; if (phi >= p && !gespielt.has('v' + i)) { gespielt.add('v' + i); zupf(c, k, .6); } });
  }, x => x);
  walze.rotation.x = 0; laeuft = false; c.musikDaempf = 1; c.musikStellen();
}

// ---------- Handlung ----------
async function handle(n, o, p, c) {
  const S = c.S;
  if (n === 'M_klinke') {
    if (S.klinke) { c.ton('klopf', .3, 1.8); return; }
    if (!c.pastOK()) { c.ton('klopf', .5, 1.2); c.zucke(klinke, .003); c.melde('Von der Sperrklinke ist heute nur ein Stumpf übrig.'); return; }
    c.ton('schloss', .6, 1.6); await c.tween(.4, t => klinke.rotation.x = .55 * (1 - t), c.federn); S.klinke = true;
    c.geloest('klinke', 'Die Klinke fällt ins Sperrrad. Sie hält – damals und heute. Jetzt kann die Kurbel die Feder spannen.'); return;
  }
  if (n === 'M_kurbel') {
    if (!S.klinke && c.pastOK()) return handle('M_klinke', klinke, p, c);   // 13.12.: 1889 rastet die Klinke beim Kurbeln selbst ein (die winzige Klinke war kaum zu treffen)
    if (!S.klinke) { c.ton('ratsche', .5, .7); await c.tween(.5, t => kurbel.rotation.x = -Math.sin(t * Math.PI) * 1.2); c.melde('Die Kurbel dreht sich – und schnurrt leer zurück. Neben ihr steckt nur der Stumpf einer Sperrklinke.'); return; }
    if (S.feder >= 4) {
      if (S.ueber < 3) { S.ueber++; c.ueberdreht('K2 Kurbel'); }
      c.ton('knarren', .7, .6); c.ton('ratsche', .7, .5); c.zucke(kurbel, .01, 'y'); await c.tween(.3, t => nadel.rotation.z = -(4.3 + Math.sin(t * 30) * .1));
      c.melde('Die Feder ächzt. Sie ist längst voll – zu weit gedreht.'); return;
    }
    c.ton('ratsche', .7, 1 + S.feder * .08); c.ton('ratsche', .5, 1.1 + S.feder * .08, .18);
    const r0 = kurbel.rotation.x; await c.tween(.6, t => kurbel.rotation.x = r0 - t * Math.PI * 2);
    S.feder++; if (S.feder === 4) c.geloest('aufziehen', 'Der Zeiger steht auf voll.'); else c.melde('Die Feder spannt sich (' + S.feder + ' von 4).'); return;
  }
  if (n === 'H_deckel' || n === 'A_deckel' || n === 'M_deckelgriff' || n === 'inschrift') {
    if (S.deckel) { c.melde(c.pastOK() ? 'Die Vergoldung ist frisch: „Für Ilse · Andante“.' : 'Die Schrift ist abgerieben.'); if (c.pastOK() && !S.tempoGelesen) { S.tempoGelesen = true; c.geloest('inschrift'); }
      if (c.pastOK() && S.tempo === TEMPO_OK && !S.geloest.includes('tempo')) c.geloest('tempo', 'Die Vergoldung ist frisch: „Für Ilse · Andante“. Der Regler steht schon auf Andante – das Tempo stimmt.');   // v2.3: Andante zufällig vorher eingestellt → Rückmeldung beim Lesen
      return; }
    if (!c.pastOK()) { c.ton('knarren', .4, 1.5); c.zucke(deckel, .004, 'y'); c.melde('Der Deckel hat sich verzogen.'); return; }
    c.ton('knarren', .9, 1.1); await c.tween(2, t => deckel.rotation.x = -1.75 * t, c.schwer); S.deckel = true; c.schau([0, 1.4, .1], 5.2, 0, .5);
    c.geloest('deckel', 'Der Deckel steht offen. Innen leuchtet eine Inschrift.'); return;
  }
  if (n === 'M_regler') {
    S.tempo = (S.tempo + 1) % 3; c.ton('ratsche', .5, 1.6 - S.tempo * .2); const r0 = regler.rotation.z, r1 = (1 - S.tempo) * .45;
    await c.tween(.35, t => regler.rotation.z = r0 + (r1 - r0) * t, c.federn); c.melde(TEMPO[S.tempo]);
    if (S.tempo === TEMPO_OK && S.tempoGelesen) c.geloest('tempo'); return;
  }
  if (!/^M_taste/.test(n) && !S.lade && T.M_taste0) {   // 13.12.: Tipp knapp neben die Tasten zählt für die nächste Taste
    let best = null, bd = .07; for (let k = 0; k < 4; k++) { const d = p.distanceTo(T['M_taste' + k].getWorldPosition(new THREE.Vector3())); if (d < bd) { bd = d; best = k; } }
    if (best !== null) return handle('M_taste' + best, T['M_taste' + best], p, c);
  }
  if (/^M_taste/.test(n)) {
    if (c.blick.zDist > 4) { const v = new THREE.Vector3(); T.M_taste1.getWorldPosition(v).add(T.M_taste2.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5); c.schau([v.x, v.y, v.z], 2.6); c.melde('Vier kleine Tasten – von hier aus zu fein. Näher heran.'); return; }   // 12.12.: von weitem zoomt der erste Tipp an die Tasten
    const k = +n.slice(7), t0 = T[n]; const z0 = t0.position.z; c.ton('klopf', .2, 2.2);
    await c.tween(.12, t => t0.position.z = z0 - .01 * Math.sin(t * Math.PI)); zupf(c, TASTE_ZINKE[k]);
    if (S.lade) { c.melde('Taste ' + (k + 1) + ' zupft Zinke ' + (TASTE_ZINKE[k] + 1) + '. Das Schloss ist schon offen.'); return; }
    S.tasten.push(k); const i = S.tasten.length - 1;
    if (S.tasten[i] !== TASTEN_LOES[i]) { S.tasten = S.tasten[i] === TASTEN_LOES[0] ? [k] : []; c.melde('Taste ' + (k + 1) + ' zupft Zinke ' + (TASTE_ZINKE[k] + 1) + '. Das Schloss klickt zurück' + (S.tasten.length ? ' – neu begonnen.' : '.')); return; }   // v2.2: Rückmeldung
    if (S.tasten.length < 4) c.melde('Taste ' + (k + 1) + ' zupft Zinke ' + (TASTE_ZINKE[k] + 1) + '. Im Schloss rastet etwas ein (' + S.tasten.length + ' von 4).');
    if (S.tasten.length === 4) { await c.warte(.6); c.ton('schloss', .9, 1); c.ton('schublade', 1, 1, .2); await c.tween(1.1, t => lade.position.z = .65 + .4 * t, c.schwer); S.lade = true; c.schau([0, .5, .6], 4.5, 0, .45); c.geloest('tasten', 'Der Vogelruf öffnet die Schublade.'); }
    return;
  }
  if (n === 'noten') { c.blattAuf(NOTEN_ALT, NOTEN_NEU, [.5, .95]); return; }
  if (n === 'M_start') {
    if (laeuft) return;
    c.ton('holz', .4, 1.6); await c.tween(.3, t => start.rotation.z = -.5 * Math.sin(t * Math.PI));
    if (S.feder < 4) { c.ton('feder', .4, .6); c.melde(S.feder ? 'Die Walze ruckt kurz und bleibt stehen. Zu wenig Kraft – die Feder ist erst zu ' + S.feder + ' von 4 gespannt.' : 'Nichts. Die Feder ist schlaff.' + (S.klinke ? ' Die Kurbel spannt sie.' : ' Die Kurbel rechts spannt sie – wenn etwas sie hält.')); return; }
    const heute = c.S.zeit < .5; c.schau([0, .72, .45], 3.4, 0, .4);
    await walzeLaufen(c, heute);
    if (!heute && !S.vogelruf) { S.vogelruf = true; c.geloest('vogelruf', 'Vier Töne – ein alter Vogelruf. Heute fehlen diese Stifte.'); return; }
    if (stifteOK(S)) {
      if (S.tempo !== TEMPO_OK) { c.melde(S.tempo === 2 ? 'Viel zu hastig. So hat sie es nicht gemeint.' : 'Zu schleppend. Die Melodie zerfällt.'); return; }
      if (S.blei !== BLEI_OK) { c.melde('Ein Ton klingt schief. Die Melodie stockt an dieser Stelle.'); return; }
      if (!heute) { c.melde('Ilses Melodie. Im Salon von 1889 geschieht nichts – noch nicht.'); return; }
      await fachAuf(c); return;
    }
    if (S.stifte.some(m => m)) c.melde('Die Melodie stimmt noch nicht.'); else if (heute) c.melde('Die Walze dreht sich stumm. Heute fehlen alle alten Stifte.'); return;
  }
  if (n === 'M_walze') {
    if (laeuft) return;
    if (!c.pastOK()) { c.ton('klopf', .3, 2); c.melde('Die Stiftlöcher sind heute verharzt. Kein Stift hält.'); return; }
    const lp = walze.worldToLocal(p.clone()); const a = Math.atan2(lp.y, lp.z) * 180 / Math.PI;
    const cI = Math.round((a + 60) / 20), k = Math.round((lp.x + .42) / .12);
    if (cI < 0 || cI > 7 || k < 0 || k > 7 || Math.abs(a - (-60 + cI * 20)) > 10) { c.ton('klopf', .2, 2.2); c.melde('Hier ist kein Stiftloch. Die Reihen 1–8 liegen vorn.'); return; }
    S.stifte[cI] ^= (1 << k); c.ton('schluessel', .4, 2 + k * .05); stifteZeigen(c);
    if (stifteOK(S)) c.geloest('stifte', 'Acht Stifte. Ilses Melodie steht auf der Walze.');
    return;
  }
  if (S.noten && S.blei !== BLEI_OK && !/^(blei|gabel|zinke5|M_taste|M_start|M_regler|M_kurbel)/.test(n) && p.distanceTo(zinken[5].getWorldPosition(new THREE.Vector3())) < .26) return handle(c.pastOK() ? 'blei' : 'zinke5', blei, p, c);   // 13.12.: jeder Tipp auf Kamm/Glas nahe Zinke 6 zählt
  if (n === 'blei') {
    if (!c.pastOK()) { c.ton('klopf', .2, 2.4); c.melde('Das Bleigewicht sitzt heute fest im alten Wachs.'); return; }
    S.blei = (S.blei + 1) % 7; c.ton('schluessel', .3, 2.4); bleiStellen(S.blei); zupf(c, 5, .4);
    if (S.blei === BLEI_OK) c.geloest('stimmen'); else c.melde('Das Bleigewicht unter Zinke 6 rutscht ein Stück (Stellung ' + (S.blei + 1) + ' von 7). Klingt sie jetzt reiner? Die Gabel verrät es.'); return;
  }
  if (n === 'gabel') {   // Stimmgabel + Zinke 6 zugleich → Schwebung hör- und sichtbar
    gabelA = 1; gabelT = performance.now(); c.ton('glocke', .4, rate(5)); zupf(c, 5, .4);
    if (S.blei !== BLEI_OK && c.vz < .5) c.melde('Die Gabel gibt den reinen Ton. Die sechste Zinke antwortet – und eiert dabei.');
    else if (S.blei === BLEI_OK) c.melde('Gabel und sechste Zinke schwingen ruhig im selben Ton.');
    return;
  }
  if (/^zinke/.test(n)) { const k = +n.slice(5);
    if (k === 5 && S.blei !== BLEI_OK && c.pastOK()) return handle('blei', blei, p, c);   // 12.12.: 1889 verschiebt ein Tipp auf Zinke 6 das winzige Gewicht darunter
    zupf(c, k);
    if (k === 5 && S.blei !== BLEI_OK && c.vz < .5) c.melde('Die sechste Zinke klingt schief. Darunter klebt ein kleines Bleigewicht – und daneben liegt eine Stimmgabel.');
    return; }
  if (n === 'vogel' && S.fach) { c.ton('glocke_lang', .8); c.ende(ENDE); return; }
  if (n === 'fachdecke' || n === 'H_fach') { c.ton('klopf', .3, 1.5); c.melde(S.zeit > .5 ? 'Glattes Furnier.' : 'Ein schmales Fach, ohne Griff. Es klingt hohl.'); return; }
  if (/_lade$/.test(n) && !S.lade) { c.ton('schloss', .35, 1.8); c.zucke(lade, .003); c.melde('Verschlossen, ohne Schlüsselloch. Neben den vier Tasten ist ein kleiner Vogel eingeritzt: Das Schloss will seinen Ruf hören.'); return; }
  c.ton('klopf', .25, 1.4);
}
async function fachAuf(c) {
  c.S.fach = true; c.speichern(); c.log('K2 Finale');
  c.ton('schloss', .9, .8); c.schau([.8, .55, .7], 3.6, .35, .3);
  vogel.visible = true; await c.tween(1, t => fach.position.z = .65 + .3 * t, c.schwer);
  c.funkenStart(new THREE.Vector3(.975, .55, .9));
  await c.tween(1.6, t => vogel.position.y = -.07 + .09 * t, c.ease);
  for (let i = 0; i < 6; i++) { c.ton('glocke', .35, 2.4 + (i % 2) * .3); vogelSing = 1; await c.warte(.22); }
  c.geloest('fach', 'Ein kleiner Vogel aus Messing hebt den Kopf.');
}
let vogelSing = 0;
const notenSVG = frisch => { const L = [0, 1, 2, 3, 4].map(l => `<line x1="10" x2="390" y1="${40 + l * 12}" y2="${40 + l * 12}" stroke="#3a2a12" stroke-width="1.2" opacity="${frisch ? .9 : .6}"/>`).join('');
  const n = frisch ? MELODIE.map((k, i) => { const x = 60 + i * 42, y = 88 - HALB_POS[k] * 6; return `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" transform="rotate(-20 ${x} ${y})" fill="#1d1206"/><line x1="${x + 6}" x2="${x + 6}" y1="${y}" y2="${y - 34}" stroke="#1d1206" stroke-width="1.6"/>${HALB_POS[k] < 0 ? `<line x1="${x - 11}" x2="${x + 11}" y1="100" y2="100" stroke="#1d1206" stroke-width="1.2"/>` : ''}`; }).join('') : '';
  return `<svg viewBox="0 0 400 130"><text x="14" y="78" font-size="58" font-family="Georgia" fill="#3a2a12" opacity="${frisch ? .9 : .5}">𝄞</text>${L}${n}</svg>`; };
const NOTEN_ALT = 'Für den Vogel im Fach\n\n' + notenSVG(false) + '\n            … nur heute …\n\n                                 — I.';
const NOTEN_NEU = 'Für den Vogel im Fach\n\n' + notenSVG(true) + '\nVater baut das Fach erst später ein. Spiel es heute, wenn Du es findest.\n\n                                 — Ilse';
const ENDE = 'Der Vogel singt Ilses Melodie zu Ende. Einen Atemzug lang riecht der Salon nach Kerzenwachs und frischem Lack. Im Glas der Vitrine spiegelt sich ein Mädchen mit Zopf, das eine Nockenscheibe in der Hand dreht – dann nur noch Du.';

const _glut = new THREE.Color(), _zm = new THREE.Matrix4(), _zs = new THREE.Vector3();
function zinkenSetzen() { for (let k = 0; k < 8; k++) { const g = zinken[k]; g.updateMatrixWorld(); _zs.set(1, 1, g.userData.sz); _zm.copy(g.matrixWorld).scale(_zs); zinkMesh.setMatrixAt(k, _zm); } zinkMesh.instanceMatrix.needsUpdate = true; if (zinkMesh.instanceColor) zinkMesh.instanceColor.needsUpdate = true; }
// ---------- Je Bild ----------
function schritt(dt, zt, v, c) {
  const S = c.S, jetzt = performance.now();
  // Zinken: sichtbare Schwingung (Frequenz steigt mit der Tonhöhe) + kurzes Aufleuchten
  const gab = Math.max(0, gabelA * Math.exp(-(jetzt - gabelT) / 1600));
  const det = S.blei !== BLEI_OK && v < .5 ? Math.abs(S.blei - BLEI_OK) * 1.3 : 0;
  for (let k = 0; k < 8; k++) {
    const s = schwing[k], e = (jetzt - s.t) / 1000, a = s.a * Math.exp(-e * 2.2);
    let amp = a; if (k === 5 && gab > .02) amp = Math.max(a, gab) * (det ? Math.abs(Math.cos(Math.PI * det * e)) : 1);
    zinken[k].rotation.x = Math.sin(e * (4 + k * 1.2) * Math.PI * 2) * .07 * amp;
    zinkMesh.setColorAt(k, _glut.setRGB(1 + amp * 1.6, 1 + amp * 1.1, 1 + amp * .4));
  }
  zinkenSetzen();
  if (gab > .02) { const e = (jetzt - gabelT) / 1000; gabel.userData.mesh.scale.z = 1 + Math.sin(e * 50) * .12 * gab; }
  nadel.rotation.z += ((-(S.feder / 4) * 4.71 + 2.36) - nadel.rotation.z) * Math.min(1, dt * 6);
  // Zeitfeder: Inschrift, Fachfurnier, alte Stifte
  inschrift[0].material.opacity = THREE.MathUtils.smoothstep(v, .5, .9); inschrift[1].material.opacity = 1 - THREE.MathUtils.smoothstep(v, .3, .7);
  fachDecke.material.opacity = THREE.MathUtils.smoothstep(v, .35, .75); fachDecke.visible = fachDecke.material.opacity > .01;
  const alt = v > .5; if (alt !== stifteZeigen.alt) { stifteZeigen.alt = alt; stifteZeigen(c); }
  if (!laeuft) windfang.rotation.y += 0;
  if (vogel && S.fach) { vogelSing = Math.max(0, vogelSing - dt * 3); const kp = vogel.userData.kopf; kp.rotation.z = Math.sin(zt * 1.3) * .15; kp.rotation.y = Math.sin(zt * .7) * .3;
    vogel.userData.schnabel.rotation.z = -Math.PI / 2 - vogelSing * .4; vogel.userData.fluegel.forEach((f, i) => f.rotation.x = (i ? 1 : -1) * (RM ? 0 : Math.sin(zt * 14) * .25 * vogelSing)); }
}

const ICONS = {};
kapitel({
  nr: 2, version: VERSION, aenderungen: AENDERUNGEN, speicher: 'uhrmacher_k2_v1', S0, glb: 'orchestrion.glb', ladeText: 'lade Orchestrion …',
  kulisse: { hdr: 'kulisse_salon', blur: .04, hell: .2, bild: 'kulisse_k2', bildHell: .42 }, teppich: [5.2, 3.8], tischholz: 'mahagoni', kamera: { yaw: -.35, pitch: .2, dist: 6.4, ziel: [0, .8, 0], min: 2.2, max: 11 },
  licht: { ziel: [0, .8, 0], kontakt: [3.4, 2.2], boden: [8, 6, -3], innen: [[0, 1.0, .45, .09, 1.3], [.9, .5, .9, .06, 1]] },
  musik: 'musik_k2.m4a', startMeldung: 'Ein Spieluhren-Salon. Das Orchestrion schweigt, seit Ilse fort ist.',
  schattenMin: 700,
  zeige: { klinke: ['M_kurbel', 3.4], aufziehen: ['M_kurbel', 3.4], deckel: ['M_deckelgriff', 4], tempo: ['M_regler', 3], probelauf: ['M_start', 3.4], tasten: S => ['M_taste' + TASTEN_LOES[Math.min(S.tasten.length, 3)], 2.4], noten: ['noten', 3], stimmen: ['blei', 2.4], stifte: ['M_walze', 3], abspielen: ['M_start', 3.4], vogel: ['vogel', 3] }, hinweise: HINWEISE, offeneZiele, faden: FADEN, aufbauen, handle, schritt, icons: ICONS, weiter: 'k3.html', wichtig: c => [kurbel, ...(c.S.klinke ? [] : [klinke]), start, regler, T.M_taste0, T.M_taste1, T.M_taste2, T.M_taste3, ...(c.S.noten && c.S.blei !== BLEI_OK ? [blei, gabel] : [])],
  bilanzExtra: () => { const n = +(localStorage.getItem('uhrmacher_ueberdreht') || 0); return n ? n + '× überdreht' : 'nie überdreht'; },
  blattGelesen: (z, c) => { if (z > .9 && $blattOffen() && !c.S.noten) { c.S.noten = true; c.geloest('noten', 'Ilses Melodie, acht Noten.'); } },
  probe: { MELODIE, TASTEN_LOES, BLEI_OK, ALPHA, ZX, get walze() { return walze; } },
});
function $blattOffen() { return document.querySelector('#blatt').classList.contains('an'); }
