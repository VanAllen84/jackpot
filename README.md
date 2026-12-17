# Jackpot für uns

Private Web-App (PWA) für zwei Personen. Sie läuft über GitHub Pages und wird auf dem iPhone über Safari zum Home-Bildschirm hinzugefügt. Alle persönlichen Inhalte (Aufgaben, Erlebnisse, Bewertungen, Notizen, Fotos) sind Ende-zu-Ende verschlüsselt. In diesem Repo liegt nichts davon lesbar.

Dieses Repo gibt es zweimal mit gleichem Aufbau:

| Repo | Zweck | `app-config.js` |
|---|---|---|
| `jackpot-test` | TEST: neue Versionen zuerst hier ausprobieren | `umgebung: "test"` |
| `jackpot` | LIVE: die App, die ihr benutzt | `umgebung: "live"` |

Beide nutzen denselben Cloudflare-Worker, haben aber getrennte Daten. Ein TEST-Paar und ein LIVE-Paar wissen nichts voneinander.

---

## Dateien

| Datei / Ordner | Inhalt | Hinweis |
|---|---|---|
| `index.html` | die ganze App | Stand steht unten in der App unter Einstellungen („Grundgerüst …“) |
| `sw.js` | Service Worker (Offline-Speicher, Update-Hinweis) | **Bei jeder Änderung `VERSION` hochzählen**, sonst bekommen die Handys die neue Version nicht |
| `app-config.js` | Umgebung, Worker-Adresse, Repo-Name | keine Geheimnisse, aber pro Repo verschieden |
| `manifest.json` | App-Name „Jackpot“, Farben, Symbole, Schnellstart (Drehen, Neue Aufgabe, Erlebt; nur Android) | |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App-Symbol | iOS übernimmt ein neues Symbol erst beim nächsten Hinzufügen zum Home-Bildschirm |
| `schriften/` | `pacifico.woff2`, `bangers.woff2` (SIL Open Font License) | für die Stile Diner, Comic, Neon |
| `qr.js` | QR-Code erzeugen und lesen (qrcode-generator, MIT · jsQR, Apache-2.0) | wird nur beim Koppeln geladen |
| `symbole/erotik/*.webp` | 30 Erotik-Gimmicks (Symbolauswahl, Osterei) | werden beim ersten Anzeigen zwischengespeichert |
| `symbole/fest/*.webp` | 30 Motive für die Feiertags-Animationen | werden beim ersten Abspielen zwischengespeichert |
| `symbole/*.webp` | 108 freigestellte Symbole (Kategorien, Bewertungen, Einstellungen …) | werden beim ersten Anzeigen zwischengespeichert |
| `karte/leaflet.js`, `karte/leaflet.css`, `karte/LEAFLET-LICENSE.txt` | Karten für Orte und Jahresrückblick (Leaflet 1.9.4, BSD-2) | Kartenbilder und Ortssuche kommen von OpenStreetMap |
| `robots.txt` | Bittet Suchmaschinen, nichts zu erfassen | dazu `noindex` in `index.html` |
| `bilder/` | ein Bild pro Aufgabe: `NNN.jpg` (NNN = Bild-Nummer der Aufgabe) | unverschlüsselt und **öffentlich abrufbar** |
| `aufgaben.enc` | verschlüsselte Aufgabenliste | schreibt die App selbst über den Worker, **nie von Hand ändern** |
| `CNAME` | eigene Adresse für GitHub Pages | nur im LIVE-Repo |

**Nie ins Repo:** Klartext-Exporte (`jackpot-aufgaben-*.json`, `*.csv`), Sicherungsdateien, Zugangsdaten jeder Art.

---

## Neue Version einspielen

1. Geänderte Dateien hochladen, zuerst in `jackpot-test`.
2. In `sw.js` muss `VERSION` höher sein als vorher, zum Beispiel `v46` → `v47`.
3. 1–2 Minuten warten (GitHub Pages baut, unter „Actions“ grüner Haken).
4. In der App: oben erscheint „Neue Version verfügbar“. Darauf tippen. Erscheint das Band nicht: Einstellungen → „Nach neuer Version suchen“, oder die App ganz schließen und neu öffnen.
5. Passt alles, dieselben Dateien ins LIVE-Repo `jackpot`. `app-config.js` und `CNAME` dort **nicht** überschreiben.

---

## Bilder

- Format: quadratisch, am besten 800 × 800 Pixel, JPEG mit etwa 80 % Qualität (150–350 KB).
- Name: die Bild-Nummer der Aufgabe, dreistellig und kleingeschrieben: `001.jpg`. Die App findet auch `.jpeg`, `.JPG`, `.png` und `.webp`, aber `.jpg` ist am schnellsten.
- Hochladen: auf github.com höchstens 100 Dateien pro Upload. Einen ganzen Ordner `bilder` auf die Upload-Seite ziehen, dann legt GitHub den Ordner an.
- Leere Dateien (0 Byte) entstehen manchmal bei abgebrochenen Uploads. Dann einfach erneut hochladen.
- Neue Bilder direkt aus der App: im Bearbeiten-Fenster „Bild-Idee“ ausfüllen → „🎨 Bild erzeugen“. Die App schreibt das Bild über den Worker in **das Repo dieser Umgebung**. Bilder aus TEST kommen also nicht automatisch nach LIVE.
- Wurde ein Bild unter gleichem Namen ausgetauscht: in der App Einstellungen → Bilder → „Bilder neu laden“.
- Gesamtgröße im Blick behalten: GitHub Pages erlaubt höchstens 1 GB pro Seite.

---

## Aufgaben von TEST nach LIVE (oder neu aufsetzen)

1. In TEST: Einstellungen → Aufgaben exportieren → **Als JSON**.
2. In einem noch leeren LIVE: Einstellungen → Aufgaben importieren → diese Datei. Kategorien (mit Symbol, Farbe, Reihenfolge), Aufgaben, Nummern, Mehrfach-Kategorien und Jahreszeiten werden übernommen.
3. Die Datei danach löschen, denn sie ist **unverschlüsselt**.

Erlebnisse, Bewertungen, Notizen, Fotos, Wünsche und Credits wandern bewusst nicht mit, ebenso Aufgaben im Papierkorb.

---

## Einrichten und Koppeln

1. Die Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“ → die App von dort starten. iOS gibt jeder Home-Bildschirm-App ihren eigenen Speicher. Deshalb erst hinzufügen, dann einrichten.
2. Erstes Handy: „Neu einrichten“ → Name → Einrichtungscode (gehört zum Worker) → PIN.
3. Einstellungen → Kopplung → „💌 Einladung per Nachricht“ schickt dem anderen den Link und eine kurze Anleitung (ohne Schlüssel).
4. Zweites Handy: App hinzufügen und öffnen → „Mit dem Gerät meines Partners koppeln“ → „📷 QR-Code scannen“. Den QR-Code zeigt das erste Handy unter Einstellungen → Kopplung. Er gilt 10 Minuten und nur einmal.
5. Pro Handy einstellen: Aussehen, Nachtmodus, Face ID, Mitteilungen, „Alle Bilder jetzt laden“, **Sicherung herunterladen**.

---

## Wenn etwas hakt

| Was | Woran es meist liegt |
|---|---|
| Neue Version kommt nicht an | `VERSION` in `sw.js` nicht hochgezählt, oder GitHub Pages baut noch (bis zu 10 Minuten Zwischenspeicher) |
| Bild wird nicht angezeigt | Dateiname passt nicht zur Bild-Nummer, Datei ist leer, oder es wurde gerade erst hochgeladen → „Alle Bilder jetzt laden“ |
| Meldung „unbekannt“ | Der Worker läuft mit einer älteren `worker.js` als die App erwartet → Worker aktualisieren |
| „Herkunft nicht erlaubt“ | Die Adresse der App fehlt im Worker unter `ALLOWED_ORIGINS` |
| „Bilderzeugung ist noch nicht eingerichtet“ | Im Worker fehlt das Secret `GEMINI_KEY` |
| Google malt kein Bild | Die Idee war für den Inhaltsfilter zu deutlich, oder das Modell gibt es nicht mehr → siehe README des Workers |
| Handy verloren oder gewechselt | Auf dem neuen Handy „Sicherung einspielen“ oder vom anderen Handy aus neu koppeln |

Die Einstellungen des Workers (Secrets und Variablen) stehen im README des Repos `jackpot-worker`.
