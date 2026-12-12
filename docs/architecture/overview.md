# Beyond The Score — Architecture Overview

## Status

Initial architecture baseline.

## Architecture Objectives

- Maintain a simple, professional sports publication.
- Separate presentation, editorial content and sports data.
- Support incremental development.
- Minimize infrastructure and maintenance costs.
- Support future NFL, MLB and NBA coverage.

## Technology Decisions

| Component | Technology |
|---|---|
| Framework | Astro |
| Language | TypeScript |
| Styling | CSS design tokens |
| Editorial content | Markdown |
| Initial rendering | Static site generation |
| Hosting | GitHub Pages |
| Browser testing | Playwright |
| CI/CD | GitHub Actions |

## Repository Separation

BeyondTheScore:
- Website presentation and navigation.
- Editorial content.
- Statistical reports and visualizations.
- Website build, testing and deployment.

NFL_Work:
- Sports data acquisition.
- Statistical analysis.
- Report generation.
- Data validation.

The website consumes published data and reports.
It does not depend directly on the NFL analysis
implementation.

## Design Authority

The original design document in docs/design/
defines the visual and functional requirements.

Individual implementation specifications define
the scope of each development phase.

## Deployment

The existing `validate.yml` workflow checks types and runs Playwright on pushes, pull requests and manual runs. Playwright verifies the root build in `dist/` and the project-path build in `dist-preview/`. On a push or manual run from `refs/heads/main`, the validation job uploads only the tested `dist-preview/` tree as the GitHub Pages artifact.

The deploy job requires successful validation and the same main-branch and event conditions. Validation has read-only repository access. The deploy job holds the Pages write and OIDC permissions and targets the `github-pages` environment. It checks the configured Pages path against the tested artifact's `/BeyondTheScore` base before publishing. Production-eligible runs share a concurrency group that serializes validation through deployment without canceling an active run. GitHub can replace an older pending run with a newer one.

Approved content publishes when merged to `main`. To redeploy, select `main` in **Actions → Validate website → Run workflow**. Inspect the `validate` job for check, build, test and upload errors, and the `deploy` job for Pages configuration, environment and publishing errors.

The future GoBeyondTheScore.com transition uses the existing root build in `dist/`. As part of the approved cutover, configure the custom domain and DNS, switch the artifact upload path to `dist/`, and update the Pages base check to expect the root. Keep both build variants in regression coverage and verify the live domain after deployment.

## Deferred Decisions

- Content management system.
- Commercial sports data providers.
- Database requirements.
- Server-side services.
- User authentication and personalization.

These decisions will be addressed when required
by an implementation phase.

## Phase 1 decisions

- Astro generates the homepage, demonstration article pages and development-status destinations as static HTML. A single route table defines global and league-specific navigation. The URL carries the selected league, so direct visits and category changes behave consistently.
- `SITE_BASE` controls the root or repository-relative prefix. A shared URL helper applies it to routes and public artwork. Type-checked Markdown frontmatter links the demonstration content to its images.
- Inter and Barlow Condensed are served locally. Lucide icons render as static markup. The mobile category disclosure uses a small script, and the links remain available if JavaScript is disabled.
- The shared masthead displays the approved GO BEYOND THE SCORE banner over the stadium background. The tagline and GoBeyondTheScore.com remain separate HTML text. The banner scales proportionally up to 760px wide.
- The featured, sport-card and recent-article photographs were available only within the flattened homepage mockup. Phase 1 uses seven crops of those embedded pixels for review. Standalone originals were unavailable. The desktop recent-article layout follows the mockup's side-by-side cards with thumbnail-and-text rows within each card.
- All nine review assets in `public/art/` require publication-rights verification before public use. The Word design document remains unchanged.
- Phase 1 uses Astro and validation-only GitHub Actions as specified. Live data, the full league pages, search, publishing infrastructure and public deployment remain future work.
- Design Revision 01 replaces the homepage sport cards with a named league navigation landmark. Its three text links use the shared route table and URL helper, and retain the site's 44px minimum target size in a single row across viewport sizes.
- Design Revision 06 uses a typed announcement configuration and a reusable Astro banner. The static site includes enabled announcement content, and a small browser component evaluates optional date boundaries and handles motion controls. The homepage reuses the shared route definitions for its league category links and exposes Search in the footer.

## Phase 2A decisions

- NFL Statistics links to the latest report and the archive. The homepage links to NFL Statistics through its NFL navigation column. The archive groups reports by season and lists the newest week first. Reports use the shared site layout and link back to the archive and homepage.
- Astro reads verified standalone HTML files from `src/content/matchup-reports/` at build time. Report filenames determine their archive order and URL. The report layout embeds the original main markup and selector script and scopes the original stylesheet to the report. The site adds the title, cutoff, and navigation. Only add trusted, reviewed exports because their HTML and JavaScript are embedded in the site.
- The Week 13 copy matches NFL_Work commit `bba0d94` byte for byte. The Week 11 copy comes from NFL_Visualization. Its HTML was reproduced byte for byte with the source generator using its companion JSON matchup list and the 150 games through Week 10 in the NFL_Work quarter data. All values and ranks matched the companion JSON. Verification used the saved Week 11 matchup list.
- During Phase 2A visual acceptance, Microsoft Edge's accessibility **Page colors** setting activated forced-colors mode and replaced the report's green and red ranking highlights with the browser's accessibility palette. Excluding the site from Page colors restored the original cell and legend colors. The report honors forced-colors mode and keeps the rank numbers and legend ranges visible.

## Phase 2B decisions

- The Astro article collection validates editorial metadata and references a separate author collection. Authors can share a logo and publication identity across articles. Astro resolves editorial images at build time and generates asset URLs for the configured base path. Markdown renders locally and attribution uses ordinary external links.
- The article schema preserves separate date precisions for publication and revision. The template formats dates in UTC and passes the original date strings to HTML time elements.
- League Articles routes use the article collection and shared card component, filtered by sport and sorted by editorial order. The site-wide Articles route lists general articles without a league. Existing demonstration articles retain their URLs, labels and category links.
- The owner-approved homepage is a stable navigation portal. The index template renders the Phase 1 football graphic and the NFL, MLB and NBA columns from the shared route table. It consumes no editorial or matchup report data. Scoped homepage CSS caps the centered photo at 777px. The page padding and photo margin together provide 48px above it, increasing to 88px at 1024px. League navigation retains its own 48px and 80px top margins respectively. Search stays in the footer. Published content is discovered through the league and category links. Publishing content leaves the homepage layout and links independent of content ordering and availability.
- Article tests compare the ordered rendered text blocks and served image bytes against digests from the approved handoff. This keeps the regression baseline independent of the integrated Markdown and assets without retaining a second copy of the handoff.
