// Standpunkte und bedienbare Stellen (Koordinaten wie in bau/bau_raum.py).
// sp: pos = Auge, yaw/pitch = Ankunftsblick, ly/lp = erlaubtes Umschauen (±), boden = Messing-Einlage, ziele = von hier antippbar
const sp = (name, pos, yaw, pitch, ziele, ly = 70, lp = 30) => ({ name, pos, yaw, pitch, ziele, ly: ly * Math.PI / 180, lp: lp * Math.PI / 180, boden: [pos[0], .02, pos[2]] });

// fokus = Stelle, auf die man tippt, um zu diesem Standpunkt zu gehen (Möbel/Wand, nicht der Boden)
const FOKUS = {
  kontor: { tuer: [1.4, 1.3, 2.45], theke: [-1.15, .95, -.35], uhrenwand: [-1.9, 1.9, -2.45], regler: [-.05, 1.45, -2.2], pult: [1.85, 1.05, -1.2], kraxe: [2.2, 1.4, 2.4], fenster: [-2.9, 1.6, 0], durchgang: [2.95, 1.3, 1.05] },
  treppe: { mitte: [1.2, 1.1, -.3], tafel: [-1.75, 1.75, -.2], schacht: [-.5, 1.4, -1.5], ausgang: [-.7, 1.2, 1.75] }
};
export const RAEUME = {
  kontor: {
    name: 'Kontor', start: 'tuer',
    sp: {
      tuer: sp('Tür', [1.4, 1.6, 1.9], .18, -.13, ['theke', 'uhrenwand', 'regler', 'pult', 'fenster', 'durchgang', 'kraxe'], 180),   // Rundumblick: Kraxe hängt hinter dem Eingang
      theke: sp('Theke', [-.7, 1.7, 1.05], .12, -.4, ['uhr', 'uhrenwand', 'regler', 'fenster', 'pult', 'durchgang', 'tuer', 'kraxe']),
      uhrenwand: sp('Uhrenwand', [-.05, 1.6, -.4], .5, .05, ['kuckuck', 'regler', 'pult', 'theke', 'fenster', 'tuer', 'durchgang', 'kraxe'], 80, 32),
      regler: sp('Regulatoren', [-.05, 1.55, 0], 0, .12, ['uhrenwand', 'theke', 'pult', 'tuer', 'kraxe'], 70, 50),
      pult: sp('Pult', [1.45, 1.55, -.3], -.42, -.45, ['uhrenwand', 'regler', 'theke', 'durchgang', 'tuer', 'kraxe']),
      kraxe: sp('Kraxe', [2.4, 1.4, .62], 3.1416, -.32, ['tuer', 'durchgang', 'theke', 'uhrenwand', 'pult', 'regler'], 70, 40),
      fenster: sp('Schaufenster', [-1.05, 1.58, 1.05], 1.05, -.13, ['theke', 'uhrenwand', 'tuer', 'uhr']),
      durchgang: sp('Durchgang', [.85, 1.55, .7], -1.78, -.14, ['klinke', 'tuer', 'pult', 'uhrenwand', 'theke', 'kraxe'], 100)
    },
    stellen: {
      kuckuck: { name: '?', pos: [-1.4, 1.42, -2.37], r: .12, spass: true, an: 'uhrenwand' },
      uhr: { name: 'Taschenuhr', pos: [-.8, 1.02, -.17], r: .1, objekt: true },
      klinke: { name: 'Treppenhaus', pos: [2.93, 1.05, 1.42], r: .09, nach: 'treppe', an: 'durchgang', ankunft: { sp: 'mitte' } }
    },
    halt: [[.11, .3, -2.5], [.59, 2.32, -2.245]],
    objekt: { pos: [-.8, .943, -.17], dist: .44, yaw: 0, pitch: .38 },
    lampen: [[-1.2, 2.22, -.3], [1.2, 2.17, -.8], [.6, 2.42, 1.2]], fensterLicht: [-2.9, 1.8, 0],
    pendel: []
  },
  treppe: {
    name: 'Treppenhaus', start: 'mitte',
    sp: {
      mitte: sp('Absatz', [-.2, 1.6, 1.0], -.1, -.08, ['tafel', 'schacht', 'ausgang'], 85),
      tafel: sp('Haustafel', [-.35, 1.65, -.2], 1.5708, .03, ['mitte', 'schacht', 'ausgang']),
      schacht: sp('Gewichtsschacht', [-.25, 1.55, -.2], .18, -.08, ['mitte', 'tafel', 'ausgang'], 80, 40),
      ausgang: sp('Tür zum Kontor', [-.85, 1.55, .35], 3.14159, -.18, ['klinke', 'mitte', 'tafel', 'schacht'], 80)
    },
    stellen: { klinke: { name: 'Kontor', pos: [-1.07, 1.05, 1.73], r: .09, nach: 'kontor', an: 'ausgang', ankunft: { sp: 'durchgang', yaw: .83, pitch: -.12 } } },
    lampen: [[-.2, 2.5, .1]], fensterLicht: [1.7, 2.2, 0], pendel: []
  }
};

for (const [r, f] of Object.entries(FOKUS)) for (const [k, p] of Object.entries(f)) RAEUME[r].sp[k].fokus = p;
