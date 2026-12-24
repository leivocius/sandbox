// Aufruf: node pruefen.js
// Prüft die Rechenregeln an Handbeispielen und weist nach, dass jedes Gebäude lösbar ist.
const assert = require("assert");
const R = require("./regeln.js"), G = require("./gebaeude.js");

// Handbeispiel Hebelgesetz: Wand auf Achse 1 trägt 1,5 + 0 und steht auf einem Träger 0 bis 3
const h = { felder: 3, waende: [{ 0: 9, 1: 9, 3: 9 }, { 0: 9, 1: 9, 3: 9 }], wuensche: [], fest: [] };
let st = R.neu();
assert.deepStrictEqual(R.rechne(h, st).last, { "1:0": 0.5, "1:1": 1.5, "1:3": 1, "0:0": 1, "0:1": 3, "0:3": 2 });
st.weg.push("0:1");
assert.deepStrictEqual(R.rechne(h, st).fehler.map(f => f.art), ["luft"]);
st.traeger.push({ g: 0, a: 0, b: 3 });
let r = R.rechne(h, st);
assert.strictEqual(r.fehler.length, 0);
assert.ok(Math.abs(r.last["0:0"] - 3) < 1e-9 && Math.abs(r.last["0:3"] - 3) < 1e-9);
// Decke über vier Felder ohne Träger
assert.strictEqual(R.rechne({ felder: 4, waende: [{ 0: 9, 4: 9 }], wuensche: [] }, R.neu()).fehler[0].art, "decke");

for (const g of G) {
  assert.strictEqual(R.rechne(g, R.neu()).fehler.length, 0, g.name + " steht am Anfang nicht");
  assert.ok(g.wuensche.some(w => !R.erfuellt(g, R.neu(), w)), g.name + " ist schon fertig");
  const alle = R.endzustaende(g), im = alle.filter(e => e.kosten <= g.material);
  assert.strictEqual(alle[0].kosten, g.bestwert, g.name + ": Bestwert falsch");
  const weg = R.reihenfolge(g, alle[0].st);
  assert.ok(weg, g.name + ": keine sichere Reihenfolge");
  for (const e of im) {
    assert.ok(g.wuensche.every(w => R.erfuellt(g, e.st, w)));
    // Lasten gehen nicht verloren: unten kommt die Zahl aller Deckenfelder an
    const l = R.rechne(g, e.st).last;
    const summe = Object.keys(l).filter(k => k.startsWith("0:")).reduce((s, k) => s + l[k], 0);
    assert.ok(Math.abs(summe - g.felder * g.waende.length) < 1e-6, g.name + ": Lastsumme falsch");
  }
  const direkt = alle.find(e => e.extra === 0);
  console.log(g.name + ": Material " + g.material + ", Bestwert " + g.bestwert + ", Lösungen im Budget " + im.length +
    ", direkter Weg " + (direkt ? direkt.kosten : "unmöglich"));
  if (process.argv.includes("-v")) console.log("  Träger " + JSON.stringify(alle[0].st.traeger) + " verstärkt " + alle[0].st.verst + " Abriss " + weg.join(" "));
}
console.log("Alles in Ordnung.");
