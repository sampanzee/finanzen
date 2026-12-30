# Finanzen

Haushaltsplanung für die Familie – Ersatz für die Finanz-Tabelle.

- **Monat:** Gehälter eintragen → Taschengeld je Person, alle Überweisungen
  (an Haushaltskonto, Sparkonto, Haushaltsgeld) und der Ausgleich zwischen beiden – mit „So wird gerechnet“
- **Töpfe:** Stand jedes Spartopfs und jeder Fixkosten-Rücklage; Entnehmen, Einzahlen, Korrigieren direkt im Topf
  mit Vorschau „Stand vorher → danach“
- **Auslagen:** Was jemand für den Haushalt vorgestreckt hat, wird bei der Monatsabrechnung ausgeglichen
- **Fixkosten:** monatlich, vierteljährlich, halbjährlich, jährlich oder individuell; Rücklage und Abbuchung rechnen sich selbst.
  Neue Beträge gelten ab einem Monat – frühere Monate bleiben unverändert
- Einnahmen wie Kindergeld oder Rente laufen automatisch weiter
- Soll-Kontostände mit Ist-Vergleich
- Funktioniert offline, gleicht sich live zwischen allen Geräten ab, als App aufs Handy installierbar
- Kontoauszüge (C24, PDF) prüfen: Abbuchungen gegen Fixkosten, Entnahmen per Tipp zuordnen, Kontostand – alles auf dem Gerät (pdf.js, Apache-2.0, unter public/vendor/pdfjs)
- Sicherung herunterladen / Daten importieren (JSON)
- Keine externen Pakete: Node.js 22 mit eingebauter SQLite-Datenbank

## Betrieb

Stack in Portainer mit `docker-compose.yml`. Daten liegen in `/volume1/docker/finanzen/data`.
Erreichbar über Nginx Proxy Manager (z. B. `finanzen.cloudgruber.de` → NAS-Port 3095).
Beim ersten Aufruf legt man das Verwalter-Konto an, weitere Personen unter Einstellungen → Konto.

## Update

Neue Dateien auf GitHub hochladen – fertig. GitHub baut daraus automatisch das Image
`ghcr.io/sampanzee/finanzen:latest`, Watchtower spielt es nachts ein.
Die App auf dem Handy meldet sich danach selbst mit „Neue Version verfügbar“.
Daten in `/volume1/docker/finanzen/data` bleiben bei Updates erhalten.
