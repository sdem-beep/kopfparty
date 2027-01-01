# Kopfparty Pro Checkout

`worker.mjs` verkauft Kopfparty Pro über eine einmalige Stripe-Kartenzahlung von **2,99 EUR**. Der Käufer braucht kein Konto und gibt keinen Freischaltcode ein. Der Worker verwendet Fetch, Web Crypto und ein D1-Binding. Eine separate Build-Pipeline ist für diesen Worker entbehrlich.

## Einrichtung im vorhandenen Hosting

1. `worker.mjs` als ES-Modul installieren, die D1-Datenbank unter `DB` binden und `schema.sql` auf dieser Datenbank ausführen. Die Migration kann erneut ausgeführt werden. Für Cloudflare Wrangler enthält `wrangler.jsonc` dieselbe Konfiguration. Unterstützte Wrangler-Versionen ab 4.45 können das D1-Binding beim Bereitstellen anlegen.
2. In Stripe das Produkt **Kopfparty Pro** anlegen. `STRIPE_PRODUCT_ID` auf dessen reale `prod_…`-Kennung setzen. Der Worker setzt Betrag, Währung, Preis inklusive etwaiger Steuern, Zahlungsart und Menge serverseitig. Die steuerlichen Einstellungen des Händlerkontos gehören zur Einrichtung durch den Händler. Der Worker aktiviert keine automatische Steuerberechnung.
3. `STRIPE_SECRET_KEY` und `CATALOG_KEY_HEX` im Secret-Speicher des Hostings hinterlegen. Der Stripe-Schlüssel braucht Lesezugriff auf das eigene Händlerkonto und Produkt sowie Zugriff zum Erstellen und Lesen von Checkout Sessions einschließlich Positionen, Payment Intents und Charges. `CATALOG_KEY_HEX` ist der 32-Byte-Katalogschlüssel des vorhandenen Release-Builds in 64 Hexzeichen. Er bleibt zusammen mit seiner Sicherung unter Kontrolle des Herausgebers.
4. In Stripe einen Webhook für `/v1/webhook` registrieren und das produktspezifische Signing Secret als `STRIPE_WEBHOOK_SECRET` hinterlegen. Ereignisse: `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`. Stripe wiederholt fehlgeschlagene Zustellungen. Ein Deployment ohne erreichbaren Webhook prüft den Zahlungsstand beim Öffnen, Wiederherstellen und Abrufen der Inhalte über die Stripe-API. Die Hintergrundbestätigung ohne Rückkehr des Käufers benötigt den Webhook.
5. Die Frontend-Adresse des API-Dienstes erst nach `GET /v1/status` mit `{"available":true}` als kaufbereit anzeigen. Der Status prüft die Konfiguration, beide D1-Tabellen und bei Stripe, ob das Händlerkonto Zahlungen annehmen kann und das Produkt im richtigen Modus aktiv ist. Stripe-Antworten werden pro Worker-Instanz bis zu 60 Sekunden zwischengespeichert. Die Zuordnung des Katalogschlüssels zur veröffentlichten Edition wird beim Inhaltsabruf geprüft. Bereits bezahlte Käufe können unabhängig von der Annahme neuer Zahlungen über `/v1/access` wiederhergestellt werden.

`APP_URL` ist standardmäßig `https://sdem-beep.github.io/kopfparty/`. Eine abweichende Adresse muss eine fest konfigurierte HTTPS-Basis mit abschließendem `/` sein. Rücksprung, CORS-Origin, Manifest und Katalogpfade werden daraus abgeleitet. `STRIPE_MODE` ist standardmäßig `live`. Ein separater Test-Worker verwendet `STRIPE_MODE=test`, einen Testschlüssel, ein Testprodukt und eine eigene Datenbank. Die Produktion akzeptiert ausschließlich Live-Schlüssel.

Für die Wiederherstellung des Betriebs werden die D1-Datenbank, der Stripe-Zugang und das zum Release passende Katalogschlüssel-Backup benötigt. In der Datenbank stehen interne Kaufbeleg-Hashes, Versuch- und Checkout-IDs sowie zuletzt geprüfte Zustände. Stripe verwaltet die Zahlungsdaten. Die eingenommenen Zahlungen sowie Erstattungen werden im Stripe-Händlerkonto verwaltet.

## Frontend-Vertrag

Vor dem ersten Kauf 32 Bytes mit `crypto.getRandomValues()` erzeugen, zu 64 kleinen Hexzeichen formatieren und lokal speichern. Dieser **persönliche Gerätebeleg** wird für alle folgenden Anfragen als `Authorization: Bearer …` mitgegeben. Ein fehlgeschlagener Schreibversuch in den Browserspeicher muss vor dem Weiterleiten zu Stripe behandelt werden, etwa durch eine vom Käufer gesicherte Belegdatei. Pro Kauf bleibt der Beleg über Netzfehler, Tabs und Wiederholungen hinweg gleich. Die API schreibt keine Anfrageinhalte oder Schlüssel ins Log und verwendet keine Cookies.

| Route | Vertrag |
| --- | --- |
| `GET /v1/status` | Öffentlich. `{available:boolean}`. |
| `POST /v1/checkout` | Gerätebeleg und JSON `{lang}`. Unterstützte Checkout-Sprachen sind `de`, `tr`, `en`, `es`, `fr`. Das Feld ist optional. Bei `open` enthält die Antwort zusätzlich `url` für die Weiterleitung zu Stripe Checkout. Bei `paid`, `pending` oder `revoked` wird kein neuer Zahlungsversuch angelegt. |
| `POST /v1/access` | Gerätebeleg, kein Body erforderlich. Liest den aktuellen Kaufstatus vom Anbieter. Die Antwort enthält ausschließlich `status`. |
| `GET /v1/catalog/{lang}` | Gerätebeleg. Prüft den Kauf erneut. Antwort bei `paid`: `{topics,traps}` der angeforderten Sprache. Andere Zahlungszustände ergeben HTTP 403 und `{status}`. Unveröffentlichte Sprache bei gültigem Kauf: HTTP 404. |
| `POST /v1/webhook` | Nur für Stripe. Prüft HMAC-SHA-256 über den unveränderten Ereignisinhalt sowie den Zeitstempel innerhalb von fünf Minuten und lädt die Session nochmals von Stripe. Ein fremdes oder mehrfach zugestelltes Ereignis schaltet keinen weiteren Kauf frei. |

Die Stripe-Rückkehr führt zur App mit `?lang=…&checkout=return` oder `…&checkout=cancel`. Das Frontend entfernt diese Anzeigeparameter über `history.replaceState` und ruft `/v1/access` auf. Die URL enthält weder Zahlungs-ID noch Beleg oder Schlüssel. Ein vom Browser gemeldeter Erfolg gilt erst nach der serverseitigen Bestätigung.

| `status` | Verhalten |
| --- | --- |
| `none` | Kein gebundener Checkout für diesen Beleg. Nach einem unterbrochenen Kaufstart kann derselbe Beleg zum Wiederholen verwendet werden. |
| `open` | Dieselbe Stripe-Session ist noch offen. „Zahlung fortsetzen“ ruft `/v1/checkout` mit demselben Beleg auf. |
| `pending` | Stripe verarbeitet die Zahlung. Mit zunehmenden Zeitabständen `/v1/access` abfragen. Auch ein späterer Besuch kann den Kauf abschließen. |
| `paid` | Kataloge abrufen und gemeinsam aktualisieren. Eine erneute Anforderung erstellt keine weitere Zahlung. |
| `expired`, `failed` | Keine Freischaltung. Ein neuer Versuch erfordert einen erneuten bewussten Kaufklick. |
| `revoked` | Stripe meldet vollständige bzw. teilweise Erstattung oder einen Zahlungsstreit. Die API liefert keine weiteren Kataloge und erzeugt keinen weiteren Zahlungsversuch. Das Frontend entfernt bei dieser Antwort lokal gespeicherte Pro-Daten. Bereits offline gespeicherte Kopien können erst nach erneutem Kontakt mit dem Dienst aktualisiert werden. |

HTTP 409 und 503 erlauben einen späteren Wiederholungsversuch mit demselben Beleg. Nach 429 zunächst mindestens eine Minute warten. Ein Netzfehler bei der Statusprüfung ist kein Beleg für eine Rückerstattung. Den persönlichen Beleg behalten. Mehrere gleichzeitig eintreffende Kaufklicks verwenden denselben gespeicherten Versuch und denselben Stripe-Idempotenzschlüssel.

Auf demselben Browser erfolgt die Wiederherstellung mit dem im Gerät gespeicherten Beleg. Für einen anderen Browser oder ein neues Gerät kann die App den Beleg in eine persönliche Sicherungsdatei exportieren und später importieren. Wer diese Datei besitzt, kann den Kauf nutzen. Bei Verlust von Browserdaten **und** Sicherungsdatei ist eine automatische Zuordnung technisch ausgeschlossen. Der Händler kann nach Prüfung einer Stripe-Quittung über seinen Support helfen. Die API gibt weder Nutzerkonten noch Kundenlisten preis.

## Kataloge und Spracherweiterungen

Bei bestätigter Zahlung lädt der Worker `assets/pro-access.json` sowie `assets/pro-{lang}.bin` derselben App. Er öffnet den veröffentlichten Katalog mit dem hinterlegten AES-GCM-Katalogschlüssel und übermittelt ausschließlich die Spielinhalte. Der Server verwendet die Katalogdateien und die zugehörigen Initialisierungsvektoren aus dem Release. Die API unterstützt weitere zweibuchstabige Sprachen, sobald ein passender Katalog und Manifest-Eintrag veröffentlicht sind. Bestehende Kaufbelege gelten auch für sie. Bei einer Schlüsselrotation müssen der neue Schlüssel und die zugehörigen Kataloge als abgestimmtes Release bereitgestellt werden.

## Befristete Testeinladungen

Für einen befristeten Gerätetest können `PREVIEW_INVITE_DIGEST` und `PREVIEW_UNTIL` im Kaufdienst gesetzt werden. Der erste Wert ist der SHA-256-Hash des zufälligen Einladungsschlüssels, der zweite ein UTC-Zeitpunkt im ISO-Format. Ohne gültige Konfiguration sind die Testrouten gesperrt. Zum vorzeitigen Widerruf den Hash im Hosting entfernen oder ersetzen und die Änderung bereitstellen. Bereits ausgegebene Käufe sind davon unabhängig.

Die App schickt den Einladungsschlüssel ausschließlich im Authorization-Header an die Testroute. Sie öffnet die Testkataloge für diese Einladung im Arbeitsspeicher. Der reguläre Spiellink und das Kaufverhalten bleiben getrennt. Für jede eingeladene Gruppe gilt derselbe Ablauf wie für ihren Link.

## Lokale Prüfung

Node.js 24 genügt. Die Tests verwenden SQLite im Arbeitsspeicher, eine simulierte Stripe-API, lokal signierte Testereignisse und einen synthetischen Testkatalog. Sie erzeugen weder Konten noch Zahlungen und benötigen keine Zugangsdaten.

```sh
node --test worker.test.mjs
```

Für die Anbieterprotokolle und das Datenbank-Binding gelten die offiziellen Dokumentationen. [Stripe Checkout](https://docs.stripe.com/api/checkout/sessions/create) · [Zahlungen erfüllen](https://docs.stripe.com/checkout/fulfillment) · [Webhook-Signaturen](https://docs.stripe.com/webhooks/signature) · [Idempotenz](https://docs.stripe.com/api/idempotent_requests) · [D1](https://developers.cloudflare.com/d1/worker-api/prepared-statements/) · [Worker-Secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [D1-Bereitstellung](https://developers.cloudflare.com/changelog/post/2025-10-24-automatic-resource-provisioning/)
