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
