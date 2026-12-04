# Beyond The Score

BeyondTheScore.com is a sports publication for casual NFL, MLB and NBA fans. Phase 1 provides the homepage, responsive navigation and clearly labeled demonstration articles for owner review.

## Local development

Use Node.js 24 LTS and npm. The minimum supported Node.js version is 22.23.4.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro, usually `http://localhost:4321/`.

## Build and test

```sh
npm run check
npm run build
npx playwright install --no-shell chromium
npm test
```

On Linux, add `--with-deps` to the Playwright installation command if system browser dependencies are missing. `npm test` builds and tests the root site and builds a separate repository-relative preview. The suite checks navigation, images, keyboard interaction, page overflow and automated accessibility at mobile, tablet and desktop sizes.

The production build is written to `dist/`. Set `SITE_BASE=/BeyondTheScore` before building or previewing for the GitHub Pages project path. The default base is `/`, which also works for a custom domain once configured. The GitHub Actions workflow runs validation only.

See the [Phase 1 architecture and artwork notes](docs/architecture/overview.md#phase-1-decisions) for the route model and items requiring owner review.

## NFL weekly matchup reports

From the local homepage, open **2026 NFL Week 13 Matchups** in the featured area. You can also open **Statistics** under NFL and follow the link to the weekly archive. Use the matchup dropdown to switch games.

To add a week, copy a verified, self-contained HTML export from the NFL matchup generator into `src/content/matchup-reports/`. Keep the export intact and use its generated filename, `nfl_YYYY_week_WW_stats_through_CC.html`, with a two-digit matchup week and cutoff. Keep one file per season and matchup week. Astro adds the report to the archive and links the newest season and week from the homepage and NFL Statistics on the next build.

To preview the production build locally, run `npm run build` followed by `npm run preview` and open the printed URL. For a repository-path preview, use `SITE_BASE=/BeyondTheScore npm run build` and `SITE_BASE=/BeyondTheScore npm run preview`, then open the printed server URL with `/BeyondTheScore/` appended to the origin.

## Editorial articles

1. Add the approved Markdown to `src/content/articles/<slug>.md`. The filename determines `/articles/<slug>/`. Preserve the approved paragraphs and use `## **Heading**` for a bold section heading.
2. Set `title`, `summary` (the subtitle), `sport` (lowercase league slug), `category`, `published` (quoted `YYYY-MM-DD`), optional `updated` (quoted `YYYY-MM`), `source` (the original article's HTTPS URL), and `author` (the author record's filename without `.json`). Lower `order` values appear first on the homepage and NFL Articles, and the first article also appears in the homepage feature.
3. Place the approved banner in `src/assets/articles/`, set `image` to its path relative to the Markdown file, and supply descriptive `alt` text. Reuse the author's record in `src/content/authors/`. For a new author, provide `byline`, `publication`, the HTTPS homepage `url`, `alt`, and a relative `logo` path to the approved file in `src/assets/authors/`.
4. To announce an article, update `src/config/announcement.ts` with its local route through `sitePath`. Run `npm run check` and `npm test`, then review the article in the local preview before publication.

For Phase 2B owner review, run `npm run dev` and open these paths on the printed origin.

| Path | Review |
| --- | --- |
| `/` | Feature, announcement, latest articles and report links |
| `/articles/infrastructure-first/` | Complete article, author, dates and attribution |
| `/nfl/articles/` | NFL article listing |
| `/nfl/statistics/matchups/` | Weekly matchup report archive |
| `/nfl/statistics/matchups/2026/week-13/` | Week 13 matchup report |

Keep the original handoff directory out of a future commit. The integrated Markdown, assets and retained specification are the repository copies.
