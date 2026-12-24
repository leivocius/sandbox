// Die fünf Gebäude. waende: je Geschoss (EG zuerst) Achse: Tragfähigkeit. fest: Denkmalwände.
// bestwert ist der kleinste mögliche Materialeinsatz, nachgewiesen durch pruefen.js.
(function (root) {
  "use strict";
  const liste = [
    { id: "gartenhaus", name: "Gartenhaus", felder: 4, material: 2, bestwert: 2, fest: [],
      waende: [{ 0: 3, 1: 2, 2: 3, 3: 1, 4: 3 }, { 0: 2, 2: 3, 4: 1 }],
      wuensche: [{ g: 0, a: 0, b: 2, name: "Werkstatt" }, { g: 0, a: 2, b: 4, name: "Geräteraum" }],
      tipp: "Fällt eine Wand weg, übernehmen die Nachbarn ihre Last. Prüfe, welche Wand danach zu viel trägt, und verstärke sie vor dem Abriss." },
    { id: "handwerkerhaus", name: "Handwerkerhaus", felder: 5, material: 4, bestwert: 3, fest: [],
      waende: [{ 0: 7, 1: 3, 2: 8, 3: 6, 5: 8 }, { 0: 5, 2: 7, 3: 3, 5: 6 }, { 0: 1, 2: 4, 5: 6 }],
      wuensche: [{ g: 0, a: 0, b: 3, name: "Laden" }],
      tipp: "Über dem Laden steht eine Wand. Sie braucht einen Träger, bevor die Wand darunter verschwindet. Weniger Last auf Achse D erreichst Du weiter oben im Haus." },
    { id: "plattenbau", name: "Plattenbau", felder: 6, material: 10, bestwert: 9, fest: [],
      waende: [{ 0: 5, 1: 6, 2: 1, 3: 10, 4: 5, 5: 7, 6: 5 }, { 0: 3, 1: 6, 3: 10, 5: 8, 6: 5 },
        { 0: 3, 1: 6, 3: 7, 5: 5, 6: 5 }, { 0: 4, 1: 4, 3: 4, 5: 6, 6: 4 }],
      wuensche: [{ g: 0, a: 0, b: 3, name: "Kita" }, { g: 2, a: 1, b: 5, name: "Gemeinschaftsraum" }],
      tipp: "Vier Felder schafft keine Decke allein. Überlege, welche Wände im obersten Geschoss die Last günstiger verteilen, wenn sie fehlen." },
    { id: "gruenderzeithaus", name: "Gründerzeithaus", felder: 6, material: 11, bestwert: 10, fest: [],
      waende: [{ 0: 7, 1: 3, 2: 4, 3: 10, 4: 8, 5: 3, 6: 6 }, { 0: 7, 2: 7, 3: 5, 4: 6, 6: 7 },
        { 0: 6, 2: 2, 3: 6, 4: 4, 6: 4 }, { 0: 5, 3: 7, 6: 4 }],
      wuensche: [{ g: 0, a: 1, b: 5, name: "Restaurant" }],
      tipp: "Jede Wand über dem Restaurant drückt auf den Träger. Je weniger Wände oben stehen, desto mehr Last geht direkt in die Außenwände." },
    { id: "pfarrhaus", name: "Pfarrhaus im Denkmalschutz", felder: 7, material: 15, bestwert: 14, fest: ["2:4", "0:5"],
      waende: [{ 0: 6, 1: 1, 2: 7, 3: 5, 4: 4, 5: 5, 7: 7 }, { 0: 4, 2: 6, 3: 4, 4: 6, 5: 3, 7: 2 },
        { 0: 5, 2: 3, 4: 5, 5: 3, 7: 5 }],
      wuensche: [{ g: 0, a: 1, b: 4, name: "Gemeindesaal" }, { g: 1, a: 4, b: 7, name: "Archiv" }],
      tipp: "Die markierten Denkmalwände bleiben. Ein Wunsch darf größer ausfallen als bestellt, wenn das der Last hilft." }
  ];
  if (typeof module !== "undefined") module.exports = liste; else root.Gebaeude = liste;
})(this);
