# Kopfparty

Acht Partyspiele an einem gemeinsamen Handy – mit eigenen Charakteren, persönlichen Wortlisten und Themen aus aller Welt.

- [Deutsch](https://sdem-beep.github.io/kopfparty/?lang=de)
- [Türkçe](https://sdem-beep.github.io/kopfparty/?lang=tr)
- [English](https://sdem-beep.github.io/kopfparty/?lang=en)
- [Español](https://sdem-beep.github.io/kopfparty/?lang=es)
- [Français](https://sdem-beep.github.io/kopfparty/?lang=fr)

## Spielen

„Spiel starten“ beginnt sofort mit dem angezeigten Spiel, den gewählten Themen und der aktuellen Gruppe. Vor dem Start könnt ihr Folgendes ändern.

- In der Spielauswahl stehen alle acht Spiele mit einer kurzen Erklärung.
- Über die Themenauswahl könnt ihr mehrere Pakete kombinieren, eigene Begriffe ergänzen und Wörter ausschließen.
- In der Gruppe passt ihr die Personenzahl an. Namen, Figuren und Profile lassen sich gemeinsam aufklappen. Zeit, Runden und Spielregeln stehen unter „Spielregeln & Einstellungen“.

Bei **Wer bin ich?** zeigt das Display anfangs aufrecht zur Gruppe. Nach vorn zum Boden kippen zählt als richtig. Nach hinten zur Decke kippen zählt als falsch. Zwischen zwei Antworten das Handy wieder aufrichten. Die beiden Bildschirmtasten werten Antworten genauso.

Für Impostor spielen Einzelpersonen; bei zwei Personen startet das bestehende Wortduell. Monster-Casting wird ebenfalls mit Einzelpersonen gespielt. Zu zweit löst ihr die Mission gemeinsam. Für die anderen Spiele können Einträge auch Teams sein. Die Gruppe bewertet die Antworten gemeinsam.

## Charaktere

Bis zu zwölf Spielerplätze. Über „Profile“ lassen sich Namen zusammen mit ihren Figuren auf dem Gerät speichern und in späteren Runden auf einem beliebigen Platz auswählen. Zur Auswahl stehen Menschen, zwölf Tiere und zwölf Monster – darunter sechs lustige Monster und sechs Griesgrame. Menschliche Figuren besitzen drei getrennte Geschlechtsoptionen (Weiblich, Männlich, Divers) und frei kombinierbare Hauttöne, Gesichtsformen, Augen, Nase, Mund, Frisuren, Haarfarben und Accessoires. Neben der Glatze steht ein sehr kurzer Maschinenschnitt („Asker Tıraşı“) zur Auswahl. Weibliche und diverse Figuren können einen Hijab tragen. Für jede Geschlechtsoption gibt es eine eigene Gesichtsbasis. Der Zufallslook behält die Auswahl bei und würfelt für weibliche Figuren keinen Bart. Bart und andere Extras lassen sich von Hand einstellen.

Menschen, Tiere und Monster haben illustrierte 3D-Porträts. Für Menschen färbt und formt der Browser das gewählte Porträt und ergänzt Brillen, Bart und Sommersprossen. Bei den zwölf Tierarten lassen sich Halstuch und Hintergrund einfärben. Alle Porträtdateien stehen nach der Offline-Vorbereitung auch ohne Internet bereit.

## Themen

Unter „Beliebt“ stehen neun alphabetisch geordnete Kultur-Specials. Ein Thema antippen oder mit „Kultur-Mix wählen“ alle neun kombinieren. Der [Direkteinstieg in die Kulturen](https://sdem-beep.github.io/kopfparty/#kulturen) öffnet die vollständige Auswahl mit Kulturthemen und 88 Länderpaketen. Sprache und Region sind frei wählbar.

Kopfparty Free enthält alle acht Spiele und 30 Begriffe je offiziellem Paket. Pro schaltet sämtliche Wortpakete auf Deutsch, Türkisch, Englisch, Spanisch und Französisch mit einem einzigen Kauf frei. Die 88 Länder-, neun Kultur- und 16 Fanpakete bieten jeweils 134 Begriffe pro Sprache. Auch die 13 Standardpakete haben 134 Begriffe, einzelne Kinderpakete enthalten zusätzliche Begriffe. Eigene Begriffe, Filter und gespeicherte Profile sind in beiden Editionen verfügbar.

Wörterfallen bietet zehn Pakete mit jeweils 30 Karten in Free und 134 in Pro. Jede Karte enthält ein Zielwort und drei dazugehörige Sperrwörter. Das Spiel berücksichtigt die gespeicherten Ausschlüsse. Pro kostet einmalig 2,99 €. Sobald das Händlerkonto angebunden ist, führt „Pro kaufen“ zu Stripe Checkout. Nach der Zahlungsbestätigung schaltet die Web-App alle Wortpakete automatisch frei. Unter „Pro“ lässt sich der persönliche Kaufbeleg für einen Gerätewechsel sichern und wieder einlesen. Bereits ausgegebene Freischaltcodes bleiben gültig.

Ein zeitlich begrenzter Testlink öffnet alle Wortpakete für die Testrunde. Er gilt für die Dauer der Einladung und erfordert Internet. Der öffentliche Spiellink bleibt auch unabhängig davon kostenlos spielbar.

Quellen und Inhaltsstruktur: [docs/world-content.md](docs/world-content.md).

## Eigene Inhalte und Speicherung

- Eigene Kategorien, Wortergänzungen und Ausschlüsse funktionieren weiterhin.
- Mischungen mit Spielart und Regeln lassen sich speichern.
- Unter „Meine Pakete“ lassen sich selbst erstellte Kategorien und Wortergänzungen als JSON-Datei oder für kleine Pakete als Link teilen.
- Imports zeigen eine Vorschau und führen Wörter zusammen. Bestehende eigene Wörter bleiben erhalten. Filter und Themenauswahl werden nur auf Wunsch übernommen.
- Namen, Charaktere und Punktestände werden nicht in Wortpakete exportiert.
- Der letzte unterbrochene Spielstand lässt sich nach einem Neuladen fortsetzen. Geheime Ansichten bleiben beim Wiederherstellen verdeckt.

Eigene Spielinhalte und Profile werden lokal im jeweiligen Browser gespeichert. Für den Pro-Kauf speichert der Kaufdienst die Kaufzuordnung und den Zahlungsstatus. Beim Löschen der Browserdaten kann es verloren gehen. Wortpakete deshalb bei Bedarf exportieren. Geteilte Paketlinks enthalten die geteilten Wörter.

## Installierbare Web-App

Nach einem vollständigen ersten Online-Aufruf speichert der Service Worker die Spielinhalte. Die Startseite zeigt „Offline bereit“, wenn die App unter Kontrolle des installierten Service Workers steht. Auf Android lässt sich die Seite über das Browsermenü installieren; auf iPhone über Safari → Teilen → Zum Home-Bildschirm.

Dies ist eine installierbare Web-App, noch keine kostenpflichtig veröffentlichte App-Store-App. Die Vorbereitung einer nativen Veröffentlichung ist unter [docs/APP_RELEASE.md](docs/APP_RELEASE.md) beschrieben.

## Entwicklung

Statische Dateien ohne Buildschritt. Beispielsweise lokal mit einem HTTP-Server bereitstellen. `file://` unterstützt weder Service Worker noch zuverlässige Herkunftsspeicherung.

Bei Änderungen muss die Cache-Version in `sw.js` angehoben werden. Neue Dateien, die offline funktionieren sollen, müssen in `CORE` aufgenommen werden. Eine wartende Aktualisierung kann über „App & Speicherung“ aktiviert werden.

## Rechte

Die Figuren des Charaktereditors sind eigene Darstellungen. Fanpakete enthalten kurze Textbegriffe, keine zusätzlich übernommenen Figurenbilder oder Logos. Das ist keine Aussage über eine pauschale kommerzielle Nutzungsfreigabe. Markenauftritt, Namen, alle bestehenden Illustrationen und sonstige Inhalte müssen vor einem kommerziellen Store-Release geprüft werden.

Die Schriften Lilita One und Nunito sind unter der SIL Open Font License eingebunden. Lizenztexte liegen unter `assets/`.
