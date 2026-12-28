# The 2027 Reset Adventure 🐇✨

Eine liebevoll gestaltete, spielerische Web-App für einen bewussten Jahreswechsel 2026/2027:
zehn Welten auf einem Brettspiel-Pfad, ein durchdachtes Quest-System, ein Sidekick (Mallow, das
Häschen mit Schleife) und ein geschützter Daily-Care-Bereich – ADHD-freundlich, ohne Streaks,
ohne Schuldgefühle, ohne künstliche Deadlines.

**Status: Funktionsumfang vollständig und live.** Alle 10 Welten mit echten Quests, dynamischer
Zeitplan, Care-System, echtes Finale und PWA sind umgesetzt.

**Live:** [frozenunicorn04.github.io/2027-reset-adventure](https://frozenunicorn04.github.io/2027-reset-adventure/)
– auf iPhone/iPad über „Zum Home-Bildschirm“ und auf dem Mac über Chrome/Edge „App installieren“.

## Tech-Stack

- React + TypeScript + Vite
- **PWA**: Web-App-Manifest, selbst generierte Mallow-Icons (`npm run icons`) und Service Worker
  mit Offline-Cache – installierbar auf iPhone/iPad („Zum Home-Bildschirm“) und Mac
  (Chrome/Edge „App installieren“), Anleitung in ⚙️ Einstellungen
- Lokale Speicherung in `localStorage` (kein Konto, kein Server) plus JSON-Export/Import als Backup
- Vitest + Testing Library für Logik- und Smoke-Tests

## Starten

```bash
npm install
npm run dev      # Entwicklungsserver
npm run test     # 48 Tests (Logik + UI-Smoke)
npm run build    # Typecheck + Produktions-Build
```

## Was der Prototyp bereits kann

- **Spielkarte als vertikale Reise**: ein langer, gewundener Pfad führt von START (28.12.2026) oben
  durch alle zehn Welten hinunter zum leuchtenden Finale „READY FOR 2027!" – mit Tannen, Hügeln, Wolken,
  Schatztruhen (öffnen sich bei 35/65/90 % Fortschritt), einer „Du bist hier"-Blase und einer Spielfigur,
  die sich mit dem Fortschritt bewegt. Welt 2 (Faith) hat einen besonderen Ort: Kapelle, Kerzen, Taube
  und goldener Schein
- **Welt 1 mit 7 Hauptmissionen + 1 Bonus-Quest** (Memory Lane, Year in Review, Gratitude Garden,
  Unfinished Business, Leave It Behind, Dear Future Me, Into God's Hands) – konkrete Schritte,
  Reflexionsfelder mit automatischer Speicherung
- **Welt 2 „Faith & Spiritual Life" mit 6 Missionen + 3 Bonus-Quests – bewusst ohne XP**:
  Glaubensvision, Bibelleseplan, Gebetsliste, Morgenroutine, HOLY40-Prüfung und Gemeinschaft;
  dazu ein punktfreier **Bibel-Begleiter** (365 Tagesabschnitte, Keine-Rückstand-Regel, keine Streaks)
- **Schatztruhen mit Inhalt**: Mallow-Nachricht + Bibelvers (Luther 1912) + eigenes Belohnungsfeld;
  Grundbedürfnisse sind ausdrücklich keine Belohnungen
- **Sanftes Freischalten**: Abgeschlossene Welten schalten die nächste feierlich frei, alle Welten
  bleiben aber jederzeit öffnbar
- **Welt 3 „Mind & Personal Growth"**: Werte, Bedürfnisse, Stärken, ADHD-Strategien zum Testen,
  Medien-Umgang und Fokus-Toolbox – ohne Diagnosen und Selbstoptimierungs-Druck
- **Welt 4 „Home Reset" als Deep Clean & Deep Organizing**: Zonenplan, kompletter Ausräum- und
  Putz-Prozess (inkl. Ecken und unter Möbeln), Kleiderschrank, Aufbewahrung & Bastelmaterial,
  Routinen und Boss-Quest „Zimmer-Makeover-Plan 2027" – in flexiblen Sessions ohne Deadline
- **Welt 5 „Digital Reset" in 5 Phasen** (13 Missionen): Geräte-/Konten-Inventar mit der konkreten
  Geräte-Landkarte (iPhone, iPad, MacBook, Apple Watch, ASUS Vivobook, Switch, 3DS, Wii U, Canon
  EOS R10, Zoemini 2, Samsung M8 TV, Soundcore Q30, JBL; Cloud: iCloud, Google, Nintendo Cloud),
  App-Duplikate entscheiden, Innenorganisation der Apps (To-do-Listen, Notizen, Kalender, Postfach,
  Raindrop, Spotify/Audible/E-Books, Pinterest-Pinnwände), Fotos, Dateien, Homescreens & Widgets,
  geräteübergreifende Backups, **Boss-Quest „Jedes Gerät einzeln einrichten"** mit Checkliste pro
  Gerät, **System-Landkarte „Wer führt was?"** (Regeln gegen Doppelpflege) und Boss-Quest
  Pinterest → Notion Craft Book. Nichts wird automatisch gelöscht
- **Welt 6 „Life Organization" als Gesamt-System** (10 Missionen in 4 Phasen): Ist-Zustand,
  verbindliche System-Landkarte, System-Architektur mit sichtbaren **Eintrags-Regeln**,
  digitaler Kalender, **analoge Kalender besorgen**, Aufgaben-System, **Notion mit Home & Subpages**
  (Boss), **Reading Journal vorbereiten**, Workflows und finale **Abnahme „Alles vorbereitet"**
  mit Checkliste – erst dann gilt die Welt als abgeschlossen
- **Welt 7 „Health & Selfcare" nur als Einrichtung** (6 Missionen): Gesundheitstermine & Vorsorge,
  Schlaf & Abendroutine, Körperpflege organisieren, Bewegung mit Freude, einfache Essensplanung,
  Self-Care-Journal & Erholungs-Menü mit Low-Energy-Plan. Daily Care bleibt frei von XP und Pflicht
- **Welt 8 „Financial Reset"** (8 Missionen): Konten-Überblick, Ausgaben analysieren (neugierig
  statt bewertend), Abonnements, Budget-Methode wählen, **analogen Budget-Planer aufsetzen** mit
  Eintrags-Regeln analog/digital, Sparziele & Tracker, Wunschliste & Finanz-Termine, Unterlagen-Ablage
- **Welt 9 „Creativity & Cozy Life"** (6 Missionen): Craft Book inhaltlich gestalten, Material-Inventar,
  **3–5 DIY-Projekte ohne Quartalszwang**, Gaming Backlog mit Pausieren-Erlaubnis, Lese- &
  Medienwelt mit Reading-Journal-Verknüpfung und **Cozy-Optionenliste** als Energie-/Zeit-Menü
  gegen Entscheidungsmüdigkeit (AD(H)S/Autismus-freundlich, Auswählen statt Abarbeiten)
- **Welt 10 „Dreams & 2027 Planning"** (8 Missionen): Lebensvision & Wort des Jahres, eigenes
  **Vision Board** (analog/digital mit Monatsritual), Ziele für die 7 Lebensbereiche (Boss),
  Bucket List & Jahresprojekte, Beziehungen & Gemeinschaft, saisonale Quartalsplanung mit
  erlaubten Ruhe-Quartalen, sanfter Januar-Plan und erste Schritte im Jahreskalender
- **Quest-System**: Hauptmissionen zählen zum Fortschritt, Bonus-Quests sind freiwillig;
  XP und Level werden automatisch berechnet; Quests lassen sich jederzeit wieder öffnen
- **Sidekick Mallow** mit Stimmungen und kontextbezogenen Antworten (nächste Aufgabe, Überforderung,
  Pause, Fortschritt, Ziel)
- **Daily Care** (Morgen/Tag/Abend) – bewusst **ohne XP, ohne Quest-Bedingung, ohne Streaks**;
  Häkchen gelten nur für den jeweiligen Tag
- **Care-Erinnerungen mit Liebe statt Druck** (⏰ Einstellungen): Morgen-Check mit abhakbarer
  Checkliste (inkl. Tablette, Haare, Bett), Trink-Pausen, **vier kurze Hund-Runden**, Mittags-,
  Hyperfokus- („Gibt es etwas anderes, das du eigentlich machen wolltest?") und Abend-Check;
  alle Zeiten/Texten einzeln an/aus, Snooze-Funktion, kein zweimaliges Mahnen. Erscheinen nur
  bei geöffneter App (bewusst ohne Server)
- **Tages-Intention**: Beim ersten Öffnen des Tages „Was möchtest du heute gern machen?“ +
  wichtigster Punkt, angezeigt in Daily Care
- **Pomodoro-Timer** (45/10 einstellbar): Fokus- und Pausen werden pro Tag dokumentiert,
  Abschluss-Pop-ups mit Pausen-Einladung; Timer überlebt Seiten-Reloads
- **Drei Schriftarten** (Handschriftlich als Standard, rund, klassisch) und viele Emojis
- **Low-Energy-Modus**: zeigt nur den jeweils nächsten Schritt
- **Finale-Vorschau** „READY FOR 2027!" mit Abzeichen, XP und Rückblick
- **Backup**: JSON-Export und -Import, dazu Reset-Funktion
- **Dynamischer Zeitplan** (📅): orientiert sich am echten Datum – morgen zeigt die App
  automatisch den nächsten Tag („Tag X deines Abenteuers“). Missionen pro Tag mit Status,
  Öffnen-Link und Datumsfeld zum Verschieben. **Neue Weg-Reihenfolge:** Closing Chapters →
  Dreams & 2027 Planning → Faith → Mind → Health → Home → Digital → Life → Financial →
  Creativity. **Dezember (28.–31.12.) = Closing Chapters + Dreams & Planning komplett**
  (31.12. weiterhin nur Closing), **Faith bis Creativity laufen bis spätestens 31.01.2027**
  mit Ruhetagen. Extra-Energie-Tage bekommen eine **„Wenn du noch Zeit & Energie hast“-Zone**
  mit Ein-Klick-„Heute einplanen“ – mehr schaffen ist immer erlaubt, nichts muss
- **Aufgaben umbenennen** (✏️ direkt auf der Quest-Karte) und **im Zeitplan verschieben**
- **Echtes Finale** bei 100 %: Konfetti, alle Abzeichen und eine **2027-Plan-Ansicht**, die sich
  aus den Antworten von Welt 10 füllt (Vision, Wort des Jahres, 7 Lebensbereiche, Januar …)
- Responsive Darstellung und `prefers-reduced-motion`-Unterstützung

## Bewusste Grenzen

- Erinnerungen erscheinen nur bei geöffneter App (bewusst ohne Server/Push)
- **Deployment:** Live über GitHub Pages aus dem `gh-pages`-Branch, der das gebaute `dist/`
  enthält (Pages-Source: Branch `gh-pages`, Ordner `/ (root)`, `.nojekyll` vorhanden). Nach
  Code-Updates auf `main` wird neu gebaut und der `gh-pages`-Branch damit aktualisiert; der
  frühere Actions-Workflow wird nicht mehr verwendet.
- **Kein automatischer Sync zwischen Geräten** (bewusste Entscheidung für Datenschutz) –
  Datenwechsel per JSON-Export/Import; Offline-Cache greift nach dem ersten Laden
- Sidekick-Accessoires im Verlauf sind als spätere Option vorgesehen, noch nicht eingebaut
- Bei Updates den `CACHE`-Namen in `public/sw.js` erhöhen, damit Clients neu laden

## Projektstruktur

```
src/
  types.ts               # Quest-, Welt- und State-Typen
  data/worlds.ts         # Welten, Quests, Daily-Care-Definitionen
  state/logic.ts         # Reine Logik: XP, Level, Fortschritt, nächste Aufgabe, Backup
  state/GameContext.tsx  # State + localStorage-Persistenz
  components/            # Header, WorldMap, WorldView, DailyCare, Sidekick, Finale
  App.tsx                # View-Navigation und Sidekick-Stimmungslogik
```
