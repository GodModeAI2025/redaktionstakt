# Redaktionstakt 1.0 · lokale Prüfung vom 21. Dezember 2026

Die folgenden Abschnitte beschreiben die Fassung vom 21. Dezember ohne Unterschriften. Die Fassung mit Unterschriften steht am Ende in den Ergänzungen vom 22. und 23. Dezember 2026, der aktuelle Stand in der letzten.

Geprüfter SHA-256 der index.html
`3ce2fabe289077b33aeeac8e1e19ba72f3c1d81e06e49622c28fc8a3f93d8786`

ZIP der lokalen Ausgabe, SHA-256
`0aadcef266da890fdf0b7278b0c867651eb392ecc6ec81d112fefaa8909e7558`

Die Ausgabe enthält die eigenständig lauffähige index.html, das Icon, die Anleitung und SHA256SUMS.txt. Die CRC-Prüfung mit unzip und der Abgleich der drei entpackten Dateien mit dem Manifest waren erfolgreich. Die abschließenden Prüfungen liefen mit dieser entpackten Fassung. Im Repository liegen zusätzlich die Testprogramme und dieser Bericht.

## Rahmen

Playwright steuerte Chromium 160.0.8195.19 und WebKit 27.2 nacheinander in eigenen Profilen. Geprüft wurden file und ein HTTP-Ursprung auf 127.0.0.1 mit freiem Port. Externe Browseranfragen waren im Hauptlauf blockiert und als Testfehler gewertet. Keine realen Konten oder Veröffentlichungen. Sämtliche Nutzdaten, einschließlich Kennzahlen, sind synthetisch. Der Browser führte den echten Anwendungscode aus. Das Gegenstück für die Mastodon-API war ein lokaler Testdienst.

## Ziele und Belege

| Ziel | Beobachtung im Test |
| --- | --- |
| Ideen und Varianten | Idee angelegt und umbenannt, Kampagne und Thema übernommen. Zwei Kanäle bekamen unterschiedliche Texte und zwei Bilder. Vorschau, Alternativtexte, Bildentfernung und Zeichengrenze geprüft. |
| Warteschlange und Termine | Kanalfilter und Tag-Suche, fälliger Rückstand, nächster freier Platz und Konflikt am belegten Termin geprüft. Ein Kalenderbeitrag wurde mit Alt und Pfeil verschoben und danach auf einen Tag gezogen. Änderungen hoben die Freigabe auf. Fehlende und doppelte Berliner Ortszeit am 28. März und 31. Oktober 2027 wurden zurückgewiesen. |
| Redaktion | Änderungswunsch, Kommentar, Vergleich mit Vorfassung, Freigabe, Entzug und erneute Prüfung über die Oberfläche. Änderung am Alternativtext sowie später am Text entzog die Übergabemöglichkeit. |
| Prüfung über zwei Profile | Im ersten Profil ein Prüfpaket heruntergeladen und auf Ausschluss eines privaten Kommentars geprüft. Im zweiten isolierten Profil geöffnet, entschieden und Antwort geladen. Das erste Profil lehnte einen falschen Code und eine bereits benutzte Antwort ab. Die passende Rückgabe wurde übernommen. Eine Antwort für eine inzwischen überarbeitete Fassung scheiterte ebenfalls. |
| Manuelle Übergabe | Freigegebene Fotokanal-Variante erst mit Beleg bestätigt. Leerer Nachweis wurde abgelehnt. Medien-ZIP entpackt und Text und Bildbytes verglichen. Kalendereintrag enthält VALARM. Aufgabendatei mit Format arbeitsschritte/1 und lokalem Datum geprüft. |
| Mastodon-Vertrag | Am HTTP-Ursprung beider Browser App registriert, Autorisierungsfenster geöffnet, PKCE-Parameter geprüft, Testcode eingelöst und Testkonto abgefragt. Zwei Bilder samt Beschreibung hochgeladen. Auf HTTP 202 folgte die Abfrage der Medienverarbeitung. Der absichtliche HTTP 503 der Statusübergabe führte zum gesperrten Zustand. Die Wiederholung verwendete denselben Idempotenzschlüssel und denselben Inhalt mit Medien-IDs 456 und 457, ohne erneuten Upload. Bestätigte Status-ID 707. Terminantwort 808 separat als geplant geprüft, Sicherung in isoliertem Profil nur zur manuellen Klärung geladen, Absage am ursprünglichen Testkonto bestätigt. Sicherung auf die verwendeten synthetischen Zugangswerte geprüft. |
| Kennzahlen | Fehlender Kommentarmesswert ließ die Rate offen. 100 Impressionen, 5 Reaktionen, 2 Kommentare und 0 geteilte Inhalte ergaben 7 %. Tageswert als CSV heruntergeladen, gelöscht, wieder eingelesen und nach Kanal, Kampagne, Beitrag und Datumsgrenzen ausgewählt. Falsche Spalten abgelehnt. Chromium erzeugte ein A4-Druck-PDF mit den geprüften Werten. |
| Speicher und Konflikte | Zweites Profil ohne eigenen Plan importierte die echte Sicherung. SVG-Daten in einer manipulierten Sicherung abgewiesen. HTML im Ideentitel blieb Text. Vorigen Stand, Kanalzeiten, Zeitzone, Kontrastmodus und getrennten Beispielbereich geprüft. Zwei Tabs übernahmen Änderungen ohne Neuladen in beide Richtungen. Veraltetes Speichern wurde abgewiesen. |
| Offline und Abbruch | Nach einem bestätigten Schreibvorgang die Datei offline neu geöffnet. Anschließend in einem separaten Test persistente Profile vollständig geschlossen und offline neu gestartet. Chromium meldete vorher den per CDP ausgelösten Absturz seines Test-Renderers. In WebKit wurde der Tab geschlossen. Die gespeicherte Idee und der fortsetzbare zweite Entwurf blieben in beiden Fällen vorhanden. |
| Bedienung und Darstellung | 1380 × 940, 320 × 680, 390 × 844 und 740 × 340 CSS-Pixel. Screenshots von Arbeitsfläche, Kalender, Editor und Auswertung erzeugt und ausgewählte Ansichten tatsächlich betrachtet. Übergroßes Symbol im mobilen Einstieg und Kontrast des Bereichswechsels korrigiert, anschließend erneut geprüft. Bei 320 und 390 Pixeln Entwurf, Freigabe, Änderung und Belegdialog ausgeführt. |

## WebMCP

Chromium lief mit `--enable-experimental-web-platform-features` und `--enable-features=WebMCP`. Beim lokalen Datei- und beim HTTP-Test wurde im Beispielbereich die Freigabe unter Einstellungen erteilt und bestätigt. Über `document.modelContext.getTools()` wurde das Werkzeug `redaktionstakt_zaehlen` ausgewählt. Die native Ausführung mit `document.modelContext.executeTool(tool, {bereich:"pruefung"})` lieferte `{"bereich":"pruefung","anzahl":1}` als Zeichenkette. Nach dem Abschalten war die Werkzeugliste leer. Kein WebMCP-Testdouble und kein KI-Agent. WebKit bot die Schnittstelle in diesem Lauf nicht an. Keine Aussage über die Standardaktivierung in anderen Chrome-Versionen.

## Wiederholung und Grenzen

Die Tests nutzen Node.js, eine vorhandene Playwright-Core-Installation und passende Browser. Optional verweist PW auf das lokale Modul und ROOT auf den entpackten App-Ordner. Aus dem Projektordner nacheinander ausführen.

```sh
node tests/check.cjs
MODE=edge node tests/check.cjs
node tests/restart.cjs
```

Der Zusatzlauf verwendet für Zwischenablage, Teilen und den Aufruf des Systemdrucks Testdoubles. Er prüft die übergebenen Werte und vermeidet eine tatsächliche Weitergabe. Die Druckdarstellung wurde zusätzlich mit Chromiums PDF-Ausgabe geprüft. Es gab keinen Druck auf Papier. Der lokale Testdienst prüft den Vertrag und die Wiederverwendung des Schlüssels. Wie lange eine konkrete Instanz einen Schlüssel aufbewahrt und ob sie den gewählten Browserursprung zulässt, ist offen.

Keine Prüfung physischer Mobilgeräte, nativer Freigabedialoge, realer Anbieter, tatsächlicher externer Veröffentlichung, Screenreader oder vollständiger Barrierefreiheit. Keine umfassende Prüfung sämtlicher Kombinationen von Browsereinstellungen, Speichermangel und Verbindungsabbrüchen. Die Dokumentation der bedienten Funktionen und die Primärquellen stehen in README.md.

## Ergänzung vom 22. Dezember 2026, Unterschriften

Geprüfter SHA-256 der index.html
`8d40c192f6b1ee2f11ff3e3fbd254c3c36897b57ad9311d64d2ac4b838a4e126`

Eine neue ZIP-Ausgabe wurde nicht gebaut, die Prüfsumme oben gehört zur Fassung vom 21. Dezember. Die Bibliotheken waren in dieser Fassung wortgleich aus dem fertigen Baustein für Verschlüsselung und Unterschrift übernommen, SHA-256 `28e310f4f5ccdae1554d9959b865f7428cf97146b8d968806aed59524dacc96c`. Die Content-Security-Policy ist unverändert, die Datei wuchs von 123 auf 296 KB.

Geprüft mit Chrome 159.0.8154.113, WebKit 27.2 und Firefox 162.0, jeweils über file und einen HTTP-Ursprung auf 127.0.0.1. Alle Personen und Beiträge sind erfunden. Vorher und nachher liefen check.cjs, der Zusatzlauf mit MODE=edge und restart.cjs in Chrome und WebKit ohne Fehler. Neu ist signatur.cjs.

```sh
node tests/signatur.cjs
```

| Ziel | Beobachtung im Test |
| --- | --- |
| Ohne Schlüssel wie bisher | Antwortdatei, Verlaufstext, Browserspeicher und Sicherung enthalten keine neuen Felder. Pakete, Antworten und Sicherungen wurden einmalig zwischen der Fassung vom 21. Dezember und der neuen ausgetauscht, in beide Richtungen. |
| Schlüsseldatei | Zu kurzes und abweichendes Kennwort abgewiesen. Die Datei ist verschlüsselt, der Speicher des prüfenden Profils blieb gleich. Weder Kennwort noch geheimer Schlüssel stehen im Speicher oder in der Sicherung. Falsches Kennwort, falsche und beschädigte Datei erzeugen keine Antwort. Escape und „Schließen“ vor und während der Kennwortrechnung brechen ab, ohne Download. Nach dem Schließen steht kein Kennwort mehr im Dokument. |
| Hinterlegen | Ohne bestätigten Vergleich, mit beschädigter Datei, mit überlangem Feld und bei doppeltem Schlüssel abgelehnt. Leerzeichen, Tabulator und Wagenrücklauf am Zeilenende der Schlüsseldatei stören nicht, der Fingerabdruck bleibt gleich. |
| Freigabe mit Unterschrift | Übernahme ohne Code, Name und geprüfte Unterschrift im Verlauf. Eine Antwort ohne Unterschrift, deren Rückmeldung den Vermerk nachahmt, ergibt auch ohne hinterlegten Schlüssel eine andere Zeile. |
| Angriffe | Entscheidung, Rückmeldung, Prüfsumme, Vorgang, Zeitpunkt, Schreibweise, beide Teile der Unterschrift, Schlüssel und Zweck einzeln verändert und jeweils mit passendem Vergleichscode vorgelegt, alles abgewiesen. Unterschrift entfernt, zweimal eingelesen, bei einem anderen Beitrag und in einer dritten Redaktion vorgelegt, ebenfalls abgewiesen. Ein fremder Schlüssel brauchte den Vergleichscode. |
| Nachweis am Beitrag | Erneute Prüfung nach Änderung, nach Entfernen des Schlüssels, nach Umbenennen des Kanals und nach dem Einlesen der Sicherung in einem anderen Profil. Veränderte Antwort, ausgetauschter Text und ein an einen anderen Beitrag gehängter Nachweis fielen auf. Ein voriger Stand brachte einen entfernten Schlüssel nicht zurück. Ein nie geprüfter Text unter der Nummer der unterschriebenen Version wird beim Einlesen abgewiesen und auch vom Nachweis selbst nicht als unterschrieben ausgegeben, als Entwurf und als veröffentlichter Beitrag. Nach einer unterschriebenen Ablehnung und anschließender lokaler Freigabe nennen Akte und Nachweis die Ablehnung. Die Akte sagt dazu, ob der Schlüssel hinterlegt ist. |

OpenSSL 3.5.7 bestätigte in einem Einzellauf beide Teile einer Unterschrift unabhängig von den eingebetteten Bibliotheken. Zur Gegenprobe wurden in Kopien vier Prüfungen einzeln abgeschwächt. Drei Änderungen ließen den Test scheitern, die vierte blieb folgenlos, weil eine frühere Prüfung denselben Fall schon abfängt. Eine unabhängige Durchsicht fand danach sieben Mängel, darunter zwei schwere bei der Zuordnung zur Fassung und im Verlaufstext. Sechs sind behoben, signatur.cjs wurde um diese Fälle erweitert. Zur Gegenprobe wurden dreizehn Stellen der Korrekturen in Kopien einzeln zurückgenommen, der Test scheiterte in Chrome jedes Mal. Alle Testreihen liefen auf der Datei mit der oben genannten Prüfsumme noch einmal. Die neuen Dialoge wurden in Chrome als Screenshot angesehen, Beitragsakte, Nachweisdialog und Einstellungen rollen bei 320 Pixeln Breite nicht seitlich.

Der siebte Mangel lag im eingebetteten Baustein und ist dort behoben. Fehlt einem öffentlichen Schlüssel genau ein Zeichen, erscheint beim Hinterlegen jetzt „Signatur oder Schlüssel ist beschädigt.“ statt einer englischen Meldung des Browsers. Das zeigte eine Einzelprobe in allen drei Browsern.

Beim Öffnen der absichtlich beschädigten Schlüsseldatei schreibt Firefox zusätzlich eine Meldung aus dem eingebetteten Baustein in die Konsole („Failed to read data from the ReadableStream … invalid tag“). Die App zeigt trotzdem „beschädigt“, der Test übergeht nur diese Meldung. Nicht geprüft sind Screenreader, Mobilgeräte und das tatsächliche Verhalten von Passwortmanagern.

## Ergänzung vom 23. Dezember 2026, Korrekturen an den Unterschriften

Geprüfter SHA-256 der index.html
`c581d869c0fb1319bcaa446fa23793786eb7f1c36719fba0659f563fbce56d2b`

Eingebettet ist die neue Fassung dieses Bausteins, wortgleich, SHA-256 `bb00b4108eafb55a98fd2195f85d2069903b02fcd571611c4cd8a48554ef484a`. signatur.cjs vergleicht diesen Wert. Die Datei hat 301 KB, eine neue ZIP-Ausgabe gibt es nicht.

Eine weitere unabhängige Durchsicht fand sechs Mängel. Alle sind behoben und haben einen Testfall in signatur.cjs.

| Mangel | Jetzt |
| --- | --- |
| Eine abgebrochene Dateiauswahl schloss den ganzen Dialog samt Rückmeldung | Der Dialog bleibt mit allen Eingaben offen, Escape schließt ihn weiter. In Chromium mit dem echten Ereignis geprüft, in WebKit und Firefox mit einem nachgebildeten. |
| Der eigene öffentliche Schlüssel war nach dem Schließen verloren. Hatte ein anderes Fenster gespeichert, ließ er sich gar nicht mehr sichern | „Eigene Schlüsseldatei öffnen“ zeigt den Fingerabdruck wieder und speichert dieselbe öffentliche Datei. Beide Speicherknöpfe arbeiten auch nach einer Änderung im anderen Fenster. |
| Rückmeldung und Namen konnten im Nachweis ein Prüfergebnis der App nachahmen oder deren Satz umdrehen | Rückmeldung, vermerkter Name, Kanalnamen und Titel stehen beschriftet in eigenen Rahmen. Vorgang und Prüfsumme werden nur im erwarteten Format angezeigt. Richtungszeichen in Kanal oder Titel verdrehen auch im Prüfpaket weder Termin noch Versionsnummer. |
| Dasselbe im Verlauf der Beitragsakte | Die Rückmeldung steht im Rahmen, auch ohne hinterlegten Schlüssel. Ältere Zeilen aus einer Sicherung oder einem vorigen Stand sind als Angaben von dort abgesetzt. Die gespeicherten Einträge haben dasselbe Format wie vorher. |
| Während der Kennwortrechnung ließen sich Felder noch ändern, unterschrieben wurde der alte Text | Alle Felder sind so lange gesperrt, nur „Schließen“ bleibt frei. „Antwort erstellt“ nennt die unterschriebene Entscheidung und Rückmeldung. |
| Auf kleinen Bildschirmen setzte ein Doppeltipp den Haken „Fingerabdruck verglichen“ | Haken, Namensfeld und „Hinterlegen“ sind in der ersten halben Sekunde gesperrt. |

Geprüft mit Chromium 160.0.8195.19, WebKit 27.2 und Firefox 162.0. signatur.cjs lief in allen drei Browsern über file und HTTP, check.cjs, der Zusatzlauf mit MODE=edge und restart.cjs in Chromium und WebKit, alles ohne Fehler auf der oben genannten Datei. Zur Gegenprobe wurden dreizehn Stellen der Korrekturen in Kopien einzeln zurückgenommen, signatur.cjs scheiterte in Chromium jedes Mal.

Einzelproben in allen drei Browsern: Doppeltipp auf „Einlesen“ bei 320 × 568 setzt keinen Haken. Während der Sperre erreicht die Tabulatortaste „Schließen“, die Leertaste löst nichts aus. Beitragsakte und Nachweis rollen bei 320 und 390 Pixeln nicht seitlich. Schlüsseldatei und unterschriebene Antwort ließen sich in Chromium zwischen der Fassung vom 22. Dezember und dieser in beide Richtungen austauschen. Die geänderten Dialoge wurden in Chromium als Screenshot angesehen, der Nachweis auch dunkel.

Titel, Schlagwörter und Kommentare in der Beitragsakte waren in dieser Fassung noch ungerahmt, die folgende Ergänzung behebt das. Screenreader, Mobilgeräte und ein von Hand abgebrochener Auswahldialog wurden nicht geprüft.

## Zweite Ergänzung vom 23. Dezember 2026, Zuordnung und Rahmen in der Beitragsakte

Geprüfter SHA-256 der index.html
`905b81dbac18f72bbf3b0a4fc118a10adf32bdfba4fcd0e3d38ae85b92df0894`

Der eingebettete Baustein ist unverändert. Die Datei hat 301 KB, eine neue ZIP-Ausgabe gibt es nicht. Eine unabhängige Prüfung meldete fünf Punkte. Alle ließen sich nachstellen.

| Mangel | Jetzt |
| --- | --- |
| Die Akte schrieb eine echte Unterschrift samt hinterlegtem Namen auch einem Beitrag zu, für den sie nie galt | Die Akte listet Unterschriften nur auf und nennt dort weder Entscheidung noch Namen noch Version. Das ersetzt die Angabe in der Akte aus der Fassung vom 22. Dezember. Passt keine aufbewahrte Fassung, beginnt der Nachweis mit diesem Satz. |
| Titel, Schlagwörter, Beleg und Kommentare konnten in der Akte einen Prüfvermerk nachahmen, ebenso der Titel in „Externe Prüfung“ | Sie stehen beschriftet im Rahmen, auch im Versionsvergleich. |
| Die Akte nannte einen Schlüssel noch als hinterlegt, den ein anderes Fenster entfernt hatte | Entfällt, weil der Abschnitt „Unterschriften“ keinen Namen mehr nennt. Der Verlauf nennt weiter den Stand bei der Übernahme. |
| Speicherte ein anderes Fenster, ließ sich eine geschriebene externe Prüfung nicht mehr abschicken | Freigeben und Änderung anfordern arbeiten weiter, die Aufforderung zum Neuöffnen erscheint dort nicht mehr. |

Der fünfte Punkt ist gewollt und bleibt. Die Akte und die externe Prüfung sehen auch ohne jeden Schlüssel anders aus als in der Fassung vom 21. Dezember, weil fremder Text immer im Rahmen steht. Derselbe Ablauf mit fester Uhr und festen Kennungen ergab in Chromium in beiden Fassungen dieselben gespeicherten Einträge, Prüfpakete, Antworten und Sicherungen, Byte für Byte.

Geprüft mit Chromium 160.0.8195.19, WebKit 27.2 und Firefox 162.0. signatur.cjs lief in allen drei Browsern über file und HTTP, check.cjs, der Zusatzlauf mit MODE=edge und restart.cjs in Chromium und WebKit, alles ohne Fehler auf der oben genannten Datei. Die erweiterte signatur.cjs scheitert an der vorigen Fassung. Zur Gegenprobe wurden zehn Stellen der Korrekturen in Kopien einzeln zurückgenommen, sie scheiterte in Chromium jedes Mal. Akte, Nachweis und externe Prüfung rollen bei 320 Pixeln auch mit überlangen Wörtern in keinem der drei Browser seitlich. Die geänderten Ansichten wurden in Chromium als Screenshot angesehen, die Akte auch dunkel.

Warteschlange, Kalender, Ideenfach, Auswertung und „Termin verschieben“ zeigen Titel und Belege weiter ohne Rahmen. Screenreader und Mobilgeräte wurden nicht geprüft.
