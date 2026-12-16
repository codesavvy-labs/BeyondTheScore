# Week 15 website integration

Use a separate worktree at main (35f6fb0). Keep editorial preview files and configuration in their original worktree. Leave changes unstaged for review.

Follow Phase 2A discovery by copying the validated NFL_Work reports/nfl_2026_week_15_stats_through_14.html unchanged into src/content/matchup-reports/. NFL Statistics should link to Week 15, and the 2026 archive should retain Weeks 14, 13 and 11. Use “Go Beyond the Score” in the shared footer, browser titles and masthead alternative text. Set the homepage link in src/pages/nfl/statistics/matchups/[season]/[week].astro to “Back to Go Beyond the Score”. Keep sitePath() and all other destinations intact. The shared template owns report navigation for current and future weeks. Leave the generator, historical HTML, artwork, layout and article content unchanged.

Check every published weekly return link and title under both URL bases. Compare all generated pages with the pre-correction builds, allowing only the agreed branding substitutions.

Build at / and /BeyondTheScore/. Exercise the archive, all 16 selections, keyboard controls, quarter tables, responsive widths and automated accessibility checks. Compare report sections with the approved HTML digest. Check both outputs for unpublished content and verify original preview checksums.
