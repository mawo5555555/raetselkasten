// Interaktive Bedienungs-Einführung (v1, 08.12.2026) – für Ilses Uhr Teil 1 + 2.
// Jeder Schritt zeigt eine animierte Hand und wartet, bis der Spieler die Geste wirklich gemacht hat.
// Einbinden: <script src="einfuehrung.js"></script> (vor dem Modul). Optional vorher window.EINF = { schluessel, schritte, startKnopf }.
// Startet einmalig nach dem Klick auf den Start-Knopf. Neu zeigen: window.einfuehrungZeigen().
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = Object.assign({
    schluessel: 'ilse_einfuehrung_v1', startKnopf: '#start',
    schritte: [
      { id: 'umsehen', titel: 'Umsehen', text: 'Mit einem Finger über den Bildschirm wischen. Probier es aus.', hand: 'wisch' },
      { id: 'zoomrein', titel: 'Näher heran', text: 'Zwei Finger auf den Bildschirm legen und auseinanderziehen. Am Mac: Mausrad.', hand: 'spreiz' },
      { id: 'zoomraus', titel: 'Wieder zurück', text: 'Zwei Finger zusammenziehen – die Ansicht fährt zurück zur Mitte.', hand: 'kneif' },
      { id: 'schieben', titel: 'Verschieben', text: 'Nah dran: zwei Finger gemeinsam in eine Richtung schieben.', hand: 'schieb' },
      { id: 'tippen', titel: 'Benutzen', text: 'Antippen öffnet, nimmt oder dreht. Glühbirne unten links = Tipp, Haus oben links = Menü, Rad rechts = Zeit (1889 ↔ heute), sobald es gebraucht wird.', hand: 'tipp', knopf: 'Los geht’s' }
    ]
  }, window.EINF || {});

  const css = `#einf{position:fixed;inset:0;z-index:20;pointer-events:none;opacity:0;transition:opacity .4s}
#einf.an{opacity:1}#einf:not(.an) .k{pointer-events:none}
#einf .k{pointer-events:auto;position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 74px);transform:translate(-50%,-14px);width:min(380px,90vw);padding:14px 18px 12px;border-radius:24px;background:rgba(20,23,29,.8);-webkit-backdrop-filter:blur(20px) saturate(1.3);backdrop-filter:blur(20px) saturate(1.3);border:1px solid #ffffff1c;box-shadow:0 14px 44px #000a;color:#f3dfae;text-align:center;transition:transform .5s cubic-bezier(.2,1.35,.3,1)}
#einf.an .k{transform:translate(-50%,0)}
#einf h4{margin:0 0 4px;font:italic 19px Georgia,serif;color:#e8c77a;letter-spacing:.03em;text-transform:none}
#einf p{margin:0;font:15px/1.4 Georgia,serif;text-transform:none;letter-spacing:0}
#einf .pkt{display:flex;gap:6px;justify-content:center;margin:10px 0 6px}#einf .pkt i{width:7px;height:7px;border-radius:50%;background:#e8c77a33;transition:background .3s,transform .3s}#einf .pkt i.v{background:#e8c77a}#einf .pkt i.a{transform:scale(1.5);background:#ffe6a8}
#einf .z{display:flex;justify-content:space-between;align-items:center;gap:8px}
#einf button{font:14px Georgia,serif;color:#c9b38a;background:transparent;border:1px solid #ffffff22;border-radius:22px;padding:7px 16px;min-height:44px;min-width:44px;letter-spacing:0;cursor:pointer}
#einf button.haupt{color:#1a1206;background:#e8c77a;border-color:#e8c77a;font-size:15px;padding:9px 20px}
#einf .ok{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:24px;background:rgba(40,60,30,.85);font:italic 20px Georgia,serif;color:#e8ffd0;opacity:0;transition:opacity .25s;pointer-events:none}#einf .ok.an{opacity:1}
#einf .hand{position:absolute;left:50%;top:56%;width:0;height:0}
#einf .f{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:radial-gradient(circle,#fff8 0,#ffe6a855 45%,#ffe6a800 70%);border:2px solid #ffe6a8cc;box-shadow:0 0 18px #ffe6a866}
#einf .spur{position:absolute;height:3px;border-radius:2px;background:linear-gradient(90deg,#ffe6a800,#ffe6a888);top:-1.5px}
@keyframes wisch{0%,10%{transform:translateX(-80px);opacity:0}20%{opacity:1}75%{transform:translateX(80px);opacity:1}90%,100%{transform:translateX(80px);opacity:0}}
@keyframes spreizL{0%,15%{transform:translateX(-22px);opacity:0}25%{opacity:1}75%{transform:translateX(-95px);opacity:1}90%,100%{opacity:0;transform:translateX(-95px)}}
@keyframes spreizR{0%,15%{transform:translateX(22px);opacity:0}25%{opacity:1}75%{transform:translateX(95px);opacity:1}90%,100%{opacity:0;transform:translateX(95px)}}
@keyframes schieb{0%,15%{transform:translate(0,40px);opacity:0}25%{opacity:1}75%{transform:translate(0,-60px);opacity:1}90%,100%{opacity:0;transform:translate(0,-60px)}}
@keyframes tipp{0%,30%{transform:scale(1.4);opacity:0}45%{transform:scale(.8);opacity:1}60%{transform:scale(1);opacity:1}85%,100%{transform:scale(1);opacity:0}}
@media (prefers-reduced-motion:reduce){#einf .f{animation:none!important;opacity:.9!important}}`;

  const HAENDE = {
    wisch: '<div class="f" style="animation:wisch 2.2s ease-in-out infinite"></div>',
    spreiz: '<div class="f" style="animation:spreizL 2.2s ease-in-out infinite"></div><div class="f" style="animation:spreizR 2.2s ease-in-out infinite"></div>',
    kneif: '<div class="f" style="animation:spreizL 2.2s ease-in-out infinite reverse"></div><div class="f" style="animation:spreizR 2.2s ease-in-out infinite reverse"></div>',
    schieb: '<div class="f" style="left:-30px;animation:schieb 2.2s ease-in-out infinite"></div><div class="f" style="left:30px;animation:schieb 2.2s ease-in-out infinite"></div>',
    tipp: '<div class="f" style="animation:tipp 1.6s ease-out infinite"></div>'
  };
  const HAND_RM = { wisch: '<div class="f" style="left:-60px"></div><div class="spur" style="left:-40px;width:110px"></div>', spreiz: '<div class="f" style="left:-50px"></div><div class="f" style="left:50px"></div>', kneif: '<div class="f" style="left:-50px"></div><div class="f" style="left:50px"></div>', schieb: '<div class="f" style="left:-30px"></div><div class="f" style="left:30px"></div>', tipp: '<div class="f"></div>' };

  let el, schritt = -1, aktiv = false, fertigT;
  const zeiger = new Map(); let start2 = null, weg1 = 0;

  function baue() {
    if (el) return; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'einf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Bedienung');
    el.innerHTML = '<div class="hand"></div><div class="k"><h4></h4><p></p><div class="pkt">' + CFG.schritte.map(() => '<i></i>').join('') + '</div><div class="z"><button class="skip">Überspringen</button><button class="weiter">Weiter</button></div><div class="ok">✓ Gut gemacht</div></div>';
    document.body.appendChild(el);
    el.querySelector('.skip').onclick = () => ende();
    el.querySelector('.weiter').onclick = () => weiter();
  }
  let schrittT0 = 0;
  function zeige(i) { schrittT0 = performance.now();
    schritt = i; const s = CFG.schritte[i]; weg1 = 0; start2 = null;
    el.querySelector('h4').textContent = s.titel; el.querySelector('p').textContent = s.text;
    el.querySelector('.hand').innerHTML = (RM ? HAND_RM : HAENDE)[s.hand] || '';
    el.querySelectorAll('.pkt i').forEach((p, k) => { p.className = k < i ? 'v' : k === i ? 'a' : ''; });
    const w = el.querySelector('.weiter'); w.textContent = s.knopf || 'Weiter'; w.classList.toggle('haupt', true);
    window.__einf = { schritt: s.id, nr: i };
  }
  function geschafft() {
    if (!aktiv || el.querySelector('.ok').classList.contains('an')) return;
    el.querySelector('.ok').classList.add('an'); clearTimeout(fertigT);
    fertigT = setTimeout(() => { el.querySelector('.ok').classList.remove('an'); weiter(); }, 750);
  }
  function weiter() { if (schritt + 1 >= CFG.schritte.length) ende(); else zeige(schritt + 1); }
  function ende() { aktiv = false; localStorage.setItem(CFG.schluessel, '1'); el.classList.remove('an'); window.__einf = { schritt: 'fertig' }; }
  function zeigen() { baue(); aktiv = true; zeige(0); el.classList.add('an'); }
  window.einfuehrungZeigen = zeigen;

  // Gesten erkennen (nur beobachten, nichts abfangen – das Spiel reagiert ganz normal)
  const id = () => CFG.schritte[schritt]?.id;
  addEventListener('pointerdown', e => { if (!aktiv || e.target.closest?.('#einf .k')) return; zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY, t0: e.timeStamp, x0: e.clientX, y0: e.clientY });
    if (id() === 'lang' && zeiger.size === 1) { const pid = e.pointerId; setTimeout(() => { const z = zeiger.get(pid); if (z && Math.hypot(z.x - z.x0, z.y - z.y0) < 12) geschafft(); }, 550); }
    if (zeiger.size === 2) { const [a, b] = [...zeiger.values()]; start2 = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; } }, true);
  addEventListener('pointermove', e => { if (!aktiv || !zeiger.has(e.pointerId)) return; const alt = zeiger.get(e.pointerId); zeiger.set(e.pointerId, { ...alt, x: e.clientX, y: e.clientY });
    if (zeiger.size === 1 && id() === 'umsehen') { weg1 += Math.hypot(e.clientX - alt.x, e.clientY - alt.y); if (weg1 > 120) geschafft(); }
    if (zeiger.size === 2 && start2) { const [a, b] = [...zeiger.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (id() === 'zoomrein' && d > start2.d * 1.35) geschafft();
      if (id() === 'zoomraus' && d < start2.d * .75) geschafft();
      if (id() === 'schieben' && Math.hypot(mx - start2.mx, my - start2.my) > 60) geschafft(); } }, true);
  const hoch = e => { if (!aktiv) return; const z = zeiger.get(e.pointerId); zeiger.delete(e.pointerId);
    if (!z || e.type !== 'pointerup' || e.target.closest?.('#einf .k')) return;
    if (z.t0 < schrittT0) return; const s = CFG.schritte[schritt], dauer = e.timeStamp - z.t0, ruhig = Math.hypot(e.clientX - z.x0, e.clientY - z.y0) < 12;
    if (s.klick) { if (e.target.closest?.(s.klick)) geschafft(); return; }
    if (id() === 'lang' && dauer > 500 && ruhig) geschafft();
    if (id() === 'tippen' && ruhig) geschafft(); };
  addEventListener('pointerup', hoch, true); addEventListener('pointercancel', hoch, true);
  addEventListener('wheel', e => { if (!aktiv) return; if (id() === 'zoomrein' && e.deltaY < 0) geschafft(); if (id() === 'zoomraus' && e.deltaY > 0) geschafft(); }, { capture: true, passive: true });

  // Einmalig nach dem Start zeigen
  addEventListener('DOMContentLoaded', () => {
    const k = document.querySelector(CFG.startKnopf);
    if (k) k.addEventListener('click', () => { if (!localStorage.getItem(CFG.schluessel)) setTimeout(zeigen, 1400); });
  });

  // ---------- Hilfsschicht (v2, 09.12.2026, Leitfaden-Prüfung) ----------
  // 1) Tipp-Ring: jeder Tipp auf die Szene zeigt sofort einen Ring (auch ins Leere: „angekommen, aber nichts da“).
  // 2) Treffflächen: Knöpfe mind. 44 px.  3) Lade-Wächter: kein ewiges „lade …“.
  const css2 = `.tring{position:fixed;z-index:4;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid #ffe6a8cc;box-shadow:0 0 14px #ffe6a866;pointer-events:none;animation:tring .55s ease-out forwards}
@keyframes tring{0%{transform:scale(.35);opacity:1}100%{transform:scale(1.25);opacity:0}}
@media (prefers-reduced-motion:reduce){.tring{animation:tringRM .5s linear forwards}@keyframes tringRM{0%{opacity:.9}100%{opacity:0}}}
#kapwahl a{min-height:44px;line-height:24px}#neu,#weiter{min-height:44px}#ver{padding:12px 4px 12px 14px!important;top:env(safe-area-inset-top)!important}
#zeit::before{content:'';position:absolute;inset:-30px -2px}#zeit b{pointer-events:auto!important;padding:14px 4px;cursor:pointer}
#schloss .knoepfe button,#schloss .klein button,#schloss .ziehen,#schloss .x{min-height:44px;min-width:44px}
#ladefehler{margin-top:8px;font:13px Georgia,serif;color:#e8c77a;text-align:center;max-width:86vw}#ladefehler button{margin-top:10px;font-size:15px;padding:10px 26px;min-height:44px}`;
  const st2 = document.createElement('style'); st2.textContent = css2; (document.head || document.documentElement).appendChild(st2);
  const tp = new Map();
  let mehr = false;
  addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS') { if (!tp.size) mehr = false; tp.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); if (tp.size > 1) mehr = true; } }, true);
  addEventListener('pointerup', e => { const z = tp.get(e.pointerId); tp.delete(e.pointerId); if (!z || e.target.tagName !== 'CANVAS' || tp.size || mehr) return;
    if (Math.hypot(e.clientX - z.x, e.clientY - z.y) > 12 || e.timeStamp - z.t > 700) return;
    const r = document.createElement('div'); r.className = 'tring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }, true);
  addEventListener('pointercancel', e => tp.delete(e.pointerId), true);
  let ladeGrund = '';
  const ladeFehler = grund => { const k = document.querySelector('#start'), t = document.querySelector('#titel');
    if (!k || !k.disabled || !t || t.classList.contains('weg') || document.querySelector('#ladefehler')) return;
    const d = document.createElement('div'); d.id = 'ladefehler'; d.innerHTML = 'Das Laden hängt' + (grund ? ' (' + String(grund).slice(0, 90).replace(/</g, '') + ')' : '') + '.<br><button>Neu laden</button>';
    d.querySelector('button').onclick = () => location.reload(); k.after(d); try { window.LOG?.('Lade-Wächter: ' + grund); } catch (e) { } };
  addEventListener('error', e => { if (e.message) { ladeGrund = e.message; setTimeout(() => ladeFehler(ladeGrund), 1500); } });
  addEventListener('unhandledrejection', e => { ladeGrund = e.reason?.message || String(e.reason || 'Fehler'); setTimeout(() => ladeFehler(ladeGrund), 1500); });
  addEventListener('load', () => setTimeout(() => ladeFehler(ladeGrund || 'dauert über 40 s'), 40000));
})();
