# Vorbereitung eines Store-Releases

## Stand dieser Version

Acht spielbare Modi, bis zu zwölf Personen, eigene Figuren, Länder- und Fanpakete, lokale Speicherung, Paketimport/-export und Offline-Web-App sind im Projekt umgesetzt. Es wurden kein kostenpflichtiges Entwicklerkonto eingerichtet, keine Gebühren bezahlt und keine App bei Google Play oder Apple eingereicht.

## Nächster konkreter Schritt

Den getesteten Webstand in ein natives Android-Projekt übernehmen (beispielsweise mit Capacitor) und die resultierende App auf echten Android-Geräten prüfen. Anschließend eine iOS-Ausgabe vorbereiten. Eine installierbare Web-App ist noch kein Store-Paket; die Browserimplementierung ersetzt keine Gerätetests oder Store-Prüfung.

## Vor der Einreichung

- Herausgeber und Entwicklerkonto festlegen; erforderliche Identitäts-/Organisationsnachweise und Zahlungsdaten gehören dem Herausgeber.
- Rechte an Markenauftritt, Textpaketen und allen alten wie neuen Bild-/Audioassets für die kommerzielle Verwendung klären. Textbegriffe sind keine pauschale Lizenzfreigabe für fremde Marken oder Charaktere.
- App-Bundle bauen und signieren; aktuelle Plattformvorgaben prüfen.
- Kippen, Touch-Zeichnen, Unterbrechungen, Fortsetzen, Offline-Start und Kauf-/Wiederherstellungsverhalten in der tatsächlichen App prüfen.
- Bei direktem kostenpflichtigem Download ist kein zusätzliches In-App-Freischaltmodell nötig. Bei kostenloser Demo mit Vollfreischaltung muss Store-Kauf und Wiederherstellung implementiert werden.
- Herausgeberangaben, Datenschutzinformationen, Altersbewertung, Store-Texte und Screenshots vorbereiten.
- Erforderliche Testphase für den gewählten Kontotyp durchführen, danach Einreichung.

Der öffentliche Spiellink bietet alle acht Spiele mit 30 Begriffen je Paket kostenlos an. Für die Vollversion gilt ein Einmalpreis von 2,99 €. Die Web-App verwendet Stripe Checkout mit automatischer Freischaltung, sobald das Händlerkonto im Kaufdienst eingerichtet ist.

## Primäre Dokumentation

- https://capacitorjs.com/docs
- https://support.google.com/googleplay/android-developer/answer/6112435
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/programs/whats-included/
