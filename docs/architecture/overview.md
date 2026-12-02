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
