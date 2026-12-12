# Phase 1 — Homepage and Responsive Navigation

## 1. Objective

Establish a working Astro website for GoBeyondTheScore.com
that implements the homepage design, branding,
navigation and responsive layout.

The result must be suitable for visual review by
the website owners before public deployment.

## 2. Reference Documents

- AGENTS.md
- docs/architecture/overview.md
- docs/design/Beyond_The_Score_Homepage_and_Specifications.docx

Read these documents before implementation.

Extract and inspect the embedded design images from
the Word document. A DOCX file is a ZIP archive
containing its images under word/media/.

The original design document is the visual reference.
Do not modify it.

## 3. Project Initialization

- Initialize Astro within the existing repository.
- Preserve all existing files and Git history.
- Use TypeScript with strict type checking.
- Use npm for dependency management.
- Commit the package lock file when changes are approved.
- Configure static site generation.
- Support GitHub Pages repository-relative paths
  and eventual custom domain deployment.
- Add an appropriate .gitignore.

## 4. Branding

Publication name: Beyond The Score

Domain: GoBeyondTheScore.com

Tagline:
All the sports you love. Just the information you want.

Tom and Cheryle approved the GO BEYOND THE SCORE banner and the
homepage layout below. These decisions supersede earlier artwork
and spacing directions in the design document and revision notes.

Use the supplied, margin-free `public/art/masthead.png` (1199 × 214)
over the existing stadium background. Center it at up to 760px wide,
preserve its aspect ratio and use “Go Beyond The Score” as its link
text alternative. Keep the tagline and domain as separate text.

## 4.1. Homepage photograph

Display the original `featured.png` (676 × 325) centered at up to
777px wide, constrained by the content gutters. Scale proportionally
without cropping. Measure the gaps from the bottom of the stadium
background to the photo and from the photo to the league navigation.

| Viewport width | Above photo | Below photo |
| --- | ---: | ---: |
| 1024px and wider | 88px | 80px |
| Below 1024px | 48px | 48px |

Preserve the NFL, MLB and NBA columns and footer search link.

## 5. Design Tokens

Implement reusable CSS custom properties.

Colors:

- Primary: #10243D
- Secondary: #245A81
- Accent: #C62828
- Background: #FFFFFF
- Surface: #F5F7FA
- Text: #202833
- Muted: #64748B
- Border: #E2E8F0
- Success: #237A45

Typography:

- Headlines: Barlow Condensed
- Body: Inter
- Provide appropriate sans-serif fallbacks.

Layout:

- Maximum content width: 1280px
- Article reading width: 760px
- Desktop padding: 40px
- Tablet padding: 24px
- Mobile padding: 16px
- Base spacing unit: 8px
- Standard border radius: 6px

Follow the original design document for additional
typography and spacing requirements.

## 6. Reusable Components

Create Astro components for:

- Masthead
- PrimaryNavigation
- SecondaryNavigation
- FeaturedArticle
- SportCategoryCard
- ArticleCard
- Footer

Create a shared BaseLayout.

Avoid unnecessary JavaScript and duplicated markup.

## 7. Homepage

Implement the following sections in order:

1. Masthead and tagline
2. Primary navigation
3. Secondary navigation
4. Featured article
5. Explore Your Favorite Sport
6. Latest Articles
7. Footer

Follow the visual composition of the original
homepage reference as closely as practical.

Use a clean, professional sports magazine aesthetic.

Do not introduce:

- Scrolling score tickers
- Heavy shadows
- Gradients
- Crowded statistical graphics
- Advertising

## 8. Navigation

Primary navigation:

- Home
- NFL
- MLB
- NBA

Secondary navigation:

- Scores & Recaps
- Statistics
- Standings
- Schedules
- Articles

Footer navigation:

- About
- Contact
- Privacy Policy

Create valid destination pages for each navigation
item, including league-specific category routes.

Preserve the selected sport when navigating
between content categories.

Implement active navigation indicators.

Pages outside the current implementation scope
must display a clear development-status message.

Include a search destination, but defer actual
search functionality to a later phase.

Do not use dead links or href="#" placeholders.

## 9. Editorial Content

Use clearly labeled demonstration content to
illustrate the featured article and article cards.

Provide at least one demonstration article page.

Do not represent demonstration content as
published editorial material.

Do not invent sports scores or statistics.

Use original supplied images for local review.
Identify any images requiring publication-rights
verification before public deployment.

## 10. Responsive Behavior

Mobile: below 768px
- Single-column content layout.
- Keep primary sport navigation accessible.
- Provide accessible collapsible navigation
  where necessary.

Tablet: 768px through 1023px
- Use two-column layouts where appropriate.

Desktop: 1024px and above
- Implement the full homepage layout.

Ensure:

- No horizontal page overflow.
- Responsive images.
- Readable text.
- Touch targets of at least 44 by 44 pixels.
- Keyboard-accessible navigation.
- Visible keyboard focus indicators.
- Appropriate image alternative text.

## 11. Testing

Configure Playwright browser tests.

Test representative viewport sizes:

- Mobile: 390 x 844
- Tablet: 768 x 1024
- Desktop: 1440 x 900

Verify:

- Homepage loads successfully.
- Publication name and tagline are present.
- Required homepage sections are present.
- Navigation links resolve correctly.
- League-specific navigation preserves sport.
- Active navigation indicators work.
- Mobile navigation operates correctly.
- No horizontal page overflow occurs.
- Required images load successfully.
- Keyboard navigation is functional.
- No unexpected browser errors occur.
- Repository-relative deployment paths work.

Add automated accessibility checks where practical.

Provide npm scripts for:

- Development server
- Type checking
- Production build
- Browser tests

Run type checking, production build and browser
tests before reporting completion.

## 12. CI/CD

Create a GitHub Actions validation workflow
that installs dependencies, checks types,
builds the website and executes browser tests.

Do not enable automatic public deployment
during this phase.

Deployment will follow owner review and approval.

## 13. Documentation

Update README.md with:

- Project purpose
- Prerequisites
- Dependency installation
- Local development instructions
- Production build instructions
- Test execution instructions

Document any additional architectural decisions.

## 14. Out of Scope

- Live sports data integration
- NFL_Work pipeline integration
- Production article publishing workflow
- CMS
- Database
- Authentication
- Commercial sports data APIs
- Functional search
- Custom domain configuration
- Public deployment

## 15. Acceptance Criteria

Phase 1 is complete when:

- Astro project builds successfully.
- Homepage is visually consistent with the
  supplied design reference.
- Navigation works without broken links.
- Desktop, tablet and mobile layouts work.
- Automated tests pass.
- Local development is documented.
- Outstanding design issues are identified.
- The website is ready for owner visual review.

Final artistic acceptance requires owner approval.

## 16. Completion Report

Follow the completion report requirements
defined in AGENTS.md.

Include the exact command needed to start
the local development server.

Do not commit, push or deploy changes
without explicit approval.
