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
