/* =====================================================================
   ENGINE der Formatierungs-Apps
   Ablauf je Übung: Erklärung → Demo → Aufgabe. Die Demo klickt die
   echten Knöpfe der Word-Oberfläche an; geprüft wird das ganze Dokument
   gegen das Ziel (modell.js). Der Weg ist frei: Maus oder Tastatur.
   ===================================================================== */

window.Engine = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const M = window.Modell;
  const editor = $("editor"), popup = $("popup"), dlg = $("wdlg"), navi = $("navi"), ctx = $("ctxMenue");

  // ===== TEMPO DER DEMOS (Millisekunden, größer = langsamer) =====
  const TEMPO = { startpause: 1000, zeiger: 1400, markieren: 2000, vorKlick: 700, nachKlick: 1100, tippen: 180 };
  document.documentElement.style.setProperty("--t-zeiger", TEMPO.zeiger + "ms");

  const st = {
    uebungen: [], index: 0, phase: "erklaerung", status: {}, key: "", done: false, onComplete: null,
    doc: [], start: [], ziel: [], undo: [], redo: [],
    sel: null,                       // { a:[Absatz,Zeichen], f:[Absatz,Zeichen] }
    clip: null, farbe: "FF0000", marker: "FFFF00",
    suche: "", treffer: [], aktiv: -1, geklickt: false, antwort: null, hinweisStufe: 0,
  };
  const ue = () => st.uebungen[st.index];

  // -----------------------------------------------------------
  // Auswahl: Übersetzung zwischen Browser und Modell
  // -----------------------------------------------------------
  function posVon(node, off) {
    if (node === editor) return off >= st.doc.length ? [st.doc.length - 1, st.doc[st.doc.length - 1].t.length] : [off, 0];
    const p = (node.nodeType === 3 ? node.parentElement : node).closest("#editor > p");
    if (!p) return null;
    const r = document.createRange();
    r.selectNodeContents(p);
    r.setEnd(node, off);
    return [[...editor.children].indexOf(p), r.toString().length];
  }
  function domPos([p, o]) {
    const el = editor.children[p];
    if (!el) return [editor, 0];
    let rest = o, letzter = null;
    for (const s of el.childNodes) {
      const n = s.firstChild;
      if (!n) continue;
      letzter = n;
      if (rest <= n.length) return [n, rest];
      rest -= n.length;
    }
    return letzter ? [letzter, letzter.length] : [el, 0];
  }
  const vorher = (x, y) => x[0] < y[0] || x[0] === y[0] && x[1] <= y[1];
  function bereich() {
    if (!st.sel) return null;
    let { a, f } = st.sel;
    if (!vorher(a, f)) [a, f] = [f, a];
    // Dreifachklick endet am Anfang des nächsten Absatzes → am Absatzende enden
    if (f[0] > a[0] && f[1] === 0) f = [f[0] - 1, st.doc[f[0] - 1].t.length];
    return { p0: a[0], o0: a[1], p1: f[0], o1: f[1], leer: a[0] === f[0] && a[1] === f[1] };
  }
  function selLesen() {
    const s = getSelection();
    if (!s.rangeCount || !editor.contains(s.anchorNode) || !editor.contains(s.focusNode)) return;
    const a = posVon(s.anchorNode, s.anchorOffset), f = posVon(s.focusNode, s.focusOffset);
    if (a && f) st.sel = { a, f };
  }
  function selSetzen() {
    if (!st.sel) return;
    const [an, ao] = domPos(st.sel.a), [fn, fo] = domPos(st.sel.f);
    getSelection().setBaseAndExtent(an, ao, fn, fo);
  }
  const imDialog = () => !!(document.activeElement && document.activeElement.closest("#wdlg, #navi"));

  function zeichnen() {
    const b = bereich();
    M.zeichne(st.doc, editor, { treffer: st.treffer, auswahl: imDialog() && b && !b.leer ? b : null });
    if (st.sel && !imDialog()) selSetzen();
    anzeigen();
  }

  document.addEventListener("selectionchange", () => {
    if (st.phase !== "aufgabe" || imDialog()) return;
    selLesen();
    anzeigen();
  });

  // Menüband zeigt, was an der Auswahl gerade gilt
  function anzeigen() {
    const b = bereich();
    const zeichen = b ? auswahlZeichen(b) : [];
    const probe = zeichen.length ? zeichen : b && st.doc[b.p0].t.length ? [st.doc[b.p0].t[Math.max(0, b.o0 - 1)]] : [];
    const alle = (k) => probe.length > 0 && probe.every(z => z.f[k]);
    const ps = b ? st.doc.slice(b.p0, b.p1 + 1) : [];
    document.querySelectorAll("#wordChrome [data-cmd]").forEach(k => {
      const c = k.dataset.cmd, a = k.dataset.arg;
      let an = false;
      if (["b", "i", "u", "s", "sup", "sub"].includes(c)) an = alle(c);
      if (c === "align") an = ps.length > 0 && ps.every(p => p.align === a);
      if (c === "bullet" || c === "num") an = ps.length > 0 && ps.every(p => p.list && p.list.typ === c);
      if (c === "style") an = ps.length > 0 && ps.every(p => p.style === a);
      k.classList.toggle("an", an);
    });
    const stil = ps[0] && ps[0].style;
    const eins = (k, std) => { const w = new Set(probe.map(z => z.f[k] || std)); return w.size > 1 ? "" : [...w][0] || std; };
    const font = eins("font", /Überschrift|Titel$/.test(stil || "") && stil !== "Untertitel" ? "Calibri Light" : "Calibri");
    $("boxFont").textContent = font === "Calibri" ? "Calibri (Textkörper)" : font;
    $("boxSize").textContent = eins("size", { "Titel": 28, "Überschrift 1": 16, "Überschrift 2": 13 }[stil] || 11);
    const markiert = b && !b.leer ? st.doc.slice(b.p0, b.p1 + 1).map((p, i, l) => M.absatzText(p).slice(i ? 0 : b.o0, i === l.length - 1 ? b.o1 : undefined)).join(" ") : "";
    WordUI.status(M.text(st.doc), markiert);
  }

  // -----------------------------------------------------------
  // Änderungen am Dokument
  // -----------------------------------------------------------
  function merken() { st.undo.push(JSON.stringify([st.doc, st.sel])); st.redo = []; }
  function zurueck(von, nach) {
    if (!von.length) return;
    nach.push(JSON.stringify([st.doc, st.sel]));
    [st.doc, st.sel] = JSON.parse(von.pop());
    fertig();
  }
  function fertig() { sucheNeu(); zeichnen(); pruefen(); }

  function auswahlZeichen(b) {
    if (b.leer) return [];
    const out = [];
    for (let i = b.p0; i <= b.p1; i++) out.push(...st.doc[i].t.slice(i === b.p0 ? b.o0 : 0, i === b.p1 ? b.o1 : undefined));
    return out;
  }
  // Steht der Cursor nur in einem Wort, formatiert Word das ganze Wort.
  function zielZeichen() {
    const b = bereich();
    if (!b) return [];
    if (!b.leer) return auswahlZeichen(b);
    const t = st.doc[b.p0].t, w = (i) => t[i] && /[\p{L}\p{N}]/u.test(t[i].c);
    let a = b.o0, e = b.o0;
    if (!w(a - 1) || !w(e)) return [];
    while (w(a - 1)) a--;
    while (w(e)) e++;
    return t.slice(a, e);
  }
  function setze(z, k, v) {
    const gegen = { s: "ds", ds: "s", sup: "sub", sub: "sup", caps: "sc", sc: "caps" }[k];
    if (v) { z.f[k] = v; if (gegen) delete z.f[gegen]; } else delete z.f[k];
  }
  function zeichenFormat(fn) {
    const z = zielZeichen();
    if (!z.length) { WordUI.hinweis("Markiere zuerst den Text, den du formatieren willst."); return; }
    merken();
    fn(z);
    fertig();
  }
  const umschalten = (k) => zeichenFormat(z => { const an = !z.every(x => x.f[k]); z.forEach(x => setze(x, k, an)); });
  function absatzFormat(fn) {
    const b = bereich();
    if (!b) { WordUI.hinweis("Klicke zuerst in den Absatz, den du ändern willst."); return; }
    merken();
    fn(st.doc.slice(b.p0, b.p1 + 1));
    fertig();
  }
  function liste(typ, z) {
    absatzFormat(ps => {
      const weg = !z && ps.every(p => p.list && p.list.typ === typ);
      ps.forEach(p => { p.list = weg ? null : { typ, z: z || (typ === "bullet" ? "•" : "1.") }; });
    });
  }
  const GROESSEN = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

  function loescheBereich(b) {
    const p = st.doc[b.p0], q = st.doc[b.p1];
    p.t = [...p.t.slice(0, b.o0), ...q.t.slice(b.o1)];
    st.doc.splice(b.p0 + 1, b.p1 - b.p0);
    st.sel = { a: [b.p0, b.o0], f: [b.p0, b.o0] };
  }
  function einfuegen(absaetze) {              // [[Zeichen…], …]
    let b = bereich();
    if (!b) return;
    if (!b.leer) { loescheBereich(b); b = bereich(); }
    const p = st.doc[b.p0], rest = p.t.splice(b.o0);
    p.t.push(...absaetze[0]);
    let i = b.p0;
    absaetze.slice(1).forEach(z => { i++; st.doc.splice(i, 0, { ...st.doc[i - 1], t: [...z] }); });
    const o = st.doc[i].t.length;
    st.doc[i].t.push(...rest);
    st.sel = { a: [i, o], f: [i, o] };
  }
  function tippen(text) {
    const b = bereich();
    if (!b) return;
    const vor = st.doc[b.p0].t[b.leer ? b.o0 - 1 : b.o0];
    const f = vor ? vor.f : {};
    merken();
    einfuegen(text.split(/\r?\n/).map(s => [...s].map(c => ({ c, f: { ...f } }))));
    fertig();
  }
  function entfernen(richtung, wort) {
    let b = bereich();
    if (!b) return;
    if (b.leer) {
      const p = st.doc[b.p0];
      if (richtung < 0 && b.o0 === 0 && p.list) { merken(); p.list = null; fertig(); return; }
      let o = b.o0 + richtung;
      if (wort) {
        const t = p.t.map(z => z.c);
        if (richtung < 0) { while (o > 0 && t[o] === " ") o--; while (o > 0 && t[o - 1] !== " ") o--; }
        else { while (o < t.length && t[o - 1] !== " ") o++; }
      }
      if (o < 0) { if (!b.p0) return; b = { p0: b.p0 - 1, o0: st.doc[b.p0 - 1].t.length, p1: b.p0, o1: 0 }; }
      else if (o > p.t.length) { if (b.p0 === st.doc.length - 1) return; b = { p0: b.p0, o0: b.o0, p1: b.p0 + 1, o1: 0 }; }
      else b = { p0: b.p0, o0: Math.min(o, b.o0), p1: b.p0, o1: Math.max(o, b.o0) };
    }
    merken();
    loescheBereich(b);
    fertig();
  }

  editor.addEventListener("beforeinput", (e) => {
    if (e.inputType === "insertCompositionText") return;
    e.preventDefault();
    if (st.phase !== "aufgabe") return;
    selLesen();
    const t = e.inputType;
    if (t === "insertText" || t === "insertReplacementText") tippen(e.data || "");
    else if (t === "insertParagraph" || t === "insertLineBreak") {
      const b = bereich();
      if (b && b.leer && st.doc[b.p0].list && !st.doc[b.p0].t.length) { merken(); st.doc[b.p0].list = null; fertig(); }
      else tippen("\n");
    }
    else if (t.startsWith("delete") && t !== "deleteByCut") entfernen(/Forward/.test(t) ? 1 : -1, /Word/.test(t));
  });
  editor.addEventListener("compositionend", (e) => { zeichnen(); if (e.data) tippen(e.data); });
  editor.addEventListener("dragstart", e => e.preventDefault());
  editor.addEventListener("drop", e => e.preventDefault());

  // Zwischenablage (eigene Kopie behält die Formatierung)
  function kopieren(ausschneiden) {
    const b = bereich();
    if (!b || b.leer) return "";
    st.clip = [];
    for (let i = b.p0; i <= b.p1; i++) st.clip.push(M.kopie(st.doc[i].t.slice(i === b.p0 ? b.o0 : 0, i === b.p1 ? b.o1 : undefined)));
    if (ausschneiden) { merken(); loescheBereich(b); fertig(); }
    return st.clip.map(z => z.map(x => x.c).join("")).join("\n");
  }
  ["copy", "cut"].forEach(n => editor.addEventListener(n, (e) => {
    if (st.phase !== "aufgabe") return;
    e.preventDefault();
    const t = kopieren(n === "cut");
    if (t) e.clipboardData.setData("text/plain", t);
  }));
  editor.addEventListener("paste", (e) => { e.preventDefault(); if (st.phase === "aufgabe") befehl("paste"); });

  // -----------------------------------------------------------
  // Befehle aus Menüband, Listen, Dialogen und Tastatur
  // -----------------------------------------------------------
  function befehl(cmd, arg) {
    if (st.phase === "aufgabe" && !imDialog()) selLesen();
    switch (cmd) {
      case "b": case "i": case "u": case "s": case "sup": case "sub": umschalten(cmd); break;
      case "font": zeichenFormat(z => z.forEach(x => setze(x, "font", arg))); break;
      case "size": zeichenFormat(z => z.forEach(x => setze(x, "size", +arg))); break;
      case "groesser": case "kleiner": zeichenFormat(z => z.forEach(x => {
        const g = x.f.size || 11;
        x.f.size = cmd === "groesser" ? GROESSEN.find(n => n > g) || g : [...GROESSEN].reverse().find(n => n < g) || g;
      })); break;
      case "color": case "hl": {
        if (arg === undefined) arg = cmd === "color" ? st.farbe : st.marker;
        else if (arg) { st[cmd === "color" ? "farbe" : "marker"] = arg; $(cmd === "color" ? "sfFarbe" : "hfFarbe").style.borderBottomColor = "#" + arg; }
        zeichenFormat(z => z.forEach(x => setze(x, cmd, arg)));
        break;
      }
      case "clear": zeichenFormat(z => z.forEach(x => { const hl = x.f.hl; x.f = hl ? { hl } : {}; })); break;
      case "align": absatzFormat(ps => ps.forEach(p => { p.align = arg; })); break;
      case "ls": absatzFormat(ps => ps.forEach(p => { p.ls = +arg; })); break;
      case "style": absatzFormat(ps => ps.forEach(p => { p.style = arg; })); break;
      case "bullet": case "num": liste(cmd, arg); break;
      case "undo": zurueck(st.undo, st.redo); break;
      case "redo": zurueck(st.redo, st.undo); break;
      case "copy": case "cut": if (!kopieren(cmd === "cut")) WordUI.hinweis("Markiere zuerst einen Text."); break;
      case "paste": if (!st.clip) WordUI.hinweis("Die Zwischenablage ist leer."); else { merken(); einfuegen(M.kopie(st.clip)); fertig(); } break;
      case "markieren": st.sel = { a: [0, 0], f: [st.doc.length - 1, st.doc[st.doc.length - 1].t.length] }; zeichnen(); break;
      case "dlg-schrift": dialogSchrift(); break;
      case "suchen": naviAuf(); break;
      case "ersetzen": dialogErsetzen(); break;
    }
  }

  const TASTEN = {
    "us+f": ["b"], "us+k": ["i"], "us+u": ["u"], "us+l": ["bullet"], "e": ["align", "center"], "l": ["align", "left"], "r": ["align", "right"],
    "b": ["align", "justify"], "f": ["suchen"], "h": ["ersetzen"], "d": ["dlg-schrift"], "z": ["undo"], "y": ["redo"], "us+z": ["redo"],
    "a": ["markieren"], "#": ["sub"], "+": ["sup"], "s": ["speichern"],
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { popupZu(); ctx.hidden = true; if (!dlg.hidden) dialogZu(); return; }
    if (document.querySelector("dialog[open]")) return;
    let c = null;
    if ((e.ctrlKey || e.metaKey) && !e.altKey) c = TASTEN[(e.shiftKey ? "us+" : "") + e.key.toLowerCase()];
    else if (e.altKey && !e.ctrlKey && /^[12]$/.test(e.key)) c = ["style", "Überschrift " + e.key];
    if (!c) return;
    if (imDialog() && !["suchen", "ersetzen"].includes(c[0])) return;      // Tippen im Suchfeld nicht stören
    e.preventDefault();
    if (e.repeat || c[0] === "speichern") return;
    if (st.phase !== "aufgabe") { nurInUebung(); return; }
    popupZu();
    befehl(...c);
  });

  const nurInUebung = () => WordUI.hinweis(st.phase === "demo" ? "Schau dir erst die Demo an. Danach bist du dran." : "Gehe zuerst zur Übung – dann kannst du hier arbeiten.");

  // Klicks auf Menüband, Auswahllisten und Rechtsklick-Menü
  [$("wordChrome"), popup, ctx].forEach(host => {
    host.addEventListener("mousedown", e => e.preventDefault());          // Markierung im Text bleibt erhalten
    host.addEventListener("contextmenu", e => e.preventDefault());
    host.addEventListener("click", (e) => {
      const k = e.target.closest("button, .wt-suche, .wt-auto");
      if (!k || k.disabled || k.matches(".reg.an")) return;
      if (e.isTrusted && st.phase !== "aufgabe") { nurInUebung(); return; }
      if (k.dataset.menu) { const offen = !popup.hidden && popup.dataset.typ === k.dataset.menu; popupZu(); if (!offen) popupAuf(k); return; }
      popupZu(); ctx.hidden = true;
      if (k.dataset.cmd) befehl(k.dataset.cmd, k.dataset.arg);
      else WordUI.hinweis("Diese Funktion brauchst du in diesen Übungen nicht.");
    });
  });
  document.addEventListener("mousedown", (e) => {
    if (!e.target.closest("#popup, [data-menu]")) popupZu();
    if (!e.target.closest("#ctxMenue")) ctx.hidden = true;
  });
  $("pagewrap").addEventListener("scroll", () => { popupZu(); ctx.hidden = true; });

  editor.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (st.phase !== "aufgabe") return;
    const b = bereich(), m = !!b && !b.leer, I = WordUI.I;
    const ein = (cmd, icon, t, an) => `<button type="button" tabindex="-1" data-cmd="${cmd}" ${an ? "" : "disabled"}><span>${icon}</span>${t}</button>`;
    ctx.innerHTML = ein("cut", I.schere, "Ausschneiden", m) + ein("copy", I.kopieren, "Kopieren", m) + ein("paste", I.text, "Einfügen", !!st.clip) + "<hr>" + ein("dlg-schrift", "A", "Schriftart…", m);
    ctx.hidden = false;
    ctx.style.left = Math.min(e.clientX, innerWidth - ctx.offsetWidth - 6) + "px";
    ctx.style.top = Math.min(e.clientY, innerHeight - ctx.offsetHeight - 6) + "px";
  });

  // -----------------------------------------------------------
  // Auswahllisten unter dem Menüband
  // -----------------------------------------------------------
  const THEMA = [["FFFFFF", "Weiß, Hintergrund 1"], ["000000", "Schwarz, Text 1"], ["E7E6E6", "Hellgrau, Hintergrund 2"], ["44546A", "Blaugrau, Text 2"], ["4472C4", "Blau, Akzent 1"],
    ["ED7D31", "Orange, Akzent 2"], ["A5A5A5", "Grau, Akzent 3"], ["FFC000", "Gold, Akzent 4"], ["5B9BD5", "Blau, Akzent 5"], ["70AD47", "Grün, Akzent 6"]];
  const STUFEN = { FFFFFF: [-5, -15, -25, -35, -50], "000000": [50, 35, 25, 15, 5], E7E6E6: [-10, -25, -50, -75, -90] };
  const STANDARD = [["C00000", "Dunkelrot"], ["FF0000", "Rot"], ["FFC000", "Orange"], ["FFFF00", "Gelb"], ["92D050", "Hellgrün"], ["00B050", "Grün"], ["00B0F0", "Hellblau"], ["0070C0", "Blau"], ["002060", "Dunkelblau"], ["7030A0", "Lila"]];
  const MARKER = [["FFFF00", "Gelb"], ["00FF00", "Hellgrün"], ["00FFFF", "Türkis"], ["FF00FF", "Rosa"], ["0000FF", "Blau"], ["FF0000", "Rot"], ["000080", "Dunkelblau"], ["008080", "Blaugrün"],
    ["008000", "Grün"], ["800080", "Violett"], ["800000", "Dunkelrot"], ["808000", "Dunkelgelb"], ["808080", "Grau-50 %"], ["C0C0C0", "Grau-25 %"], ["000000", "Schwarz"]];
  const mische = (hex, p) => [0, 2, 4].map(i => { const v = parseInt(hex.substr(i, 2), 16); return Math.round(p > 0 ? v + (255 - v) * p / 100 : v * (1 + p / 100)).toString(16).padStart(2, "0"); }).join("").toUpperCase();
  const feld = (cmd, [hex, name]) => `<button type="button" tabindex="-1" class="fb" data-cmd="${cmd}" data-arg="${hex}" title="${name}" aria-label="${name}" style="--f:#${hex}"></button>`;

  const LISTEN = {
    font: () => `<h4>Designschriftarten</h4>` + [["Calibri Light", "(Überschriften)"], ["Calibri", "(Textkörper)"]].map(([f, z]) => zeile("font", f, `<span style="font-family:${M.FONTS[f].replace(/"/g, "'")}">${f}</span><em>${z}</em>`)).join("")
      + `<h4>Alle Schriftarten</h4>` + ["Arial", "Cambria", "Comic Sans MS", "Courier New", "Georgia", "Times New Roman", "Verdana"].map(f => zeile("font", f, `<span style="font-family:${M.FONTS[f]}">${f}</span>`)).join(""),
    size: () => GROESSEN.map(g => zeile("size", g, g)).join(""),
    color: () => `<button type="button" tabindex="-1" class="pz" data-cmd="color" data-arg=""><i class="fb-auto"></i>Automatisch</button><h4>Designfarben</h4><div class="fbg">${THEMA.map(f => feld("color", f)).join("")}</div>
      <div class="fbg stufen">${[0, 1, 2, 3, 4].map(n => THEMA.map(([h, name]) => { const p = (STUFEN[h] || [80, 60, 40, -25, -50])[n]; return feld("color", [mische(h, p), `${name}, ${Math.abs(p)} % ${p > 0 ? "heller" : "dunkler"}`]); }).join("")).join("")}</div>
      <h4>Standardfarben</h4><div class="fbg">${STANDARD.map(f => feld("color", f)).join("")}</div><button type="button" tabindex="-1" class="pz">Weitere Farben…</button>`,
    hl: () => `<div class="fbg marker">${MARKER.map(f => feld("hl", f)).join("")}</div><button type="button" tabindex="-1" class="pz" data-cmd="hl" data-arg=""><i class="fb-auto leer"></i>Keine Farbe</button>`,
    bullet: () => `<h4>Aufzählungszeichenbibliothek</h4><div class="bib">${["•", "○", "▪", "–", "➢", "✓"].map(z => `<button type="button" tabindex="-1" data-cmd="bullet" data-arg="${z}" title="${{ "•": "Punkt", "○": "Kreis", "▪": "Quadrat", "–": "Strich", "➢": "Pfeil", "✓": "Häkchen" }[z]}">${z}</button>`).join("")}</div>`,
    num: () => `<h4>Nummerierungsbibliothek</h4><div class="bib breit">${["1.", "1)", "a)", "I."].map(z => `<button type="button" tabindex="-1" data-cmd="num" data-arg="${z}">${{ "1.": "1. —<br>2. —<br>3. —", "1)": "1) —<br>2) —<br>3) —", "a)": "a) —<br>b) —<br>c) —", "I.": "I. —<br>II. —<br>III. —" }[z]}</button>`).join("")}</div>`,
    ls: () => ["1", "1.15", "1.5", "2", "2.5", "3"].map(z => zeile("ls", z, { 1: "1,0", 1.15: "1,15", 1.5: "1,5", 2: "2,0", 2.5: "2,5", 3: "3,0" }[z])).join("") + `<hr><button type="button" tabindex="-1" class="pz">Zeilenabstandsoptionen…</button>`,
    style: () => WordUI.VORLAGEN.map(n => zeile("style", n, `<span class="vp" data-vp="${n}">${n}</span>`)).join(""),
  };
  function zeile(cmd, arg, inhalt) { return `<button type="button" tabindex="-1" class="pz" data-cmd="${cmd}" data-arg="${arg}">${inhalt}</button>`; }

  function popupAuf(knopf) {
    const typ = knopf.dataset.menu;
    popup.dataset.typ = typ;
    popup.innerHTML = LISTEN[typ]();
    popup.hidden = false;
    const haupt = knopf.closest(".split") || knopf, r = haupt.getBoundingClientRect();
    popup.style.left = Math.max(4, Math.min(r.left, innerWidth - popup.offsetWidth - 8)) + "px";
    popup.style.top = r.bottom + 2 + "px";
    popup.style.maxHeight = innerHeight - r.bottom - 12 + "px";
    popup.scrollTop = 0;
    const b = bereich(), z = zielZeichen()[0], jetzt = { ls: b && st.doc[b.p0].ls, style: b && st.doc[b.p0].style, size: z && (z.f.size || 11), font: z && (z.f.font || "Calibri") }[typ];
    popup.querySelectorAll("[data-arg]").forEach(k => k.classList.toggle("an", jetzt !== undefined && k.dataset.arg === String(jetzt)));
  }
  function popupZu() { popup.hidden = true; }

  // -----------------------------------------------------------
  // Dialoge: Schriftart (Strg+D), Ersetzen (Strg+H), Navigation (Strg+F)
  // -----------------------------------------------------------
  function dialog(titel, inhalt, breite) {
    dlg.innerHTML = `<div class="wdlg-kopf"><span>${titel}</span><button type="button" data-zu aria-label="Schließen">✕</button></div><div class="wdlg-inhalt">${inhalt}</div>`;
    dlg.hidden = false;
    dlg.style.width = breite + "px";
    const w = document.querySelector(".wordwindow").getBoundingClientRect();
    dlg.style.left = Math.max(w.left + 8, w.right - breite - 40) + "px";
    dlg.style.top = Math.max(8, Math.min(innerHeight - dlg.offsetHeight - 12, 300)) + "px";
    dlg.querySelectorAll("[data-zu]").forEach(k => k.addEventListener("click", dialogZu));
  }
  function dialogZu() { dlg.hidden = true; dlg.innerHTML = ""; if (st.phase === "aufgabe") editor.focus(); zeichnen(); }
  // Dialog an der Titelleiste verschieben
  dlg.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".wdlg-kopf") || e.target.closest("button")) return;
    e.preventDefault();
    const x = e.clientX - dlg.offsetLeft, y = e.clientY - dlg.offsetTop;
    const zieh = (m) => { dlg.style.left = Math.max(0, Math.min(innerWidth - 80, m.clientX - x)) + "px"; dlg.style.top = Math.max(0, Math.min(innerHeight - 40, m.clientY - y)) + "px"; };
    addEventListener("pointermove", zieh);
    addEventListener("pointerup", () => removeEventListener("pointermove", zieh), { once: true });
  });
  // Klick auf nicht benötigte Teile der Dialoge während der Demo sperren
  [dlg, navi].forEach(h => h.addEventListener("click", (e) => {
    if (e.isTrusted && st.phase !== "aufgabe") { e.stopPropagation(); e.preventDefault(); nurInUebung(); }
  }, true));

  const EFFEKTE = [["s", "Durchgestrichen"], ["ds", "Doppelt durchgestrichen"], ["sup", "Hochgestellt"], ["sub", "Tiefgestellt"], ["sc", "Kapitälchen"], ["caps", "Großbuchstaben"]];
  function dialogSchrift() {
    const z = zielZeichen();
    if (!z.length) { WordUI.hinweis("Markiere zuerst den Text, den du formatieren willst."); return; }
    const alle = (k) => z.every(x => x.f[k]), eins = (k, std) => z.every(x => (x.f[k] || std) === (z[0].f[k] || std)) ? String(z[0].f[k] || std) : "";
    const opt = (l, w) => (w ? "" : "<option></option>") + l.map(x => `<option ${String(x) === w ? "selected" : ""}>${x}</option>`).join("");
    const schnitt = alle("b") && alle("i") ? "Fett Kursiv" : alle("b") ? "Fett" : alle("i") ? "Kursiv" : z.some(x => x.f.b || x.f.i) ? "" : "Standard";
    const alt = { font: eins("font", "Calibri"), size: eins("size", 11), schnitt };
    dialog("Schriftart", `<div class="wd-zeile"><label>Schriftart:<select id="fxFont">${opt(Object.keys(M.FONTS), alt.font)}</select></label>
      <label>Schriftschnitt:<select id="fxSchnitt">${opt(["Standard", "Kursiv", "Fett", "Fett Kursiv"], schnitt)}</select></label>
      <label>Schriftgrad:<select id="fxSize">${opt(GROESSEN, alt.size)}</select></label></div>
      <fieldset><legend>Effekte</legend>${EFFEKTE.map(([k, n]) => `<label><input type="checkbox" id="fx-${k}" ${alle(k) ? "checked" : ""}>${n}</label>`).join("")}</fieldset>
      <fieldset class="vorschau"><legend>Vorschau</legend><div id="fxVorschau"></div></fieldset>
      <div class="wd-knoepfe"><button type="button" id="dlgOk" class="haupt">OK</button><button type="button" data-zu>Abbrechen</button></div>`, 440);
    const neu = () => {
      const g = $("fxSchnitt").value, a = {};
      if ($("fxFont").value !== alt.font) a.font = $("fxFont").value;
      if ($("fxSize").value !== alt.size) a.size = +$("fxSize").value;
      if (g !== schnitt) { a.b = /Fett/.test(g); a.i = /Kursiv/.test(g); }
      EFFEKTE.forEach(([k]) => { if ($("fx-" + k).checked !== alle(k)) a[k] = $("fx-" + k).checked; });
      return a;
    };
    const zeig = () => {
      const p = M.kopie(z).slice(0, 40);
      p.forEach(x => Object.entries(neu()).forEach(([k, w]) => setze(x, k, w)));
      M.zeichne([{ t: p, align: "center", list: null, ls: 1, style: "Standard" }], $("fxVorschau"));
    };
    dlg.querySelectorAll("select, input").forEach(k => k.addEventListener("change", () => {
      const gegen = { "fx-s": "fx-ds", "fx-ds": "fx-s", "fx-sup": "fx-sub", "fx-sub": "fx-sup", "fx-sc": "fx-caps", "fx-caps": "fx-sc" }[k.id];
      if (gegen && k.checked) $(gegen).checked = false;
      zeig();
    }));
    zeig();
    $("dlgOk").addEventListener("click", () => {
      const a = neu();
      merken();
      z.forEach(x => Object.entries(a).forEach(([k, w]) => setze(x, k, w)));
      dialogZu();
      fertig();
    });
  }

  // --- Suchen ---
  function finde(q, { gross = false, ganz = false } = {}) {
    if (!q) return [];
    const out = [];
    st.doc.forEach((p, i) => {
      const t = M.absatzText(p), T = gross ? t : t.toLowerCase(), Q = gross ? q : q.toLowerCase();
      for (let n = T.indexOf(Q); n >= 0; n = T.indexOf(Q, n + Q.length)) {
        const w = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
        if (!ganz || !w(t[n - 1]) && !w(t[n + q.length])) out.push({ p: i, a: n, b: n + q.length });
      }
    });
    return out;
  }
  function sucheNeu() {
    if (navi.hidden) return;
    st.treffer = finde(st.suche);
    naviErgebnis();
  }
  function naviAuf() {
    navi.hidden = false;
    document.querySelector(".wordwindow").classList.add("navi-auf");
    navi.innerHTML = `<div class="navi-kopf"><b>Navigation</b><button type="button" id="naviZu" aria-label="Schließen">✕</button></div>
      <label class="navi-feld"><input id="naviSuche" type="text" autocomplete="off" spellcheck="false" placeholder="Dokument durchsuchen">${WordUI.I.lupe}</label>
      <div class="navi-tabs"><span>Überschriften</span><span>Seiten</span><span class="an">Ergebnisse</span></div><div id="naviErgebnis"></div>`;
    $("naviZu").addEventListener("click", () => { naviZu(); if (st.phase === "aufgabe") editor.focus(); zeichnen(); });
    $("naviSuche").addEventListener("input", (e) => { st.suche = e.target.value; st.aktiv = -1; st.geklickt = false; sucheNeu(); zeichnen(); pruefen(); });
    $("naviSuche").value = st.suche;
    WordUI.zoomAnpassen();
    sucheNeu(); zeichnen();
    $("naviSuche").focus();
  }
  function naviZu() {
    navi.hidden = true; navi.innerHTML = "";
    document.querySelector(".wordwindow").classList.remove("navi-auf");
    st.suche = ""; st.treffer = []; st.aktiv = -1;
    WordUI.zoomAnpassen();
  }
  function naviErgebnis() {
    const h = $("naviErgebnis");
    const e = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    h.innerHTML = !st.suche ? `<p>Gib oben ein Wort ein.</p>` : !st.treffer.length ? `<p>Keine Treffer</p>`
      : `<p>${st.treffer.length} ${st.treffer.length === 1 ? "Ergebnis" : "Ergebnisse"}</p>` + st.treffer.map((t, i) => {
        const s = M.absatzText(st.doc[t.p]);
        return `<button type="button" data-t="${i}" class="${i === st.aktiv ? "an" : ""}">${t.a > 25 ? "…" : ""}${e(s.slice(Math.max(0, t.a - 25), t.a))}<b>${e(s.slice(t.a, t.b))}</b>${e(s.slice(t.b, t.b + 30))}</button>`;
      }).join("");
    h.querySelectorAll("[data-t]").forEach(k => k.addEventListener("click", () => {
      st.aktiv = +k.dataset.t; st.geklickt = true;
      const t = st.treffer[st.aktiv];
      st.sel = { a: [t.p, t.a], f: [t.p, t.b] };
      naviErgebnis(); zeichnen(); pruefen();
    }));
  }

  // --- Ersetzen ---
  function dialogErsetzen() {
    dialog("Suchen und Ersetzen", `<div class="wd-tabs"><span>Suchen</span><span class="an">Ersetzen</span><span>Gehe zu</span></div>
      <label class="wd-feld">Suchen nach:<input id="erSuchen" type="text" autocomplete="off" spellcheck="false"></label>
      <label class="wd-feld">Ersetzen durch:<input id="erDurch" type="text" autocomplete="off" spellcheck="false"></label>
      <div id="erMehr" hidden><label><input type="checkbox" id="erGross">Groß-/Kleinschreibung beachten</label><label><input type="checkbox" id="erGanz">Nur ganzes Wort suchen</label></div>
      <p id="erMeldung" role="status"></p>
      <div class="wd-knoepfe"><button type="button" id="erErweitern">Erweitern &gt;&gt;</button><i></i><button type="button" id="erEins">Ersetzen</button><button type="button" id="erAlle">Alle ersetzen</button><button type="button" id="erWeiter" class="haupt">Weitersuchen</button><button type="button" data-zu>Abbrechen</button></div>`, 590);
    const opt = () => ({ gross: $("erGross").checked, ganz: $("erGanz").checked });
    const melde = (t) => { $("erMeldung").textContent = t; };
    // Word übernimmt die Großschreibung des gefundenen Wortes
    const passend = (alt, neu) => !$("erGross").checked && neu && /^\p{Lu}/u.test(alt) ? neu[0].toUpperCase() + neu.slice(1) : neu;
    const tausche = (t, neu) => {
      const z = st.doc[t.p].t, f = z[t.a].f, alt = z.slice(t.a, t.b).map(x => x.c).join(""), n = passend(alt, neu);
      z.splice(t.a, t.b - t.a, ...[...n].map(c => ({ c, f: { ...f } })));
      return n.length;
    };
    const naechster = (ab) => { const l = finde($("erSuchen").value, opt()); return l.find(t => vorher(ab, [t.p, t.a])) || l[0]; };
    const zeigen = (t) => { st.sel = { a: [t.p, t.a], f: [t.p, t.b] }; zeichnen(); };
    const weiter = () => {
      if (!$("erSuchen").value) { melde("Gib zuerst ein, wonach du suchst."); return; }
      const b = bereich(), t = naechster(b ? [b.p1, b.o1] : [0, 0]);
      if (t) { zeigen(t); melde("Gefunden. Der Treffer ist im Text markiert."); } else melde("Der Text wurde nicht gefunden.");
    };
    $("erErweitern").addEventListener("click", () => { $("erMehr").hidden = !$("erMehr").hidden; $("erErweitern").textContent = $("erMehr").hidden ? "Erweitern >>" : "<< Reduzieren"; dlg.style.top = Math.max(8, Math.min(dlg.offsetTop, innerHeight - dlg.offsetHeight - 12)) + "px"; });
    $("erWeiter").addEventListener("click", weiter);
    $("erEins").addEventListener("click", () => {
      const b = bereich(), t = b && !b.leer && finde($("erSuchen").value, opt()).find(x => x.p === b.p0 && b.p1 === b.p0 && x.a === b.o0 && x.b === b.o1);
      if (!t) { weiter(); return; }
      merken();
      const l = tausche(t, $("erDurch").value);
      st.sel = { a: [t.p, t.a + l], f: [t.p, t.a + l] };
      const n = naechster([t.p, t.a + l]);
      if (n) st.sel = { a: [n.p, n.a], f: [n.p, n.b] };
      melde(n ? "Ersetzt. Der nächste Treffer ist markiert." : "Ersetzt. Es gibt keine weiteren Treffer.");
      fertig();
    });
    $("erAlle").addEventListener("click", () => {
      const l = finde($("erSuchen").value, opt());
      if (!l.length) { melde($("erSuchen").value ? "Der Text wurde nicht gefunden." : "Gib zuerst ein, wonach du suchst."); return; }
      merken();
      [...l].reverse().forEach(t => tausche(t, $("erDurch").value));
      st.sel = { a: [0, 0], f: [0, 0] };
      melde(`Fertig. ${l.length} ${l.length === 1 ? "Stelle wurde" : "Stellen wurden"} ersetzt.`);
      fertig();
    });
    dlg.querySelectorAll("input[type=text]").forEach(k => k.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); weiter(); } }));
    zeichnen();
    $("erSuchen").focus();
  }

  // -----------------------------------------------------------
  // Prüfung und Rückmeldung
  // -----------------------------------------------------------
  function meldung(text, art) { const f = $("feedback"); if (f) { f.textContent = text; f.className = "feedback" + (art ? " " + art : ""); } }

  function pruefen() {
    if (st.phase !== "aufgabe" || st.done) return;
    const m = ue(), v = M.vergleiche(st.doc, st.start, st.ziel);
    if (!v.textAnders && v.ok && (!m.pruef || m.pruef(st))) {
      st.done = true;
      st.status[m.id] = "fertig";
      speichern(); fortschritt();
      meldung(m.lob || "Richtig! ✓", "ok");
      $("btnNext").disabled = false;
      const l = $("vglListe"); if (l) l.innerHTML = "";
      return;
    }
    if (m.vorlage) return;                                    // Hier wird erst auf Knopfdruck verglichen
    const wieder = " Mache den letzten Schritt mit Strg+Z rückgängig oder klicke auf „Übung wiederholen“.";
    const unveraendert = JSON.stringify(st.doc) === JSON.stringify(st.start);
    if (unveraendert || (!v.textAnders && v.ok)) { meldung(""); return; }
    if (v.textAnders) {
      const eigene = m.textHinweis && m.textHinweis(M.text(st.doc));
      const nurStart = M.text(st.doc) === M.text(st.start);
      meldung(eigene || (nurStart || m.mehrschritt ? "" : "Der Text ist jetzt anders als verlangt." + wieder), eigene || !(nurStart || m.mehrschritt) ? "hint" : "");
      return;
    }
    if (v.zuviel && !v.fehlt && !v.falsch) meldung("Fast! Das Ziel stimmt, aber du hast zu viel verändert." + wieder, "hint");
    else if (v.zuviel) meldung((m.falschHinweis || "Das war noch nicht die richtige Stelle oder Formatierung.") + wieder, "hint");
    else if (v.falsch) meldung("Die Stelle stimmt, aber die Formatierung ist eine andere. Lies die Aufgabe noch einmal.", "hint");
    else meldung(v.richtig ? "Das passt schon. Es fehlt aber noch etwas." : "", v.richtig ? "hint" : "");
  }

  const WAS = { align: "Ausrichtung", list: "Liste", ls: "Zeilenabstand", style: "Formatvorlage", b: "Fett", i: "Kursiv", u: "Unterstrichen", color: "Schriftfarbe", hl: "Hervorhebung", font: "Schriftart", size: "Schriftgröße", s: "Durchgestrichen", ds: "Doppelt durchgestrichen", sup: "Hochgestellt", sub: "Tiefgestellt", caps: "Großbuchstaben", sc: "Kapitälchen" };
  function mitVorlageVergleichen() {
    const v = M.vergleiche(st.doc, st.start, st.ziel), l = $("vglListe");
    if (v.textAnders) { l.innerHTML = `<li>Der Text selbst ist verändert. Mache das mit Strg+Z rückgängig.</li>`; return; }
    l.innerHTML = v.zeilen.length ? v.zeilen.map(z => `<li><b>Zeile ${z.nr + 1}:</b> ${z.was.map(k => WAS[k]).join(", ")}</li>`).join("") : "";
    if (v.zeilen.length) meldung(`Noch ${v.zeilen.length === 1 ? "eine Zeile ist" : v.zeilen.length + " Zeilen sind"} anders als die Vorlage:`, "hint");
  }

  // -----------------------------------------------------------
  // Tastatur im linken Bereich
  // -----------------------------------------------------------
  function tastaturHTML(m) {
    return m.keys ? `<div class="tastatur" id="tastatur"><button type="button" class="tastatur-bild" id="btnTastaturGross" title="Tastatur vergrößern">${Tastatur.svg()}<span>🔍 Vergrößern</span></button>
      <div class="kombis">${Tastatur.kombiHTML(m.keys)}</div></div>` : "";
  }
  function tastaturStarten(m) {
    if (!m.keys) return;
    const an = (host) => m.keys.forEach(k => host.querySelectorAll(`[data-key="${k}"]`).forEach(t => t.classList.add("key-active")));
    an($("tastatur"));
    $("btnTastaturGross").addEventListener("click", () => {
      const g = $("tastaturGross");
      g.innerHTML = `<div class="fenster-kopf"><h2>Mit diesen Tasten geht es auch</h2><button type="button" class="btn btn-ghost" data-zu>Schließen</button></div>${Tastatur.svg()}<div class="kombis">${Tastatur.kombiHTML(m.keys)}</div>`;
      an(g);
      g.showModal();
    });
  }
  ["tastaturGross", "uebersicht", "vorlageGross"].forEach(id => $(id).addEventListener("click", (e) => { if (e.target.id === id || e.target.closest("[data-zu]")) $(id).close(); }));

  // -----------------------------------------------------------
  // Demo: ein Mauszeiger bedient die echte Oberfläche
  // -----------------------------------------------------------
  let demoNr = 0;
  const zeiger = $("demoZeiger");
  const sichtbar = (q) => [...document.querySelectorAll(q)].find(k => { const r = k.getBoundingClientRect(); return k.offsetParent !== null && r.width > 0; });

  // Leitet die Demo-Schritte aus dem Unterschied zwischen Start und Ziel ab
  function autoDemo(m) {
    const start = M.parse(m.start), ziel = M.parse(m.ziel), schritte = [];
    const effekt = { ds: 1, sc: 1, caps: 1 };
    ziel.forEach((zp, i) => {
      let n = 0;
      const plan = (z, s) => M.ZEICHEN.filter(k => !M.gleich(k, s.f[k], z.f[k]));
      while (n < zp.t.length) {
        const p = plan(zp.t[n], start[i].t[n]), key = JSON.stringify([p, zp.t[n].f]);
        let e = n + 1;
        while (e < zp.t.length && JSON.stringify([plan(zp.t[e], start[i].t[e]), zp.t[e].f]) === key) e++;
        if (p.length) {
          schritte.push({ sel: [[i, n], [i, e]] });
          p.forEach(k => {
            const v = zp.t[n].f[k];
            if (effekt[k]) schritte.push({ klick: '[data-cmd="dlg-schrift"]' }, { klick: "#fx-" + k }, { klick: "#dlgOk" });
            else if (["color", "hl", "font", "size"].includes(k)) schritte.push({ klick: `[data-menu="${k}"]` }, { klick: `#popup [data-cmd="${k}"][data-arg="${v || (k === "size" ? 11 : k === "font" ? "Calibri" : "")}"]` });
            else schritte.push({ klick: `#wordChrome [data-cmd="${k}"]` });
          });
        }
        n = e;
      }
    });
    M.ABSATZ.forEach(k => {
      for (let i = 0; i < ziel.length; i++) {
        if (M.gleich(k, start[i][k], ziel[i][k])) continue;
        const v = JSON.stringify(ziel[i][k]);
        let e = i;
        while (e + 1 < ziel.length && !M.gleich(k, start[e + 1][k], ziel[e + 1][k]) && JSON.stringify(ziel[e + 1][k]) === v) e++;
        schritte.push(e > i ? { sel: [[i, 0], [e, ziel[e].t.length]] } : { cursor: [i, Math.min(4, ziel[i].t.length)] });
        const w = ziel[i][k];
        if (k === "align") schritte.push({ klick: `[data-cmd="align"][data-arg="${w}"]` });
        else if (k === "list") {
          if (w && w.z) schritte.push({ klick: `[data-menu="${w.typ}"]` }, { klick: `#popup [data-arg="${w.z}"]` });
          else schritte.push({ klick: `#wordChrome [data-cmd="${(w || start[i].list).typ}"]` });
        } else schritte.push({ klick: `[data-menu="${k}"]` }, { klick: `#popup [data-arg="${w}"]` });
        i = e;
      }
    });
    return schritte;
  }

  async function demoSpielen() {
    const nr = ++demoNr, m = ue();
    const warte = (ms) => new Promise((ok, stop) => setTimeout(() => nr === demoNr ? ok() : stop("ende"), ms));
    const zeigeAuf = async (x, y) => { zeiger.style.left = x + "px"; zeiger.style.top = y + "px"; await warte(TEMPO.zeiger); };
    const punkt = (pos) => { const [n, o] = domPos(pos), r = document.createRange(); r.setStart(n, o); r.collapse(true); const b = r.getBoundingClientRect(); return [b.left, b.top + b.height / 2]; };
    const text = (t) => { const s = $("demoText"); if (s) s.textContent = t; };
    try {
      dokumentLaden(m);
      const w = document.querySelector(".wordwindow").getBoundingClientRect();
      zeiger.style.transition = "none"; zeiger.style.left = w.left + w.width / 2 + "px"; zeiger.style.top = w.top + w.height * .7 + "px";
      void zeiger.offsetWidth; zeiger.style.transition = ""; zeiger.hidden = false;
      await warte(TEMPO.startpause);
      for (const s of m.demo || autoDemo(m)) {
        if (s.sel) {
          text("Text markieren");
          await zeigeAuf(...punkt(s.sel[0]));
          await warte(TEMPO.vorKlick);
          const [a, e] = s.sel, wege = [];
          for (let p = a[0]; p <= e[0]; p++) for (let o = p === a[0] ? a[1] + 1 : 0; o <= (p === e[0] ? e[1] : st.doc[p].t.length); o++) wege.push([p, o]);
          const teile = Math.min(wege.length, 24);
          zeiger.style.transition = "none";
          for (let i = 1; i <= teile; i++) {
            const z = wege[Math.ceil(i * wege.length / teile) - 1];
            st.sel = { a, f: z }; selSetzen(); anzeigen();
            const [x, y] = punkt(z); zeiger.style.left = x + "px"; zeiger.style.top = y + "px";
            await warte(TEMPO.markieren / teile);
          }
          zeiger.style.transition = "";
          await warte(TEMPO.vorKlick);
        } else if (s.cursor) {
          text("In den Absatz klicken");
          await zeigeAuf(...punkt(s.cursor));
          zeiger.classList.add("klickt"); await warte(400); zeiger.classList.remove("klickt");
          st.sel = { a: s.cursor, f: s.cursor }; zeichnen();
          await warte(TEMPO.nachKlick);
        } else if (s.tippe) {
          const f = document.querySelector(s.tippe[0]);
          text(`„${s.tippe[1]}“ eintippen`);
          const r = f.getBoundingClientRect(); await zeigeAuf(r.left + 30, r.top + r.height / 2);
          for (const c of s.tippe[1]) { f.value += c; f.dispatchEvent(new Event("input", { bubbles: true })); await warte(TEMPO.tippen); }
          await warte(TEMPO.nachKlick);
        } else {
          const k = sichtbar(s.klick);
          if (!k) continue;
          k.scrollIntoView({ block: "nearest" });
          const r = k.getBoundingClientRect(), name = k.title || k.closest("label")?.textContent || k.textContent;
          text(name.trim() === "AaBbCcDd" ? "" : `Auf „${name.trim()}“ klicken`);
          await zeigeAuf(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
          k.classList.add("demo-ring");
          await warte(TEMPO.vorKlick);
          zeiger.classList.add("klickt");
          k.click();
          await warte(400);
          zeiger.classList.remove("klickt"); k.classList.remove("demo-ring");
          await warte(TEMPO.nachKlick);
        }
      }
      text("Fertig. Jetzt bist du dran!");
      zeiger.hidden = true;
    } catch (e) { if (e !== "ende") throw e; }
  }

  // -----------------------------------------------------------
  // Ablauf
  // -----------------------------------------------------------
  function aufraeumen() {
    zeiger.hidden = true; zeiger.classList.remove("klickt");
    popupZu(); ctx.hidden = true; dlg.hidden = true; dlg.innerHTML = "";
    naviZu();
  }
  function dokumentLaden(m) {
    aufraeumen();
    st.start = M.parse(m.start); st.ziel = M.parse(m.ziel); st.doc = M.kopie(st.start);
    st.undo = []; st.redo = []; st.sel = null; st.clip = null; st.done = false; st.antwort = null; st.geklickt = false;
    st.farbe = "FF0000"; st.marker = "FFFF00"; $("sfFarbe").style.borderBottomColor = ""; $("hfFarbe").style.borderBottomColor = "";
    zeichnen();
  }

  function setPhase(phase) {
    demoNr++;
    st.phase = phase;
    const m = ue();
    editor.contentEditable = phase === "aufgabe" ? "true" : "false";
    dokumentLaden(m);
    $("docName").textContent = "Übung " + (st.index + 1) + " – " + m.title;
    $("familyLabel").textContent = m.thema;
    $("brandNum").textContent = m.nr;
    const kopf = (tag, cls) => `<div class="tags"><span class="phase-tag ${cls}">${tag}</span>${m.vorlage ? "" : `<span class="method-badge">${m.keys ? "🖱️⌨️ Maus oder Tastatur" : "🖱️ Maus"}</span>`}</div><h2 id="missionTitle">${m.title}</h2>`;
    const vorlage = m.vorlage ? `<div class="mini-rahmen"><span>Vorlage</span><div class="mini" id="mini"></div><button type="button" class="hint-toggle" id="btnVorlage">🔍 Vergrößern</button></div>` : "";
    const nav = {
      erklaerung: `${m.vorlage ? "" : `<button class="btn btn-primary" id="btnZurDemo">Demo ansehen →</button>`}<button class="btn ${m.vorlage ? "btn-primary" : "btn-ghost"}" id="btnSkipDemo">${m.vorlage ? "Zur Übung →" : "Direkt zur Übung →"}</button>`,
      demo: `<button class="btn btn-primary" id="btnJetztDu">Jetzt du! →</button><button class="btn btn-ghost" id="btnDemoNochmal">Demo wiederholen</button>`,
      aufgabe: `<button class="btn btn-primary" id="btnNext" disabled>Weiter →</button><button class="btn btn-ghost" id="btnRetry">Übung wiederholen</button>`,
    }[phase] + `<button class="btn btn-ghost" id="btnUeberspringen">Übung überspringen</button>`;
    $("panelBody").innerHTML = {
      erklaerung: () => kopf("So wird es gemacht!", "") + `<p class="explanation-text">${m.erklaerung}</p>` + vorlage,
      demo: () => kopf("Demo", "demo") + `<p class="explanation-text">${m.erklaerung}</p><p class="demo-text" id="demoText" role="status">Die Demo startet …</p>`,
      aufgabe: () => kopf("Deine Aufgabe", "aufgabe") + `<p class="instruction">${m.aufgabe}</p>
        ${m.frage ? `<div class="frage">${m.frage.optionen.map(o => `<button type="button" class="btn btn-ghost" data-o="${o}">${o}</button>`).join("")}</div>` : ""}
        ${m.hint ? `<div class="hintbox"><button class="hint-toggle" id="hintToggle">Tipp anzeigen</button><p class="hint-text" id="hintText" hidden>${m.hint}</p></div>` : ""}
        <div class="feedback" id="feedback" role="status"></div>${m.vorlage ? `<ul class="vgl" id="vglListe"></ul><button type="button" class="btn btn-ghost" id="btnVgl">Mit der Vorlage vergleichen</button>` : ""}` + vorlage,
    }[phase]() + tastaturHTML(m) + `<div class="panelnav">${nav}</div>`;
    document.querySelector(".missionpanel").scrollTop = 0;
    tastaturStarten(m);
    const auf = (id, fn) => { const k = $(id); if (k) k.addEventListener("click", fn); };
    auf("btnZurDemo", () => setPhase("demo"));
    auf("btnSkipDemo", () => setPhase("aufgabe"));
    auf("btnJetztDu", () => setPhase("aufgabe"));
    auf("btnDemoNochmal", demoSpielen);
    auf("btnRetry", () => setPhase("aufgabe"));
    auf("btnNext", naechste);
    auf("btnUeberspringen", ueberspringen);
    auf("btnVgl", mitVorlageVergleichen);
    auf("hintToggle", () => { const t = $("hintText"); t.hidden = !t.hidden; $("hintToggle").textContent = t.hidden ? "Tipp anzeigen" : "Tipp verbergen"; });
    if (m.vorlage) {
      M.zeichne(st.ziel, $("mini"));
      auf("btnVorlage", () => {
        const g = $("vorlageGross");
        g.innerHTML = `<div class="fenster-kopf"><h2>Vorlage</h2><button type="button" class="btn btn-ghost" data-zu>Schließen</button></div><div class="mini gross" id="miniGross"></div>`;
        M.zeichne(st.ziel, $("miniGross"));
        g.showModal();
      });
    }
    if (m.frage) document.querySelectorAll(".frage [data-o]").forEach(k => k.addEventListener("click", () => {
      if (st.done) return;
      if (st.suche.trim().toLowerCase() !== m.frage.suche.toLowerCase()) { meldung("Suche zuerst mit Strg+F im Dokument. Dann siehst du die Anzahl.", "hint"); return; }
      st.antwort = k.dataset.o;
      pruefen();
      if (!st.done) meldung("Schau noch einmal: Die Anzahl steht im Navigationsbereich.", "hint");
    }));
    if (phase === "aufgabe") { st.sel = { a: [0, 0], f: [0, 0] }; if (m.keinCursor !== false) editor.focus(); zeichnen(); }
    if (phase === "demo") demoSpielen();
  }

  function fortschritt() {
    const f = st.uebungen.filter(m => st.status[m.id] === "fertig").length;
    $("progressFill").style.width = Math.round(f / st.uebungen.length * 100) + "%";
    $("progressLabel").textContent = "Übung " + (st.index + 1) + " von " + st.uebungen.length;
  }
  function speichern() { try { localStorage.setItem(st.key, JSON.stringify({ index: st.index, status: st.status })); } catch (e) {} }
  function laden() {
    try {
      const d = JSON.parse(localStorage.getItem(st.key) || "{}");
      st.status = d.status || {};
      if (d.index > 0 && d.index < st.uebungen.length) st.index = d.index;
    } catch (e) {}
  }
  function geheZu(i) { st.index = i; speichern(); fortschritt(); setPhase("erklaerung"); }
  function naechste() {
    for (let i = st.index + 1; i < st.uebungen.length; i++) if (st.status[st.uebungen[i].id] !== "fertig") { geheZu(i); return; }
    abschluss();
  }
  function ueberspringen() { if (st.status[ue().id] !== "fertig") st.status[ue().id] = "uebersprungen"; naechste(); }
  function abschluss() {
    demoNr++; aufraeumen();
    st.phase = "ende";
    editor.contentEditable = "false";
    speichern(); fortschritt();
    const offen = st.uebungen.filter(m => st.status[m.id] !== "fertig").length;
    $("panelBody").innerHTML = offen ? `<span class="phase-tag aufgabe">Fast geschafft!</span><h2 id="missionTitle">${offen === 1 ? "Eine Übung ist noch offen" : offen + " Übungen sind noch offen"}</h2>
      <p class="explanation-text">In der Übersicht siehst du, welche Übungen du übersprungen hast. Klicke eine an, um sie nachzuholen.</p><div class="panelnav"><button class="btn btn-primary" id="btnOffene">Übersicht öffnen</button></div>`
      : `<span class="phase-tag aufgabe">Geschafft! 🎉</span><h2 id="missionTitle">${st.onComplete.title}</h2><p class="explanation-text">${st.onComplete.text}</p>`;
    if (offen) $("btnOffene").addEventListener("click", uebersicht);
  }

  function uebersicht() {
    const gruppen = new Map(), u = $("uebersicht");
    st.uebungen.forEach((m, i) => { if (!gruppen.has(m.thema)) gruppen.set(m.thema, []); gruppen.get(m.thema).push([m, i]); });
    const anz = (s) => st.uebungen.filter(m => st.status[m.id] === s).length;
    const eintrag = ([m, i]) => {
      const s = st.status[m.id] || "offen", hier = i === st.index && st.phase !== "ende";
      return `<li><button type="button" class="ue-zeile ${s}${hier ? " hier" : ""}" data-i="${i}" ${hier ? `aria-current="step"` : ""}><span class="ue-st" aria-hidden="true">${{ fertig: "✓", uebersprungen: "↷", offen: "" }[s]}</span>
        <span class="ue-nr">${i + 1}</span><span class="ue-t">${m.title}</span><span class="ue-w">${hier ? "hier bist du" : { fertig: "gelöst", uebersprungen: "übersprungen", offen: "offen" }[s]}</span></button></li>`;
    };
    u.innerHTML = `<div class="fenster-kopf"><div><h2 id="uebersichtTitel">Alle Übungen</h2><p>${anz("fertig")} von ${st.uebungen.length} gelöst${anz("uebersprungen") ? `, ${anz("uebersprungen")} übersprungen` : ""}. Klicke eine Übung an, um sie zu öffnen.</p></div>
      <button type="button" class="btn btn-ghost" data-zu>Schließen</button></div>
      <div class="ue-gruppen">${[...gruppen].map(([g, l]) => `<section><h3>${g}</h3><ul>${l.map(eintrag).join("")}</ul></section>`).join("")}</div>
      <div class="ue-fuss"><button type="button" class="btn btn-ghost" id="btnLoeschen">Fortschritt löschen und von vorn beginnen</button></div>`;
    u.querySelectorAll("[data-i]").forEach(k => k.addEventListener("click", () => { u.close(); geheZu(+k.dataset.i); }));
    $("btnLoeschen").addEventListener("click", (e) => {
      if (!e.target.dataset.sicher) { e.target.dataset.sicher = 1; e.target.textContent = "Wirklich alles löschen? Nochmal klicken."; return; }
      st.status = {}; u.close(); geheZu(0);
    });
    if (!u.open) u.showModal();
  }
  $("btnUebersicht").addEventListener("click", uebersicht);

  function start(uebungen, { key, onComplete }) {
    uebungen.forEach(m => { if (!m.start) m.start = M.ohneFormat(m.ziel); });
    Object.assign(st, { uebungen, key, onComplete });
    laden(); fortschritt();
    setPhase("erklaerung");
  }
  return { start, TEMPO, autoDemo, st };   // TEMPO, autoDemo und st: für Tests
})();
