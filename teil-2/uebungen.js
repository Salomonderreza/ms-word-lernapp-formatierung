/* =====================================================================
   ÜBUNGEN — Formatierung 2: Absätze, Formatvorlagen, Suchen und Ersetzen
   start = Ausgangsdokument, ziel = Lösung (Schreibweise: modell.js).
   Ohne start gilt der Zieltext ohne jede Formatierung.
   ===================================================================== */

(() => {
  "use strict";
  const C = { align: "center" }, R = { align: "right" }, J = { align: "justify" };
  const BU = { list: { typ: "bullet" } }, NU = { list: { typ: "num" } };
  const st = (style, mehr) => ({ style, ...mehr });
  const mit = (attr, ...texte) => texte.map(t => [t, attr]);
  const E = ["strg-l", "e"], SF = ["strg-l", "f"], SH = ["strg-l", "h"];

  const LANG = "Unsere Schülerzeitung erscheint zweimal im Jahr. In jeder Ausgabe berichten wir über Projekte, Ausflüge und Menschen aus der Schule. Wer mitmachen möchte, kommt einfach am Mittwoch in den Computerraum.";
  const LANG2 = "Im Praktikum habe ich zwei Wochen in einer Fahrradwerkstatt gearbeitet. Ich durfte Reifen wechseln, Bremsen einstellen und Kunden beraten. Am besten hat mir die Arbeit im Team gefallen.";

  const ausrichtung = [
    { id: "a1", title: "Eine Überschrift zentrieren", keys: E,
      erklaerung: "Die Ausrichtung gilt immer für den ganzen Absatz. Du musst nichts markieren: Es reicht, wenn der Cursor im Absatz steht. Zentrieren geht auch mit Strg+E.",
      aufgabe: "Zentriere die erste Zeile „Sommerfest am Samstag“.", hint: "In die erste Zeile klicken, dann in der Gruppe „Absatz“ auf „Zentriert“.",
      ziel: [["Sommerfest am Samstag", C], "Es gibt Musik, Spiele und Essen. Bringt gern Freunde mit."] },
    { id: "a2", title: "Das Datum nach rechts setzen", keys: ["strg-l", "r"],
      erklaerung: "In Briefen steht das Datum oft rechts. Dafür gibt es „Rechtsbündig“ (Strg+R). Mit Leerzeichen schieben ist falsch: Das verrutscht bei jeder Änderung.",
      aufgabe: "Setze die Zeile mit dem Datum rechtsbündig.", hint: "In die Datumszeile klicken, dann auf „Rechtsbündig“.",
      ziel: [["Köln, 12. Mai 2027", R], "Sehr geehrte Frau Nowak,", "vielen Dank für Ihre Einladung."] },
    { id: "a3", title: "Einen Text im Blocksatz setzen", keys: ["strg-l", "b"],
      erklaerung: "Beim Blocksatz sind beide Ränder gerade, wie in der Zeitung. Das funktioniert nur bei Text, der über mehrere Zeilen geht.",
      aufgabe: "Setze den langen Absatz in Blocksatz.", hint: "In den langen Absatz klicken, dann auf „Blocksatz“ (vierter Knopf).",
      ziel: ["Über uns", [LANG, J]] },
    { id: "a4", title: "Falsch zentrierten Text korrigieren", keys: ["strg-l", "l"],
      erklaerung: "Zentrierter Fließtext ist schwer zu lesen. Normaler Text gehört nach links: „Linksbündig“ (Strg+L).",
      aufgabe: "Der lange Absatz ist aus Versehen zentriert. Setze ihn wieder linksbündig. Die Überschrift bleibt zentriert.", hint: "Nur in den langen Absatz klicken, dann auf „Linksbündig“.",
      start: [["Mein Praktikum", C], [LANG2, C]], ziel: [["Mein Praktikum", C], LANG2] },
    { id: "a5", title: "Zwei Zeilen auf einmal zentrieren", keys: E,
      erklaerung: "Sollen mehrere Absätze gleich aussehen, markierst du sie zusammen. Es reicht, wenn jeder Absatz ein Stück weit markiert ist.",
      aufgabe: "Zentriere die ersten beiden Zeilen gemeinsam.", hint: "Von der ersten in die zweite Zeile ziehen, dann auf „Zentriert“.",
      ziel: [["Einladung", C], ["zum Theaterabend der Klasse 10b", C], "Wir freuen uns auf euch! Einlass ist ab 18 Uhr."] },
    { id: "a6", title: "Drei Ausrichtungen in einem Brief", mehrschritt: true,
      erklaerung: "In einem Brief kommen oft mehrere Ausrichtungen vor. Bearbeite einen Absatz nach dem anderen.",
      aufgabe: "1) Datum: rechtsbündig. 2) „Praktikumsbericht“: zentriert. 3) Langer Absatz: Blocksatz.", hint: "Immer zuerst in den Absatz klicken, dann den passenden Knopf wählen.",
      ziel: [["Bonn, 3. Juni 2027", R], ["Praktikumsbericht", C], [LANG2, J]] },
  ];

  const listen = [
    { id: "l1", title: "Eine Packliste mit Punkten",
      erklaerung: "Aufzählungszeichen machen aus einzelnen Zeilen eine übersichtliche Liste. Markiere alle Zeilen, die dazugehören, und klicke auf „Aufzählungszeichen“.",
      aufgabe: "Mache aus den vier Dingen unter „Packliste“ eine Aufzählung.", hint: "Von „Schlafsack“ bis „Ladekabel“ markieren. „Packliste“ selbst bleibt normal.",
      ziel: ["Packliste für die Klassenfahrt", ...mit(BU, "Schlafsack", "Regenjacke", "Zahnbürste", "Ladekabel")] },
    { id: "l2", title: "Schritte nummerieren",
      erklaerung: "Ist die Reihenfolge wichtig, nimmst du eine Nummerierung. Word zählt automatisch weiter.",
      aufgabe: "Nummeriere die vier Schritte.", hint: "Die vier Schritte markieren, dann auf „Nummerierung“ (Knopf neben der Aufzählung).",
      ziel: ["So druckst du dein Dokument:", ...mit(NU, "Dokument öffnen", "Auf „Datei“ klicken", "„Drucken“ wählen", "Drucker auswählen und bestätigen")] },
    { id: "l3", title: "Eine Checkliste mit Häkchen",
      erklaerung: "Über den kleinen Pfeil neben dem Knopf findest du andere Zeichen, zum Beispiel Häkchen.",
      aufgabe: "Setze vor die drei Punkte ein Häkchen.", hint: "Zeilen markieren, auf den kleinen Pfeil neben „Aufzählungszeichen“ klicken und das Häkchen wählen.",
      ziel: ["Meine Bewerbung ist fertig, wenn:", ...mit({ list: { typ: "bullet", z: "✓" } }, "Anschreiben unterschrieben", "Lebenslauf aktuell", "Zeugnis als Kopie dabei")] },
    { id: "l4", title: "Punkte in Zahlen umwandeln",
      erklaerung: "Du kannst die Art der Liste jederzeit wechseln, ohne etwas neu zu schreiben.",
      aufgabe: "Das ist eine Rangliste. Wandle die Punkte in eine Nummerierung um.", hint: "Die drei Zeilen markieren und auf „Nummerierung“ klicken.",
      start: ["Unsere beliebtesten Apps:", ...mit(BU, "Musik hören", "Nachrichten schreiben", "Videos schauen")],
      ziel: ["Unsere beliebtesten Apps:", ...mit(NU, "Musik hören", "Nachrichten schreiben", "Videos schauen")] },
    { id: "l5", title: "Ein Listenzeichen entfernen",
      erklaerung: "Klickst du noch einmal auf den Listen-Knopf, verschwindet das Zeichen wieder.",
      aufgabe: "Die Überschrift „Einkaufsliste“ hat aus Versehen einen Punkt bekommen. Entferne ihn nur dort.", hint: "In die Zeile „Einkaufsliste“ klicken, dann auf „Aufzählungszeichen“.",
      start: mit(BU, "Einkaufsliste", "Chips", "Cola", "Pappbecher"), ziel: ["Einkaufsliste", ...mit(BU, "Chips", "Cola", "Pappbecher")] },
    { id: "l6", title: "Zwei Listen in einem Dokument", mehrschritt: true,
      erklaerung: "Oft braucht ein Text beides: Punkte für Dinge ohne Reihenfolge, Zahlen für Schritte.",
      aufgabe: "1) Zutaten: Aufzählung mit Punkten. 2) Schritte unter „So geht es“: Nummerierung.", hint: "Zuerst die drei Zutaten markieren und den Knopf wählen, dann die drei Schritte.",
      ziel: ["Zutaten", ...mit(BU, "2 Bananen", "250 ml Milch", "1 Löffel Honig"), "So geht es", ...mit(NU, "Bananen schälen", "Alles in den Mixer geben", "Eine Minute mixen")] },
  ];

  const abstand = [
    { id: "z1", title: "Mehr Platz zwischen den Zeilen",
      erklaerung: "Der Zeilenabstand macht lange Texte lesbarer. Viele Lehrkräfte verlangen 1,5. Bitte nie mit der Enter-Taste Abstand schaffen!",
      aufgabe: "Stelle für den langen Absatz den Zeilenabstand 1,5 ein.", hint: "In den Absatz klicken, dann auf den Knopf mit dem blauen Doppelpfeil und „1,5“ wählen.",
      ziel: ["Über uns", [LANG, { ls: 1.5 }]] },
    { id: "z2", title: "Den ganzen Text mit doppeltem Abstand",
      erklaerung: "Doppelter Abstand lässt Platz für handschriftliche Korrekturen. Soll er überall gelten, markierst du vorher alles mit Strg+A.",
      aufgabe: "Stelle für den gesamten Text den Zeilenabstand 2,0 ein.", hint: "Strg+A drücken, dann den Zeilenabstand „2,0“ wählen.",
      ziel: mit({ ls: 2 }, "Mein Wochenende", "Am Samstag war ich mit meinem Bruder im Kino. Danach haben wir Pizza gegessen und noch lange über den Film geredet.", "Am Sonntag habe ich ausgeschlafen.") },
    { id: "z3", title: "Zu großen Abstand zurücksetzen",
      erklaerung: "Manchmal passt ein Text nur auf eine Seite, wenn du den Abstand wieder verkleinerst.",
      aufgabe: "Der Absatz hat den Abstand 3,0. Stelle ihn auf 1,0 zurück.", hint: "In den langen Absatz klicken und „1,0“ wählen.",
      start: ["Praktikumsbericht", [LANG2, { ls: 3 }]], ziel: ["Praktikumsbericht", LANG2] },
  ];

  const VORLAGE = "Nimm keine einzelne Formatierung wie Größe oder Farbe, sondern eine Formatvorlage.";
  const vorlagen = [
    { id: "v1", title: "Einen Titel festlegen", falschHinweis: VORLAGE,
      erklaerung: "Formatvorlagen sind fertige Gestaltungen: Schrift, Größe und Farbe auf einen Klick. So sieht alles einheitlich aus.",
      aufgabe: "Gib der ersten Zeile die Formatvorlage „Titel“.", hint: "In die erste Zeile klicken. In der Gruppe „Formatvorlagen“ auf den kleinen Pfeil klicken und „Titel“ wählen.",
      ziel: [["Mein Praktikumsbericht", st("Titel")], "Von März bis April war ich in einer Bäckerei."] },
    { id: "v2", title: "Eine Überschrift festlegen", keys: ["alt", "1"], falschHinweis: VORLAGE,
      erklaerung: "„Überschrift 1“ ist für die Kapitel gedacht. Word erkennt sie und kann daraus später ein Inhaltsverzeichnis bauen. Es geht auch mit Alt+1.",
      aufgabe: "Mache „Der Betrieb“ zu einer „Überschrift 1“.", hint: "In die Zeile klicken und „Überschrift 1“ wählen.",
      ziel: [["Der Betrieb", st("Überschrift 1")], "Die Bäckerei hat zwölf Angestellte und zwei Filialen."] },
    { id: "v3", title: "Mehrere Überschriften", mehrschritt: true, falschHinweis: VORLAGE,
      erklaerung: "Alle Kapitel bekommen dieselbe Formatvorlage. Änderst du später die Vorlage, ändern sich alle Überschriften zusammen.",
      aufgabe: "Gib „Anreise“, „Programm“ und „Kosten“ die Formatvorlage „Überschrift 1“.", hint: "Jede Zeile einzeln anklicken und „Überschrift 1“ wählen.",
      ziel: [["Anreise", st("Überschrift 1")], "Wir fahren mit dem Zug.", ["Programm", st("Überschrift 1")], "Stadtführung, Museum und Freizeit.", ["Kosten", st("Überschrift 1")], "Die Fahrt kostet 85 Euro."] },
    { id: "v4", title: "Kapitel und Unterkapitel", keys: ["alt", "1", "2"], mehrschritt: true, falschHinweis: VORLAGE,
      erklaerung: "Unterkapitel bekommen „Überschrift 2“ (Alt+2). So sieht man sofort, was zusammengehört.",
      aufgabe: "„Unser Team“ ist das Kapitel: „Überschrift 1“. „Redaktion“ und „Fotografie“ sind Unterkapitel: „Überschrift 2“.", hint: "Erst „Unser Team“, dann die beiden anderen Zeilen.",
      ziel: [["Unser Team", st("Überschrift 1")], ["Redaktion", st("Überschrift 2")], "Lea und Emre schreiben die Artikel.", ["Fotografie", st("Überschrift 2")], "Mira macht die Bilder."] },
    { id: "v5", title: "Eine falsche Überschrift zurücksetzen", falschHinweis: VORLAGE,
      erklaerung: "Mit der Formatvorlage „Standard“ wird aus einer Überschrift wieder normaler Text.",
      aufgabe: "Der Satz „Wir treffen uns um 8 Uhr.“ ist versehentlich eine Überschrift. Gib ihm die Formatvorlage „Standard“.", hint: "In den Satz klicken und „Standard“ wählen.",
      start: [["Treffpunkt", st("Überschrift 1")], ["Wir treffen uns um 8 Uhr.", st("Überschrift 1")]], ziel: [["Treffpunkt", st("Überschrift 1")], "Wir treffen uns um 8 Uhr."] },
  ];

  const T1 = ["Neuigkeiten aus dem Verein", "Das Training beginnt ab Mai um 17 Uhr. Wer nicht zum Training kommen kann, sagt bitte vorher ab.", "Am 10. Juni fällt das Training aus. Dafür gibt es am 12. Juni ein Zusatztraining."];
  const T2 = ["Hausordnung", "Fahrräder gehören in den Keller. Müll wird getrennt.", "Den Schlüssel für die Waschküche gibt es beim Hausmeister. Er ist montags und donnerstags da.", "Nach 22 Uhr ist Ruhe im Haus."];
  const suchen = [
    { id: "s1", title: "Ein Wort im Text suchen", keys: SF,
      erklaerung: "Strg+F öffnet links den Navigationsbereich. Word zeigt alle Treffer, auch als Teil längerer Wörter.",
      aufgabe: "Suche nach „Training“. Wie viele Ergebnisse findet Word?", hint: "Strg+F drücken, „Training“ eintippen und die Zahl im Navigationsbereich ablesen.",
      ziel: T1, frage: { suche: "Training", optionen: [2, 3, 4], richtig: 4 }, pruef: (s) => s.suche.trim().toLowerCase() === "training" && s.antwort === "4",
      demo: [{ klick: '[data-cmd="suchen"]' }, { tippe: ["#naviSuche", "Mai"] }], lob: "Richtig! ✓ Auch „Zusatztraining“ zählt mit." },
    { id: "s2", title: "Zu einer Stelle springen", keys: SF,
      erklaerung: "Klickst du auf ein Ergebnis, springt Word direkt zur Stelle. Das spart viel Lesen.",
      aufgabe: "Suche nach „Schlüssel“ und klicke auf das Ergebnis, um dorthin zu springen.", hint: "Strg+F, „Schlüssel“ eintippen, dann links auf das Ergebnis klicken.",
      ziel: T2, pruef: (s) => s.suche.trim().toLowerCase() === "schlüssel" && s.geklickt,
      demo: [{ klick: '[data-cmd="suchen"]' }, { tippe: ["#naviSuche", "Müll"] }, { klick: '#naviErgebnis [data-t="0"]' }] },
    { id: "s3", title: "Alle Stellen auf einmal ersetzen", keys: SH,
      erklaerung: "Mit Strg+H tauschst du ein Wort im ganzen Text aus. „Alle ersetzen“ erledigt alles in einem Schritt.",
      aufgabe: "Das Fest wurde verschoben. Ersetze überall „Freitag“ durch „Samstag“.", hint: "Strg+H, oben „Freitag“, unten „Samstag“ eintippen, dann „Alle ersetzen“.",
      start: ["Unser Fest ist am Freitag.", "Aufbau ist am Freitag ab 14 Uhr. Am Freitag um 18 Uhr geht es los.", "Wer am Freitag helfen kann, meldet sich bei Tom."],
      ziel: ["Unser Fest ist am Samstag.", "Aufbau ist am Samstag ab 14 Uhr. Am Samstag um 18 Uhr geht es los.", "Wer am Samstag helfen kann, meldet sich bei Tom."],
      textHinweis: (t) => /Freitag/.test(t) && /Samstag/.test(t) ? "Es steht noch an mindestens einer Stelle „Freitag“. Nimm „Alle ersetzen“." : "",
      demo: [{ klick: '[data-cmd="ersetzen"]' }, { tippe: ["#erSuchen", "Freitag"] }, { tippe: ["#erDurch", "Samstag"] }, { klick: "#erAlle" }] },
    { id: "s4", title: "Nur eine Stelle ersetzen", keys: SH,
      erklaerung: "Soll nur eine Stelle geändert werden, gehst du mit „Weitersuchen“ von Treffer zu Treffer und klickst erst beim richtigen auf „Ersetzen“.",
      aufgabe: "Nur das Konzert wurde auf „Mittwoch“ verlegt. Ersetze „Montag“ nur im letzten Satz. Die beiden Proben bleiben am Montag.", hint: "Strg+H, beide Felder ausfüllen, dreimal „Weitersuchen“, dann „Ersetzen“.",
      start: ["Am Montag ist die erste Probe.", "Am Montag danach ist die zweite Probe.", "Das Konzert ist an einem Montag im Mai."],
      ziel: ["Am Montag ist die erste Probe.", "Am Montag danach ist die zweite Probe.", "Das Konzert ist an einem Mittwoch im Mai."],
      textHinweis: (t) => /Am Mittwoch/.test(t) ? "Auch eine Probe hat sich geändert. Mache das mit Strg+Z rückgängig und gehe mit „Weitersuchen“ bis zum letzten Satz." : "",
      demo: [{ klick: '[data-cmd="ersetzen"]' }, { tippe: ["#erSuchen", "Montag"] }, { tippe: ["#erDurch", "Mittwoch"] }, { klick: "#erWeiter" }, { klick: "#erWeiter" }, { klick: "#erWeiter" }, { klick: "#erEins" }] },
    { id: "s5", title: "Die Falle beim Ersetzen", keys: SH,
      erklaerung: "Vorsicht bei kurzen Wörtern: „er“ steckt auch in „der“ oder „immer“. Unter „Erweitern“ gibt es dafür „Nur ganzes Wort suchen“.",
      aufgabe: "Der Text soll über Lea sein. Ersetze überall „er“ durch „sie“, aber nur, wenn „er“ ein eigenes Wort ist.", hint: "Strg+H, Felder ausfüllen, „Erweitern“, Häkchen bei „Nur ganzes Wort suchen“, dann „Alle ersetzen“.",
      start: ["Lea macht ein Praktikum. Er ist freundlich und er lernt schnell.", "Der Chef sagt, dass er immer pünktlich ist."],
      ziel: ["Lea macht ein Praktikum. Sie ist freundlich und sie lernt schnell.", "Der Chef sagt, dass sie immer pünktlich ist."],
      textHinweis: (t) => /dsie|immsie|lsie|Dsie|lsient/i.test(t) ? "Da ist die Falle! „er“ steckt auch in „Der“, „lernt“ und „immer“. Drücke Strg+Z und setze unter „Erweitern“ das Häkchen bei „Nur ganzes Wort suchen“." : "",
      lob: "Richtig! ✓ Word hat sogar die Großschreibung übernommen.",
      demo: [{ klick: '[data-cmd="ersetzen"]' }, { tippe: ["#erSuchen", "er"] }, { tippe: ["#erDurch", "sie"] }, { klick: "#erErweitern" }, { klick: "#erGanz" }, { klick: "#erAlle" }] },
  ];

  const VT = "Links siehst du, wie das fertige Dokument aussehen soll. Rechts steht nur der reine Text. Finde selbst heraus, welche Formatierungen fehlen. Du brauchst alles, was du bisher gelernt hast.";
  const VA = "Gestalte den Text rechts genau wie die Vorlage.";
  const abschluss = [
    { id: "x1", title: "Ein Aushang", vorlage: true, erklaerung: VT, aufgabe: VA, hint: "Hier stecken drin: eine Formatvorlage, dreimal Zentrieren, eine Aufzählung und eine Farbe.",
      ziel: [["Flohmarkt", st("Titel", C)], ["Samstag, 10 Uhr, Schulhof", C], "Das gibt es bei uns:", ...mit(BU, "Bücher und Spiele", "Kleidung", "Waffeln und Kaffee"), ["{b,color=FF0000|Der Eintritt ist frei!}", C]] },
    { id: "x2", title: "Ein Rezept", vorlage: true, erklaerung: VT, aufgabe: VA, hint: "Hier stecken drin: „Titel“, zweimal „Überschrift 1“, eine Aufzählung und eine Nummerierung.",
      ziel: [["Pfannkuchen", st("Titel")], ["Zutaten", st("Überschrift 1")], ...mit(BU, "250 g Mehl", "500 ml Milch", "3 Eier"), ["Zubereitung", st("Überschrift 1")], ...mit(NU, "Alles zu einem Teig verrühren", "Pfanne erhitzen", "Von beiden Seiten goldbraun backen")] },
    { id: "x3", title: "Eine Bewerbung", vorlage: true, erklaerung: VT, aufgabe: VA, hint: "Hier stecken drin: rechtsbündig, eine fette Zeile und ein Absatz mit Blocksatz und Zeilenabstand 1,5.",
      ziel: [["Köln, 4. März 2027", R], "{b|Bewerbung um ein Praktikum als Mediengestalterin}", "Sehr geehrter Herr Kaya,",
        ["in der Schülerzeitung gestalte ich seit einem Jahr Plakate und Titelseiten. Dabei habe ich gemerkt, wie viel Spaß mir diese Arbeit macht. Deshalb möchte ich Ihren Betrieb gern in einem Praktikum kennenlernen.", { align: "justify", ls: 1.5 }],
        "Über eine Einladung zum Gespräch freue ich mich sehr.", "Mit freundlichen Grüßen"] },
  ];

  const alles = [["Ausrichtung", ausrichtung], ["Listen", listen], ["Zeilenabstand", abstand], ["Formatvorlagen", vorlagen], ["Suchen und Ersetzen", suchen], ["Nach Vorlage", abschluss]]
    .flatMap(([thema, l], n) => l.map(m => ({ ...m, thema, nr: n + 1 })));

  window.Engine.start(alles, {
    key: "word-formatierung-2",
    onComplete: { title: "Formatierung 2 abgeschlossen!", text: "Du hast alle 28 Übungen gelöst: Ausrichtung, Listen, Zeilenabstand, Formatvorlagen, Suchen und Ersetzen und drei ganze Dokumente nach Vorlage." },
  });
})();
