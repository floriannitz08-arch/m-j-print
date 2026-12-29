# Stripe-Zahlungsintegration – M&J Print

## Stand
Die geschützte Angebotsseite `docs/angebot.html` verwendet Stripe Checkout Form (eingebettet, Stripe.js Dahlia). Der Anbieter zeigt die für das Geschäft, den Kunden, die Währung und das Gerät verfügbaren Zahlungsmethoden dynamisch an. PayPal bleibt zusätzlich als eigener Zahlungsanbieter erhalten. Stripe-Zahlungen sind auf GitHub Pages nicht funktionsfähig; der Node-Server mit privater Konfiguration ist erforderlich.

Die Startseiten DE/EN/DA nennen Vorkasse (Banküberweisung) und Kauf auf Rechnung als aktuell mögliche Zahlungsarten nach persönlicher Freigabe. Visa, Mastercard, American Express, PayPal, Klarna, Apple Pay und Google Pay werden separat mit unveränderten Markenlogos als in Vorbereitung und ausdrücklich noch nicht verfügbar gezeigt. Stripe und PayPal bleiben im Code für später vorbereitet, aber sämtliche Onlinezahlungen sind durch `ORDER_PAYMENT_POLICY=manual` und `PAYMENTS_ENABLED=false` standardmäßig deaktiviert. Onlinezahlungs-Tests ausschließlich in einer separaten Sandbox mit explizitem `ORDER_PAYMENT_POLICY=online` ausführen.

## Vor dem ersten Test
- Node-Hosting (z. B. IONOS VPS mit Node.js 24+) mit HTTPS und dauerhafter privater Speicherung bereitstellen. Domain/DNS erst nach Tests umstellen.
- `server/.env.example` als private `server/.env` kopieren. Keine Zugangsdaten ins Repository oder in Frontend-Dateien übernehmen.
- `PUBLIC_ORIGIN` auf die feste HTTPS-Adresse der jeweiligen Umgebung setzen; produktiv vorgesehen: `https://mj-print.de`. Zwei getrennte dauerhafte Datenverzeichnisse außerhalb des Dokumentenverzeichnisses festlegen (z. B. `/var/lib/mj-print-sandbox` und `/var/lib/mj-print-live`). Eine Modus-Markierung verhindert die versehentliche Wiederverwendung desselben Datenverzeichnisses in beiden Modi.
- Angebots- und Mailserver gemäß `server/README.md` einrichten und testen, insbesondere ADMIN_TOKEN und SMTP.
- Im Stripe-Dashboard im Testmodus einen möglichst eingeschränkten geheimen Testschlüssel (rk_test_; alternativ sk_test_), den veröffentlichbaren Testschlüssel (pk_test_) und das separate Webhook-Signing-Secret (whsec_) konfigurieren: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`.
- Test-Webhook (Snapshot-Ereignisse): `POST /api/studio/stripe-webhook` an der HTTPS-Origin. Ereignisse: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
- Im [Stripe-Dashboard](https://dashboard.stripe.com/settings/payment_methods) die gewünschten unterstützten Zahlungsarten aktivieren. Stripe entscheidet über die konkrete Anzeige; länder-, betrags-, währungs-, geräte- und geschäftsabhängige Voraussetzungen beachten. Bei Bedarf Zahlungsdomains registrieren und Wallets testen. PayPal separat konfigurieren.
- In der privaten Testumgebung: `QUOTES_ENABLED=true`, `ORDER_PAYMENT_POLICY=online`, `PAYMENTS_ENABLED=true`, `PAYMENT_MODE=sandbox`, `LIVE_PAYMENTS_CONFIRMED=false`. Start: `node --env-file=server/.env server/shop.mjs`.

## Angebots-Checkout
Der Server berechnet keine Preise aus Client-Daten, sondern verwendet den bestätigten EUR-Gesamtpreis des Angebots inklusive vereinbarter Kosten. Er erstellt eine einmalige Stripe Checkout Session mit API-Version `2026-03-25.dahlia`, `ui_mode=form`, `mode=payment`, `billing_address_collection=auto`, deaktivierter Telefonnummernerfassung und automatischer Steuerberechnung, `submit_type=auto`, `integration_identifier=custom_embedded_web_0001`. Das Formular verwendet das bereitgestellte Stripe-Erscheinungsbild und Layout `expanded`.

Entfernt aus der Stripe-Session:
- `payment_method_types[0]=card`: Stripe wählt die geeigneten Methoden dynamisch.
- `success_url`: vormals `PUBLIC_ORIGIN/angebot.html?return=stripe&id=<Angebots-ID>`.
- `cancel_url`: vormals `PUBLIC_ORIGIN/angebot.html?cancel=stripe&id=<Angebots-ID>`.
- Stattdessen `return_url` mit der bisherigen Erfolgsadresse. Das private Angebotstoken wird nicht an Stripe als URL-Parameter übermittelt. `payment_method_collection=always` wird nicht gesendet, weil diese Integration keine Abonnements erstellt.

Frontend: Stripe.js wird erst beim Öffnen der Zahlungsarten geladen, nicht auf der Startseite. Der Server liefert nur den sitzungsspezifischen client_secret und den veröffentlichbaren Schlüssel an einen autorisierten Angebotsinhaber. Der geheime API-Schlüssel bleibt serverseitig. Die Zahlung gilt erst nach Abgleich beim Anbieter (Quote-ID, Betrag, EUR, Modus, bestätigter Zahlungsstatus) als bezahlt. Ausstehende und fehlgeschlagene Zahlungen dürfen nicht doppelt ausgelöst werden.

## Einrichtung des Stripe-Kontos und des Servers (noch offen)
Die Anwendung ist vorbereitet, aber die Stripe-Verbindung in ChatGPT ersetzt keine Server-Konfiguration. Domainbesitz allein stellt weder Node.js noch eine erreichbare Webhook-Adresse bereit.

1. IONOS VPS/Cloud-Server mit Linux, Node.js 24+, HTTPS-Reverse-Proxy (z. B. Caddy) und dauerhaftem Speicher bereitstellen. Einen separaten geschützten Test-Host verwenden; produktive DNS-/MX-Einstellungen zunächst nicht verändern.
2. Stripe [Sandbox](https://dashboard.stripe.com/test/dashboard) wählen. Unter [Zahlungsmethoden](https://dashboard.stripe.com/settings/payment_methods) im **richtigen Modus** die gewünschten, für das Konto verfügbaren Verfahren prüfen. Keine Zahlungsmethode als aktiv versprechen, solange sie nicht auf diesem Konto verifiziert wurde.
3. [API-Schlüssel](https://dashboard.stripe.com/apikeys): eingeschränkten Schlüssel mit für die Integration notwendigen Checkout-Session-Lese-/Schreibberechtigungen erstellen und separat den öffentlichen Schlüssel bereithalten. Zugriff auf weitere Ressourcen nur bei nachgewiesenem Bedarf freigeben. Geheimnisse ausschließlich in der privaten Umgebung des Servers speichern (Datei nur für den Dienst lesbar); niemals im Repository, Chat, Frontend oder Screenshots veröffentlichen.
4. Testserver mit `PUBLIC_ORIGIN=https://<test-host>` und eigenem `DATA_DIR` starten. In Stripe Workbench eine **Snapshot**-Webhook-Destination für `https://<test-host>/api/studio/stripe-webhook` anlegen und das separate Signing Secret ausschließlich in der Serverumgebung hinterlegen. Die vier Checkout-Ereignisse stehen oben. Test- und Live-Destinationen besitzen jeweils eigene Secrets.
5. Mit einem unverbindlichen Testangebot eine vollständige Testzahlung auslösen, Rückkehr zur Angebotsseite, bestätigten Webhook, Zahlungsbetrag, Modus und Auftragseingang kontrollieren. Die Anzeige nennt ausdrücklich „Testzahlung“. Asynchrone, fehlgeschlagene und wiederholte Webhooks ebenfalls testen. Falls das Stripe-Konto keinen Zugang zum eingebetteten Checkout Form besitzt, zunächst Stripe-Support/Integrationseinstellungen klären; nicht eigenmächtig in einen anderen Checkout wechseln.
6. Erst nach erfolgter Abnahme eine leere separate Live-Datenumgebung, die produktive HTTPS-Domain und Live-Schlüssel/Webhook konfigurieren. Die Anwendung verweigert den Start, wenn eine Sandbox-Datenumgebung als Live-Umgebung verwendet wird. Vorhandene historische Zahlungen ohne Moduskennzeichnung müssen manuell geprüft werden; keinesfalls alte Testzahlungen in die Live-Auftragsdaten übernehmen. Apple Pay/Google Pay und andere Wallets auf der tatsächlichen Zahlungsdomain nach Stripe-Vorgaben prüfen und registrieren.

## Freigabe-Checkliste
- [ ] Authentischen Stripe-Sandbox-Checkout mit verschiedenen Methoden, Mobilgeräten, Rückkehr und Webhooks testen.
- [ ] Ausstehende, abgebrochene, abgelaufene und fehlgeschlagene Zahlungen; Idempotenz/Retries, ungültige Angebotslinks und Preismanipulation prüfen.
- [ ] E-Mail, Datenschutz, Kaufbestätigung, Widerruf, Bestellbestätigung, Preis-, Steuer- und Versandangaben rechtlich und technisch abschließend prüfen.
- [ ] Live-Zahlungsarten und Wallet-Domains im Stripe-Konto freigeben; erst nach echter End-to-End-Abnahme Live-Schlüssel und `LIVE_PAYMENTS_CONFIRMED=true` mit `PAYMENT_MODE=live` setzen.
- [ ] Footer-Hinweis auf tatsächlich freigeschaltete Zahlungsmethoden umstellen.
- [ ] Backup und Monitoring für Server, private Daten und Webhooks einrichten.

Automatisierte lokale Tests verwenden ausschließlich simulierte Zahlungsanbieter. Ein realer Stripe-Konto-/Hosting-Test steht aus.
