# Beyond The Score

GoBeyondTheScore.com is a sports publication for casual NFL, MLB and NBA fans. The owner-approved homepage is a stable navigation portal with the GO BEYOND THE SCORE masthead, a centered football photograph and NFL, MLB and NBA columns. Use each league’s category links to find its content. Publishing articles, scores, statistics or reports does not add them to the homepage.

See the [approved homepage specification](docs/specifications/phase-01-homepage.md#4-branding) for artwork, spacing and responsive dimensions.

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

On Linux, add `--with-deps` to the Playwright installation command if system browser dependencies are missing. `npm test` builds and tests the root site. The suite checks navigation, images, keyboard interaction, page overflow and automated accessibility at mobile, tablet and desktop sizes.

Astro builds the production site for https://gobeyondthescore.com/ in `dist/` with base `/`.

See the [Phase 1 architecture and artwork notes](docs/architecture/overview.md#phase-1-decisions) for the route model and items requiring owner review.

## Publish to GitHub Pages

The **Validate website** workflow runs on pushes, pull requests and manual runs. It checks types and runs Playwright against the production build. Successful pushes and manual runs on `main` upload the tested `dist/` and deploy to [Go Beyond the Score](https://gobeyondthescore.com/).

For future content, follow the article or matchup report instructions below, preview the result, and submit it for review. Merging an approved change into `main` triggers publication. For a manual deployment, open **Actions → Validate website → Run workflow**, select **main**, and run the workflow.

After deployment, check the homepage artwork and styles, article navigation, matchup archive and weekly selectors.

If publication fails, open the run under **Actions → Validate website**. Check `validate` for type, build, browser-test or artifact-upload failures. Check `deploy` for environment approval, Pages source, base-path or deployment errors. A skipped deploy job is expected on pull requests and non-`main` branches, and when validation fails. Fix the cause and run the workflow again on `main`.

Deployment stops if the Pages URL differs from the custom domain root.

## NFL weekly matchup reports

From the homepage, open **Statistics** under NFL to find the latest matchup report and the weekly archive. Use the matchup dropdown to switch games.

To add a week, copy a verified, self-contained HTML export from the NFL matchup generator into `src/content/matchup-reports/`. Keep the export intact and use its generated filename, `nfl_YYYY_week_WW_stats_through_CC.html`, with a two-digit matchup week and cutoff. Keep one file per season and matchup week. Astro adds the report to the archive and links the newest season and week from NFL Statistics on the next build.

To preview the production build locally, run `npm run build` followed by `npm run preview` and open the printed URL.

## Editorial articles

1. Add the approved Markdown to `src/content/articles/<slug>.md`. The filename determines `/articles/<slug>/`. Preserve the approved paragraphs and use `## **Heading**` for a bold section heading.
2. Set `title`, `summary` (the subtitle), `sport` (lowercase league slug), `category`, `published` (quoted `YYYY-MM-DD`), optional `updated` (quoted `YYYY-MM`), and `author` (the author record's filename without `.json`). For syndicated articles set `source` to the verified HTTPS original. For original work set `original: true` and omit `source`. Use the same `series` name on related installments to link them by original publication date. NFL listings sort by original publication date (newest first), then slug, with undated demonstrations last. Other listings use ascending `order`. The site-wide Articles category lists general articles without a league.
3. Place the approved banner in `src/assets/articles/`, set `image` to its path relative to the Markdown file, and supply descriptive `alt` text. Reuse the author's record in `src/content/authors/`. For a new author, provide `byline`, `publication`, the HTTPS homepage `url`, `alt`, and a relative `logo` path to the approved file in `src/assets/authors/`.
4. Run `npm run check` and `npm test`, then review the article in the local preview before publication. From the homepage, open **Articles** under NFL to find published NFL articles.

For Phase 2B owner review, run `npm run dev` and open these paths on the printed origin.

| Path | Review |
| --- | --- |
| `/` | Phase 1 graphic, white space and three league navigation columns |
| `/articles/infrastructure-first/` | First installment, author, dates and attribution |
| `/articles/offensive-line-offseason/` | Second installment, April 27 publication date and series navigation |
| `/nfl/articles/` | NFL article listing |
| `/nfl/statistics/` | Latest weekly matchup report and archive links |
| `/nfl/statistics/matchups/` | Weekly matchup report archive |
| `/nfl/statistics/matchups/2026/week-13/` | Week 13 matchup report |

Keep the original handoff directory out of a future commit. The integrated Markdown, assets and retained specification are the repository copies.
