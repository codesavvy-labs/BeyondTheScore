# Custom domain migration

## Scope

Serve the approved static publication at https://gobeyondthescore.com/ with trailing slashes. Keep the existing route structure, design, article content and historical data. Keep the local editorial preview outside the migration worktree. Cloudflare and Pages settings are outside scope.

## Implementation

Use one Astro site and root base for local and production builds. Generate a canonical URL from the configured origin and each page pathname. Keep the existing route helpers and sitemap behavior. Test the same dist directory that the workflow uploads. Retain main branch deployment conditions and check the configured Pages URL before deployment.

## Acceptance

Run Astro checks, build, and exercise mobile, tablet, desktop and notebook layouts. Inventory the generated files, load each page, verify canonical URLs, resolve internal references and fragments, compare served assets with disk and check for legacy URLs. Verify historical reports remain available and the unpublished draft is absent. Provide a separate local review server. Require approval before staging, committing, pushing or deploying.
