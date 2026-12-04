# Phase 2B — InfrastructureFirst article integration

## Objective and baseline
Integrate the first owner-approved NFL editorial article into Beyond The Score. Work in ~/dev/Web/BeyondTheScore. Preserve Phase 1 design and Phase 2A report integration (accepted commit dab504c). Read AGENTS.md, existing specifications, architecture, routes, content model and tests first. Inspect git status; stop and report unexpected changes rather than overwrite them.

## Authoritative inputs
The adjacent article.md contains the exact owner-supplied revised body and confirmed metadata. The title uses “Infrastructure First” (two words); publication identity is “InfrastructureFirst” (one word); byline is “InfrastructureFirstGM”. Original publication April 19, 2026; updated September 2026 (no day supplied; do not invent one). Use the supplied subtitle exactly. Do not retrieve or substitute content from Substack. author-logo.webp is the approved 512 × 512 image; article-banner.webp is the supplied offensive-line illustration (1456 × 607). Preserve both assets without artistic edits; use responsive sizing and meaningful alt text. The logo is reusable across articles.

## Functional and visual requirements
- Reuse existing Astro architecture and article components where appropriate; establish a reusable Markdown/content collection model with validated metadata, author identity, image references and source URLs. Adapt input front matter to existing conventions without changing values or prose.
- Publish a local article page with exact title, subtitle, NFL / Analysis & Opinion category, original logo, byline, publication name, original date and month-only revision date, full-width banner within readable article column, and complete supplied body. Render the seven bold section headings as semantic headings while preserving their text and emphasis. Preserve paragraph breaks, punctuation and final statement; do not edit or summarize the article.
- Link author/publication to the supplied Substack homepage and include an attribution link to the exact original article URL. No external image dependency or runtime Substack fetch.
- Replace the demonstration featured story with this article, using its banner, title, byline and subtitle. Retain prominent access to Week 13 matchup report and existing archive. Update the demo announcement to a truthful article announcement using the existing scrolling/pause mechanism; do not label the article breaking news. Include article in NFL Articles and homepage latest articles without duplicate entries within the same list. Keep remaining demo material clearly labeled; do not invent articles or remove unrelated features.
- Preserve approved masthead, navigation, typography, colors, spacing and responsive design. Keep text comfortable to read, images proportional, links keyboard accessible and visible focus indicators. Respect forced-colors preferences; do not override user accessibility settings. Preserve existing report highlights and functionality.
- Document the repeatable workflow for adding future articles and reusable author assets. Use deployment-compatible URLs for root and configured GitHub Pages base path. No new dependencies unless justified.

## Acceptance criteria
- Exact title, subtitle, author/publication spelling, date precision, source links and all article paragraphs match the input; automated content comparison should detect omissions or alterations. Verify seven section headings and final sentence.
- Both supplied images load locally; verify correct author logo and banner, no distortion, appropriate alt text and no broken assets.
- Homepage feature, announcement, latest articles and NFL Articles links reach the same article; navigation back works; Week 13 and archive remain accessible and unchanged in analytical content.
- Verify mobile (320 and 390 px), tablet and desktop (1280 px) layouts, no horizontal overflow, readable article and keyboard navigation. Check normal and forced-colors accessibility behavior without changing approved report styling.
- Run existing checks, production build and full Playwright suite; add targeted regression tests for article content, metadata, navigation and responsive behavior. Report failures and expected skips honestly; verify production base-path compatibility.
- Provide local preview command and exact routes for owner review. Cheryle must approve actual article presentation before publication.

## Retention and scope
Retain this specification at docs/specifications/phase_2b_article_integration.md. Integrate the source article and images into the repository's appropriate content/asset locations; do not duplicate staging inputs in the final commit. Update README/architecture notes with publishing workflow and decisions. Leave NFL_Work and NFL_Website untouched. No unrelated refactoring, new articles, domain configuration or deployment work. Do not commit, push or deploy before owner acceptance. Report files changed, tests, build, assumptions, deviations and unresolved issues.
