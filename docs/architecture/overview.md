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

Generate static website files using Astro.
Deploy through GitHub Actions to GitHub Pages.

Support GitHub Pages repository-relative URLs
during development and the BeyondTheScore.com
custom domain when configured.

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
- `SITE_BASE` controls the root or repository-relative prefix. A shared URL helper applies it to routes and public artwork. Type-checked Markdown frontmatter links the demonstration content to its images and determines homepage order.
- Inter and Barlow Condensed are served locally. Lucide icons render as static markup. The mobile category disclosure uses a small script, and the links remain available if JavaScript is disabled.
- The final-page masthead directions supersede the earlier white wordmark treatment. The exact stadium and complete embedded three-ball crop are used without distortion. The crop contains a descriptor line, and the approved tagline is typeset separately. The photographic composition takes precedence over the earlier 120px masthead height. The composed masthead remains provisional.
- The featured, sport-card and recent-article photographs were available only within the flattened homepage mockup. Phase 1 uses seven crops of those embedded pixels for review. Standalone originals were unavailable. The desktop recent-article layout follows the mockup's side-by-side cards with thumbnail-and-text rows within each card.
- All nine review assets in `public/art/` require publication-rights verification before public use. The Word design document remains unchanged.
- Phase 1 uses Astro and validation-only GitHub Actions as specified. Live data, the full league pages, search, publishing infrastructure and public deployment remain future work.
- Design Revision 01 replaces the homepage sport cards with a named league navigation landmark. Its three text links use the shared route table and URL helper, and retain the site's 44px minimum target size in a single row across viewport sizes.
- Design Revision 06 uses a typed announcement configuration and a reusable Astro banner. The static site includes enabled announcement content, and a small browser component evaluates optional date boundaries and handles motion controls. The homepage reuses the shared route definitions for its league category links and exposes Search in the footer.
