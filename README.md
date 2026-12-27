# thorsten.rinne.bayern

Portfolio und Dashboard für meine Projekte: eine statische Seite, die stündlich aus den
Daten der GitHub-API neu gebaut und auf GitHub Pages veröffentlicht wird.

## Aufbau

| Pfad                           | Inhalt                                                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `projects.yml`                 | Welche Repositories erscheinen, mit Kategorie, Kurztext und Website                                              |
| `scripts/fetch-data.ts`        | Liest `projects.yml`, fragt die GitHub-GraphQL-API ab, prüft die Websites und schreibt `src/data/portfolio.json` |
| `scripts/screenshots.ts`       | Fotografiert die Projekt-Websites mit Playwright nach `public/screenshots/`                                      |
| `src/app`, `src/components`    | Die Seite (Next.js App Router, statischer Export, Tailwind CSS)                                                  |
| `src/lib`                      | Auswertung und Formatierung der Daten                                                                            |
| `tests/unit`, `tests/e2e`      | Vitest-Tests und Playwright-Tests samt Barrierefreiheitsprüfung                                                  |
| `.github/workflows/deploy.yml` | Prüfen, bauen und veröffentlichen                                                                                |

Im Repository liegt `src/data/portfolio.json` mit Beispieldaten, damit ein lokaler Build ohne
Token funktioniert. Die Seite kennzeichnet sie mit „Beispieldaten“. Im Workflow überschreibt
`npm run data` die Datei mit echten Werten; sie wird nicht zurück ins Repository geschrieben.

Private oder nicht gefundene Repositories überspringt der Abruf mit einer Warnung im Log.

## Entwicklung

```bash
npm install
npm run dev            # Entwicklungsserver
npm run check          # oxlint, oxfmt, Typen und Vitest
npm run build          # statischer Export nach out/
npm run test:e2e       # Playwright gegen out/
npm run test:lighthouse
```

Echte Daten lokal:

```bash
GITHUB_TOKEN=$(gh auth token) npm run data
npm run screenshots
```

## Veröffentlichung

Der Workflow läuft bei jedem Push auf `main`, stündlich und auf Knopfdruck. Bei Änderungen
laufen alle Prüfungen; die stündlichen Läufe holen nur neue Daten, bauen und veröffentlichen.

In den Repository-Einstellungen muss unter **Pages** als Quelle **GitHub Actions** gewählt sein.
Für die eigene Adresse dort `thorsten.rinne.bayern` als Custom Domain eintragen und beim
DNS-Anbieter einen CNAME von `thorsten.rinne.bayern` auf `thorsten.github.io` anlegen.
Der Basispfad der Seite richtet sich automatisch nach dieser Einstellung.
