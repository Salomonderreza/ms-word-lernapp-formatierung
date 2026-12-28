/* =====================================================================
   TASTATUR — maßstäbliche Abbildung der deutschen Standardtastatur
   (QWERTZ, ISO, 105 Tasten, DIN-Belegung T1). 1 Tasteneinheit = 40.
   Tasten-IDs (data-key) entsprechen den "keys" in den missionen-*.js.
   ===================================================================== */

window.Tastatur = (() => {
  "use strict";

  const U = 40;
  const keys = [];
  // leg: { m: Mitte-links groß, o: oben (Umschalt), u: unten (Grund), g: Alt Gr, k: kleiner Text }
  const add = (id, x, y, w, leg, h = 1) => keys.push({ id, x, y, w, h, leg });

  // --- Funktionstasten ---
  add("esc", 0, 0, 1, { k: "Esc" });
  [[1, 2], [5, 6.5], [9, 11]].forEach(([n, x]) => {
    for (let i = 0; i < 4; i++) add("f" + (n + i), x + i, 0, 1, { k: "F" + (n + i) });
  });
  add("druck", 15.25, 0, 1, { k: "Druck|S-Abf" });
  add("rollen", 16.25, 0, 1, { k: "Rollen|⇩" });
  add("pause", 17.25, 0, 1, { k: "Pause|Untbr" });

  // --- Zahlenreihe ---
  [["zirkumflex", "°", "^"], ["1", "!", "1"], ["2", "\"", "2", "²"], ["3", "§", "3", "³"], ["4", "$", "4"],
   ["5", "%", "5"], ["6", "&", "6"], ["7", "/", "7", "{"], ["8", "(", "8", "["], ["9", ")", "9", "]"],
   ["0", "=", "0", "}"], ["sz", "?", "ß", "\\"], ["akut", "`", "´"]]
    .forEach(([id, o, u, g], i) => add(id, i, 1.5, 1, { o, u, g }));
  add("backspace", 13, 1.5, 2, { m: "⟵" });

  // --- Buchstaben ---
  add("tab", 0, 2.5, 1.5, { m: "↹" });
  [..."QWERTZUIOPÜ"].forEach((c, i) =>
    add(c.toLowerCase(), 1.5 + i, 2.5, 1, { m: c, g: { Q: "@", E: "€" }[c] }));
  add("plus", 12.5, 2.5, 1, { o: "*", u: "+", g: "~" });
  add("enter", 13.5, 2.5, 1.5, { m: "↵" }, 2);           // ISO-Eingabetaste, eigene Form

  add("feststell", 0, 3.5, 1.75, { m: "⇩" });
  [..."ASDFGHJKLÖÄ"].forEach((c, i) => add(c.toLowerCase(), 1.75 + i, 3.5, 1, { m: c }));
  add("raute", 12.75, 3.5, 1, { o: "'", u: "#" });

  add("shift-l", 0, 4.5, 1.25, { m: "⇧" });
  add("kleiner", 1.25, 4.5, 1, { o: ">", u: "<", g: "|" });
  [..."YXCVBNM"].forEach((c, i) =>
    add(c.toLowerCase(), 2.25 + i, 4.5, 1, { m: c, g: c === "M" ? "µ" : undefined }));
  add("komma", 9.25, 4.5, 1, { o: ";", u: "," });
  add("punkt", 10.25, 4.5, 1, { o: ":", u: "." });
  add("minus", 11.25, 4.5, 1, { o: "_", u: "-" });
  add("shift-r", 12.25, 4.5, 2.75, { m: "⇧" });

  add("strg-l", 0, 5.5, 1.25, { k: "Strg" });
  add("win-l", 1.25, 5.5, 1.25, { m: "⊞" });
  add("alt", 2.5, 5.5, 1.25, { k: "Alt" });
  add("leertaste", 3.75, 5.5, 6.25, {});
  add("altgr", 10, 5.5, 1.25, { k: "Alt Gr" });
  add("win-r", 11.25, 5.5, 1.25, { m: "⊞" });
  add("menue", 12.5, 5.5, 1.25, { m: "▤" });
  add("strg-r", 13.75, 5.5, 1.25, { k: "Strg" });

  // --- Navigationsblock und Pfeile ---
  add("einfg", 15.25, 1.5, 1, { k: "Einfg" });
  add("pos1", 16.25, 1.5, 1, { k: "Pos1" });
  add("bild-hoch", 17.25, 1.5, 1, { k: "Bild|↑" });
  add("entf", 15.25, 2.5, 1, { k: "Entf" });
  add("ende", 16.25, 2.5, 1, { k: "Ende" });
  add("bild-runter", 17.25, 2.5, 1, { k: "Bild|↓" });
  add("pfeil-hoch", 16.25, 4.5, 1, { m: "↑" });
  add("pfeil-links", 15.25, 5.5, 1, { m: "←" });
  add("pfeil-runter", 16.25, 5.5, 1, { m: "↓" });
  add("pfeil-rechts", 17.25, 5.5, 1, { m: "→" });

  // --- Ziffernblock ---
  add("num", 18.5, 1.5, 1, { k: "Num|⇩" });
  add("n-geteilt", 19.5, 1.5, 1, { m: "÷" });
  add("n-mal", 20.5, 1.5, 1, { m: "×" });
  add("n-minus", 21.5, 1.5, 1, { m: "−" });
  [["7", "Pos1"], ["8", "↑"], ["9", "Bild↑"]].forEach(([n, z], i) => add("n" + n, 18.5 + i, 2.5, 1, { m: n, z }));
  add("n-plus", 21.5, 2.5, 1, { m: "+" }, 2);
  [["4", "←"], ["5", ""], ["6", "→"]].forEach(([n, z], i) => add("n" + n, 18.5 + i, 3.5, 1, { m: n, z }));
  [["1", "Ende"], ["2", "↓"], ["3", "Bild↓"]].forEach(([n, z], i) => add("n" + n, 18.5 + i, 4.5, 1, { m: n, z }));
  add("n-enter", 21.5, 4.5, 1, { k: "Enter" }, 2);
  add("n0", 18.5, 5.5, 2, { m: "0", z: "Einfg" });
  add("n-komma", 20.5, 5.5, 1, { m: ",", z: "Entf" });

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const txt = (cls, x, y, s) => s ? `<text class="${cls}" x="${x}" y="${y}">${esc(s)}</text>` : "";

  function keySVG(k) {
    const x = k.x * U + 1.5, y = k.y * U + 1.5, w = k.w * U - 3, h = k.h * U - 3;
    const form = k.id === "enter"
      // ISO-Eingabetaste: oben breit (1,5), unten schmal (1,25), rechtsbündig
      ? `<path class="cap" d="M${x + 4} ${y} H${x + w - 4} q4 0 4 4 V${y + h - 4} q0 4 -4 4 H${x + 14} q-4 0 -4 -4 V${y + U - 3} H${x + 4} q-4 0 -4 -4 V${y + 4} q0 -4 4 -4 z"/>`
      : `<rect class="cap" x="${x}" y="${y}" width="${w}" height="${h}" rx="4.5"/>`;
    const l = k.leg, bx = x + 6, off = k.id === "enter" ? 10 : 0;
    const klein = (l.k || "").split("|");
    return `<g class="kbd-key" data-key="${k.id}">${form}${
      txt("l-m", bx + off, y + 19, l.m)}${txt("l-o", bx, y + 15, l.o)}${txt("l-o", bx, y + 31, l.u)}${
      txt("l-g", x + w - 13, y + 31, l.g)}${txt("l-k", x + 4, y + 14, klein[0])}${txt("l-k", x + 4, y + 26, klein[1])}${
      txt("l-k", x + 4, y + 31, l.z)}</g>`;
  }

  function svg() {
    const W = 22.5 * U, H = 6.5 * U;
    const led = [0, 1, 2].map(i => `<circle cx="${19.2 * U + i * 48}" cy="${0.5 * U}" r="3" class="led"/>`).join("");
    return `<svg viewBox="-12 -12 ${W + 24} ${H + 24}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Deutsche Standardtastatur">
      <rect class="gehaeuse" x="-12" y="-12" width="${W + 24}" height="${H + 24}" rx="12"/>${led}${keys.map(keySVG).join("")}</svg>`;
  }

  // Beschriftung für die vergrößerten Tasten unter der Tastatur
  const NAMEN = {
    "strg-l": "Strg", "shift-l": "⇧ Umschalt", "backspace": "⟵ Rücktaste", "entf": "Entf", "pos1": "Pos1", "ende": "Ende",
    "pfeil-links": "←", "pfeil-rechts": "→", "pfeil-hoch": "↑", "pfeil-runter": "↓", "alt": "Alt", "altgr": "Alt Gr", "enter": "Enter ↵",
  };
  const istModifikator = (id) => /^(strg|shift|alt)/.test(id);

  // Zerlegt z. B. ["strg-l","x","v"] in [["strg-l","x"],["strg-l","v"]]
  function schritte(ids) {
    const mod = ids.filter(istModifikator), rest = ids.filter(k => !istModifikator(k));
    return rest.length ? rest.map(k => [...mod, k]) : [mod];
  }

  function kombiHTML(ids) {
    return schritte(ids).map(s => `<span class="kombi">${
      s.map(k => `<kbd data-key="${k}">${NAMEN[k] || k.toUpperCase()}</kbd>`).join("<i>+</i>")}</span>`)
      .join(`<span class="kombi-dann">dann</span>`);
  }

  // Als Satzteil, z. B. "Strg + X, dann Strg + V"
  const WORT = { "shift-l": "Umschalt", "backspace": "Rücktaste", "pfeil-links": "Pfeil links", "pfeil-rechts": "Pfeil rechts" };
  function kombiText(ids) {
    return schritte(ids).map(s => s.map(k => WORT[k] || NAMEN[k] || k.toUpperCase()).join(" + ")).join(", dann ");
  }

  return { svg, schritte, kombiHTML, kombiText };
})();
