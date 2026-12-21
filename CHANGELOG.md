# v0.1.0 - 2024-09-09 - Erste Veröffentlichung

Dieses Release beinhaltet hauptsächlich Anpassungen an Tests und Automatisierungs-Skripten

#21 Frontend checks
#52 Backend tests and checks
#53 Build and deployment, database backup
#33 Fix for hot module replacement in development

# v0.2.0 - 2024-09-11 - Langer Login und saubere Dateinamen

#35 Option beim Einloggen um für heute nicht automatisch ausgeloggt zu werden
#57 Beim PDF-Export werden ungültige Zeichen in Dateinamen durch Bindestriche ersetzt

# v0.3.0 - 2024-09-16 - PDF-Verbesserungen und Icon

#69 Neues, funktionierendes Website/App-Icon
#39 Tabellen-Optimierungen für Lieferscheine, Depot-Übersichten und Ernteteiler-PDFs
#37 Fußzeile mit Datum und Seitenzahl für Lieferscheine, Depot-Übersichten und Ernteteiler-PDFs

# v0.3.1 - 2024-09-16 - Beschreibung in Verteilungsübersicht

#79 Beschreibungen in der Verteilungsübersicht anzeigen

# v0.3.2 - 2024-09-23 - Verbesserungen Verteilungsübersicht & Abweichende Liefermenge

#40 Lieferschein: Verbesserung des Textes bei abweichender Liefermenge
#97 Sortierung der Verteilungen invertiert und Symbole nach Status

Bonus: Buttons im Verteilungs-Dialog immer sichtbar

# v0.3.3 - 2024-09-29 - Sortierbare Depots # NEW dunkler Modus

#36 Depots können sortiert werden. Depot-Verteilungsübersicht wird an Hand der Sortierung erzeugt.
#102 Umschaltung auf dunkles Thema möglich.

# v0.3.4 - 2024-10-13 - Hinweistext zur Lieferung

#114 Hinweistext zur Entnahmemenge

# v0.3.5 - 2024-10-27 - Verbesserung Depot-Auswahl im Verteilungsdialog

#120 Verteilungsdialog: Ausblenden von Depots die nach Bedarfsänderung keine Lieferung eines Produkts mehr erhalten müssen
#122 Verteilungsdialog: "Alle auswählen" für Depots

# v0.4.0 - 2024-11-04 - Konfiguration weiterer Saisons

#23 Neue Saisons können angelegt und konfiguriert werden und werden nach Aktivierung den Benutzern angezeigt.
#23 Übersichtlichere Verwaltung von Produkten inkl. Löschen von Produkten und Produktkategorien, falls diese nirgends verwendet werden.
#23 Übersichtlichere Verwaltung von Benutzern inkl. Anzeige des Datums der letzten Aktualisierung der Bedarfsanmeldung.

# v0.4.1 - 2024-11-05 - Versionsabgleich Client und Server

#130 Versionsabgleich zwischen Server und Client und Nutzerhinweis, dass eine Aktualisierung notwendig.
#130 Erkennung, dass der Server nicht verfügbar war und Hinweis auf notwendige Aktualisierung.

# v0.4.2 - 2024-11-06 - Wartungshinweis konfigurierbar

#132 Admins können Wartungshinweistext konfigurieren (unter Menü -> Text)

# v0.4.3 - 2024-11-09 - Bestätigungsmail und Diagramme

#140 Nutzer erhalten Bestätigungsmail bei Registrierung (benötigt EMAIL_SEND_CONFIRMATION=true in env-be-prod.env).
#135 Kreisdiagramme auf Home-Seite zeigt nur noch Verteilung der Selbstanbauprodukte.
#137 Bedarfsanmeldung: zusätzliche Abfrage zur Bestätigung des aktiven/engagierten Mitgliedschaftsmodells.

# v0.4.4 - 2024-12-06 - Saisonschalter-Hinweis und Multiedit für Benutzer

#152 Hinweis auf Saison-Umschalter sobald die neue Saison verfügbar ist.
#155 Admin: Benutzertabelle ermöglicht das Aktivieren/Deaktivieren von mehreren Benutzern gleichzeitig.

# v0.4.5 - 2024-12-11 - Formulierungen verbessert und FAQ umbenannt

#157 "Fragen & Antworten" in "Informationen & Grundlagen" umbenannt. Formulierungen bei der Bedarfsanmeldung verbessert.

# v0.4.6 - 2024-12-18 - E-Mail bei Bedarfsanmeldung

#159 Mitglieder erhalten optional eine E-Mail als Bestätigung der Bedarfsanmeldung

# v0.4.7 - 2024-12-19 - Bessere Bedarfs-E-Mail und Benutzertabelle

#162 Optimierungen in der Bedarfsanmeldungs-E-Mail (Korrektur Beitragswert, Solawi-Name, Art der Mitarbeit ausblenden)
#163 Benutzertabelle: Anzeige der letzten Bedarfsänderung der gewählten Saison

# v0.4.8 - 2024-12-20 - Bugfix Bedarfsanmeldungsansicht

#166 Fix: Beim Wechseln der Kategorien in der Bedarfsanmeldung gehen die eingetragenen Werte jetzt nicht mehr verloren.

# v0.4.9 - 2024-12-20 - Separate Anzeige der Orientierungswerte

#166 Fix: Beim Schließen des Bestelldialogs in der Bedarfsanmeldung gehen die eingetragenen Werte jetzt nicht mehr verloren.
#136 Aufteilung des Orientierungswerts nach Selbstanbau- und Kooperationsprodukten

# v0.4.10 - 2024-12-20 - E-Mail-Kopie bei Bedarsanmeldung an internes Postfach

#170 Send a BCC to an internal address (specified by EMAIL_ORDER_UPDATED_BCC in env-be-prod.env) if a user updates an order
#170 COMPAT: Renamed EMAIL_SEND_CONFIRMATION to EMAIL_SEND_REGISTER_CONFIRMATION in env-be-prod.env

# v0.4.11 - 2025-01-31 - Neue Textelemente für Lieferscheine

#142 Die Informationen zur Organisation (Name, Adresse) können jetzt in den Text-Einstellungen festgelegt werden (die Infos in shared/src/config.ts sind damit obsolet, werden aber als Standardwerte übernommen)
#142 In den Texteinstellungen können jetzt Texte für die Kopf- und die Fußzeile der Lieferscheine festgelegt werden
#171 Bestätigungsdialog derBedarfsanmeldung: Buttons werden auf schmalen Bildschirmen jetzt übereinander dargestellt
#171 Alle Tooltips funktionieren jetzt auch auf Mobilgeräten

# v0.4.12 - 2025-01-31 - Statistik Bedarfsanmeldungen

#174 Stastitk und Übersicht für Bedarfsanmeldungen

# v0.4.13 - 2025-02-01 - Weitere Statistiken zur Bedarfsanmeldung

#174 Stastik zum Zeitpunkt erstmaliger Bedarfsanmeldungen

# v0.4.14 - 2025-02-01 - Feinschliff Statistik

#174 Feinschliff Statistik zu Bedarfsanmeldungen

# v0.4.15 - 2025-02-03 - Zeitzone und Saisonübersicht

#178 Zeitzonenprobleme bei Zeitstempeln in der Bedars-Bestätigungsmail behoben
#178 Optimierte Darstellung zum Status der Bedarfsanmeldung auf der Home-Seite
#178 Konsistenzprüfungen bei der Saison-Konfiguration

# v0.4.16 - 2025-02-04 - Design Home-Seite

#178 Verbessertes Design der Bedarfsliste auf der Home-Seite für Ernteteiler

# v0.4.17 - 2025-02-07 - Erweiterter Export

#181 Erweiterter Export der Bedarfsanmeldung-CSV
#181 Schöner Wohnen: Überarbeitetes Navigationsmenü

# v0.4.18 - 2025-02-08 - Bedarsanmeldungen gültig setzen

#174 Fix: neu angelegte Bedarfsanmeldungen bekommen ein 'gültig ab'-Datum auf zwei Monate vor Saisonbeginn gesetzt, damit sie in Verteilungen berücksichtigt werden

# v0.4.19 - 2025-02-14 - Sitzungstimer

#184 Bei Ablauf der Sitzung ist ein erneuter Login möglich, ohne dass der Nutzer ungespeicherte Daten verliert.

# v0.4.20 - 2025-02-17 - Dummy-Lieferscheine ignorieren

#117 Verteilungs-Dialog: Die Anzeige der Produktlieferungen je Depot beinhaltet jetzt nur noch Lieferungen, welche aktiv gesetzt sind
#186 Technisches Update: Verwendete Bibliotheken auf den neuesten Stand gebracht

# v0.4.21 - 2025-02-21 - Leere Verteilungen verstecken

#190 CSV-Export um Benutzeradressen erweitert (optional)
#194 Leere Verteilungen ausblenden

# v0.4.22 - 2025-02-22 - Bedarsanmeldungsstastik angepasst

#195 Statstik der Bedarfsanmeldungen: Nur Beitrag > 0 berücksichtigen

# v0.4.23 - 2025-02-24 - Nutzerdaten importieren

#192 Import von Benutzerdaten

# v0.4.24 - 2025-02-25 - Statistik Beiträge

#196 Statistik der Bedarfsanmeldungen: Orientierungswert ggü. Monatsbeitrag darstellen

# v0.4.25 - 2025-03-05 - Tabelle registrierte Nutzer

#207 Darstellung der registrierten Nutzer als Tabelle

# v0.4.26 - 2025-03-26 - Status Home-Seite

#210 Überarbeitete Darstellung der Bedarfsanmeldungs-Status auf der Home-Seite

# v0.4.27 - 2025-03-30 - Benutzerkommentar eingeblendet

#212 Benutzerdaten: Kommentar-Spalte eingeblendet und Querverweis zur Benutzertabelle (und zurück)

# v0.4.28 - 2025-03-30 - Multi-Aktion für Gültig-Ab

#214 Bedarf "Gültig ab"-Datum kann jetzt in der Benutzertabelle per Multi-Aktion auch dann gesetzt werden, wenn noch kein Bedarf angemeldet wurde

# v0.5.0 - 2025-04-02 - Error logging

#220 Error-Logging damit Admins Nutzer bei Problemen besser unterstützen können

# v0.5.1 - 2025-04-04 - Fehlerhinweise bei Produktauswahl

#222 Besseres Feedback beim Fehleingaben in der Bedarfsanmeldung

# v0.6.0 - 2025-04-12 - Verbesserte Verteilungen

#229 Admins können vergangene Verteilungen korrigieren
#229 Verbesserung der Nutzerfreundlichkeit der Verteilungsansicht und -dialog

# v0.6.1 - 2025-04-15 - Umformulierung Orientierungswert

#232 Umformulierung zur Berechnung des Orientierungswerts

# v0.6.2 - 2025-04-21 - Depotbelegung korrigiert

#234 Fehler bei Depotauswahl behoben wenn leere Bedarfsanmeldungen ein Depot belegen

# v0.6.3 - 2025-04-24 - Verbesserungen Verteilungsansicht

#233 Verbesserungen im Verteilungsdialog (Performance, Übersichtlichkeit)
#233 Übersicht über erfolgte Verteilungen je Produkt und Depot

# v0.6.4 - 2025-04-29 - Kartenansicht

#237 Kartenansicht für Admins (unter Statistiken)

# v0.7.0 - 2025-05-14 - Usability Verteilungsdialog und Lieferscheine

#251 Verteilungsdialog: Hervorhebung wenn Verteilmenge von der benötigten Menge abweicht
#228 Verbesserte Formatierung der Lieferscheine

# v0.7.1 - 2025-05-16 - Fix Übersichts-PDFs

#228 Nachbesserung Depot-Übersichts-PDFs und Benutzer-Bedarfs-PDFs

# v0.8.0 - 2025-05-28 - Anmeldungen in der Saison

#225 Verbesserte Berechnung des Orientierungswerts für Ernteteiler, die während der Saison dazukommen
#256 Wenn ein Produkt während der Saison deaktiviert wird, können vorhandene Bedarfsanmeldungen mit diesem Produkt trotzdem noch gespeichert werden

# v0.8.1 - 2025-05-29 - Fixes

#259 Fix: Speichern von aktiven Verteilungen durch Admins wieder möglich
#259 Fix: Prognose-Verteilungen werden nicht mehr auf der Startseite angezeigt

# v0.8.2 - 2025-08-16 - Fix Orientierungswert

#270 Fix: Negative Berechnung des Orientierungswerts behoben

# v0.9.0 - 2025-09-06 - Bedarfsänderung während der Saison

#227 Mitglieder können ihren Bedarf während der Saison anpassen
#227 Leere Verteilungen können gelöscht werden

# v0.9.1 - 2025-09-06 - Fix für neue Nutzer in der Saison

#227 Fix: Bedarfsmeldung neuer Nutzer während der Saison wieder möglich

# v0.9.2 - 2025-09-10 - Berechnung Orientierungswert neuer Nutzer

#274 Fix: Berechnung des Orientierungswertes einer angepassten Bedarfsmeldung für Benutzer, die während der Saison dazugekommen sind.
#274 Admin: Verbesserte Sortierung der Nutzer-Tabelle

# v0.9.3 - 2025-09-21 - Statistiken je Monat

#276 Standardsaison ist jetzt die aktuelle Saison
#278 Admin: Statistik der Bedarfsanmeldungen: Monatliche Aufschlüsselung der Beiträge

# v0.10.0 - 2025-09-22 - Nachricht auf Home-Ansicht

#282 Admin kann Nachrichten auf der Home-Seite als Textinhalt hinzufügen

# v0.11.0 - 2025-09-28 - Unbestätigte Bedarfsanmeldungen löschen

#278 order validity non optional in the database
#286 Verteilungen können jetzt gelöscht werden auch wenn sie noch Produkte enthalten
#290 Admin: In der Benutertabelle können jetzt unbestätigte Bedarfsänderungen gelöscht werden

# v0.11.1 - 2025-09-29 - Verteilungsübersichts-PDF

#287 Verteilungsübersicht: Tabellenkopf wird auf jeder Seite angezeigt
#287 Verteilungsübersicht: Informationen in der Fußzeile
#287 Verteilungsübersicht: Optionaler Gewichts-Multiplikator +5%

# v0.11.2 - 2025-10-01 - Hinweise zur Verteilung

#297 Nachrichten zur Verteilung auf der Home-Seite und im Lieferschein können jetzt editiert werden

# v0.11.3 - 2025-10-06 - Liefersumme

#299 Verteilungsdialog: Anzeige der geliefert-Summe eines Produkts

# v0.11.4 - 2025-10-22 - Produktpreisanzeige

#300 Details zum Produkt im Produktdialog

# v0.11.5 - 2025-11-03 - Korrektur Verteilungsstatistik

#306 Korrektur bei der Berechnung der Verteilungsstatistik für Zeitpunkte vor Saisonbeginn

# v0.12.0 - 2025-11-10 - Nutzerdaten löschen

#307 Korrektur Anzahl der Verteilungen (Abzug von Verteilungen um den Jahreswechsel herum)
#309 Nutzerdaten können jetzt gelöscht werden

# v0.13.0 - 2025-12-01 - Mehrere Bedarfsänderungen

#302 Mehrere Bedarfsänderungen pro Saison; verbesserte Berechnung des Orientierungswerts
#302 Verbesserte Berechnung der Verteilungen je Produkt je Depot bei wenig nachgefragten Produkten
#302 Nutzerrückmeldung bei länger laufenden Operationen

# v0.13.1 - 2025-12-11 - Enter

#334 Login kann mit Enter-Taste bestätigt werden; Passwort kann angezeigt werden

# v0.14.0 - 2025-12-13 - Passwort Zurücksetzen

#118 Funktion zum Zurücksetzen des Passworts hinzugefügt

# v0.14.1 - 2025-12-17 - Fix Rosenkohl

#341 Fix: Verteilungsdialog: Keine Depotauswahl bei Produkten mit bisher keiner Lieferung

# v0.15.0 - 2025-12-19 - Zahlungsinformationen

#279 Beim Abspeichern der Bedarfsanmeldung kann der Nutzer Zahlungsinformationen angeben

# v0.15.1 - 2026-01-01 - Fix Produktmengenänderung in Firefox

#345 Fix: Spinner-Buttons für Eingabefelder in der Bedarfsanmeldung funktioniert jetzt auch in Firefox
#347 Verringerung des Solawi-Beitrags in der Bieterrunde nicht erlaubt

# v0.15.2 - 2026-01-12 - Schmalere PDF-Ränder

#348 Fix: Zeitstempel in Bedarfsanmeldungs-PDFs wird jetzt in der richtigen Zeitzone angezeigt
#348 Oberer Rand in PDFs ist jetzt deutlich schmaler

# v0.15.3 - 2026-01-30 - Kartenansicht Fix

#350 Fehler bei der Kartenansicht für Admins behoben

# v0.15.4 - 2026-02-22 - Kartenverbesserung

#357 Kartenansicht für Admins: Darstellung von Nutzern ohne Bestellung

# v0.15.5 - 2026-04-03 - Vuetify 4

#369 Aktualisierung der Grafikbibliothek Vuetify auf Version 4

# v0.15.6 - 2026-04-10 - Automatische Verteilmengenwerte

#371 Verteilungs-Dialog: Standardmäßig wird als "geliefert" der selbe Wert wie "benötigt" eingetragen
#373 Problem "no offer reason" beim Speichern des Bedarfs behoben

# v0.15.7 - 2026-05-01 - Produktmenge und -preise

#375 Produkte: CSV-Export enthält jetzt auch die verkaufte Menge
#380 Fehler behoben der dafür gesorgt hat, dass die verfügbare Produktmenge überschritten werden konnte wenn während der Saison Bedarfsanmeldungen oder -änderungen erfolgten
#377 Korrigierte Berechnung der Beträge und Orientierungswerte in der Statistik

# v0.15.8 - 2026-05-28 - Splitte Tabelle in Verteilungsübersicht

#386 Verteilungsübersicht-PDF: Tabelle auf mehreren Seiten wenn diese durch zu viele Depots sehr breit wird

# v0.15.9 - 2026-05-28 - Finetuning Spaltenbreite

#386 Verteilungsübersicht-PDF: Finetuning der Spaltenbreiten um Platz möglichst gut zu nutzen

# v0.15.10 - 2026-06-07 - Bedarfsänderung löschen

#398 Admin: Löschen von unbestätigten Bedarfsänderungen während der Saison wenn Ernteteiler ausscheiden

# v0.15.11 - 2026-06-07 - Fix Produktverfügbarkeit

#400 Fix: Zeitzone beim Bestimmen der Verfügbarkeit von Produkten berücksichtigen

# v0.15.12 - 2026-06-09 - Spaltenbreiten Verteilungsübersichts-PDF

#386 Verteilungsübersicht-PDF: Weiteres Finetuning der Spaltenbreiten

# v0.15.13 - 2026-06-23 - Überbuchung und Zeilenhöhe

#402 Fix: Depot-Überbuchung bei Bedarfsänderungen während der Saison behoben
#404 Verteilungsübersicht-PDF: Zeilenhöhen auf allen Seiten gleich hoch

# v0.15.14 - 2026-09-22 - Data update on login

#424 Textinhalte und Saison werden beim Login aktualisiert

# v0.15.15 - 2026-09-29 - Shipment-CSV

#425 Admin: CSV-Export der verteilten Produkte

# v0.15.16 - 2026-10-05 - Ansible

#428 Deployment via Ansible

# v0.15.17 - 2026-10-06 - Bedarf auf 0 setzen

#430 Admin: Bedarfsanmeldungen der Nutzer können jetzt auch vom Admin verbindlich bestätigt werden
#432 Admin: Es kann mit einem Klick eine leere Bedarfsanmeldung bei Ausscheiden eines Mitglieds erstellt werden

# v0.15.18 - 2026-10-10 - Update Passwort Fix

#434 Admin: Passwort eines Mitglieds lässt sich speichern, auch wenn es mehrere Bedarfsanmeldungen in der Saison gibt. Das Gültig-ab-Datum wird nur geändert, wenn es im Dialog angepasst wurde.

# v0.15.19 - 2026-12-10 - Email server robustness

#436 Server startet bei aktivierter E-Mail nur nach erfolgreicher SMTP-Prüfung, sonst Beenden damit Compose neu startet

# v0.15.20 - 2026-12-21 - Fix Offsite Backup

#438 Offsite-Backup verwendet den Nextcloud-Freigabelink und lädt die verschlüsselte Sicherung nach public.php/dav/files hoch

# NEW
