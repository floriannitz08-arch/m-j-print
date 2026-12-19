# Stripe-Zahlungsintegration – M&J Print

## Stand
Die geschützte Angebotsseite `docs/angebot.html` verwendet Stripe Checkout Form (eingebettet, Stripe.js Dahlia). Der Anbieter zeigt die für das Geschäft, den Kunden, die Währung und das Gerät verfügbaren Zahlungsmethoden dynamisch an. PayPal bleibt zusätzlich als eigener Zahlungsanbieter erhalten. Stripe-Zahlungen sind auf GitHub Pages nicht funktionsfähig; der Node-Server mit privater Konfiguration ist erforderlich.

Die Startseiten DE/EN/DA zeigen ausschließlich die geplanten Zahlungsmöglichkeiten Visa, Mastercard, American Express, PayPal, Klarna, Apple Pay und Google Pay. Amazon Pay, SEPA-Lastschrift, Link, iDEAL, Bancontact und EPS werden dort nicht aufgeführt. Die Darstellung bedeutet keine Freischaltung.

## Vor dem ersten Test
- Node-Hosting (z. B. IONOS VPS mit Node.js 24+) mit HTTPS und dauerhafter privater Speicherung bereitstellen. Domain/DNS erst nach Tests umstellen.
- `server/.env.example` als private `server/.env` kopieren. Keine Zugangsdaten ins Repository oder in Frontend-Dateien übernehmen.
- `PUBLIC_ORIGIN` auf die feste HTTPS-Adresse der jeweiligen Umgebung setzen; produktiv vorgesehen: `https://mj-print.de`. `DATA_DIR` außerhalb des Dokumentenverzeichnisses festlegen.
- Angebots- und Mailserver gemäß `server/README.md` einrichten und testen, insbesondere ADMIN_TOKEN und SMTP.
- Im Stripe-Dashboard im Testmodus den geheimen Testschlüssel (sk_test_), den veröffentlichbaren Testschlüssel (pk_test_) und das separate Webhook-Signing-Secret (whsec_) konfigurieren: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`.
- Test-Webhook (Snapshot-Ereignisse): `POST /api/studio/stripe-webhook` an der HTTPS-Origin. Ereignisse: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
- Im [Stripe-Dashboard](https://dashboard.stripe.com/settings/payment_methods) die gewünschten unterstützten Zahlungsarten aktivieren. Stripe entscheidet über die konkrete Anzeige; länder-, betrags-, währungs-, geräte- und geschäftsabhängige Voraussetzungen beachten. Bei Bedarf Zahlungsdomains registrieren und Wallets testen. PayPal separat konfigurieren.
- In der privaten Testumgebung: `QUOTES_ENABLED=true`, `PAYMENTS_ENABLED=true`, `PAYMENT_MODE=sandbox`, `LIVE_PAYMENTS_CONFIRMED=false`. Start: `node --env-file=server/.env server/shop.mjs`.

## Angebots-Checkout
Der Server berechnet keine Preise aus Client-Daten, sondern verwendet den bestätigten EUR-Gesamtpreis des Angebots inklusive vereinbarter Kosten. Er erstellt eine einmalige Stripe Checkout Session mit API-Version `2026-03-25.dahlia`, `ui_mode=form`, `mode=payment`, `billing_address_collection=auto`, deaktivierter Telefonnummernerfassung und automatischer Steuerberechnung, `submit_type=auto`, `integration_identifier=custom_embedded_web_0001`. Das Formular verwendet das bereitgestellte Stripe-Erscheinungsbild und Layout `expanded`.

Entfernt aus der Stripe-Session:
- `payment_method_types[0]=card`: Stripe wählt die geeigneten Methoden dynamisch.
- `success_url`: vormals `PUBLIC_ORIGIN/angebot.html?return=stripe&id=<Angebots-ID>`.
- `cancel_url`: vormals `PUBLIC_ORIGIN/angebot.html?cancel=stripe&id=<Angebots-ID>`.
- Stattdessen `return_url` mit der bisherigen Erfolgsadresse. Das private Angebotstoken wird nicht an Stripe als URL-Parameter übermittelt. `payment_method_collection=always` wird nicht gesendet, weil diese Integration keine Abonnements erstellt.

Frontend: Stripe.js wird erst beim Öffnen der Zahlungsarten geladen, nicht auf der Startseite. Der Server liefert nur den sitzungsspezifischen client_secret und den veröffentlichbaren Schlüssel an einen autorisierten Angebotsinhaber. Der geheime API-Schlüssel bleibt serverseitig. Die Zahlung gilt erst nach Abgleich beim Anbieter (Quote-ID, Betrag, EUR, Modus, bestätigter Zahlungsstatus) als bezahlt. Ausstehende und fehlgeschlagene Zahlungen dürfen nicht doppelt ausgelöst werden.

## Freigabe-Checkliste
- [ ] Authentischen Stripe-Sandbox-Checkout mit verschiedenen Methoden, Mobilgeräten, Rückkehr und Webhooks testen.
- [ ] Ausstehende, abgebrochene, abgelaufene und fehlgeschlagene Zahlungen; Idempotenz/Retries, ungültige Angebotslinks und Preismanipulation prüfen.
- [ ] E-Mail, Datenschutz, Kaufbestätigung, Widerruf, Bestellbestätigung, Preis-, Steuer- und Versandangaben rechtlich und technisch abschließend prüfen.
- [ ] Live-Zahlungsarten und Wallet-Domains im Stripe-Konto freigeben; erst nach echter End-to-End-Abnahme Live-Schlüssel und `LIVE_PAYMENTS_CONFIRMED=true` mit `PAYMENT_MODE=live` setzen.
- [ ] Footer-Hinweis auf tatsächlich freigeschaltete Zahlungsmethoden umstellen.
- [ ] Backup und Monitoring für Server, private Daten und Webhooks einrichten.

Automatisierte lokale Tests verwenden ausschließlich simulierte Zahlungsanbieter. Ein realer Stripe-Konto-/Hosting-Test steht aus.
