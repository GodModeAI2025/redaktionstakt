# Redaktionstakt 1.0 · lokale Prüfung vom 21. Dezember 2026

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
