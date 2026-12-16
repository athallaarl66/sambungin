# Sambung design system

## Visual direction

Systems Editorial. One industrial scene introduces the brand; an interactive workflow shows what it makes. Do not turn either into a grid of generic cards. The typography carries the main message, and the diagram carries the technical detail.

## Color and imagery

- Dark ground `#0C1012`, warm text `#F2F0E8`, muted text `#B3BEBA`, rules `#3A484B`.
- Use Tiffany `#81D8D0` for small interaction cues, signal lines, and focus rings. Not for large backgrounds.
- Services use paper `#E8E7DD` and ink `#191F20` to mark the shift from demonstration to reading.
- Header and hero use the supplied `sambung-symbol-dark.png` without recoloring it. Keep icon and favicon files in `web-assets/` unchanged.

## Typography

| Role | Font | Weight | Mobile–desktop | Line height |
| --- | --- | --- | --- | --- |
| Display | Gloock | 400 | 48–112 px | 1.0 |
| H1 | EB Garamond | 500 | 36–64 px | 1.1 |
| H2 | EB Garamond | 500 | 28–44 px | 1.2 |
| H3 | League Spartan | 600 | 20–24 px | 1.3 |
| Stat | League Spartan | 700 | 40–72 px | 1.0 |
| Lead | Libre Franklin | 400 | 18–20 px | 1.6 |
| Body / small / label / button | Libre Franklin | 400 / 400 / 700 / 600 | 16 / 14 / 12 / 16 px | 1.65 / 1.5 / 1.4 / 1.5 |
| Editorial | Old Standard TT | 400 | 18–20 px | 1.6 |
| Quote (reserved) | Old Standard TT Italic | 400 | 20–24 px | 1.3 |

## Layout and behavior

- Desktop pairs the offer with the original symbol. Mobile keeps the offer first, followed by the symbol, and uses a labeled menu disclosure.
- The hero visual is the first showcase project image when one is uploaded in the CMS, otherwise `signal-study.webp` framed as a bordered plate.
- Contact CTA points to `mailto:restasujono@gmail.com`; the CMS content still holds the editable copy.
- Motion is bounded: the hero identity sharpens on entry, then a signal moves on demo activation, and the stock pipeline responds to scroll position with a parallax plate. Reduced motion removes movement without hiding content or results.
- Hero background uses the React Bits MicroSlats component (`src/components/MicroSlats.jsx`, ogl WebGL) as decoration only: low opacity, full-bleed across the hero, and dimmed further under `prefers-reduced-motion`.
- Showcase uses the React Bits DepthCarousel with CMS project covers, a synced detail block below (copy, stack, detail button, pause control), and a `/showcase/<id>` detail page for full description, website link, cover, and gallery photos. Tiffany stays an accent on controls and active indicators only.
- Demo stock values are illustrative. Do not present them as commercial outcomes. Do not publish a contact link until a real destination is supplied.
