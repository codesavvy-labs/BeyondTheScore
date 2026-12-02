# Phase 1 — Design Revision 03

Cheryle’s latest homepage feedback increases the league label sizes, button heights, and space above the navigation row.

| Homepage measurement | Desktop (1024px and wider) | Mobile and tablet (below 1024px) |
| --- | ---: | ---: |
| NFL, MLB and NBA font size | 48px | 36px |
| Space between the featured article block and league navigation | 80px | 48px |
| Minimum league button height | 96px | 72px |

Keep the three equal-width buttons in a single row with centered, bold white labels on navy backgrounds. The entire surface of each button remains clickable and leads to its existing league destination. All three buttons and their labels must fit on smartphones without horizontal overflow. Preserve the rest of the homepage design.

Use the existing desktop breakpoint, spacing tokens and three-column grid. Regression coverage verifies the responsive measurements, colors, alignment and edge clicks, and checks that the buttons and their labels fit at a 320px viewport width.
