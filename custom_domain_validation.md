# Custom domain validation

December 16, 2026 · Branch `migration/custom-domain` · Worktree `/tmp/bts-domain`

Based on fetched `origin/main` at `a7bce695029b30a79dfda58ba39dd6b7e7409c16`. See the [implementation specification](docs/specifications/custom-domain.md).

## Cause and changes

The workflow uploaded a second build under the repository prefix and required that prefix before deployment. Astro now sets the custom origin and root base. Playwright exercises the production output and the workflow uploads that same directory. Every page uses the shared layout for its canonical URL. No sitemap was configured or generated. There were no obsolete paths in the route helpers, content or artwork. No visual styles or public content changed.

## Review

Open [the homepage](http://127.0.0.1:4362/), [NFL Statistics](http://127.0.0.1:4362/nfl/statistics/) or [the matchup archive](http://127.0.0.1:4362/nfl/statistics/matchups/). To restart the preview from this worktree after building, use `npm run preview -- --ignore-lock --host 127.0.0.1 --port 4362`.

## Checks

- Astro check passed on 28 files with zero errors, warnings or hints. The production build emitted 39 pages and 21 assets.
- Final `npm test -- --workers=4` passed with 98 passed, 12 intentional viewport skips and zero failures across five Chromium viewports. Coverage includes keyboard navigation, homepage accessibility, article rendering and matchup interactions.
- The desktop inventory test inspected 856 references including CSS and external references. It checked internal destinations, all 39 canonical URLs, image decoding and browser errors. All 21 served assets matched the build byte for byte. External sites were not fetched.
- An independent HTML parser followed internal anchor links from the homepage to all 39 pages. All 803 internal HTML references resolved, including 632 anchor links and 39 fragment targets.
- The output has one stylesheet, eight font files, nine public art files, two generated WebP images and the favicon. JavaScript is inline. No old project URLs or repository prefixes appeared in the output.
- The archive includes 2026 Weeks 11, 13, 14 and 15. Git showed no changes under public or src/content against the fetched baseline.
- The separate local draft returned HTTP 200 on port 4315. The same route returned 404 on port 4362. No draft route or DraftKings text was present in the production output.
- The workflow URL guard accepted the HTTPS origin with and without a final slash. It rejected an empty value, the previous project URL and the custom origin with a repository prefix. The guard was exercised locally in Bash.
- The initial crawl misread HTML-encoded quotes around the stadium background URL. The test now decodes those quotes. The served JPEG returned HTTP 200.
- Git whitespace checks passed. No files were staged. No commit, push, deployment or hosting settings change occurred.

## Files

- Astro and canonical metadata in `astro.config.mjs` and `src/layouts/BaseLayout.astro`.
- Artifact and deployment guard in `.github/workflows/validate.yml`.
- Browser coverage in `playwright.config.ts`, `tests/domain.spec.ts`, `tests/articles.spec.ts`, `tests/homepage.spec.ts` and `tests/matchup-reports.spec.ts`. The test server uses port 4361 to keep existing previews independent.
- Node 24 development types for the filesystem test in `package.json` and `package-lock.json`.
- Documentation in `README.md`, `docs/architecture/overview.md`, `docs/specifications/custom-domain.md` and `custom_domain_validation.md`.

## Remaining verification

GitHub Actions and live delivery of this build remain untested pending approval. After deployment, verify the custom domain serves the new HTML, CSS, artwork and weekly navigation.
