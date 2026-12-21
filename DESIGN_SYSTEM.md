# Genevin design system

The interface uses Inter for text and Manrope for headings. Icons are small original strokes in `src/components/icons.tsx`. Corners on cards and buttons are 14–20px.

## Colour

| Role | Light | Dark |
| --- | --- | --- |
| Primary | #294FEA | #8EA8FF |
| Navy | #101828 | used as dark text on the light primary |
| Page | #F7F8FB | #0B1019 |
| Card | #FFFFFF | #161E2B |
| Text | #141D30 | #F1F5FE |
| Secondary text | #58657B | #B7C3D6 |
| Border | #E1E6EE | #293449 |
| Success | #08785C | #3DBE98 |
| Warning | #D97706 | #F5B942 |

Success and warning are tokens only. The prototype does not invent scores or badges that claim verification.

## Mark

`src/components/brand/Logo.tsx` and `public/favicon.svg` share one geometric G: a rounded square, an open stroke, and a node in the opening. The in-app mark uses the primary colour and its foreground, so it stays readable in light and dark mode. The favicon is the same mark in blue and white.

## Type and space

Page titles are about 30–36px. Card titles are about 18px. Body text is 16px. Sections use 16–24px of padding. Desktop discovery shows three cards. A tablet width shows two. A phone shows one.

## States

Motion is part of the interface: startup cards tilt slightly under a mouse, the home photo floats, sections rise in as they enter the screen, and a thin bar shows scroll progress. If the computer asks for reduced motion, those effects stay off.

Loading is a skeleton, not a blank page. Empty lists say what to do next. Errors stay next to the form the person was filling. Buttons that do not have a real action are not shown. File upload is described as unavailable in this demo instead of a control that pretends to upload.
