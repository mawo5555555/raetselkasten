// Spiel-Oberfläche Teil 2: Inventar, Tipps (3 Stufen, bleiben stehen), Notizbuch, Lese-/Detailkarten, Meldungen.
const $ = s => document.querySelector(s);
const st = document.createElement('style');
st.textContent = `
#inv{position:fixed;z-index:6;left:50%;bottom:calc(env(safe-area-inset-bottom) + 16px);transform:translateX(-50%);display:flex;gap:6px;padding:6px 10px;border-radius:30px;min-height:58px;align-items:center;transition:opacity .4s}
#inv:empty{opacity:0;pointer-events:none}
#inv button{width:52px;height:46px;border-radius:23px;color:#e8c77a;display:flex;flex-direction:column;align-items:center;justify-content:center;font:9px Georgia;gap:1px;position:relative}
#inv button svg{width:26px;height:26px}
#inv button.an{background:#e8a84a33;color:#ffe9b0;box-shadow:0 0 18px #e8a84a99,inset 0 0 0 1px #ffe3a088}
#inv button.neu{animation:invneu 1.2s cubic-bezier(.2,1.5,.4,1)}
@keyframes invneu{0%{transform:scale(.2) translateY(-60px);opacity:0}60%{transform:scale(1.25)}100%{transform:none}}
#tippbox2{position:fixed;z-index:8;left:50%;bottom:calc(env(safe-area-inset-bottom) + 92px);transform:translate(-50%,20px);width:min(560px,88vw);padding:12px 40px 12px 18px;border-radius:20px;color:#e9dcc0;font:15px/1.45 Georgia,serif;opacity:0;pointer-events:none;transition:opacity .45s,transform .55s cubic-bezier(.2,1.3,.3,1)}
#tippbox2.an{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#tippbox2 b{display:block;font:italic 12px Georgia,serif;color:#e8c77a;margin-bottom:3px;letter-spacing:.05em}
#tippbox2 i{position:absolute;right:14px;top:9px;font-style:normal;color:#c9b38a99;font-size:18px}
#karte{position:fixed;z-index:9;left:50%;top:50%;transform:translate(-50%,-46%) scale(.96);width:min(520px,92vw);max-height:86vh;overflow:auto;padding:18px 18px 12px;border-radius:24px;opacity:0;pointer-events:none;transition:opacity .3s,transform .45s cubic-bezier(.2,1.3,.3,1);touch-action:none}
#karte.an{opacity:1;pointer-events:auto;transform:translate(-50%,-50%)}
#karte h2{font-weight:400;color:#e8c77a;font-size:19px;margin:0 30px 8px 0}
#karte p{font-size:15px;line-height:1.5;margin:6px 0;color:#e9dcc0}
#karte .hand{font-family:'Snell Roundhand','Apple Chancery','Segoe Script',cursive;font-size:19px;color:#f3d9a0}
#karte .x{position:absolute;right:10px;top:8px;width:44px;height:44px;font-size:22px;color:#c9b38a}
#karte .knoepfe{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}
#karte .knoepfe button{min-width:96px;min-height:48px;padding:8px 14px;border-radius:24px;border:1px solid #e8c77a66;background:rgba(40,30,15,.45);font-size:16px}
#karte .knoepfe button.haupt{background:rgba(120,80,25,.55);border-color:#e8c77a}
#karte .zeile{display:flex;align-items:center;justify-content:center;gap:16px;font-size:22px;color:#ffe3a0;margin:6px 0}
#karte svg.scheibe{display:block;width:min(300px,70vw);height:auto;margin:6px auto;touch-action:none;stroke:none;fill:none}
#karte .falsch{animation:wackel .45s}
@keyframes wackel{20%{transform:translateX(-8px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}
#notizen .seite{border-top:1px solid #e8c77a33;padding:10px 0 4px}
#notizen .seite b{color:#e8c77a;font-weight:400;font-style:italic;display:block;margin-bottom:3px}
#notizen .seite span{font-size:14px;line-height:1.5}
@media (min-width:700px) and (min-height:560px){#inv,#tippbox2{zoom:1.3}#karte{zoom:1.35}}
@media (prefers-reduced-motion:reduce){#inv button.neu{animation:none}#karte,#tippbox2{transition:opacity .2s}#karte .falsch{animation:none}}`;
document.head.appendChild(st);

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const inv = el('div', 'glas'); inv.id = 'inv'; document.body.appendChild(inv);
const tb = el('div', 'glas'); tb.id = 'tippbox2'; tb.setAttribute('role', 'status'); document.body.appendChild(tb);
const karte = el('div', 'glas'); karte.id = 'karte'; document.body.appendChild(karte);

export const ICON = {
  klinke: '<svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="6"/><path d="M9 8l1.5-2M14.2 11l2.3-.6M14 17l2 1.3M4 17l-1.6 1.2M3.5 11l-2-.5"/><path d="M13 5l8-2-6 7"/></svg>',
  schluessel: '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M12 8v9M8 17h8l-1 4H9z"/></svg>',
  bund: '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="5"/><path d="M11 11l8 8M16 16l2-2M18 18l2-2M5 13l-2 8M3 18h3"/></svg>'
};

// ---- Inventar: antippen = in die Hand nehmen (leuchtet), nochmal = weglegen
let auswahl = null, beiWahl = () => { };
export function inventar(liste, namen, wahl, cb) {
  beiWahl = cb || beiWahl; auswahl = wahl;
  const alt = new Set([...inv.children].map(b => b.dataset.id));
  inv.textContent = '';
  for (const id of liste) {
    const b = el('button'); b.dataset.id = id; b.innerHTML = (ICON[namen[id].icon] || '') + '<span></span>'; b.querySelector('span').textContent = namen[id].kurz;
    b.setAttribute('aria-label', namen[id].name);
    if (id === auswahl) b.classList.add('an');
    if (alt.size && !alt.has(id)) b.classList.add('neu');
    b.onclick = e => { e.stopPropagation(); auswahl = auswahl === id ? null : id; beiWahl(auswahl); };
    inv.append(b);
  }
}

// ---- Tipps
let tippZiel = null;
export function tippZeigen(titel, text, ziel) {
  tippZiel = ziel; tb.textContent = '';
  tb.append(el('b', '', titel), el('span', '', text), el('i', '', '×')); tb.classList.add('an');
}
export function tippWeg() { tb.classList.remove('an'); tippZiel = null; }
export const tippOffen = () => tb.classList.contains('an') ? tippZiel : null;
tb.onclick = tippWeg;

// ---- Karten (Lesen, Detail-Mechaniken)
let karteZu = null;
export const karteOffen = () => karte.classList.contains('an');
export function karteSchliessen() { if (!karteOffen()) return; karte.classList.remove('an'); const f = karteZu; karteZu = null; f?.(); }
export function karteOeffnen(titel, inhalt, zu) {
  karteZu = zu || null; karte.textContent = '';
  const x = el('button', 'x', '×'); x.setAttribute('aria-label', 'Schließen'); x.onclick = karteSchliessen;
  karte.append(x, el('h2', '', titel));
  for (const t of [].concat(inhalt)) karte.append(typeof t === 'string' ? el('p', '', t) : t);
  karte.classList.add('an'); return karte;
}
export function lesen(titel, zeilen, hand) {
  const teile = zeilen.map(z => el('p', '', z));
  if (hand) teile.push(el('p', 'hand', hand));
  const k = el('div', 'knoepfe'), b = el('button', 'haupt', 'Gelesen'); b.onclick = karteSchliessen; k.append(b); teile.push(k);
  karteOeffnen(titel, teile);
}
export { el };

// ---- Notizbuch (Blatt im bestehenden #blatt-Stil)
export function notizenText(liste) {
  const box = el('div'); box.id = 'notizen';
  if (!liste.length) box.append(el('p', '', 'Noch leer.'));
  for (const n of liste) { const s = el('div', 'seite'); s.append(el('b', '', n.titel), el('span', '', n.text)); box.append(s); }
  return box;
}
