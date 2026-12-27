# thorsten.rinne.bayern

Portfolio and dashboard for my projects: a static site that is rebuilt every 30 minutes from
GitHub API data and published on GitHub Pages.

## Structure

| Path                           | Contents                                                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `projects.yml`                 | Which repositories appear, with category, short text and website                                               |
| `scripts/fetch-data.ts`        | Reads `projects.yml`, queries the GitHub GraphQL API, checks the websites and writes `src/data/portfolio.json` |
| `scripts/screenshots.ts`       | Takes screenshots of the project websites with Playwright into `public/screenshots/`                           |
| `src/app`, `src/components`    | The site (Next.js App Router, static export, Tailwind CSS)                                                     |
| `src/lib`                      | Aggregation and formatting of the data                                                                         |
| `tests/unit`, `tests/e2e`      | Vitest tests and Playwright tests including accessibility checks                                               |
| `.github/workflows/deploy.yml` | Check, build and publish                                                                                       |

The repository contains `src/data/portfolio.json` with example data, so a local build works
without a token. The site marks it as "Beispieldaten". In the workflow, `pnpm data` overwrites
the file with real values; it is not written back to the repository.

Private repositories and repositories that cannot be found are skipped with a warning in the log.

## Development

```bash
pnpm install
pnpm dev               # development server
pnpm check             # oxlint, oxfmt, types and Vitest
pnpm build             # static export to out/
pnpm test:e2e          # Playwright against out/
pnpm test:lighthouse
```

With Docker (Node 26), without a local Node installation:

```bash
docker compose up                          # development server on http://localhost:3000
docker compose run --rm app pnpm check
docker compose run --rm --service-ports app sh -c "pnpm build && pnpm start"   # out/ on :4173
```

Real data locally:

```bash
GITHUB_TOKEN=$(gh auth token) pnpm data
pnpm screenshots
```

## Deployment

The workflow runs on every push to `main`, every 30 minutes and on demand. Changes trigger all
checks; the scheduled runs only fetch new data, build and publish.

In the repository settings, **Pages** must use **GitHub Actions** as its source. For the custom
address, enter `thorsten.rinne.bayern` as the custom domain there and create a CNAME record from
`thorsten.rinne.bayern` to `thorsten.github.io` at the DNS provider. The base path of the site
follows this setting automatically.
