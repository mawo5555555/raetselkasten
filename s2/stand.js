// Spielstand (doppelt A/B mit Zähler + Prüfsumme), Logbuch, Absturz-Erkennung. Eigene Schlüssel „s2_“.
const lies = k => { try { return localStorage.getItem(k); } catch { return null; } };
const schreib = (k, v) => { try { localStorage.setItem(k, v); } catch { /* voll/gesperrt */ } };
const weg = k => { try { localStorage.removeItem(k); } catch { } };
export { lies, schreib, weg };

const LOG = JSON.parse(lies('s2_log') || '[]');
// Fernmeldung (nur Entwicklung im Heimnetz, nicht auf localhost): jede Logzeile als GET an den Mac -> steht im Server-Log
const FERN = !/^(localhost|127\.|\[::1\])/.test(location.hostname) && /^(192\.168\.|10\.|172\.)/.test(location.hostname);
const fern = t => { if (FERN) try { new Image().src = '/__log?' + encodeURIComponent(t).slice(0, 400) + '&t=' + Date.now(); } catch { } };
if (FERN) { addEventListener('error', e => fern('JSFEHLER ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => fern('PROMISEFEHLER ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason))); fern('Seite gestartet ' + navigator.userAgent.slice(0, 80)); }
export function log(t) { fern(t); LOG.push(new Date().toISOString().slice(5, 19).replace('T', ' ') + ' ' + t); while (LOG.length > 200) LOG.shift(); schreib('s2_log', JSON.stringify(LOG)); }
export const logText = () => LOG.slice().reverse().join('\n');
addEventListener('error', e => log('FEHLER ' + e.message));
addEventListener('unhandledrejection', e => log('FEHLER ' + (e.reason?.message || e.reason)));

const summe = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
function holen(k) {
  try { const o = JSON.parse(lies(k)); return o && summe(o.d) === o.s ? { n: o.n, d: JSON.parse(o.d) } : null; } catch { return null; }
}
let n = 0;
export function lade() {
  const a = holen('s2_stand_a'), b = holen('s2_stand_b');
  const best = [a, b].filter(Boolean).sort((x, y) => y.n - x.n)[0];
  n = best?.n || 0; return best?.d || null;
}
export function speichere(d) {
  n++; const s = JSON.stringify(d);
  schreib(n % 2 ? 's2_stand_a' : 's2_stand_b', JSON.stringify({ n, d: s, s: summe(s) }));
}

// Laufmarke: steht sie beim Start noch, wurde die Seite hart beendet (Safari-Speicher)
export function absturzPruefen() {
  const ueber = lies('s2_ueberlast_laeuft');
  let reihe = +(lies('s2_absturz_reihe') || 0);
  if (ueber) { schreib('s2_ueberlast_ergebnis', ueber); weg('s2_ueberlast_laeuft'); log('Überlast-Test: Seite beendet bei ' + ueber + ' MB'); }
  else if (lies('s2_laeuft') || lies('s2_kontext_weg')) { weg('s2_kontext_weg'); reihe++; log('Seite wurde hart beendet (Absturz ' + reihe + ' in Folge)'); }
  else reihe = 0;
  schreib('s2_absturz_reihe', String(reihe)); schreib('s2_laeuft', '1');
  addEventListener('pagehide', () => weg('s2_laeuft'));
  document.addEventListener('visibilitychange', () => document.hidden ? weg('s2_laeuft') : schreib('s2_laeuft', '1'));
  setTimeout(() => schreib('s2_absturz_reihe', '0'), 60000);
  return reihe;
}
