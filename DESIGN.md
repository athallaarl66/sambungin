# Sambung design system

## Visual direction

Systems Editorial, rebuilt as a **Schematic Dossier** with a heavy-scroll pacing and an
ARG-inspired opening: a plain header (brand + hamburger) folds navigation into a
full-screen menu; a full-viewport hero holds only a centered serif title over the
interactive MicroSlats slat field (same background as the previous deployment, no logo
or copy clutter); a service ticker carries the eye into stacked editorial project
spreads, a paper chapter pins the services title while the list scrolls past, and a
compact workbench turns a visitor's need into an initial recommendation. Copy stays
specific and human. Typography and hairlines carry the layout. Smooth scrolling (Lenis),
scroll reveals, sticky sections and a marquee ticker give the page an unhurried,
heavy-scroll feel without a preloader/intro. See `design-references.md` for the research
and reference sites behind this direction.

## Color and imagery

- Dark ground `#0C1012`, warm text `#F2F0E8`, muted text `#B3BEBA`, rules `#3A484B`.
- Use Tiffany `#81D8D0` for small interaction cues, signal lines, node ports, and focus
  rings. Not for large backgrounds, and not as text on the paper chapter.
- Services use paper `#E8E7DD` and ink `#191F20` as the reading chapter, with a faint
  engineering grid, to mark the shift away from the dark scene.
- Header and footer use the supplied `sambung-symbol-dark.png` without recoloring it.
  The hero has **no logo/watermark**; its background is the interactive `MicroSlats`
  WebGL field (`src/components/MicroSlats.jsx`, ogl) tuned to the old deployed site:
  `preset="tide"`, `color="#43b0a8"`, `glintColor="#9be7e0"`, transparent background,
  `slatWidth=9`, `slatHeight=28`, `gap=5`, `cursorStrength=0.8`, `cursorSize=46`,
  `intro={false}`. Keep icon and favicon files in `web-assets/` unchanged.
- Small technical labels, figure numbers, table metadata, and index numbers use the
  system monospace stack; no extra webfont is loaded for them.

## Typography

| Role | Font | Weight | Mobile–desktop | Line height |
| --- | --- | --- | --- | --- |
| Display / hero | EB Garamond | 500 | responsive | 0.98 |
| Hero final word | Old Standard TT italic | 400 | 0.95em | inherited |
| Showcase heading | League Spartan | 700 | 42–77 px | 0.95 |
| Services, guide, FAQ and contact headings | League Spartan | 700 | varies by section | varies by section |
| Project and service titles | League Spartan | 600 | varies by section | varies by section |
| Other headings | EB Garamond | 500 | varies by section | varies by section |
| Lead | Libre Franklin | 400 | 16–19 px | 1.65 |
| Body / small | Libre Franklin | 400 / 500 | 14–16 px | 1.6–1.7 |
| Editorial intro | Old Standard TT | 400 | 18–20 px | 1.6 |
| Labels, meta, indices | system monospace | 400 | 10–11 px | 1.4 |

The hero uses a serif title and italic final word, with an explicit line break between them.

## Layout and behavior

- **Navigation**: non-sticky header over the hero (brand symbol left, two-line
  hamburger right). No inline nav
  links or language switch in the bar. The hamburger opens a full-screen overlay menu
  (`role="dialog"`, closes on Esc/link click, locks scroll + pauses Lenis): large EB Garamond
  numbered links (`01 Showcase`, `02 Layanan`, `03 Panduan`, `04 Kontak`), ID/EN switch,
  and contact email in the footer.
- **Hero**: full-viewport dark section with the interactive MicroSlats field behind it
  (pointer-reactive fluid slats, cursor + click), opacity ~0.55 with bottom fade mask; no
  logo, kicker, description, CTA, or right-side panel. Centered EB Garamond title,
  with an italic final word on a new line; subtle "Gulir ke bawah"
  cue bottom-right. MicroSlats has `intro={false}` and `interactive={!preview}`; reduced
  motion is handled by the component/CSS. Followed by a full-bleed service ticker
  (marquee) with editorial roman/italic labels, paused on hover.
- **Showcase**: chapter `01`. Stacked editorial spreads: each project gets a large image
  plate (`FIG. 0N — title`) and an opposing spec panel (year, counter, title, caption,
  stack tags, detail CTA), alternating sides, generous vertical padding, and reveal
  animation. No carousel/autoplay. Links to `/showcase/<id>`.
- **Services**: chapter `02`, paper background with grid texture. Left column is sticky
  (`position: sticky`) with chapter label, title, editorial intro, and a live `01 / 03`
  counter. Right column is a tall numbered service list (each row about 58vh) where the
  active row is full ink and the others are dimmed; an IntersectionObserver tracks the
  row passing the viewport center. On mobile the layout stacks with all rows full ink.
- **Needs guide (Panduan)**: chapter `03`, a **static editorial route sheet** — no radio
  buttons, no JS state, no selection interaction. Intro is a two-column editorial head
  (title left, helper copy right). Below, one bordered sheet with three full-width rows
  separated by hairlines. Each row labels the situation and the suggested service.
  Each row reads left to right: accent index (`01–03`), condition in League Spartan, thin
  connector arrow, approach block (Tiffany-dot service label in monospace + Libre Franklin
  description), and an outline WhatsApp button whose message is prefilled for that row's
  service + situation. A footnote bar holds the illustrative disclaimers. The section's
  only contact channel is WhatsApp (`wa.me/6289696100068`) — no email link there. On
  screens below 58rem each row stacks: index + condition, approach,
  then a full-width WhatsApp button. The labels remain visible within each row.
  All information stays visible at once, so there is
  no hidden panel or interaction cost.
- **FAQ**: chapter `04`, numbered details rows with hairlines and plus/minus markers.
- **Footer / contact**: chapter `05`, a balanced closing sheet: contact block (chapter
  label, League Spartan heading, helper copy, contact rows with `WhatsApp +62 896-9610-0068`
  and email) in a restrained 2-column grid, then a hairline-bordered footer nav row (`01
  Showcase` … `04 FAQ` + "Kembali ke atas"), then the rail with symbol, tagline, and
  copyright. No separate footer CTA button and no giant wordmark; the contact rows and
  overlay menu are the conversion points. The overlay menu footer also exposes WhatsApp and
  email links directly.
- **Heavy-scroll layer**: Lenis smooth scrolling (`lerp 0.14`, `anchors: true`) on the
  public site; disabled in CMS preview and under `prefers-reduced-motion`. Elements marked
  `data-reveal` fade/translate up on first intersection via IntersectionObserver (root
  gets `.scroll-anim` only when JS motion is active). Project images use a restrained
  crop reveal; other elements use a shorter fade and rise. No preloader/intro is shown.
  Reduced motion disables smooth scrolling and reveals, including when changed while open.
- **Admin preview**: `.hero-content`, `.showcase-*`, `.services-grid`, `.demo-intro`,
  `.needs-guide`, `.faq-*`, `.footer-*`, and `.site-nav` selectors stay available for the
  visual editor in `home-sections.js`.
