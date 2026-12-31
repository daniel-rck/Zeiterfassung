# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden hier dokumentiert.

Format: [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) · Versionsschema: [SemVer](https://semver.org/lang/de/).

## [Unreleased]

### Hinzugefügt

- Landing-Page unter `/willkommen` für erstmalige Besucher (Hero, Feature-Grid, Detail-Stufen-Übersicht, Privacy-Block).
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` und `CHANGELOG.md`.
- Issue- und Pull-Request-Templates unter `.github/`.
- Badges (CI-Status, Lizenz, Tech-Stack, PWA, Cloudflare) im README.
- Hinweis „Update verfügbar – neu laden“, sobald eine neue Version bereitliegt; offene Tabs prüfen stündlich auf Updates.
- Offline-Hinweis im Header, solange keine Verbindung besteht.
- Skip-Link „Zum Inhalt springen“ als erstes Tab-Ziel.
- Deutsche Fehlerseite mit „Neu laden“ (auch wenn nach einem Update ein Teil der App fehlt) und eine 404-Seite, die den aufgerufenen Pfad nennt.
- Jede Seite setzt ihren Titel im Browser-Tab („Reports · Zeiterfassung“).

### Geändert

- Auf web-base 0.6.0 aktualisiert: Design-Tokens, Service Worker, Router, Worker und Datenbank-Anbindung kommen jetzt aus den gemeinsamen Bausteinen.
- Neue Akzentfarbe Blau (Hue 255 statt 230, Theme-Farbe `#005cc2`), klar unterscheidbar von der Info-Farbe; Primär- und Lösch-Buttons sind dunkler und erreichen WCAG-AA-Kontrast.
- Updates werden nicht mehr automatisch aktiviert, sondern erst nach Bestätigung — offene Tabs brechen nach einem Deploy nicht mehr ab.
- Tastatur-Fokus in der Navigation wird als echter Rahmen gezeigt (auch im Windows-Kontrastmodus).
- Sicherheits-Header (CSP u. a.) kommen aus `public/_headers` und gelten jetzt auch für die ausgelieferte Seite selbst.
- Lint/Format von Biome auf oxlint + oxfmt umgestellt (web-base 0.5.0, Template `oxc`).
- README neu strukturiert: klare Trennung zwischen User-Pitch und Entwickler-Setup, kompakter.
- CSV-Export mit Dezimalkomma (passend zum `;`-Trenner für deutsches Excel).
- Laufender Timer zeigt die Arbeitszeit abzüglich Pausen.
- Aktions-Toasts (z. B. „Rückgängig“) bleiben 8 s sichtbar; Archivieren lässt sich rückgängig machen.
- Höherer Kontrast für Hinweistexte in hellem und dunklem Theme.

### Behoben

- Ein Eintrag über Mitternacht bzw. über eine Wochengrenze wurde in Reports doppelt gezählt.
- Das Speichern der Beschreibung konnte einen gerade gestoppten Timer wieder „laufen“ lassen.
- Projektwechsel übernahm den Stundensatz des neuen Projekts nicht.
- Tagesweise Rechnungen berechneten alle Einträge eines Tages mit dem ersten Stundensatz.
- Das Bearbeiten eines Eintrags mit Pausen verschob sein Ende, selbst wenn nur die Beschreibung geändert wurde.
- Ein laufender Eintrag ließ sich nicht bearbeiten, ohne ihn mit einer Dauer zu beenden.
- Beträge in verschiedenen Währungen wurden zusammengezählt und in einer davon angezeigt.
- Lange Leistungsbeschreibungen liefen in der Rechnungs-PDF über den Seitenrand hinaus.
- Zeiträume in Reports und Rechnungen begannen westlich von Greenwich einen Tag zu früh.
- „Heute“ und „Woche“ zeigten Einträge archivierter Projekte ohne Namen; das Stundenkonto blieb nach Mitternacht in der alten Woche stehen.
- Rundung auf Cent rundete manche halben Cent ab (z. B. 1,005 → 1,00).
- Rechnungs-PDF: Summen und Zahlungsblock konnten über den Seitenrand laufen; USt. mit Nachkommastelle wurde gerundet.
- Leere Rechnungen oder ein umgekehrter Zeitraum verbrauchten eine Rechnungsnummer.
- Import prüft jetzt Ende ≥ Start, höchstens einen laufenden Timer und Namen von Projekten/Tags.
- In Dialogen sprang der Fokus beim Tippen auf „Schließen“.
- Dezimalzahlen in den Einstellungen („37,5“) wurden zu 375.
- Tastenkürzel feuerten bei offenen Dialogen oder auf fokussierten Buttons.
- Aktionen in Listen waren auf Touch-Geräten unsichtbar.
- Ungültige Dauer oder leeres Datum wurden beim Speichern eines Eintrags ignoriert.
- Der App-Name im Header war auf jeder Seite eine zweite `<h1>`-Überschrift.
- Schlug das Öffnen der Datenbank einmal fehl (z. B. Speicher voll), blieb die App bis zum Neuladen ohne Daten; jetzt wird beim nächsten Zugriff erneut versucht.

## [0.1.0] — 2026-05-18

Erstveröffentlichung. Alle Roadmap-Phasen 0–6 abgeschlossen (siehe [docs/ROADMAP.md](./docs/ROADMAP.md)).

### Hinzugefügt

- **Phase 0 — Setup**: Vite 7 + React 19 + TypeScript + Tailwind 4, PWA via `vite-plugin-pwa` (`injectManifest`), Vitest, Cloudflare-Worker-Hosting, GitHub-Actions-CI.
- **Phase 1 — DB & Hooks**: IndexedDB-Schema (`projects`, `tags`, `time_entries`), CRUD-Module, `BroadcastChannel`-Multi-Tab-Sync, Hooks (`useProjects`, `useTags`, `useEntries`, `useRunningEntry`, `useSettings`, `useDetailLevel`, `useTheme`).
- **Phase 1.5 — Onboarding & Detail-Stufen**: 4-Stufen-Modell (Basis · Standard · Pro · Pro+), 4-Schritte-Onboarding-Sheet, `<Gated>`-Komponente, Stufenwechsel jederzeit ohne Datenverlust.
- **Phase 2 — Timer & Einträge**: Timer mit Live-Tick und Multi-Tab-Sync, manuelle Einträge mit Multi-Format-Dauer-Parser (`1h 30m`, `1.5`, `90m`, `01:30`).
- **Phase 3 — Projekte & Tags**: CRUD mit Soft-Delete (Archive), Quick-Create in den Pickern.
- **Phase 4 — Reports**: Aggregation nach Tag/Woche/Monat/Custom, gefiltert nach Projekt/Tag/Abrechenbarkeit, SVG-Bars, CSV-Export.
- **Phase 5 — Rechnung & PDF**: Rechnungs-Vorschau mit Print-CSS und jspdf-PDF-Export, fortlaufende Rechnungsnummern, Rechnungs-Profil in Settings.
- **Phase 6 — Polish**: Tastatur-Shortcuts (Space, N, R), A11y-Touch-Targets ≥ 44px, `prefers-reduced-motion`, Skip-Link, Backup-Reminder mit letztem Backup-Datum.

[Unreleased]: https://github.com/daniel-rck/Zeiterfassung/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/daniel-rck/Zeiterfassung/releases/tag/v0.1.0
