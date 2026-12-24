# Redaktionstakt 1.0

Eine lokale Redaktion für mehrere Kanäle. Die Arbeitsfläche beginnt leer. Zum Ausprobieren „Beispiele ansehen“ wählen. Dieser Bereich ist getrennt, lässt sich in den Einstellungen zurücksetzen und hat keinen Dienstversand.

## Schnellstart

1. ZIP entpacken und **index.html** in einem aktuellen Browser öffnen. Die HTML-Datei enthält das vollständige Werkzeug. Sie benötigt weder Anmeldung noch Installation oder Internet.
2. Unter **Einstellungen** Kanäle, Zeichenlimits, Wochentage, Uhrzeiten und Zeitzone festlegen. Der Startwert ist Europe/Berlin. Die Auswahl für den nächsten freien Platz durchsucht die kommenden 370 Kalendertage. Bereits belegte und mehrdeutige Zeiten werden übersprungen.
3. Im **Ideenfach** einen Titel, eine Notiz, Thema, Kampagne und Tags erfassen. Über **Beitrag erstellen** mehrere Kanäle wählen. Den Haupttext bei Bedarf auf die Auswahl übertragen und danach pro Kanal anpassen. Bis zu vier JPEG-, PNG- oder WebP-Bilder zu je 3 MB mit Alternativtext hinzufügen. Die Bilder bleiben im Original, einschließlich etwaiger Metadaten.
4. Termin wählen, Vorschau ansehen und als Entwurf speichern. Jede Variante erhält eine eigene Beitragsakte. Im Kalender einen Eintrag ziehen oder mit Alt und Pfeil nach links oder rechts um einen Tag, nach oben oder unten um eine Woche verschieben. Verschiebung bestätigen. Auf kleinen Bildschirmen den Tag und dann **Termin** öffnen.
5. Die Beitragsakte öffnen und **Zur Prüfung** wählen. Kommentare und Änderungswünsche stehen im Verlauf. Der Vergleich zeigt bis zu acht frühere Versionen. Eine Änderung an Inhalt, Medien, Beschreibung, Kampagne oder Termin hebt die Freigabe auf. Die lokale Freigabe ist für eine Redaktion auf Vertrauensbasis gedacht. Sie erzwingt keine getrennten Benutzerrollen.
6. Bei Fälligkeit den **Rückstand** öffnen. Nach einer Browserpause erscheint der Rückstand beim nächsten Öffnen. Ohne ausdrücklich bestätigte Übergabe findet kein Versand statt. Ein Servertermin kann beim Dienst auch dann weiterlaufen, wenn der Browser geschlossen ist. Lokal gibt es keinen Hintergrundversand.

## Prüfung mit einem zweiten Browserprofil

Unter **Zur Prüfung** ein **Prüfpaket** laden. Es enthält nur Titel, Kanalname, Termin, Version, Text und Bilder samt Alternativtexten, eine zufällige Paketkennung und einen Prüfwert. Das zweite Profil öffnet **Freigaben → Paket prüfen**, trifft seine Entscheidung und gibt die Antwortdatei zurück. Den dort angezeigten zwölfstelligen Code getrennt über einen vertrauenswürdigen Weg abgleichen, etwa telefonisch. Im ersten Profil **Freigaben → Antwort einlesen** wählen und die Datei samt Code prüfen. Der SHA-256-Abgleich bindet die Antwort an das noch offene Paket und den aktuellen Inhalt. Die Identität muss die Redaktion selbst klären. Der Code ist keine Signatur. Ein neues Paket ersetzt das alte.

## Antworten unterschreiben (freiwillig)

Wer oft für dieselbe Redaktion prüft, kann Antworten unterschreiben. Dann entfällt der Vergleichscode. Ohne hinterlegten Schlüssel bleibt alles beim Weg im vorigen Abschnitt.

1. Die prüfende Person wählt **Einstellungen → Eigene Schlüsseldatei anlegen** und vergibt ein Kennwort. Der Browser lädt die verschlüsselte Datei pruefschluessel-…-geheim.age herunter und speichert selbst nichts davon. Vor dem Schließen des Fensters nachsehen, ob sie angekommen ist, danach lässt sich die Datei nicht mehr abrufen. Diese Datei und das Kennwort bleiben bei ihr. Fehlt eines von beiden, braucht sie einen neuen Schlüssel.
2. Mit **Öffentlichen Schlüssel speichern** entsteht pruefschluessel-…-oeffentlich.json für die Redaktion. Fingerabdruck und öffentlicher Schlüssel lassen sich später über **Einstellungen → Eigene Schlüsseldatei öffnen** mit Datei und Kennwort wieder abrufen. In der Redaktion **Einstellungen → Schlüssel hinterlegen** wählen, den Fingerabdruck am Telefon Gruppe für Gruppe vergleichen, das bestätigen und einen eigenen Namen vergeben.
3. Beim Beantworten eines Prüfpakets **Mit Schlüsseldatei unterschreiben** aufklappen, Datei und Kennwort angeben und entscheiden.
4. Die Redaktion liest die Antwort ohne Code ein. Der Verlauf nennt den hinterlegten Namen und die geprüfte Unterschrift vor der Entscheidung. Die Rückmeldung steht darunter beschriftet in einem Rahmen, mit und ohne Unterschrift. Auch Titel, Thema, Kampagne, Tags, Kommentare und Belege stehen in der Beitragsakte so, der Titel ebenso in der externen Prüfung. Was im Rahmen steht, ist eingetragener Text und kein Prüfergebnis der App.

Beim Einlesen gibt es vier Fälle.

| Antwort                                   | Folge                                                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Unterschrift gültig, Schlüssel hinterlegt | Übernahme ohne Code. Ein trotzdem eingetragener falscher Code führt zur Ablehnung.                        |
| Unterschrift gültig, Schlüssel unbekannt  | Der Fingerabdruck erscheint. Übernahme nur mit Vergleichscode.                                            |
| Unterschrift ungültig oder entfernt       | Ablehnung, auch bei passendem Vergleichscode.                                                             |
| Ohne Unterschrift                         | Übernahme mit Vergleichscode wie bisher. Sind Schlüssel hinterlegt, steht „ohne Unterschrift“ im Verlauf. |

Baut jemand die Datei so um, dass sie als Antwort ohne Unterschrift durchgeht, gilt die letzte Zeile. Dann schützt nur der getrennt erfragte Vergleichscode.

Unterschrieben werden Vorgang, Prüfsumme des Pakets, Entscheidung, Rückmeldung und Zeitpunkt, und zwar genau als die Bytes in der Datei (Format redaktionstakt/antwort-2). Die Prüfsumme umfasst Titel, Kanalname, Termin, Version, Text, Bilder und Alternativtexte. Der Vorgang ist eine Zufallskennung der Redaktion. Eine andere Redaktion oder ein anderer Beitrag nimmt die Antwort deshalb nicht an. Der Zeitpunkt stammt von der Uhr der prüfenden Person.

Antwort, Unterschrift und öffentlicher Schlüssel bleiben am Beitrag und stehen in der Sicherung. Die Beitragsakte listet Unterschriften nur auf und nennt dort weder Entscheidung noch Namen. **Unterschrift prüfen** rechnet neu und sagt, für welche Entscheidung und welche Version die Unterschrift gilt. Verglichen wird dabei der Inhalt, nicht die Nummer. Nach einer Änderung bleibt die Unterschrift bei der alten Version, der Beitrag braucht eine neue Freigabe. Wie beim Versionsvergleich sind acht frühere Versionen aufbewahrt. Fällt die unterschriebene heraus, lässt sich die Unterschrift weiter prüfen, der Inhalt aber nicht mehr zuordnen. Der Nachweis beginnt dann mit diesem Hinweis. Eine Sicherung, in der eine frühere Fassung dieselbe oder eine höhere Nummer trägt als die aktuelle, weist die App ab.

Die Liste der hinterlegten Schlüssel bleibt in diesem Browser. Sie steht absichtlich nicht in der Sicherung, sonst könnte eine fremde Datei einen Schlüssel vertrauenswürdig machen. Nach einem Umzug neu hinterlegen und wieder vergleichen. **Entfernen** betrifft neue Antworten. Frühere Freigaben und ihre Unterschriften bleiben. Nach dem Einlesen einer Sicherung oder dem Rückgriff auf einen vorigen Stand stehen die älteren Verlaufszeilen in einem eigenen Rahmen. Vermerke und Namen darin sind Angaben von dort, die App hat sie nicht noch einmal geprüft. Verlässlich ist die erneute Prüfung mit einem selbst hinterlegten Schlüssel. Unterschriften gibt es seit der Fassung vom 24. Dezember 2026. Ältere Fassungen lesen unterschriebene Antworten und Sicherungen mit Unterschriften nicht. Das gilt auch für vorige Stände und für Sicherungen, die eine ältere Fassung aus einem solchen Bestand erstellt. In der neuen lassen sie sich wieder einlesen.

Jede Unterschrift besteht aus ML-DSA-65, das auch Angriffen mit Quantencomputern standhalten soll, und Ed25519. Beide müssen stimmen. Sie belegt den Schlüssel, nicht die Person, und ist keine qualifizierte elektronische Signatur. Wer Schlüsseldatei und Kennwort besitzt, kann unterschreiben. Auf einem befallenen Gerät schützt das Verfahren nicht.

## Übergaben

- **Manuell** umfasst ein ZIP mit Beitrag, Originalbildern und Alternativtexten, die Zwischenablage und bei Geräteunterstützung das Teilen-Menü. Die ICS-Datei in eine Kalender-App importieren. Sie enthält eine Erinnerung fünf Minuten vor dem Termin. Nach Verschiebung alte Erinnerungen dort prüfen. Erst nach Sichtprüfung im Ziel eine ID oder einen konkreten Beleg eintragen. Kopieren, Export und Teilen gelten nicht als Nachweis.
- **Mastodon** ist optional. In den Einstellungen oder aus der freigegebenen Variante eine vertrauenswürdige HTTPS-Instanz angeben. Erst **App registrieren** kontaktiert sie. Die Instanz muss Browserzugriffe einschließlich CORS, App-Registrierung, OAuth mit angezeigtem Code sowie die erforderlichen API-Methoden erlauben. Autorisierungsseite im neuen Tab öffnen, das Konto kontrollieren, einmaligen Code übertragen und verbinden. Angefordert werden read:accounts, write:media und write:statuses. OAuth nutzt PKCE mit S256. Zugangsdaten liegen nur im laufenden Tab. Trennen löscht die lokale Verbindung. Für einen Widerruf auch die autorisierten Apps im Konto verwalten.
- Redaktionstakt übermittelt auf Bestätigung **öffentlich**. Zukünftige Termine brauchen mindestens fünf Minuten Vorlauf. Die App prüft die Antwort auf externe ID, bei Terminierung auch auf Zeitpunkt und Text. Eine bestätigte Planung sperrt die Version. Vor Änderungen zuerst die Serverplanung absagen. Die Veröffentlichung nach einem Servertermin im Konto kontrollieren und belegen. Die lokalen Zeichenlimits zählen Unicode-Codepunkte. Instanzen können andere Grenzen und Regeln für Links und Medien haben.
- Bei Fehlern zuerst Konto und Servertermine prüfen. Im Zweifel nicht wiederholen. Innerhalb von 45 Minuten kann ein fehlgeschlagener Versuch mit gleichem Idempotenzschlüssel und bereits bestätigten Medien wiederholt werden. Der Dienst speichert Schlüssel höchstens eine Stunde. Das ist keine Garantie gegen Duplikate. Fehlgeschlagene Medienuploads können ungenutzte Bilder beim Dienst hinterlassen. Andere Browserprofile und Kopien der App haben keine gemeinsame Sperre. Nur ein Profil für den Versand verwenden.
- Bei blockierten Browserzugriffen das Medienpaket verwenden. HTTP ist für den Vertragstest ausschließlich unter 127.0.0.1 zugelassen.

## Auswertung und Dateien

Tageszuwächse je Beitrag in **Auswertung** erfassen oder aus einer UTF-8-CSV mit Semikolon einlesen. Nur die ersten sechs Spalten werden übernommen. Die vollständige Exportkopfzeile ist ebenfalls zulässig.

```csv
BeitragID;Datum;Impressionen;Reaktionen;Kommentare;Geteilt
```

Die Beitrags-ID steht in der Sicherung unter posts als id und im Export vorhandener Werte. Ein Datum ist ein Kalendertag im Format YYYY-MM-DD. Leere Zahlenfelder bleiben unbekannt. Das Engagement ist die Summe der Reaktionen, Kommentare und geteilten Inhalte geteilt durch die Impressionen, multipliziert mit 100. Fehlende Werte oder null Impressionen ergeben keine Rate. Es gibt keine automatische Messung. Kanal, Kampagne, Beitrag und Zeitraum filtern CSV und Druck.

**Als Aufgabe** erzeugt arbeitsschritte/1 mit stabiler ID und lokalem Fälligkeitsdatum. **Sicherung exportieren** erzeugt das getrennte Format redaktionstakt/backup-1 mit vertraulichen Inhalten und Medien. Dateien lokal schützen. Das Einlesen ersetzt den gewählten Bereich nach Prüfung und Bestätigung. Maximal 125 MB pro Import. Offene Freigaben müssen erneuert werden. Importierte externe Aufträge bleiben gesperrt, bis ihr Status manuell geklärt ist. Einen Plan mit laufenden Aufträgen erst nach Klärung ersetzen.

## Lokale Daten und Grenzen

IndexedDB speichert Pläne, drei vorherige Stände und Zwischenstände der Beitrags- und Ideenformulare. Angefangene Kommentare, Einstellungsformulare und Anmeldecodes werden nicht wiederhergestellt. Eine gespeicherte Änderung wird gegen die Revision des Plans geprüft. Andere Tabs desselben Speicherbereichs lesen Versionsänderungen regelmäßig nach. Der Browser bestimmt, welche lokalen Dateien einen Speicherbereich teilen. Getrennte Profile sind unabhängig. Möglichst immer denselben Pfad und Browser verwenden. Privates Surfen, Speicherbereinigung und Quoten können Datenverlust verursachen. Vor Umzug oder Update separat sichern. Der kleine Ersatzspeicher localStorage kann bei Bildern schnell voll sein. Ohne lokalen Speicher nur vorübergehende Nutzung, ohne sichere Speicherung kein Dienstversand.

WebMCP ist optional. Falls der Browser document.modelContext.registerTool anbietet, in **Einstellungen** ausdrücklich erlauben. Das Werkzeug redaktionstakt_zaehlen beantwortet nur die Anzahl für den Bereich faellig oder pruefung. Es gibt weder Texte noch Zugangsdaten zurück. Freigabe dort widerrufen oder den Bereich wechseln bzw. neu laden.

## Quellen und Nutzungsrechte

- [Wispr Flow, Eintrag 14](https://wisprflow.ai/notetaker/best-productivity-apps-for-entrepreneurs) für die fachlichen Schwerpunkte.
- [Mastodon App-Registrierung](https://docs.joinmastodon.org/methods/apps/), [OAuth](https://docs.joinmastodon.org/methods/oauth/), [Konto](https://docs.joinmastodon.org/methods/accounts/), [Medien](https://docs.joinmastodon.org/methods/media/), [Status und Idempotenz](https://docs.joinmastodon.org/methods/statuses/), [Terminobjekt](https://docs.joinmastodon.org/entities/ScheduledStatus/) und [Servertermine](https://docs.joinmastodon.org/methods/scheduled_statuses/).
- [Chrome WebMCP](https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/agentic-javascript-tools) und [API-Änderungen](https://developer.chrome.com/docs/ai/webmcp/updates).
- [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) für ML-DSA-65, [age](https://age-encryption.org/v1) für die Schlüsseldatei, dazu die Bibliotheken [noble](https://github.com/paulmillr/noble-post-quantum) und [typage](https://github.com/FiloSottile/typage).
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) als Orientierung für Hierarchie und Bedienalternativen.

Privates Projekt. Keine öffentliche Lizenz erteilt. Eigenständiger Anwendungscode, SVG-Zeichnungen und synthetische Beispiele. Keine Webfonts. Für Schlüsseldateien und Unterschriften sind @noble/ciphers 2.5.0, @noble/curves 2.5.0, @noble/hashes 2.5.0, @noble/post-quantum 0.8.0, @scure/base 2.5.1 (alle MIT) und age-encryption 0.4.0 (BSD-3-Clause) eingebettet. Die vollständigen Lizenztexte stehen in index.html am Anfang dieses Blocks. Das GitHub-Symbol kennzeichnet den Projektlink. Playwright (Apache-2.0) und Prettier (MIT) sind externe Entwicklungswerkzeuge und kein Bestandteil der HTML-Ausgabe.
