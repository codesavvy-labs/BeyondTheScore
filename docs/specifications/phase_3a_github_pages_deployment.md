# Phase 3A — GitHub Pages Deployment

## Objective

Establish automated, verified deployment of Beyond The Score to GitHub Pages using the existing Astro architecture and GitHub Actions validation infrastructure.

## Current baseline

- Phase 1, Phase 2A and Phase 2B have been accepted by the owners.
- The repository is clean and synchronized with origin/main.
- GitHub Pages has been configured to use GitHub Actions.
- The existing validation workflow is `.github/workflows/validate.yml`.
- Astro generates static output and supports the `SITE_BASE` environment variable.
- The accepted regression baseline is 110 passing Playwright tests with 10 expected skips.

## Implementation requirements

1. Read AGENTS.md, README.md, architecture documentation, existing specifications, workflow configuration and Playwright configuration before making changes.
2. Extend the existing validation workflow wherever practical. Avoid duplicating the existing validation infrastructure.
3. Preserve validation on pushes and pull requests. Add support for manual workflow execution.
4. Permit deployment only from the main branch and only after all required validation succeeds.
5. Use GitHub's supported Pages configuration, artifact upload and deployment actions.
6. Use the minimum required GitHub Actions permissions. Restrict deployment permissions to the jobs requiring them.
7. Configure the initial production deployment for https://codesavvy-labs.github.io/BeyondTheScore/.
8. Ensure that the deployed production artifact uses the correct Astro base path. Verify navigation, stylesheets, images, fonts and internal links under `/BeyondTheScore/`.
9. Preserve compatibility with a future root-path deployment at GoBeyondTheScore.com. Do not configure the custom domain or modify DNS during this phase.
10. Configure deployment concurrency to prevent overlapping production deployments.
11. Upload only the generated static website output. Do not commit generated build artifacts.

## Content preservation

Do not modify the approved visual design, editorial content, author branding, statistical data or matchup report presentation.

Preserve:

- The approved homepage and masthead.
- InfrastructureFirst editorial content and author attribution.
- NFL Week 11 and Week 13 matchup reports.
- The weekly matchup report archive.
- Existing responsive and accessibility behavior.

## Verification and acceptance criteria

- Existing type checking passes.
- Existing automated regression tests pass without weakening assertions.
- Production builds succeed for both `/` and `/BeyondTheScore/`.
- Verify the actual GitHub Pages deployment artifact locally under the intended base path.
- Verify homepage navigation, article navigation, matchup selection, archive navigation and asset loading.
- Validate workflow syntax and job dependencies.
- Confirm that pull requests cannot initiate production deployment.
- Confirm that failed validation prevents deployment.

## Documentation

Retain this complete specification under `docs/specifications/` using existing naming conventions.

Update README.md and architecture documentation to explain:

- The validation and deployment workflow.
- How future approved content changes are published.
- How to initiate a manual deployment.
- How to diagnose deployment failures.
- The future transition to the custom domain.

## Completion report

Report:

- Files changed.
- Workflow architecture and deployment conditions.
- Verification results.
- Any assumptions, limitations or outstanding issues.
- Steps required for owner acceptance and initial deployment.

Do not commit, push or deploy until explicitly authorized by the owner.
