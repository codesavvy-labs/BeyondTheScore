# Phase 1 — Design Revision 06

## Homepage navigation

Remove the content category bar below the masthead on the homepage. Keep the approved NFL, MLB and NBA buttons in their existing row below the featured article, using each button as a linked heading. List Scores & Recaps, Statistics, Standings, Schedules and Articles beneath each heading and use the corresponding league's destinations. Keep homepage Search available in the footer. Interior pages retain their primary and content category navigation.

Revision 04 was unavailable in the repository. The five links and their order use the existing category definitions. Any additional Revision 04 requirements still need verification against that specification.

## Optional news banner

Use a reusable announcement banner directly below the homepage masthead. Display the label in red with white text, and the linked announcement in white on navy. Scroll the announcement text from left to right. Provide a keyboard-operable pause control that shows the announcement as static text. Keep the text static while its link has focus and when the visitor requests reduced motion. On smartphones, give the announcement link its own row below the label and pause control.

Edit `src/config/announcement.ts` to set the label, text, and destination link, or toggle `enabled`. Use `sitePath` for local article or report destinations so links work under the GitHub Pages repository prefix. The enabled example is labeled **Demo announcement** and links to an existing demonstration article for owner review.

Use bold 22px lettering for the label and headline at widths of 768px and above and bold 18px lettering on smartphones, expressed in rem so text can scale with browser settings. Set a minimum banner height of 60px and 52px, respectively, and let the banner grow when the text wraps. Use a 36-second scroll cycle with a brief hold at the start.

Optional `publishAt` and `expireAt` values use ISO 8601 timestamps with an explicit timezone, for example `2026-12-02T17:00:00Z`. Publication is inclusive and expiration is exclusive. An omitted boundary leaves that side of the window open. Disabled banners generate no markup. Scheduled banners are hidden until the visitor's browser checks the window, and are hidden again when it closes. An inactive banner takes no space. File edits require rebuilding the static site. Scheduled visibility uses the visitor's device clock and JavaScript. An enabled announcement without dates is readable with JavaScript disabled.

The banner uses the existing palette and spacing tokens. Preserve the existing masthead, featured artwork and spacing around the league button row. No database or administration interface is required.
