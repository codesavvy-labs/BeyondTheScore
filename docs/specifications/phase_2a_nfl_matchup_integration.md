# Phase 2A — NFL Weekly Matchup Report Integration

The [owner-approved Phase 2B homepage correction](phase_2b_article_integration.md#owner-approved-homepage-correction) supersedes this phase’s homepage placement requirements. Readers reach the latest report and season archive from the homepage through NFL Statistics.

## Objective

Integrate the existing, verified 2026 NFL Week 13 quarter-by-quarter matchup report into the Beyond The Score website while preserving the owner-approved Phase 1 homepage design.

## Engineering Requirements

Read and comply with AGENTS.md and the existing website design and implementation specifications before making changes.

Reuse the existing Astro architecture, components, styling and testing infrastructure.

## Source Content

The verified Week 13 HTML report is located at:

`/home/tomha/dev/Python/NFL_Work/NFL_Work/reports/nfl_2026_week_13_stats_through_12.html`

The source report was committed to NFL_Work in commit `bba0d94`.

The report has passed automated testing and manual visual acceptance.

## Functional Requirements

1. Integrate the existing Week 13 report into the website.
2. Provide prominent access to the report from the homepage.
3. Make the report accessible through NFL Statistics.
4. Clearly identify the content as:
   - 2026 NFL Week 13 Matchups
   - Quarter-by-Quarter Analysis
   - Statistics Through Week 12
5. Establish a weekly matchup report archive organized by season and week.
6. Include the existing Week 11 report in the archive if available and verified.
7. Provide intuitive navigation back to the main website from the reports.
8. Establish a reusable mechanism for adding subsequent weekly reports without substantial website code changes.
9. Preserve the existing matchup selector, statistical tables, rankings and color-coded comparisons.
10. Ensure all report content is served as part of the website deployment without requiring access to the NFL_Work repository at runtime.

## Visual Requirements

- Preserve the owner-approved homepage design.
- Maintain existing branding, typography, colors and navigation.
- Preserve the approved banner and breaking news presentation.
- Integrate the new content into appropriate existing homepage content areas.
- Maintain readability on desktop, tablet and smartphone.
- Avoid unnecessary visual clutter.
- Do not redesign the existing report tables.

## Verification and Acceptance Criteria

- All 14 Week 13 matchups are accessible.
- All four quarter tables are available for every matchup.
- Matchup selection functions correctly.
- Statistical content is unchanged from the verified source report.
- Homepage and NFL Statistics links function correctly.
- Archive navigation functions correctly.
- Users can return to the main website from the report.
- Verify deployment-compatible URLs and asset paths.
- Verify responsive presentation at mobile, tablet and desktop widths.
- Verify no horizontal overflow at 390 px.
- Run all existing automated tests.
- Add appropriate integration and regression tests.
- Successfully build the production website.
- Provide instructions for local browser preview.

## Specification Retention

Save this complete specification as:

`docs/specifications/phase_2a_nfl_matchup_integration.md`

## Constraints

- Do not modify the NFL_Work repository.
- Do not modify the original NFL_Website repository.
- Do not introduce unrelated analytical features.
- Do not implement the article publishing functionality yet.
- Do not undertake unrelated refactoring.
- Do not commit, push or deploy until owner acceptance.

## Deliverables

- Integrated Week 13 matchup report.
- Weekly report archive.
- Homepage and NFL Statistics navigation.
- Reusable weekly report publishing mechanism.
- Retained specification.
- Automated test and production build results.
- Local preview instructions.
- Summary of changes, assumptions and unresolved issues.
