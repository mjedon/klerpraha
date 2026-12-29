(() => {
  "use strict";

  const single = value => value ? [value] : [];
  const split = (value, separator) => [...new Set((value || "").split(separator).map(s => s.trim()).filter(Boolean))];
  const seatCount = /^(Zwei|Drei|Vier|Fünf)sitzer/;

  function kind(p) {
    const name = p.facets.Kategorie || p.kind || "";
    if (p.slug==="zidle-kler-dolce-k326" || p.slug==="zidle-kler-festivo-k324") return ["Drehstuhl","Drehstuhl mit Armlehnen"];
    if (p.slug==="zidle-kler-marcato-k325") return ["Drehstuhl"];
    if (seatCount.test(name)) return ["Sofa"];
    if (name.startsWith("Sessel")) return ["Sessel"];
    if (name.startsWith("Hocker")) return ["Hocker"];
    if (name.startsWith("Ecksofa")) return ["Ecksofa"];
    return single(name);
  }

  // Both "3 + 1 + 1" and "Dreisitzer und zwei Sessel" occur in the feed.
  // Do not infer the number of seats from a product's dimensions or SKU.
  function configuration(p) {
    const text = p.facets.Zusammenstellung || "";
    if (/^\d/.test(text)) return [text.split(" (")[0]];
    const parts = [];
    if (text.includes("Ecksofa")) parts.push("Ecksofa");
    if (text.includes("Dreisitzer")) parts.push("3");
    if (text.includes("Zweisitzer")) parts.push("2");
    if (/zwei Sessel/i.test(text)) parts.push("1", "1");
    else if (/sessel/i.test(text)) parts.push(parts.includes("Ecksofa") ? "Sessel" : "1");
    if (text.includes("Hocker")) parts.push("Hocker");
    return single(parts.join(" + "));
  }

  // Group electric, manual and battery-powered versions of the same function.
  const features = [
    [/Automatische Rückstellung des Sitzes/, "Automatische Rückstellung des Sitzes"],
    [/Schlaffunktion|Gästebettfunktion/, "Schlaffunktion"],
    [/Gästebettfunktion|Schlaffunktion für Gäste/, "Gästebettfunktion"],
    [/Schlaffunktion für den täglichen Gebrauch/, "Schlaffunktion für den täglichen Gebrauch"],
    [/Relaxfunktion/, "Relaxfunktion"],
    [/Kopfstütze/, "Verstellbare Kopfstützen"],
    [/Rückenlehne/, "Verstellbare Rückenlehnen"],
    [/Armlehne/, "Verstellbare Armlehnen"],
    [/Sitztiefe/, "Verstellbare Sitztiefe"],
    [/Sitzauszug/, "Sitzauszug"],
    [/Stauraum/, "Stauraum"],
    [/Induktive/, "Induktive Ladestation"],
    [/Stromanschluss/, "Stromanschluss"],
    [/Drehbarer Sitz/, "Drehbarer Sitz"],
    [/Drehbare Platte/, "Drehbare Platte"],
    [/Getränkekühler/, "Getränkekühler"],
    [/Leuchte/, "Leuchte"],
    [/Beleuchtung/, "Beleuchtung"],
    [/Minibar/, "Minibar"],
    [/Schublade/, "Schublade"],
    [/Ablage/, "Ablage"],
    [/Hebemechanismus/, "Hebemechanismus"],
    [/Zero Gravity/, "Zero Gravity"],
    [/USB/, "USB"]
  ];

  function equipment({facets}) {
    const active = Object.keys(facets).filter(key => facets[key] === "Ja");
    const options = [facets.Funktionen, ...active];
    for (const text of [facets.Ausführung, facets.Zusammenstellung]) {
      if (text && !/\bohne\b/i.test(text)) options.push(text);
    }
    const description = options.join(" · ");
    return features.filter(([pattern]) => pattern.test(description)).map(([,label]) => label);
  }

  function colorValues(p) {
    const colors = split(p.facets.Farbe || p.facets.Sitzfarbe?.split(",")[0], "/");
    for (const [specific,basic] of [["Dunkelbeige","Beige"],["Dunkelgrau","Grau"]]) {
      if (colors.includes(specific) && !colors.includes(basic)) colors.push(basic);
    }
    return colors;
  }

  const groups = {
    kind: ["Kategorie", kind],
    config: ["Konfiguration", configuration],
    color: ["Farbe", colorValues],
    material: ["Material", p => split(p.facets.Material, " und ")],
    seats: ["Sitzplätze", p => single((p.kind || p.facets.Kategorie || "").match(seatCount)?.[0])],
    features: ["Zusatzfunktionen", equipment],
    brand: ["Hersteller", p => single(p.brand)],
    collection: ["Serie/Kollektion", p => single(p.facets.Kollektion)]
  };

  window.KlerSeating.facetsFor = category => {
    const keys = [];
    if (category === "sedacky") keys.push("kind");
    if (category === "sedaci-soupravy") keys.push("config");
    keys.push("color", "material");
    if (category === "pohovky-a-gauce") keys.push("seats");
    if (category !== "taburety-a-podnozky") keys.push("features");
    keys.push("brand", "collection");
    return keys.map(key => ({key, label: groups[key][0], values: groups[key][1]}));
  };
})();
