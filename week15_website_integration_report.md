# Week 15 website integration review

This record covers pre-deployment review at baseline 35f6fb0.

## Changes

- Copied NFL_Work/reports/nfl_2026_week_15_stats_through_14.html byte for byte into src/content/matchup-reports/. SHA-256 is 2fbb9de654fc81a9a74b0a1ec327ce8aadf3ee13cf68255f34080236d4af1ec6.
- Updated src/components/Footer.astro, src/pages/index.astro, src/layouts/BaseLayout.astro and the alternative text in src/components/Masthead.astro to use “Go Beyond the Score”. The approved artwork and layout are unchanged.
- Extended tests/matchup-reports.spec.ts with Week 15 selection and accessibility coverage plus archive, footer, title and homepage link checks for Weeks 11, 13, 14 and 15. Updated tests/homepage.spec.ts for the title and accessible masthead name.
- Retained [the implementation specification](docs/specifications/week15_website_integration.md).

## Verification

- Astro check covered 28 files with zero errors, warnings or hints. Both production builds generated 39 pages each, all with the updated footer.
- NFL Statistics links to Week 15. For both base paths, the rendered matchup sections matched the source HTML byte for byte for Weeks 11, 13, 14 and 15 (13, 14, 15 and 16 games respectively). Earlier report sources have no Git changes.
- The homepage and Week 15 returned HTTP 200. The private route returned 404. Neither build contained unpublished article content or private paths.
- Original editorial preview files passed checksum verification.
- Occupied local ports required a temporary Playwright configuration changing only ports to 24651 and 24652. Existing services were left running.
- Full npm test suite with four workers finished with 116 passed, 10 intentional skips (two mobile-only tests across five other projects), zero failures. All 16 Week 15 selections passed in each of six Chromium projects, including 390px mobile, tablet, desktop, both notebook sizes and the repository base path. Tests checked keyboard input, visible matchup identity, four quarter tables, page overflow, browser errors and automated WCAG checks.
- No outstanding failures. Browser coverage was limited to Chromium.

## Visual acceptance follow-up

The return link came from src/pages/nfl/statistics/matchups/[season]/[week].astro. The shared Astro template now renders “Back to Go Beyond the Score” for every week, including future reports. Neither generate_weekly_report.py nor the supplied weekly HTML contains the old brand. No generator or statistical edits were needed.

Compared all 39 pages in each build against snapshots taken immediately before the correction. All 78 HTML files matched exactly after applying only the branding substitutions. Paths, URLs, articles and matchup data were unchanged. All four local preview reports returned HTTP 200 with the corrected link.
The post-correction rerun confirmed both builds, zero Astro diagnostics, 116 passing browser tests, 10 intentional skips and zero failures. Original preview checksums still matched.
