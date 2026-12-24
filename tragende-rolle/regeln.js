// Regelwerk "Tragende Rolle": Lastabtrag, Prüfung und Löser. Läuft im Browser und in Node.
(function (root) {
  "use strict";
  const DECKE_MAX = 3;      // Felder, die eine Decke ohne Träger überspannt
  const TRAEGER_MAX = 5;    // Felder, die ein Träger höchstens überspannt
  const VERST_PLUS = 4;     // zusätzliche Tragfähigkeit einer verstärkten Wand
  const VERST_KOSTEN = 2;   // Material je Verstärkung, ein Träger kostet 1 je Feld
  const EPS = 1e-6;
  const key = (g, x) => g + ":" + x;

  // Gebäude: { felder, waende: [EG, 1. OG, ...] mit { x: Tragfähigkeit }, fest: ["g:x"], wuensche: [{ g, a, b, name }], material }
  const neu = () => ({ weg: [], traeger: [], verst: [] });
  const achsen = (geb, st, g) => Object.keys(geb.waende[g]).map(Number)
    .filter(x => !st.weg.includes(key(g, x))).sort((a, b) => a - b);
  const kap = (geb, st, g, x) => geb.waende[g][x] + (st.verst.includes(key(g, x)) ? VERST_PLUS : 0);
  const istFest = (geb, g, x) => x === 0 || x === geb.felder || (geb.fest || []).includes(key(g, x));
  const kosten = st => st.traeger.reduce((s, t) => s + t.b - t.a, 0) + VERST_KOSTEN * st.verst.length;
  const stoert = (geb, g, x) => geb.wuensche.some(w => w.g === g && x > w.a && x < w.b);
  const erfuellt = (geb, st, w) => !achsen(geb, st, w.g).some(x => x > w.a && x < w.b);

  // Rechnet von oben nach unten. fehler ist leer, wenn das Gebäude steht.
  function rechne(geb, st) {
    const last = {}, umleitung = [], fehler = [];
    for (let g = geb.waende.length - 1; g >= 0; g--) {
      const ax = achsen(geb, st, g);
      ax.forEach(x => { last[key(g, x)] = 0; });
      const traeger = st.traeger.filter(t => t.g === g);
      for (const t of traeger) for (const x of [t.a, t.b])
        if (!ax.includes(x)) fehler.push({ art: "auflager", g, x });
      const deckt = (a, b) => traeger.some(t => t.a <= a && t.b >= b);
      for (let i = 0; i + 1 < ax.length; i++) {
        const a = ax[i], b = ax[i + 1];
        if (b - a > DECKE_MAX && !deckt(a, b)) fehler.push({ art: "decke", g, a, b });
        last[key(g, a)] += (b - a) / 2;
        last[key(g, b)] += (b - a) / 2;
      }
      if (g + 1 < geb.waende.length) for (const x of achsen(geb, st, g + 1)) {
        const p = last[key(g + 1, x)];
        if (ax.includes(x)) { last[key(g, x)] += p; continue; }
        const a = Math.max(...ax.filter(v => v < x)), b = Math.min(...ax.filter(v => v > x));
        if (!deckt(a, b)) fehler.push({ art: "luft", g: g + 1, x });
        const links = p * (b - x) / (b - a);     // Hebelgesetz
        last[key(g, a)] += links;
        last[key(g, b)] += p - links;
        umleitung.push({ g, x, a, b, links, rechts: p - links });
      }
      for (const x of ax) if (last[key(g, x)] > kap(geb, st, g, x) + EPS) fehler.push({ art: "last", g, x });
    }
    return { last, umleitung, fehler };
  }

  // Grund, warum ein Träger nicht eingebaut werden kann, sonst null
  function traegerFehler(geb, st, g, a, b) {
    const ax = achsen(geb, st, g);
    if (!ax.includes(a) || !ax.includes(b) || a >= b) return "Ein Träger braucht an beiden Enden eine Wand.";
    if (b - a > TRAEGER_MAX) return "Ein Träger überspannt höchstens " + TRAEGER_MAX + " Felder.";
    if (st.traeger.some(t => t.g === g && t.a < b && t.b > a)) return "Hier liegt schon ein Träger.";
    return null;
  }

  // Alle Endzustände mit ihrem kleinsten Materialeinsatz, aufsteigend sortiert.
  // Je Wandauswahl steht fest, welche Träger und Verstärkungen nötig sind.
  function endzustaende(geb) {
    const muss = [], kann = [];
    geb.waende.forEach((w, g) => Object.keys(w).map(Number).forEach(x => {
      if (istFest(geb, g, x)) return;
      (stoert(geb, g, x) ? muss : kann).push(key(g, x));
    }));
    const aus = [];
    for (let m = 0; m < 1 << kann.length; m++) {
      const st = { weg: muss.concat(kann.filter((_, i) => m >> i & 1)), traeger: [], verst: [] };
      let geht = true;
      for (let g = 0; g < geb.waende.length && geht; g++) {
        const ax = achsen(geb, st, g), oben = g + 1 < geb.waende.length ? achsen(geb, st, g + 1) : [];
        for (let i = 0; i + 1 < ax.length; i++) {
          const a = ax[i], b = ax[i + 1];
          if (b - a > DECKE_MAX || oben.some(x => x > a && x < b)) {
            if (b - a > TRAEGER_MAX) { geht = false; break; }
            st.traeger.push({ g, a, b });
          }
        }
      }
      if (!geht) continue;
      for (const f of rechne(geb, st).fehler) st.verst.push(key(f.g, f.x));
      if (rechne(geb, st).fehler.length) continue;
      aus.push({ st, kosten: kosten(st), extra: st.weg.length - muss.length });
    }
    return aus.sort((p, q) => p.kosten - q.kosten || p.extra - q.extra);
  }

  // Abrissreihenfolge, bei der das Gebäude nach jedem Schritt steht, sonst null
  function reihenfolge(geb, ziel) {
    const tot = new Set();
    const geh = weg => {
      if (weg.length === ziel.weg.length) return weg;
      const k = weg.slice().sort().join();
      if (tot.has(k)) return null;
      tot.add(k);
      for (const w of ziel.weg) if (!weg.includes(w)) {
        const n = weg.concat(w);
        if (rechne(geb, { weg: n, traeger: ziel.traeger, verst: ziel.verst }).fehler.length) continue;
        const r = geh(n);
        if (r) return r;
      }
      return null;
    };
    return geh([]);
  }

  const api = { DECKE_MAX, TRAEGER_MAX, VERST_PLUS, VERST_KOSTEN, key, neu, achsen, kap, istFest, kosten, stoert, erfuellt, rechne, traegerFehler, endzustaende, reihenfolge };
  if (typeof module !== "undefined") module.exports = api; else root.Regeln = api;
})(this);
