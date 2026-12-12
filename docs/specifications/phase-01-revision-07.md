# Phase 1 — Design Revision 07

## Breaking news banner

Use bold 26px lettering for the announcement label and scrolling headline at viewport widths of 768px and above, and bold 22px below 768px. Express both sizes in rem so they scale with browser settings. Preserve the red label, navy background and white text. Retain the 60px and 52px minimum heights and let content wrapping determine when the banner needs more space.

Preserve the 36-second left-to-right scroll cycle, keyboard-operable pause control, static text when the headline receives focus, and reduced-motion behavior. The configured enable switch and optional scheduling continue to determine whether the banner appears. A disabled banner leaves no gap.

## Homepage masthead

The [approved homepage specification](phase-01-homepage.md#4-branding) supersedes the original banner and photo spacing below.

Reduce vertical padding to `clamp(7px, 1.3vw, 19px)` and halve the gap after the linked artwork to 4px at the default spacing. Apply the reduction only to the homepage. Keep the width and native aspect ratio of the original masthead image so the wordmark and all three balls remain visible. Preserve the original image assets, stadium background, tagline and site address.

The rendered masthead is approximately 20% shorter at notebook widths. At 1366 × 768 it measures about 230px, down from 288px. At 1280 × 720 it measures about 227px, down from 282px. The smaller tablet and smartphone layouts also reclaim vertical space, with the exact reduction depending on artwork width and tagline wrapping.

## Homepage verification

Verify Chromium layouts at 1440 × 900, 1366 × 768, 1280 × 720, 768 × 1024 and 390 × 844. Review separately built homepages with the banner enabled and disabled. Preserve the featured article graphic, the NFL, MLB and NBA navigation sections, and the approved gap above them. Tom and Cheryle approved the revised homepage.
