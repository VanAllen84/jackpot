# jackpot-worker

Cloudflare Worker für „Jackpot für uns“. Er gleicht die Daten zwischen den beiden Handys ab, verschickt Mitteilungen, hält die Live-Verbindung im gemeinsamen Modus, schreibt Dateien ins App-Repo und lässt auf Wunsch Bilder bei Google malen.

Der Worker sieht **nur verschlüsselte Inhalte**. Lesbar ist für ihn ausschließlich, was die App bewusst unverschlüsselt schickt: die Bild-Idee für Google und die Bilddateien.

TEST und LIVE nutzen **denselben** Worker. Jedes Paar bekommt ein eigenes Durable Object.

---

## Dateien

| Datei | Inhalt |
|---|---|
| `worker.js` | der Worker samt Durable Object `Paar` |
| `wrangler.toml` | Name `jackpot-worker`, Durable Object, `keep_vars = true` (die Einstellungen aus dem Dashboard bleiben beim Deploy erhalten), `workers_dev = true` |

Deploy: Cloudflare baut automatisch aus diesem Repo (Workers Builds). Nach einem Commit erscheint unter **Workers & Pages → jackpot-worker → Deployments** ein neuer Eintrag. Ist der Build rot, zeigt der Build-Log den Grund.

---

## Einstellungen (Cloudflare → jackpot-worker → Settings → Variables and Secrets)

Secrets sind nach dem Speichern nicht mehr lesbar. Ändern heißt: neu setzen. Nach jeder Änderung **Deploy** drücken.

### Pflicht

| Name | Typ | Inhalt |
|---|---|---|
| `SETUP_HASH` | Secret | SHA-256 (hex) des Einrichtungscodes. Wird nur gebraucht, um ein neues Paar anzulegen („Neu einrichten“). Erzeugen mit `einrichtungshilfe.html` (liegt im Repo `jackpot-test`) |
| `VAPID_PUBLIC` | Text | öffentlicher Push-Schlüssel (base64url) |
| `VAPID_PRIVATE` | Secret | privater Push-Schlüssel. Wird er geändert, müssen beide Handys Mitteilungen neu einschalten |
| `ALLOWED_ORIGINS` | Text | erlaubte App-Adressen, durch Komma getrennt, **mit `https://`, ohne Pfad und ohne Schrägstrich am Ende**, z. B. `https://NAME.github.io,https://jackpot.DOMAIN` |

### Für Aufgaben und Bilder im Repo

| Name | Typ | Inhalt |
|---|---|---|
| `GH_TOKEN` | Secret | fein eingestelltes GitHub-Token, Zugriff nur auf die beiden App-Repos, Recht **Contents: Read and write**. Läuft es ab, schlägt „Änderungen für alle speichern“ beim Repo-Teil und das Speichern erzeugter Bilder fehl → neues Token setzen |
| `GH_REPOS` | Text | erlaubte Repos, durch Komma getrennt, z. B. `NAME/jackpot-test,NAME/jackpot` |

### Für „🎨 Bild erzeugen“ (Google Gemini)

| Name | Typ | Standard | Inhalt |
|---|---|---|---|
| `GEMINI_KEY` | Secret | – | API-Schlüssel aus Google AI Studio. **Abrechnung muss aktiv sein**, der kostenlose Tarif enthält keine Bilderzeugung |
| `GEMINI_MODELL` | Text | `gemini-3.1-flash-image` | Name des Bildmodells. **Google benennt Modelle regelmäßig um und schaltet alte ab.** Meldet die App „Google: … not found“ oder Ähnliches, hier den aktuellen Namen aus der Gemini-API-Dokumentation eintragen (Abschnitt Bildgenerierung), dann Deploy |
| `BILD_STIL` | Text | Pop-Art-Stil mit dem wiederkehrenden Paar | Text, der vor jede Bild-Idee gesetzt wird. Muss mit „Scene: “ enden. Nur ändern, wenn sich der Stil aller Bilder ändern soll |
| `BILD_GRENZE` | Text | `30` | höchstens so viele Bilder pro Paar und Tag. Schutz gegen versehentliche Kosten |

Kosten: Google rechnet pro Bild ab, je nach Modell wenige Cent. Ein Budget-Limit im Google-Cloud-Projekt ist eine gute zusätzliche Absicherung.

Zu Google geht nur: der Stil-Text plus die Bild-Idee aus der App. Der Aufgabentext geht nie dorthin.

---

## Was der Worker speichert (pro Paar)

- verschlüsselte Datensätze (Aufgaben, Erlebnisse, Kategorien, Notizen) und verschlüsselte Fotos
- verdeckte Bewertungen (die des anderen gibt es erst, wenn beide bewertet haben)
- Zähler: Credits, Gratis-Drehs, „Heute nicht“, Stimmung, gemeinsames Ergebnis, Wünsche
- Jahreszähler für „Euer Jahr im Rückblick“: Drehungen (allein pro Person, gemeinsam), Jackpots, Spannungs-Walzen, neue Aufgaben, gespeicherte Bilder. Nur Zahlen, keine Inhalte. Sie laufen seit dem 17.12.2026.
- die Hashes der Geräte-Tokens und die Push-Abos

Die Namen der Personen kennt der Worker nicht, sie sind verschlüsselt.

**Mitteilung zum Jahresrückblick:** Jedes LIVE-Paar stellt sich selbst einen Wecker (Durable-Object-Alarm) auf den 31.12., 18 Uhr deutscher Zeit, und schickt dann beiden „Euer Jahr im Rückblick ist da ✨“. Danach stellt es den Wecker aufs nächste Jahr. Dafür muss in Cloudflare nichts eingerichtet werden. TEST-Paare bekommen diese Mitteilung nicht. Abschalten geht in der App unter Mitteilungen.

---

## Mitteilungen bei Reaktionen

Notizen mit einer ID, die mit `rk` beginnt, sind Sticker-Reaktionen. Für sie schickt der Worker eine eigene Mitteilung („Eine kleine Reaktion auf euer Erlebnis ✨“) statt der Notiz-Mitteilung. Es gilt dieselbe Einstellung wie bei Notizen.

## Feiertags-Geschenk

Aktion `geschenk` mit `anlass` (z. B. `weihnachten-2026`): gibt pro Person und Anlass genau einmal Credits: 1 zu Weihnachten und Ostern, 3 zum Geburtstag (`menge: 3`). Gemerkt wird das in `meta.geschenke` (höchstens 60 Einträge).

## Münztopf-Verlauf

Jede Änderung am gemeinsamen Credit-Stand (Belohnung, Dreh mit Credit, Jackpot, Geschenk) wird in `meta.clog` vermerkt, höchstens die letzten 100 Einträge. Die App holt sie mit der Aktion `muenzen` ab, wenn man oben auf die Münze tippt.

## Wenn etwas hakt

| Meldung in der App | Ursache |
|---|---|
| „unbekannt“ | Die App ist neuer als der Worker → aktuelle `worker.js` committen, Deploy abwarten |
| „Herkunft nicht erlaubt“ | Adresse fehlt in `ALLOWED_ORIGINS` oder ist falsch geschrieben |
| „Dieses Repository ist nicht freigegeben.“ | Repo fehlt in `GH_REPOS`, oder `app-config.js` nennt ein anderes Repo |
| „GitHub 401“ / „GitHub 403“ | `GH_TOKEN` abgelaufen oder ohne Schreibrecht |
| „Bilderzeugung ist noch nicht eingerichtet“ | `GEMINI_KEY` fehlt |
| „Google: …“ | Schlüssel ungültig, Abrechnung nicht aktiv oder Modell umbenannt → `GEMINI_MODELL` prüfen |
| „Google hat zu dieser Idee kein Bild gemalt“ | Inhaltsfilter. Die Idee harmloser beschreiben |
| „Für heute sind genug Bilder gemalt“ | `BILD_GRENZE` erreicht. Geht am nächsten Tag weiter |
| Keine Mitteilungen | Mitteilungen in der App neu einschalten. Auf dem iPhone nur aus der Home-Bildschirm-App heraus möglich |
| Gemeinsamer Modus zeigt den Partner nie als „da“ | ältere `worker.js` ohne Live-Verbindung. Sonst einfach die App neu öffnen |

`.dev.vars` (nur für lokale Tests) gehört **nie** ins Repo.
