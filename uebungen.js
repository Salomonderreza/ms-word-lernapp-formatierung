/* =====================================================================
   ÜBUNGEN — Formatierung 1: Zeichenformatierung (13 Themen × 3)
   ziel = fertiger Satz mit Format, Schreibweise siehe modell.js.
   Die Themen wechseln sich ab (erst jede Funktion einmal, dann die
   zweite Runde usw.).
   ===================================================================== */

(() => {
  "use strict";
  const u = (id, title, erklaerung, aufgabe, hint, ziel, keys) => ({ id, title, erklaerung, aufgabe, hint, ziel: [ziel], keys });
  const F = ["strg-l", "shift-l", "f"], K = ["strg-l", "shift-l", "k"], U = ["strg-l", "shift-l", "u"];
  const DIALOG = "Markieren, unten rechts in der Gruppe „Schriftart“ auf den kleinen Pfeil klicken (oder Strg+D), Häkchen setzen, OK.";

  const themen = {
    "Fett": [
      u("d1-1", "Ein Wort fett machen", "Fett hervorheben geht per Tastenkombination (Strg+Umschalt+F) oder per Klick auf das „F“ im Menüband.",
        "Markiere das Wort „wichtig“ und mache es fett.", "Markieren, dann Strg+Umschalt+F oder auf das „F“ klicken.",
        "Das ist wirklich {b|wichtig} für die Zeitung.", F),
      u("d1-2", "Einen Satzteil fett machen", "Auch mehrere Wörter am Stück lassen sich auf einmal fett formatieren.",
        "Markiere „nicht vergessen“ und mache es fett.", "Beide Wörter zusammen markieren, dann fett.",
        "Bitte das Treffen {b|nicht vergessen}!", F),
      u("d1-3", "Eine Überschrift fett machen", "Überschriften werden in echten Artikeln oft zusätzlich fett gesetzt.",
        "Markiere das Wort „Eilmeldung“ und mache es fett.", "Strg+Umschalt+F oder der „F“-Knopf.",
        "Überschrift: {b|Eilmeldung} aus der Redaktion", F),
    ],
    "Kursiv": [
      u("d2-1", "Ein Wort kursiv setzen", "Kursiv wird oft für Zitate oder besondere Betonung genutzt — Strg+Umschalt+K oder das „K“ im Menüband.",
        "Markiere das Wort „inspirierend“ und setze es kursiv.", "Strg+Umschalt+K oder auf das „K“ klicken.",
        "Das Zitat war wirklich {i|inspirierend}.", K),
      u("d2-2", "Ein weiteres Wort kursiv setzen", "Kursiv eignet sich auch, um einen Begriff im Text hervorzuheben.",
        "Markiere das Wort „Mitglieder“ und setze es kursiv.", "Markieren, dann Strg+Umschalt+K.",
        "Wir suchen noch {i|Mitglieder} für die Redaktion.", K),
      u("d2-3", "Einen Satzteil kursiv setzen", "Auch zwei Wörter am Stück lassen sich kursiv setzen.",
        "Markiere „Nächste Woche“ und setze es kursiv.", "Beide Wörter zusammen markieren.",
        "{i|Nächste Woche} erscheint die neue Ausgabe.", K),
    ],
    "Unterstrichen": [
      u("d3-1", "Ein Wort unterstreichen", "Unterstreichen funktioniert genauso: Strg+Umschalt+U oder das „U“ im Menüband.",
        "Markiere das Wort „Freitag“ und unterstreiche es.", "Strg+Umschalt+U oder auf das „U“ klicken. Der Punkt gehört nicht dazu.",
        "Der Abgabetermin ist {u|Freitag}.", U),
      u("d3-2", "Ein weiteres Wort unterstreichen", "Unterstreichen lenkt die Aufmerksamkeit gezielt auf ein Wort.",
        "Markiere das Wort „pünktlich“ und unterstreiche es.", "Markieren, dann Strg+Umschalt+U.",
        "Bitte {u|pünktlich} erscheinen.", U),
      u("d3-3", "Einen Satzteil unterstreichen", "Auch mehrere Wörter am Stück lassen sich unterstreichen.",
        "Markiere „Wichtiger Hinweis“ und unterstreiche es.", "Beide Wörter zusammen markieren.",
        "{u|Wichtiger Hinweis} für alle Redakteure.", U),
    ],
    "Schriftfarbe": [
      u("d4-1", "Text rot einfärben", "Die Schriftfarbe ist das „A“ mit dem Farbbalken. Ein Klick darauf nimmt die Farbe des Balkens. Der kleine Pfeil daneben öffnet alle Farben.",
        "Markiere das Wort „hoch“ und färbe es rot.", "Erst markieren. Der Balken unter dem „A“ ist schon rot, ein Klick auf das „A“ genügt also.",
        "Die Fehlerquote ist diesmal sehr {color=FF0000|hoch}."),
      u("d4-2", "Text grün einfärben", "Eine andere Farbe findest du über den kleinen Pfeil neben dem „A“. Zeigst du auf ein Farbfeld, erscheint der Name der Farbe.",
        "Markiere das Wort „super“ und färbe es grün.", "Markieren, auf den kleinen Pfeil neben dem „A“ klicken und bei „Standardfarben“ ein Grün wählen.",
        "Der Artikel wurde {color=00B050|super} recherchiert."),
      u("d4-3", "Text blau einfärben", "Blau eignet sich gut für Termine und Daten.",
        "Markiere das Wort „Deadline“ und färbe es blau.", "Kleiner Pfeil neben dem „A“, dann ein Blau wählen.",
        "Die {color=0070C0|Deadline} rückt näher."),
    ],
    "Hervorhebung": [
      u("d5-1", "Text gelb markieren", "Die Hervorhebung funktioniert wie ein echter Textmarker: Text markieren, dann auf das „ab“ mit dem gelben Balken klicken.",
        "Markiere „nicht vergessen“ und hebe es gelb hervor.", "Beide Wörter markieren, dann auf „ab“ mit dem gelben Balken klicken.",
        "Bitte diesen Satz {hl=FFFF00|nicht vergessen}."),
      u("d5-2", "Text grün markieren", "Andere Markerfarben findest du über den kleinen Pfeil neben dem „ab“. Grün eignet sich zum Beispiel für erledigte Punkte.",
        "Markiere das Wort „Termin“ und hebe es grün hervor.", "Kleiner Pfeil neben dem „ab“, dann „Hellgrün“ wählen.",
        "Der {hl=00FF00|Termin} wurde verschoben."),
      u("d5-3", "Text türkis markieren", "Türkis eignet sich zum Beispiel für Quellenangaben. Dunkle Markerfarben wie Blau machen schwarzen Text unlesbar.",
        "Markiere das Wort „Quellen“ und hebe es türkis hervor.", "Kleiner Pfeil neben dem „ab“, dann „Türkis“ wählen.",
        "Kontrolliert eure {hl=00FFFF|Quellen}."),
    ],
    "Schriftart": [
      u("d6-1", "Eine moderne Schriftart wählen", "Schriften ohne kleine Endstriche wirken modern und klar, zum Beispiel Arial. Die Liste öffnest du im Feld „Schriftart“.",
        "Markiere „modern wirken“ und stelle die Schriftart „Arial“ ein.", "Markieren, auf das Feld „Calibri“ klicken und „Arial“ wählen.",
        "Diese Überschrift soll {font=Arial|modern wirken}."),
      u("d6-2", "Eine klassische Schriftart wählen", "Schriften mit kleinen Endstrichen (Serifen) wirken klassisch und seriös, zum Beispiel Times New Roman.",
        "Markiere das Wort „klassisch“ und stelle die Schriftart „Times New Roman“ ein.", "Markieren, das Feld „Schriftart“ öffnen und „Times New Roman“ wählen.",
        "Dieses Zitat wirkt {font=Times New Roman|klassisch}."),
      u("d6-3", "Eine Schreibmaschinen-Schrift wählen", "„Courier New“ sieht aus wie auf der Schreibmaschine getippt. Man nutzt sie zum Beispiel für Programmcode.",
        "Markiere „getippt aussehen“ und stelle die Schriftart „Courier New“ ein.", "Markieren, das Feld „Schriftart“ öffnen und „Courier New“ wählen.",
        "Dieser Teil soll wie {font=Courier New|getippt aussehen}."),
    ],
    "Schriftgröße": [
      u("d7-1", "Text verkleinern", "Die Schriftgröße heißt in Word „Schriftgrad“ und wird in Punkt gemessen. Normal ist 11. Für Randbemerkungen eignet sich eine kleinere Schrift.",
        "Markiere das Wort „Randnotiz“ und stelle den Schriftgrad 9 ein.", "Markieren, auf das Feld mit der „11“ klicken und „9“ wählen.",
        "Das hier ist nur eine {size=9|Randnotiz}."),
      u("d7-2", "Text vergrößern", "Für Hervorhebungen eignet sich eine größere Schrift.",
        "Markiere „mehr Aufmerksamkeit“ und stelle den Schriftgrad 18 ein.", "Markieren, das Feld „Schriftgrad“ öffnen und „18“ wählen.",
        "Diese Überschrift braucht {size=18|mehr Aufmerksamkeit}."),
      u("d7-3", "Text sehr groß machen", "Für Eilmeldungen oder Plakate darf die Schrift auch sehr groß sein.",
        "Markiere den ganzen Text und stelle den Schriftgrad 28 ein.", "Mit Strg+A alles markieren, dann „28“ wählen.",
        "{size=28|ACHTUNG BITTE LESEN}"),
    ],
    "Durchgestrichen": [
      u("d8-1", "Ein Wort durchstreichen", "Durchgestrichener Text zeigt: Das hier gilt nicht mehr, bleibt aber lesbar — nützlich beim Korrigieren.",
        "Markiere das Wort „Montag“ und streiche es durch.", "Markieren, dann auf das durchgestrichene „ab“ klicken.",
        "Der alte Termin war {s|Montag}."),
      u("d8-2", "Ein weiteres Wort durchstreichen", "So markiert man im Entwurf sichtbar, was gestrichen werden soll.",
        "Markiere das Wort „überholt“ und streiche es durch.", "Markieren, dann das durchgestrichene „ab“ anklicken.",
        "Diese Idee ist leider {s|überholt}."),
      u("d8-3", "Einen Fehler durchstreichen", "Auch kurze Wörter lassen sich so als „gestrichen“ markieren.",
        "Markiere das Wort „falsch“ und streiche es durch.", "Markieren, dann das durchgestrichene „ab“ anklicken.",
        "Das war {s|falsch}."),
    ],
    "Hochgestellt": [
      u("d9-1", "Eine Zahl hochstellen", "Hochgestellt wird zum Beispiel für Quadratmeter (m²) oder Fußnoten gebraucht.",
        "Markiere die „2“ hinter dem „m“ und setze sie hochgestellt, damit „m²“ entsteht.", "Nur die „2“ markieren, dann auf „x²“ klicken.",
        "Die Fläche beträgt 15 m{sup|2}."),
      u("d9-2", "Eine weitere Zahl hochstellen", "Auch bei Exponenten wird die Zahl hochgestellt.",
        "Markiere die „3“ und setze sie hochgestellt, damit „x³“ entsteht.", "Nur die „3“ markieren, dann „x²“ klicken.",
        "Das Lösungswort lautet x{sup|3} im Rätsel."),
      u("d9-3", "Eine Fußnotenzahl hochstellen", "So werden auch Fußnoten-Verweise in echten Texten markiert.",
        "Markiere die „1“ nach „Aussage“ und setze sie hochgestellt.", "Nur die „1“ markieren, dann „x²“ klicken.",
        "Diese Aussage{sup|1} ist umstritten."),
    ],
    "Tiefgestellt": [
      u("d10-1", "Eine Zahl tiefstellen", "Tiefgestellt wird zum Beispiel bei chemischen Formeln gebraucht.",
        "Markiere die „2“ in „H2O“ und setze sie tiefgestellt, damit „H₂O“ entsteht.", "Nur die „2“ markieren, dann auf „x₂“ klicken.",
        "Die Formel für Wasser lautet H{sub|2}O."),
      u("d10-2", "Eine weitere Zahl tiefstellen", "Auch bei CO2 gehört die Zahl tiefgestellt.",
        "Markiere die „2“ in „CO2“ und setze sie tiefgestellt.", "Nur die „2“ markieren, dann „x₂“ klicken.",
        "Autos stoßen CO{sub|2} aus."),
      u("d10-3", "Eine dritte Zahl tiefstellen", "Stickstoffgas wird als N2 geschrieben.",
        "Markiere die „2“ in „N2“ und setze sie tiefgestellt.", "Nur die „2“ markieren, dann „x₂“ klicken.",
        "Das Gas heißt N{sub|2}."),
    ],
    "Großbuchstaben": [
      u("d11-1", "Text als Großbuchstaben anzeigen", "Dieser Effekt zeigt den Text nur optisch in Großbuchstaben. Er liegt im Fenster „Schriftart“. Du öffnest es mit Strg+D oder dem kleinen Pfeil unten rechts in der Gruppe „Schriftart“.",
        "Markiere das Wort „auffallen“ und wende im Fenster „Schriftart“ den Effekt „Großbuchstaben“ an.", DIALOG,
        "Diese Überschrift soll {caps|auffallen}."),
      u("d11-2", "Einen Titel als Großbuchstaben anzeigen", "Titel wirken in Großbuchstaben oft kräftiger.",
        "Markiere das Wort „Eilmeldung“ und wende den Effekt „Großbuchstaben“ an.", DIALOG,
        "Der Titel lautet {caps|Eilmeldung}."),
      u("d11-3", "Einen Satzteil als Großbuchstaben anzeigen", "Auch mehrere Wörter am Stück lassen sich so hervorheben.",
        "Markiere „besonders laut“ und wende den Effekt „Großbuchstaben“ an.", DIALOG,
        "Bitte {caps|besonders laut} lesen."),
    ],
    "Kapitälchen": [
      u("d12-1", "Einen Namen in Kapitälchen setzen", "Kapitälchen sehen aus wie kleine Großbuchstaben und werden oft für Autorennamen verwendet. Auch dieser Effekt liegt im Fenster „Schriftart“ (Strg+D).",
        "Markiere „Max Mustermann“ und setze es in Kapitälchen.", DIALOG,
        "Der Autor heißt {sc|Max Mustermann}."),
      u("d12-2", "Ein Wort in Kapitälchen setzen", "Kapitälchen eignen sich auch, um ein einzelnes Wort elegant hervorzuheben.",
        "Markiere das Wort „immer“ und setze es in Kapitälchen.", DIALOG,
        "Diese Regel gilt {sc|immer}."),
      u("d12-3", "Einen Verlagsnamen in Kapitälchen setzen", "Verlagsnamen werden im Impressum oft in Kapitälchen gesetzt.",
        "Markiere das Wort „Musterverlag“ und setze es in Kapitälchen.", DIALOG,
        "Der Verlag heißt {sc|Musterverlag}."),
    ],
    "Doppelt durchgestrichen": [
      u("d13-1", "Ein Wort doppelt durchstreichen", "Doppelt durchgestrichen heißt: endgültig gestrichen. Im Menüband gibt es dafür keinen Knopf, nur im Fenster „Schriftart“ (Strg+D).",
        "Markiere das Wort „veraltet“ und streiche es doppelt durch.", DIALOG,
        "Der Entwurf ist komplett {ds|veraltet}."),
      u("d13-2", "Ein weiteres Wort doppelt durchstreichen", "So markiert man im Entwurf unmissverständlich: Das wurde verworfen.",
        "Markiere das Wort „verworfen“ und streiche es doppelt durch.", DIALOG,
        "Diese Variante wurde {ds|verworfen}."),
      u("d13-3", "Einen Irrtum doppelt durchstreichen", "Auch kurze Wörter lassen sich so eindeutig als Irrtum markieren.",
        "Markiere das Wort „Irrtum“ und streiche es doppelt durch.", DIALOG,
        "Das war ein {ds|Irrtum}."),
    ],
  };

  const reihen = Object.entries(themen).map(([thema, l], n) => l.map(m => ({ ...m, thema, nr: n + 1 })));
  const uebungen = [0, 1, 2].flatMap(runde => reihen.map(r => r[runde]));

  window.Engine.start(uebungen, {
    key: "word-formatierung-1",
    onComplete: { title: "Formatierung 1 abgeschlossen!", text: "Du hast alle 39 Übungen zur Zeichenformatierung gelöst. Weiter geht es in Formatierung 2 mit Absätzen, Listen und Formatvorlagen." },
  });
})();
