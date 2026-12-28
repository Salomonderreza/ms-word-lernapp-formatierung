/* =====================================================================
   DOKUMENTMODELL
   Das Dokument ist eine Liste von Absätzen; jeder Absatz besteht aus
   Zeichen mit Format. Die Seite wird immer aus diesem Modell gezeichnet.
   Dadurch lässt sich das GANZE Dokument mit dem Ziel vergleichen — auch
   das, was nicht formatiert werden sollte (z. B. nach Strg+A).

   Schreibweise in uebungen.js:
     "Das ist {b|wichtig}."            Zeichenformat
     "{b,size=20|Titel}"               mehrere Formate
     ["Text", { align: "center" }]     Absatzformat
   Zeichenformate: b i u s ds sup sub caps sc color= hl= font= size=
   Absatzformate:  align, list ({typ,z}), ls (Zeilenabstand), style
   ===================================================================== */

window.Modell = (() => {
  "use strict";

  const ZEICHEN = ["b", "i", "u", "s", "ds", "sup", "sub", "caps", "sc", "color", "hl", "font", "size"];
  const ABSATZ = ["align", "list", "ls", "style"];

  function parse(spec) {
    return spec.map(a => {
      const [text, attr] = Array.isArray(a) ? a : [a, {}];
      const t = [];
      const rein = (s, f) => { for (const c of s) t.push({ c, f: { ...f } }); };
      let pos = 0;
      for (const m of text.matchAll(/\{([^|{}]+)\|([^{}]*)\}/g)) {
        rein(text.slice(pos, m.index), {});
        const f = {};
        m[1].split(",").forEach(x => {
          const [k, v] = x.split("=");
          f[k] = v === undefined ? true : k === "size" ? +v : v;
        });
        rein(m[2], f);
        pos = m.index + m[0].length;
      }
      rein(text.slice(pos), {});
      return { t, align: "left", list: null, ls: 1, style: "Standard", ...attr };
    });
  }
  // Text ohne Format (Ausgangszustand, wenn keiner angegeben ist)
  const ohneFormat = (spec) => spec.map(a => (Array.isArray(a) ? a[0] : a).replace(/\{[^|{}]+\|([^{}]*)\}/g, "$1"));
  const kopie = (doc) => JSON.parse(JSON.stringify(doc));
  const absatzText = (p) => p.t.map(z => z.c).join("");
  const text = (doc) => doc.map(absatzText).join("\n");

  // --- Vergleich ---
  // Farben gelten als gleich, wenn sie denselben Farbton haben (jedes Rot ist „rot“).
  function farbton(hex) {
    if (!hex) return "auto";
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.substr(i, 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (max < 0.12) return "auto";
    if (d < 0.12) return min > 0.95 ? "weiss" : "grau";
    const h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return h < 18 || h > 340 ? "rot" : h < 45 ? "orange" : h < 70 ? "gelb" : h < 165 ? "gruen" : h < 190 ? "tuerkis" : h < 255 ? "blau" : "lila";
  }
  const wert = (k, v) => k === "color" || k === "hl" ? farbton(v) : k === "size" ? +(v || 11) : k === "font" ? v || "Calibri" : v || false;
  function gleich(k, ist, soll) {
    if (k === "list") {
      if (!ist || !soll) return !ist === !soll;
      return ist.typ === soll.typ && (!soll.z || ist.z === soll.z);
    }
    return ABSATZ.includes(k) ? ist === soll : wert(k, ist) === wert(k, soll);
  }

  // Vergleicht aktuelles Dokument mit Start und Ziel.
  //   zuviel  = verändert, obwohl es bleiben sollte
  //   falsch  = an der richtigen Stelle, aber anders als verlangt
  //   fehlt   = noch nicht verändert
  function vergleiche(ist, start, ziel) {
    const r = { zuviel: 0, falsch: 0, fehlt: 0, richtig: 0, textAnders: text(ist) !== text(ziel), zeilen: [] };
    if (r.textAnders || ist.length !== ziel.length) return r;
    const passt = text(start) === text(ziel);
    ziel.forEach((zp, i) => {
      const anders = new Set();
      const pruef = (k, c, s, z) => {
        if (gleich(k, c, z)) { if (passt && !gleich(k, s, z)) r.richtig++; return; }
        anders.add(k);
        if (passt && gleich(k, s, z)) r.zuviel++;
        else if (passt && gleich(k, c, s)) r.fehlt++;
        else r.falsch++;
      };
      const sp = passt ? start[i] : zp;
      ABSATZ.forEach(k => pruef(k, ist[i][k], sp[k], zp[k]));
      zp.t.forEach((z, n) => {
        if (/\s/.test(z.c)) return;                       // Leerzeichen zählen nicht
        ZEICHEN.forEach(k => pruef(k, ist[i].t[n].f[k], sp.t[n].f[k], z.f[k]));
      });
      if (anders.size) r.zeilen.push({ nr: i, was: [...anders] });
    });
    r.ok = !r.zuviel && !r.falsch && !r.fehlt;
    return r;
  }

  // --- Zeichnen ---
  const FONTS = {
    "Calibri": "Calibri, Carlito, sans-serif", "Calibri Light": "'Calibri Light', Calibri, Carlito, sans-serif",
    "Arial": "Arial, 'Liberation Sans', Helvetica, sans-serif", "Cambria": "Cambria, Caladea, Georgia, serif",
    "Comic Sans MS": "'Comic Sans MS', 'Comic Neue', cursive", "Courier New": "'Courier New', 'Liberation Mono', monospace",
    "Georgia": "Georgia, 'DejaVu Serif', serif", "Times New Roman": "'Times New Roman', 'Liberation Serif', Times, serif",
    "Verdana": "Verdana, 'DejaVu Sans', sans-serif",
  };
  function css(f) {
    const s = [];
    if (f.b) s.push("font-weight:700");
    if (f.i) s.push("font-style:italic");
    const deko = [f.u && "underline", (f.s || f.ds) && "line-through", f.ds && "double"].filter(Boolean);
    if (deko.length) s.push("text-decoration:" + deko.join(" "));
    const gr = f.size ? `calc(var(--pt) * ${f.size})` : "1em";
    if (f.sup || f.sub) s.push(`font-size:calc(${gr} * .65);line-height:0;vertical-align:${f.sup ? "super" : "sub"}`);
    else if (f.size) s.push(`font-size:${gr}`);
    if (f.caps) s.push("text-transform:uppercase");
    if (f.sc) s.push("font-variant:small-caps");
    if (f.color) s.push("color:#" + f.color);
    if (f.hl) s.push("background:#" + f.hl);
    if (f.font) s.push("font-family:" + FONTS[f.font]);
    return s.join(";");
  }
  const ROEMISCH = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  function marker(list, nr) {
    if (list.typ === "bullet") return list.z || "•";
    return { "1)": nr + ")", "a)": String.fromCharCode(96 + nr) + ")", "I.": (ROEMISCH[nr - 1] || nr) + "." }[list.z] || nr + ".";
  }
  const klasse = (style) => "fv fv-" + ({ "Standard": "std", "Kein Leerraum": "kl", "Überschrift 1": "u1", "Überschrift 2": "u2", "Titel": "titel", "Untertitel": "unter" }[style]);

  // treffer: [{p,a,b}] = Suchtreffer; auswahl: {p0,o0,p1,o1} sichtbar machen
  function zeichne(doc, host, { treffer = [], auswahl = null } = {}) {
    host.textContent = "";
    let nr = 0;
    doc.forEach((p, i) => {
      const el = document.createElement("p");
      el.className = klasse(p.style);
      el.style.textAlign = p.align;
      el.style.setProperty("--ls", p.ls);
      const vor = doc[i - 1], nach = doc[i + 1];
      if (p.list) {
        nr = vor && vor.list && vor.list.typ === p.list.typ ? nr + 1 : 1;
        el.classList.add("li");
        el.dataset.marker = marker(p.list, nr);
        if (nach && nach.list) el.classList.add("li-eng");
      }
      let lauf = null, key = null;
      p.t.forEach((z, n) => {
        const t = treffer.some(x => x.p === i && n >= x.a && n < x.b);
        const s = auswahl && (i > auswahl.p0 || i === auswahl.p0 && n >= auswahl.o0) && (i < auswahl.p1 || i === auswahl.p1 && n < auswahl.o1);
        const k = css(z.f) + (t ? "|t" : "") + (s ? "|s" : "");
        if (k !== key) {
          key = k;
          lauf = document.createElement("span");
          lauf.style.cssText = css(z.f);
          if (t) lauf.classList.add("treffer");
          if (s) lauf.classList.add("auswahl");
          el.appendChild(lauf);
          lauf.appendChild(document.createTextNode(""));
        }
        lauf.firstChild.data += z.c;
      });
      if (!p.t.length) el.appendChild(document.createElement("br"));
      host.appendChild(el);
    });
  }

  return { parse, ohneFormat, kopie, text, absatzText, vergleiche, zeichne, gleich, ZEICHEN, ABSATZ, FONTS };
})();
