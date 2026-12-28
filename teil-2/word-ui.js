/* =====================================================================
   WORD-OBERFLÄCHE — Titelleiste, Menüband (Registerkarte „Start“),
   Lineale, Statusleiste und Kontextmenü nach dem Vorbild von Word für
   Microsoft 365 (deutsch). Alle Symbole sind selbst gezeichnet.
   data-cmd = Befehl, data-menu = öffnet eine Auswahlliste. Beides wird in
   engine.js ausgeführt; Knöpfe ohne Befehl zeigen einen kurzen Hinweis.
   ===================================================================== */

window.WordUI = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // --- Symbole (16er-Raster) ---
  const ic = (inner, s = 16) => `<svg class="ic" viewBox="0 0 16 16" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const linien = (arr) => arr.map(([x1, x2], i) => `<path d="M${x1} ${3 + i * 3.3}H${x2}"/>`).join("");
  const B = `stroke="#185abd"`;
  const I = {
    speichern: ic(`<path d="M2.5 2.5h9l2 2v9h-11z"/><path d="M5 2.5v4h5v-4M4.5 13.5v-4.500h7v4.500"/>`),
    undo: ic(`<path ${B} d="M3 3v4h4M3.300 6.800C5 4 9 3.200 11.500 5.500S13 12 9 13.500"/>`),
    redo: ic(`<path ${B} d="M13 3v4H9M12.700 6.800C11 4 7 3.200 4.500 5.500S3 12 7 13.500"/>`),
    lupe: ic(`<circle cx="7" cy="7" r="4"/><path d="M10 10l3.500 3.500"/>`),
    einfuegen: ic(`<path d="M5 3H3v11h4M11 3h2v3"/><rect x="5" y="1.800" width="6" height="2.600" rx=".6"/><rect ${B} x="7.500" y="6.500" width="6.500" height="8"/>`, 28),
    schere: ic(`<circle ${B} cx="4.500" cy="12" r="1.900"/><circle ${B} cx="11.500" cy="12" r="1.900"/><path d="M5.600 10.300L11 2M10.400 10.300L5 2"/>`),
    kopieren: ic(`<path d="M10 4.500V2H3v9h2.500"/><rect ${B} x="5.500" y="4.500" width="7.500" height="9.500"/>`),
    pinsel: ic(`<path d="M9 7l4.500-4.500"/><path stroke="#c2761b" d="M6.500 6.500l3 3-4 4.500-3.500-3.500z"/>`),
    bullets: ic(`<g ${B}><circle cx="2.500" cy="3.500" r=".9"/><circle cx="2.500" cy="8" r=".9"/><circle cx="2.500" cy="12.500" r=".9"/></g><path d="M6 3.500h8M6 8h8M6 12.500h8"/>`),
    nummern: ic(`<path ${B} d="M2 2.500l1-.5v3M1.800 7h1.600L1.800 9.500h1.800M1.800 11.500h1.600v3H1.800"/><path d="M6 3.500h8M6 8h8M6 12.500h8"/>`),
    ebenen: ic(`<path ${B} d="M2 3.500h1M4 8h1M6 12.500h1"/><path d="M5 3.500h9M7 8h7M9 12.500h5"/>`),
    einzugM: ic(`<path d="M2 2.500h12M8 6h6M8 9.500h6M2 13h12"/><path ${B} d="M5.500 7.700H2M3.500 6L2 7.700l1.500 1.700"/>`),
    einzugP: ic(`<path d="M2 2.500h12M8 6h6M8 9.500h6M2 13h12"/><path ${B} d="M2 7.700h3.500M4 6l1.500 1.700L4 9.400"/>`),
    sortieren: ic(`<path d="M2 6.500L4 2l2 4.500M2.700 5h2.600M2.300 9.500h3.400l-3.400 4.500h3.400"/><path ${B} d="M11 2v11M8.800 10.800L11 13l2.200-2.200"/>`),
    absatz: ic(`<path d="M12.500 2.500H7a3 3 0 000 6h1.500M8.500 2.500v11M11 2.500v11"/>`),
    links: ic(linien([[2, 14], [2, 9], [2, 14], [2, 9]])),
    mitte: ic(linien([[2, 14], [4.500, 11.500], [2, 14], [4.500, 11.500]])),
    rechts: ic(linien([[2, 14], [7, 14], [2, 14], [7, 14]])),
    block: ic(linien([[2, 14], [2, 14], [2, 14], [2, 14]])),
    zeilen: ic(`<path d="M7 3h7M7 8h7M7 13h7"/><path ${B} d="M3.500 2.500v11M1.800 4.200l1.700-1.700 1.700 1.700M1.800 11.800l1.700 1.700 1.700-1.700"/>`),
    fuellen: ic(`<path d="M7 2l5.500 5.500-4.500 4.500-5-5z"/><path stroke="#c2761b" stroke-width="2.500" d="M2 14.500h12"/>`),
    rahmen: ic(`<path stroke-dasharray="1 1.500" d="M2.500 2.500h11v11M2.500 2.500v11M8 2.500v11M2.500 8h11"/><path d="M2.500 13.500h11"/>`),
    ersetzen: ic(`<path d="M2 6L3.500 2 5 6M2.500 4.800h2"/><path ${B} d="M9 8v6h2.200a1.600 1.600 0 000-3.200H9M11 10.800A1.400 1.400 0 0011 8H9"/><path d="M4 8.500v3h3M5.700 10l1.500 1.500L5.700 13"/>`),
    ecke: ic(`<path d="M3 7V3h4M7 7l5 5M12 8v4H8"/>`, 11),
    vorlagen: ic(`<rect x="2" y="2" width="12" height="12" rx="1"/><path ${B} d="M5 11l3-7 3 7M6 8.500h4"/>`, 28),
    zeiger: ic(`<path d="M5 2l7 6.500H8.700l1.800 4.200-1.700.8L7 9.200 5 11z"/>`),
    mikro: ic(`<rect ${B} x="6" y="1.500" width="4" height="7.500" rx="2"/><path d="M3.500 7.500a4.500 4.500 0 009 0M8 12v2.500M5.500 14.500h5"/>`, 28),
    editor: ic(`<path d="M2 3h8M2 6h6M2 9h4"/><path ${B} d="M13.500 5L7.500 11.500 6.500 14l2.600-.9 5.900-6.400z"/>`, 28),
    addins: ic(`<rect x="2" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/><path ${B} d="M11.500 2v5M9 4.500h5"/>`, 28),
    kommentar: ic(`<path d="M2 3h12v8H8l-3 3v-3H2z"/>`),
    freigeben: ic(`<path d="M7 4H2.500v9.500h9V10M9 2.500h5v5M14 2.500L7.500 9"/>`),
    stift: ic(`<path d="M11 2.500l2.500 2.500L6 12.500l-3.200.7.700-3.200z"/>`),
    datei: ic(`<path d="M4 1.500h5.500L13 5v9.500H4z"/><path d="M9.500 1.500V5H13M6 8h5M6 10.500h5"/>`, 18),
    lesen: ic(`<path d="M8 4C6 2.800 4 2.800 2 3.300v9c2-.5 4-.5 6 .7 2-1.200 4-1.200 6-.7v-9C12 2.800 10 2.800 8 4zM8 4v9"/>`),
    seite: ic(`<rect x="3" y="2" width="10" height="12"/><path d="M5 5h6M5 7.500h6M5 10h6"/>`),
    web: ic(`<rect x="2" y="3" width="12" height="10"/><path d="M2 6h12M6 6v7"/>`),
    text: ic(`<path d="M5 3H3v11h10V3h-2"/><rect x="5" y="1.800" width="6" height="2.600" rx=".6"/><path ${B} d="M6 12l2-5 2 5M6.700 10.500h2.600"/>`, 20),
  };

  const btn = (tip, inhalt, cmd, cls = "") =>
    `<button type="button" tabindex="-1" class="rb ${cls}" ${cmd ? `data-cmd="${cmd}"` : ""} title="${tip}">${inhalt}</button>`;
  const v = `<span class="v"></span>`;
  const b2 = (tip, inhalt, cmd, arg) => `<button type="button" tabindex="-1" class="rb" data-cmd="${cmd}" data-arg="${arg}" title="${tip}">${inhalt}</button>`;
  // Knopf mit kleinem Pfeil daneben: links Befehl, rechts Auswahl
  const split = (tip, inhalt, cmd, menu) => `<span class="split">${btn(tip, inhalt, cmd)}<button type="button" tabindex="-1" class="rb pf" data-menu="${menu}" title="${tip}: Auswahl">${v}</button></span>`;
  const gruppe = (name, inhalt, cls = "", ecke = "") => `<div class="rg ${cls}"><div class="rg-b">${inhalt}</div><div class="rg-l">${name}${ecke}</div></div>`;
  const zeile = (...x) => `<div class="rz">${x.join("")}</div>`;
  const VORLAGEN = ["Standard", "Kein Leerraum", "Überschrift 1", "Überschrift 2", "Titel", "Untertitel"];
  const vorlage = (n) => `<button type="button" tabindex="-1" class="vorlage" data-cmd="style" data-arg="${n}" title="${n}"><span class="vp" data-vp="${n}">AaBbCcDd</span><small>${n}</small></button>`;

  function bauen() {
    $("wordChrome").innerHTML = `
      <div class="wt">
        <span class="wt-app">${I.datei}</span>
        <span class="wt-auto" title="Automatisches Speichern">Automatisches Speichern <span class="schalter"></span></span>
        ${btn("Speichern (Strg+S)", I.speichern)}
        ${btn("Rückgängig (Strg+Z)", I.undo + v, "undo")}
        ${btn("Wiederholen (Strg+Y)", I.redo, "redo")}
        <span class="wt-name" id="docName"></span>
        <span class="wt-suche">${I.lupe} Suchen</span>
        <span class="wt-fenster" aria-hidden="true"><i>${ic(`<path d="M3 8h10"/>`)}</i><i>${ic(`<rect x="3.500" y="3.500" width="9" height="9"/>`)}</i><i>${ic(`<path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/>`)}</i></span>
      </div>
      <div class="wreg">
        ${["Datei", "Start", "Einfügen", "Zeichnen", "Entwurf", "Layout", "Referenzen", "Sendungen", "Überprüfen", "Ansicht", "Hilfe"]
          .map(t => `<button type="button" tabindex="-1" class="reg${t === "Start" ? " an" : ""}">${t}</button>`).join("")}
        <span class="wreg-r">
          ${btn("Kommentare", `${I.kommentar}<span class="lbl">Kommentare</span>`, "", "rand")}
          ${btn("Bearbeitung", `${I.stift}<span class="lbl">Bearbeitung</span>${v}`, "", "rand")}
          ${btn("Freigeben", `${I.freigeben}<span class="lbl">Freigeben</span>${v}`, "", "blau")}
        </span>
      </div>
      <div class="band">
        ${gruppe("Zwischenablage", btn("Einfügen (Strg+V)", `${I.einfuegen}<span>Einfügen</span>${v}`, "paste", "gross") +
          `<div class="rs">${btn("Ausschneiden (Strg+X)", `${I.schere}Ausschneiden`, "cut")}${btn("Kopieren (Strg+C)", `${I.kopieren}Kopieren`, "copy")}${btn("Format übertragen", `${I.pinsel}Format übertragen`)}</div>`)}
        ${gruppe("Schriftart", `<div class="rs">${zeile(
          `<button type="button" tabindex="-1" class="feld f-art" data-menu="font" title="Schriftart"><span id="boxFont"></span>${v}</button><button type="button" tabindex="-1" class="feld f-gr" data-menu="size" title="Schriftgrad"><span id="boxSize"></span>${v}</button>`,
          btn("Schriftgrad vergrößern", `<span class="ga">A<sup>^</sup></span>`, "groesser"), btn("Schriftgrad verkleinern", `<span class="ka">A<sup>ˇ</sup></span>`, "kleiner"),
          btn("Groß-/Kleinschreibung", `Aa${v}`), btn("Alle Formatierungen löschen", `A<sub class="rad">◇</sub>`, "clear"))}${zeile(
          btn("Fett (Strg+Umschalt+F)", "<b>F</b>", "b", "q"), btn("Kursiv (Strg+Umschalt+K)", "<i>K</i>", "i", "q"), btn("Unterstrichen (Strg+Umschalt+U)", `<u>U</u>`, "u", "q"),
          btn("Durchgestrichen", "<s>ab</s>", "s", "q"), btn("Tiefgestellt", "x<sub>2</sub>", "sub", "q"), btn("Hochgestellt", "x<sup>2</sup>", "sup", "q"),
          btn("Texteffekte und Typografie", `<span class="eff">A</span>${v}`), split("Texthervorhebungsfarbe", `<span class="hf" id="hfFarbe">ab</span>`, "hl", "hl"), split("Schriftfarbe", `<span class="sf" id="sfFarbe">A</span>`, "color", "color"))}</div>`, "", `<button type="button" tabindex="-1" class="start-knopf" data-cmd="dlg-schrift" title="Schriftart (Strg+D): alle Effekte">${I.ecke}</button>`)}
        ${gruppe("Absatz", `<div class="rs">${zeile(
          split("Aufzählungszeichen", I.bullets, "bullet", "bullet"), split("Nummerierung", I.nummern, "num", "num"), btn("Liste mit mehreren Ebenen", I.ebenen + v),
          btn("Einzug verkleinern", I.einzugM), btn("Einzug vergrößern", I.einzugP), btn("Sortieren", I.sortieren), btn("Alle anzeigen", I.absatz))}${zeile(
          b2("Linksbündig (Strg+L)", I.links, "align", "left"), b2("Zentriert (Strg+E)", I.mitte, "align", "center"), b2("Rechtsbündig (Strg+R)", I.rechts, "align", "right"), b2("Blocksatz (Strg+B)", I.block, "align", "justify"),
          `<button type="button" tabindex="-1" class="rb" data-menu="ls" title="Zeilen- und Absatzabstand">${I.zeilen}${v}</button>`, btn("Schattierung", I.fuellen + v), btn("Rahmen", I.rahmen + v))}</div>`)}
        ${gruppe("Formatvorlagen", `<div class="vorlagen">${VORLAGEN.map(n => vorlage(n)).join("")}</div>
          <button type="button" tabindex="-1" class="rb pf vor-mehr" data-menu="style" title="Weitere Formatvorlagen">${v}</button>
          <button type="button" tabindex="-1" class="rb gross vor-knopf" data-menu="style" title="Formatvorlagen">${I.vorlagen}<span>Vorlagen</span>${v}</button>`, "dehn")}
        ${gruppe("Bearbeiten", `<div class="rs">${btn("Suchen (Strg+F)", `${I.lupe}Suchen`, "suchen")}${btn("Ersetzen (Strg+H)", `${I.ersetzen}Ersetzen`, "ersetzen")}${btn("Alles markieren (Strg+A)", `${I.zeiger}Markieren${v}`, "markieren")}</div>`)}
        ${gruppe("Sprache", btn("Diktieren", `${I.mikro}<span>Diktieren</span>${v}`, "", "gross"), "weg2")}
        ${gruppe("Editor", btn("Editor", `${I.editor}<span>Editor</span>`, "", "gross"), "weg1")}
        ${gruppe("Add-Ins", btn("Add-Ins", `${I.addins}<span>Add-Ins</span>`, "", "gross"), "weg1")}
      </div>`;

    $("wordStatus").innerHTML = `
      <span>Seite 1 von 1</span><span id="stWoerter"></span><span>Deutsch (Deutschland)</span><span class="st-weg">Barrierefreiheit: Keine Probleme</span>
      <span class="st-r"><span class="st-weg">Fokus</span>${I.lesen}<b>${I.seite}</b>${I.web}<span class="zoom">−<i><em></em></i>+</span><span id="stZoom">100 %</span></span>`;
  }

  // --- Seitengröße: A4 im echten Verhältnis, Zoom passt sich dem Platz an ---
  const CM = 37.795;
  function zoomAnpassen() {
    const wrap = $("pagewrap");
    if (!wrap) return;
    const z = Math.max(0.7, Math.min(1.2, Math.floor((wrap.clientWidth - 64) / (21 * CM) * 20) / 20));
    wrap.style.setProperty("--z", z);
    $("stZoom").textContent = Math.round(z * 100) + " %";
    document.querySelector(".zoom em").style.left = (z * 50) + "%";
    lineal($("linealH"), 21, z, false);
    lineal($("linealV"), 29.7, z, true);
  }
  function lineal(host, laenge, z, hoch) {
    const cm = CM * z, L = laenge * cm, R = 2.5, n = [];
    const p = (a, b) => hoch ? [b, a] : [a, b];
    const rect = (a, l, f) => { const [x, y] = p(a, 0); return `<rect x="${x}" y="${y}" width="${hoch ? 14 : l}" height="${hoch ? l : 14}" fill="${f}"/>`; };
    for (let q = -R * 4 + 1; q < (laenge - R) * 4; q++) {
      const a = (R + q / 4) * cm;
      if (q % 4 === 0) {
        if (q !== 0) { const [x, y] = p(a, 7); n.push(`<text x="${x}" y="${y}" ${hoch ? `transform="rotate(-90 ${x} ${y})"` : ""} dy="3">${Math.abs(q / 4)}</text>`); }
      } else {
        const h = q % 2 === 0 ? 3 : 1.5, [x1, y1] = p(a, 7 - h), [x2, y2] = p(a, 7 + h);
        n.push(`<path d="M${x1} ${y1}L${x2} ${y2}"/>`);
      }
    }
    const [w, h] = p(L, 14);
    const griff = hoch ? "" : `<path class="griff" d="M${R * cm - 4} 0h8v3l-4 4-4-4zM${R * cm - 4} 14v-3l4-4 4 4v3z"/><path class="griff" d="M${L - R * cm - 4} 14v-3l4-4 4 4v3z"/>`;
    host.innerHTML = `<svg width="${w}" height="${h}">${rect(0, L, "#dcdcdc")}${rect(R * cm, L - 2 * R * cm, "#fff")}${n.join("")}${griff}</svg>`;
  }

  function status(gesamt, markiert) {
    const zahl = (t) => (t.trim().match(/\S+/g) || []).length;
    const g = zahl(gesamt), m = zahl(markiert || "");
    $("stWoerter").textContent = m ? `${m} von ${g} Wörtern` : `${g} ${g === 1 ? "Wort" : "Wörter"}`;
  }

  let hinweisTimer;
  function hinweis(text) {
    const h = $("wordHinweis");
    h.textContent = text; h.hidden = false;
    clearTimeout(hinweisTimer);
    hinweisTimer = setTimeout(() => { h.hidden = true; }, 2600);
  }

  bauen();
  zoomAnpassen();
  window.addEventListener("resize", zoomAnpassen);
  return { status, hinweis, zoomAnpassen, VORLAGEN, I };
})();
