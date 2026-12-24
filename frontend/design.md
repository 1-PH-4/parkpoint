# ParkPoint design.md

Revised 20. 12. 2026 (confirm sheet, availability draft, owner edit screens). Aligned to the ParkPoint design 2.0 mockup. Where this document and the mockup differ, the mockup is the authority and this document follows it.

## About this document

This document governs **appearance and layout**: tokens, type, spacing, components, states and the way text is formatted. It is written so that a value is stated once, in one place, and everything else points at it.

It deliberately does **not** contain: what a screen does, which fields it has or where it navigates (that is `specification.md`); contractual or legal rules (those are the VOP — only a design consequence of one is recorded here, in a line); product logic and product decisions; file names, mockup inventories or handover notes; any code beyond the single `@theme` block.

Where this document and `specification.md` disagree, the specification wins and the gap is logged under Open questions. Build appearance only from here, never product logic.

**Non-negotiables**, each a pointer to the section that defines it: one orange and nothing but (Color) · one soft shadow family, never on buttons (Elevation and focus) · tokens or nothing (Tailwind theme) · one family, Inter (Typography) · every screen designs its loading, error and empty state (Screen patterns and states).

Scope of v1: mobile-first, design width 390 px, light mode only: there is no dark theme yet (the appearance switch in Vzhľad exists, but the app stays light for every choice). UI language Slovak with formal vykanie; this document is English, as is everything in the repository. Stack: React (plain JavaScript) + Vite + Tailwind CSS 4 + MapLibre GL JS over OpenFreeMap vector tiles; Capacitor later.

## Color

One theme (light). Values live here and in the `@theme` block, which is a verbatim copy. Text needs 4.5:1; large text (24px, or 18.66px bold) and non-text marks (control borders, icons, focus rings) need 3:1 (the resting control edge is the one knowing exception). All ratios are computed, not estimated.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `surface` | #ffffff | Cards, sheets, inputs, nav, header, map controls | ground |
| `surface-muted` | #f5f5f5 | Page background, disabled fills, unavailable states, skeletons, photo placeholder | ground |
| `surface-sunken` | #ebebeb | Segmented track, slide-switch off track, empty-state circle, leading circle of a search row, photo placeholder on the spot detail, the owner's listing card and the profile photo | decorative |
| `surface-search` | #f1f3f4 | The flat search field on Hľadanie adresy, nothing else | ground |
| `border` | #e5e5e5 | 1px dividers, card outlines, chart separators and baseline | 1.26 on surface (never a control edge) |
| `border-strong` | #767676 | Dashed photo slot, placeholder glyphs, the off track of the settings switch, unselected values of the time wheel | 4.54 on surface, 4.17 on surface-muted |
| `border-control` | #d4d4d4 | Resting edge (1px) of inputs, chips, capsules, option tiles and floating map controls, always with `shadow-card` | 1.48 on surface (deliberate exception, see Elevation and focus) |
| `border-selected` | #8f8f8f | The 2px edge of a focused field or a selected option | 3.23 on surface, 2.97 on surface-muted |
| `avatar-placeholder` | #c4c4c4 | Disc of the avatar placeholder in the bottom navigation, until a photo exists | decorative |
| `ink` | #171717 | Primary text, icons, amounts; fills the "Majiteľ" chip and the offline banner | 17.93 on surface, 16.44 on surface-muted |
| `ink-muted` | #404040 | Every secondary text: addresses, captions, status labels, chart labels, placeholders, inactive icons outside the bottom navigation | 10.37 on surface, 9.51 on surface-muted |
| `ink-subtle` | #8a8a8a | Disabled text and non-essential hints only | 3.45 on surface (never essential text) |
| `ink-soft` | #737373 | Inactive tab label, secondary figure beside a title (day numbers in História, units, counters), caption on a photo-less row | 4.74 on surface, 4.35 on surface-muted (large text only on the page grey) |
| `ink-placeholder` | #a3a3a3 | Placeholder text, the dashed edge of an empty photo slot, glyphs of an empty state; never essential text | 2.52 on surface (never essential) |
| `ink-nav` | #000000 | Icons and labels of the bottom navigation, nothing else | 21.00 on surface |
| `on-ink` | #ffffff | Text and icons on an `ink` fill | 17.93 on ink |
| `accent-tint` | #fff4ee | Fill of the selected type tile and of the price recommendation in Pridať miesto, always together with a 2px or 1.5px `accent` edge; nowhere else | decorative |
| `accent` | #ff4d00 | The one orange; see the rule below | 3.33 with white; 5.39 with `ink`; 3.33 on surface, 3.05 on surface-muted |
| `on-accent` | #ffffff | Text and marks on `accent` | 3.33 on accent |
| `success` | #16a34a | Active listing, payment confirmed, Stripe connected | 3.30 on surface; 3.15 on success-surface |
| `success-surface` | #f0fdf4 | Success badge background | ink 17.13 on it |
| `success-on-dark` | #22c55e | The status dot on a photo badge and a success mark on an `ink` surface | 8.1 on ink |
| `on-success` | #ffffff | Text or icon on a `success` fill (19px/700 or icons only) | 3.30 on success |
| `danger` | #dc2626 | Error, destructive action, unfinished verification | 4.83 on surface, 4.43 on surface-muted, 4.41 on danger-surface |
| `danger-surface` | #fef2f2 | Error badge background | ink 16.39 on it |
| `on-danger` | #ffffff | Text or icon on a `danger` fill | 4.83 on danger |
| `ink-on-dark` | #a3a3a3 | Secondary text on an `ink` surface (ticket, payment card) | 7.5 on ink |
| `line-on-dark` | #333333 | Dividers and the empty part of the ring on an `ink` surface | decorative |
| `perforation-on-dark` | #525252 | The dashed tear line of a ticket | decorative |
| `chip-on-photo` | rgba(23,23,23,0.72) | Price pill and round buttons on a photo | n/a |
| `photo-fade` | linear-gradient(rgba(0,0,0,0.55) to rgba(0,0,0,0.88)) | Bottom third of a full-bleed photo that carries white text; 0 to 0.70 on a 208px photo card | n/a |
| `map-user-halo` | rgba(23,23,23,0.12) | Halo behind the user-position dot | map layer |
| `map-pin-ground` | rgba(23,23,23,0.14) | Ground mark under the booked pin | map layer |
| `map-base` | #edf0df | Base fill of the map placeholder and of the map screens while tiles load | map layer |
| `pred-easy` | rgba(22,163,74,0.38) | Prediction: easy to park | map layer |
| `pred-mid` | rgba(234,179,8,0.42) | Prediction: moderate | map layer |
| `pred-hard` | rgba(220,24,24,0.58) | Prediction: hard to park | map layer |
| `scrim` | rgba(23,23,23,0.40) | Behind an open sheet | n/a |
| `on-photo-muted` | rgba(255,255,255,0.78) | Secondary line on a photo (the district on the spot sheet) | n/a |
| `handle-on-photo` | rgba(255,255,255,0.70) | The drag handle lying over a photo (spot sheet) | n/a |

### The orange rule

There is exactly one orange and no darker or lighter variant: no second tint. A pressed control is darkened by a brightness filter, which is not another color. The only derived values are the same orange with alpha, used under the line of the income chart on Prehľad. A translucent orange anywhere else, including a tinted card, outline or badge, is not allowed. The one other derived value is `accent-tint` (#fff4ee), the pale fill allowed in exactly the three places of the Pridať miesto wizard named in the next paragraph.

**Orange fills** the primary (commit) button, the selected chip and segment, the checked checkbox, the Predikcia pill when on, the mode slide switch when on, the spot pins on the map (orange teardrop with a white "P"), the booked pin, the elapsed segments of a progress bar and of the wizard in Pridať miesto (4px segments), the round "Navigovať" button on the active ticket, the day bars of the income chart and the unread dot (9px on the bell, 8px in the notification list); it colors the active nav icon with its indicator bar (for Profil, the ring around the avatar), the 3px underline of the active tab in Rezervácie, the line, area and end dot of the overview chart, the outline, ring and dot of the chosen appearance in Vzhľad, and the text caret with its drop handle. That list is complete: anything not on it is not orange.

**Orange is never** a border of any control (focused and selected included; the one exception is the chosen appearance in Vzhľad), a header, a solid card or panel, body text, or a second filled button on one screen. The exception, decided 19. 12. 2026 from the mockup, is the Pridať miesto wizard, where a selection is orange: the selected type tile (2px `accent` edge on `accent-tint`), the selected radio (`accent` ring and 10px `accent` dot) and the price recommendation (1.5px `accent` edge on `accent-tint`). Everywhere else a selection is the 2px `border-selected` edge and never orange. It is never a text color on white or grey at any size (a day name such as "Zajtra" is `ink`), and never an icon colour under 24px. The selected state of a radio, a tile or a row is always the 2px `ink` edge or ring, never orange.

**A small orange mark on grey** gets a `surface` block or a white ring behind it, because orange on the page grey is 3.05:1, barely over the bar; the chart's end dot carries that ring. The booked pin is exempt: at 60px it is far above the size where the bar is a concern, so it sits on the map with no ring and only its ground mark.

**Text on orange is white.** At `button` size (19px/700) that is 3.33:1 and clears the large-bold bar. Below it, the label of a selected control — selected segment, selected chip, Predikcia on, slide switch on — is white at 15px/600 or 14px/600, which is 3.33:1 against a 4.5:1 requirement, a knowing exception (Open question 11). Nothing smaller than 14px and nothing lighter than 600 ever sits on orange. White marks that are not text, such as the `Check` inside a checked checkbox, are allowed on orange at 3:1.

### The other colors

**Three text greys, each with a job.** `ink` is primary text. `ink-muted` (#404040) is every ordinary secondary text. `ink-soft` (#737373) is only the quiet layer: inactive tab labels, day numbers in História, a figure that sits beside a title, units. `ink-placeholder` (#a3a3a3) is placeholder text and empty-state glyphs, never anything the user must read; on an `ink` surface the same value is `ink-on-dark`. There is no fourth text grey: #525252, #767676 and #8a8a8a are not used for text (`ink-subtle` stays for disabled text). `border-strong` is for dashed slots and switch tracks, never a text color.

**Green and red are functional, not brand.** They always come with a Fluent icon and a word. White on a solid fill is allowed (red 4.83:1; green 3.30:1, which passes only as large bold text), so a solid green or red fill carries only a `button`-size label or an icon. On a tint the word is `ink` and the color lives in the tint and the icon; small text is never green or red. Red text is allowed on `surface` only. They never fill a primary action except the final confirm of a destructive sheet. There is no warning color: an attention banner is `ink` with a text action, and a time overrun is a `danger` case.

**Black** is text, icons and amounts, plus two fills: the "Majiteľ" chip and the offline banner. Never a button fill.

**Disabled** is a `surface-muted` fill with `ink-subtle` text and no pressed state.

### Card gradients

The cards of Moje vozidlá and Platobné karty carry a 135° gradient from the first to the second colour. White text on the lightest stop has at least 4.5:1 on every one (teal 5.47 and emerald 5.48 are the lowest). The colour is chosen once when an item is added (a random one that no item in the list has yet, any of the ten when all are used) and is stored with the item as its key, so it never changes. `card-black` and `card-charcoal` are the two payment cards drawn in the mockup (Visa 4242, Mastercard 8817); they are not in the random pool. `card-sheen` is the pale circle in the corner of a payment card. The chip on a payment card reuses `border` to `ink-on-dark` and is only close to the drawn colours.

| Key | From | To |
|---|---|---|
| `indigo` | #3730a3 | #1e1b4b |
| `teal` | #0f766e | #134e4a |
| `forest` | #166534 | #052e16 |
| `burgundy` | #9f1239 | #4c0519 |
| `ocean` | #0369a1 | #082f49 |
| `plum` | #7e22ce | #3b0764 |
| `slate` | #475569 | #0f172a |
| `umber` | #92400e | #451a03 |
| `emerald` | #047857 | #022c22 |
| `magenta` | #a21caf | #4a044e |
| `card-black` | #2a2a2a | #0a0a0a |
| `card-charcoal` | #404040 | #262626 |
| `card-sheen` | rgba(255,255,255,0.06) | (a flat fill) |

## Typography

One self-hosted family, **Inter**, with the `latin-ext` subset so `ľ š č ť ž ô ä` render. Weights 500, 600, 700, 800; the UI is deliberately heavy, body text is never lighter than 500 and Inter 400 is not loaded. Weight 800 is used for titles of main screens, hero figures, names on photos, the bottom navigation and the entry code; everything else stays at 700 or below. A second family for numerals was tried three times (Geist, Poppins, Helvetica Neue) and dropped each time: amounts looked pasted in. Changing the family later is one `--font-sans` token. `font-display: swap`, self-hosted woff2 for the Capacitor wrapper.

| Style | Size / line | Weight | Usage |
|---|---|---|---|
| `title-login` | 40 / 46 | 800 | The product name on Prihlásenie; letter-spacing -0.03em |
| `display` | 30 / 36 | 800 | Onboarding headline |
| `title-lg` | 26 / 32 | 700 | Title of a detail, form or list screen; letter-spacing -0.01em |
| `title-main` | 32 / 38 | 800 | Title of a main screen (Rezervácie, Prehľad, Moje miesta, Profil); letter-spacing -0.025em |
| `title-wizard` | 28 / 34 | 800 | Step heading of Pridať miesto; letter-spacing -0.02em |
| `title` | 22 / 28 | 800 | Sheet title and the title over a full-bleed photo (confirmation, summary); letter-spacing -0.01em |
| `heading` | 18 / 24 | 700 | Section heading, spot name, card title |
| `subhead` | 16 / 22 | 600 | Small section lead, emphasized label |
| `body` | 16 / 24 | 500 | Default text, list-row title, input value |
| `body-strong` | 16 / 24 | 600 | Inline emphasis, address on the booking card |
| `body-sm` | 14 / 20 | 500 | Address, distance, time range, unit suffix beside a price |
| `label` | 14 / 20 | 600 | Field label, chip, the Predikcia pill |
| `button` | 19 / 24 | 700 | Primary button label |
| `button-sm` | 15 / 20 | 600 | Text button label |
| `segment` | 15 / 20 | 600 | Segmented-control label, slide-switch label |
| `label-sm` | 13 / 16 | 600 | Status label on a card, `€` beside a card amount (700 on the active card) |
| `micro` | 11 / 14 | 700 | Uppercase tag on a ticket or a card ("KÓD", "PRÍJEM DNES"), letter-spacing .12em. The only uppercase and the only size under 12 (Open question 26) |
| `caption` | 12 / 16 | 600 | Badge, chart label, map attribution, helper. Smallest type; weight 500 on a chart axis |
| `nav` | 12 / 16 | 800 | Label of the bottom navigation, nothing else |
| `plate` | 16 / 22 | 700 | Licence plate, letter-spacing .04em (14 / 20 on a compact row) |
| `num-photo` | 20 / 26 | 800 | Spot name or address on a photo card; letter-spacing -0.01em |
| `num-hero` | 44 / 46 | 800 | The one big figure of a screen: remaining time on the active ticket, price in the Pridať miesto stepper, income for today (40 / 44); letter-spacing -0.03em |
| `num-hero-unit` | 22 / 28 | 600 | The `€` beside `num-hero` |
| `num-xl` | 34 / 38 | 700 | Large stat |
| `num-lg` | 26 / 30 | 700 | Price on a detail (30 / 34 / 800), price on a spot sheet (28 / 32 / 800), the amount in a sticky payment bar, the entry code of a reservation (30 / 36 / 800, tracking .32em on the ticket, .12em in the code pill, `.tnum`) |
| `num-sheet` | 28 / 32 | 800 | Price on the spot sheet |
| `num-md` | 20 / 24 | 700 | Price of a spot on a card or row |
| `num-card` | 18 / 24 | 700 | Amount paid, on a reservation card |
| `num-total` | 18 / 24 | 600 | Week and month totals |
| `num-sm` | 15 / 20 | 700 | Price on the compact map card |

Inputs stay at 16px to stop iOS zoom. The page itself never zooms (no pinch, no double tap: viewport meta in `index.html` plus `touch-action` in `index.css`); only the map and the photo crop have their own pinch. Every amount of money uses a `num-*` style and never a smaller or lighter one. A price is the numeral plus its unit in `body-sm` (`0,80` in `num-md`, `€ / hod` in `body-sm`); a paid amount is `num-card` with its `€` in `label-sm`. Numerals are proportional by default so a decimal comma keeps its spacing; add `.tnum` only to amounts right-aligned in a list and to a clock. Sentence case everywhere; no italics; uppercase only in `micro`; no letter-spacing changes beyond the styles that name one and the map's area labels (`caption`, uppercase, wide tracking, grey, map layer only). The UI respects the device text-size setting: sizes scale with it and blocks grow to fit, so larger system text reflows instead of clipping.

## Spacing, radius and photos

Tailwind's default 4px scale: `p-4` is 16px, `h-14` is 56px, `gap-6` is 24px. Two custom tokens only: `touch` 44px and `gutter` 16px. Screen gutter `gutter`; section gap `gap-6`; item gap `gap-3`; heading to content `gap-2`; card padding `p-4`, `p-3` on the compact map card, `p-3.5` on the overview card. The spacing scale is not reset, so an off-step value still compiles and is caught in review, not by the build.

Radius: `radius-xs` 8 (badges), `radius-sm` 12 (thumbnails and photos inside a padded card, time fields, the time wheel band), `radius-md` 16 (card photos, inputs, popover menus, the filter and locate buttons, time grid cells, the code pill), `radius-lg` 20 (cards, grouped lists, sheet top, detail photos), `radius-photo` 26 (ticket, photo-first cards, the booking card on the map is 24), `radius-xl` 28 (overview card, large sheets, option rows in Pridať miesto), `radius-full` 9999 (every pill and round button). Inputs inside a white form card keep `radius-md` (concentric rule below).

**Nested corners are concentric.** When an element sits in the corner of a rounded parent, the gap between the two curves must be even, so its radius is not a free choice. Let `d` be the distance between the parent's outer edge and the element: border plus padding. The element's radius is `max(R − d, R/2)`, where `R` is the parent's radius, and as `d` grows past `R/2` it eases back toward the element's own radius, reaching it fully at `d = 2R`. A 1px border counts in `d`. In practice, in a `radius-lg` (20) card with `p-3` or `p-4`, a thumbnail or photo that touches a corner of the content area uses `radius-sm` (12), not `radius-md`. This applies only to corner-adjacent elements; badges, icons, text and pills in the middle of a card keep their own radius, and a photo that is flush with the card's edge is clipped by the card and rounds with it.

Photos are rounded rectangles at fixed ratios, never circles; the only circle is the profile photo (avatar). Listing card: full card width at about 2:1 (358 x 180 on a 390 px screen), flush with the card's top edge so the card's corners round over it. Map spot card: 16:9 at `radius-md`, or at `radius-sm` when it sits in a padded card (see Nested corners). Detail swiper: about 4:3 (358 x 260 on a 390 px screen) at `radius-md`, inset by `gutter`, with a small `surface` dots indicator at the bottom centre. Where a **photo exists**, it is drawn as a block of the same size with a centered `Image` in `border-strong`: 24 on a compact map card, 32 on a listing card, a sheet or a detail photo. The block is `surface-muted` on the map (compact card and spot sheet) and `surface-sunken` on the spot detail and the owner's listing card, as the frames show. The block stands in for the real photo in a mockup, and on a customer screen it is also what a spot without a photo shows, because the customer has no way to add one. A slot where **no photo has been added yet** is the same block with a 1.5px dashed `border-strong` edge and a centered `Camera` 24 in `border-strong`, which reads as "add a photo"; it belongs to the owner's own forms and never to a screen the customer sees. `Car` is never a photo placeholder.

## Elevation and focus

Elevation is one soft shadow family, applied sparingly. Surfaces are still separated first by a 1px `border` and by whitespace; the shadow is added on top of the border, never instead of it.

- **Card shadow** `shadow-card` (`0 1px 2px` at 6 % black plus `0 4px 12px` at 5 %): cards and tappable cards (reservations, notifications, vehicles, payment methods, listings), grouped lists, the income card, form-like surfaces, popup menus, the prediction legend, the booking card over the map, the nearest-spot cards, the swiper dots, and every control that has a `border-control` edge (inputs, chips, time capsules, option tiles, the search field, the filter, locate and Predikcia controls).
- **Map shadow** `shadow-map` (`0 1px 3px` at 12 % black plus `0 4px 12px` at 10 %): about twice as strong as `shadow-card`, because the card shadow disappears against the map; a stronger value looked too heavy and formed a dark halo. Only for elements floating over the map: the search pill, the Predikcia pill, the locate button, the map type button, the nearest-spot cards, the booking card after payment and the prediction legend. Every other screen keeps `shadow-card`.
- **Sheet shadow** `shadow-sheet`: the same two layers mirrored upward (`0 -1px 2px`, `0 -4px 12px`) on every bottom sheet, together with its `scrim`. The sheet's top radius is `radius-lg` (20) everywhere, without exception.
- **Popover shadow** `shadow-popover` (`0 2px 6px` at 10 % plus `0 12px 32px` at 18 %): the row menu opened from a ⋮ button, nothing else. **Ticket shadow:** the active ticket uses a `drop-shadow(0 6px 16px rgba(0,0,0,.18))` filter, because a plain box-shadow would also fill the notches.
- **Slide switch:** the thumb carries `shadow-switch-thumb` (`0 1px 3px` at 10 % plus `0 3px 8px` at 8 %); the *on* track (orange) carries `shadow-switch-on` (`0 2px 4px` at 18 % plus `0 8px 18px` at 16 %). The *off* track (`surface-sunken`) carries `shadow-card`: the one deliberate exception to "no shadow on a track", because it is a tactile control and not a segmented track.
- **Never a shadow:** below the primary, text and destructive buttons, the orange selected segment and selected chip, the segmented track, badges, locked and disabled fields, the bottom navigation and the header, the booked pin, and anything on the map layer itself. The spot pins are the exception: they carry the soft pin shadow (`drop-shadow-pin`, a filter on the drawing, `0 1px 1.5px` at 12 % plus `0 4px 6px` at 10 %). Controls and cards floating *over* the map are not part of that layer and use `shadow-map`.

Other non-flat things: the map pins and the user-position halo, the booked pin's ground mark, the prediction layer, the sheet scrim and one gradient family, `photo-fade`, which exists only to make white text readable on a photo (spot sheet, detail, summary, photo-first cards). No other gradient, no blur, no glass, no neumorphism. The cards of Moje vozidlá and Platobné karty are the gradient surfaces (see Card gradients).

**Control edges.** At rest a control has a 1px `border-control` edge (the floating map controls, that is the search field, the Predikcia pill and the locate button, use the lighter `border` instead), a `surface` fill and `shadow-card`. At 1.48:1 the edge alone does not clear the 3:1 bar for control boundaries; the team accepts this for the lighter look, and the label, value or icon inside and the shadow carry the control. Do not make resting edges lighter than this.

**Selected and focused** look the same: a 2px `border-selected` edge, never orange and never black. In a text field it is drawn as the 1px edge in `border-selected` plus a 1px solid shadow of the same colour (`0 0 0 1px`) in front of `shadow-card`, so the content does not move. The error state stays a 1.5px `danger` edge.

The product is used on phones only. Text fields (input, text area, search field) show focus **only** with the 2px `border-selected` edge: browsers match `:focus-visible` on a tapped text field, so the ink outline is removed there and nowhere else. Every other control keeps a 2px solid `ink` outline at a 2px offset on `:focus-visible` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`), never bare `focus:` and never `ring`. Primary, text and destructive buttons have no resting border or ring of any kind.

**Caret and handle.** The text caret is `accent`. When the cursor is placed inside existing text, the drag handle under it is an `accent` drop. In the Capacitor build the handle colour comes from the Android theme (`colorControlActivated` / `colorAccent`), not from CSS.

## Motion

Motion tells the user where something came from and never makes them wait. Everything that pops up animates in; only a sheet also animates out. Entrances decelerate (`ease-out`), exits accelerate (`ease-in`) and are shorter than the entrance. Animate only `opacity` and `transform`; the exceptions are the height of a card stack, the colour of the arrow in the slide switch, and the `left` and `top` with which the dot and the amount label of the income chart glide. Under `prefers-reduced-motion: reduce` nothing moves: things appear and disappear at once (every class is `motion-safe:`, and the sheet skips its travel).

| What | Motion |
|---|---|
| Bottom sheet (spot sheet, filter sheet, map type sheet) | Slides up from the bottom edge in 220ms; the `scrim` fades in with it. Closing (X, scrim tap, drag, Escape, "Použiť") slides it down in 160ms before it is removed; after a drag it continues from where the finger let go |
| Address search screen | Fades in while rising 8px, 150ms (`fade-up`) |
| Message block, inline error block | Fades in while dropping 4px, 150ms (`pop-in`) |
| Recommended-spot row | Fades in while rising 12px, 200ms (`row-in`), only the first time it appears on the map screen. When a sheet closes the row is back at once, fully visible and tappable, while the sheet is still sliding out |
| Income chart, dot and amount label | Glide to the chosen day in 150ms `ease-out`; the label fades in and out. With reduced motion they jump |
| Recommended-spot cards | Move one card per swipe with a 200ms ease-out transition |
| Screen opened on top of another (spot detail, Upraviť profil, Notifikácie) | Fades in while rising 8px, 150ms (`fade-up`), the same as the address search screen; no exit animation |
| Slide switch, thumb | Follows the finger 1:1 with no transition up to 70% of the travel; past that it resists (moves 60% as far as the finger) and grows to 110% in 120ms while the finger is past that point. On release, after a drag or a flick, it continues from where the finger let go: both when it commits and when it snaps back, it travels in 300ms with a light spring (`cubic-bezier(0.34,1.25,0.64,1)`, a small overshoot). The mode changes at once on release, the thumb finishes its move while the new screen is already there |
| Slide switch, arrow | One `CaretRight` in the thumb turns with the thumb's position, 0° at the left, 90° in the middle, 180° at the right, and mixes its colour the same way from `ink-muted` to `accent`. During a drag it follows the finger with no transition, both ways; after the release it finishes together with the thumb (300ms, the same spring). With reduced motion it goes straight to its final direction and colour |
| Slide switch, track and labels | The orange track is an overlay that fades by `opacity` only (300ms `ease-out` after the release, no spring); the two labels crossfade with it. Nothing but `transform` and `opacity` animates here |
| New screen after a mode switch | No animation. The mode and the screen change at once when the thumb is released; the thumb is still finishing its move to the far side and stays there (the switch stays mounted across the change). The screen is replaced in a single frame, so no frame shows faded, empty or old content. Only what differs between the modes changes (badge, menu items, bottom-navigation tabs, switch label and colour). Changing a bottom tab and the Aktuálne / História / Uložené tabs also change content immediately |
| Spot pins | Fade in by `opacity` only, 200ms (`pin-in`), once the tiles are on screen |
| Card stack (Dnešné nadchádzajúce, Nadchádzajúce, the vehicle choice) | Opens and closes in 300ms `ease-out`: the cards move by `transform` and the height of the stack follows. All three use the same sizes: cards 84px with `radius-lg`, 1px `border` and `shadow-card`, 8px apart when open; closed, at most 2 peek out by 10px, each level scaled down by 0.05; a 36px round `surface-sunken` chevron |
| Skeleton | The 1.2s pulse (Screen patterns and states) |

The sheet uses transitions on its own state (it must be interruptible by a drag); the other entrances are one-shot keyframes defined in the `@theme` block. Nothing animates on a tap of a primary action beyond the pressed scale, and nothing celebrates a result.

## Tailwind theme

Tailwind CSS 4 with the Vite plugin; there is no `tailwind.config.js`. This block is the whole of `src/index.css`. Its values are a verbatim copy of the tables above: when one changes, change both in the same commit. Every group starts with `--xxx-*: initial`, which empties Tailwind's own palette, text sizes, radii and shadows (the four shadows above are the only ones that exist), so an off-system class such as `bg-gray-100`, `text-sm`, `rounded-xl` or `shadow-md` produces no CSS and shows up in review as an unstyled element.

```css
@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-surface: #ffffff;
  --color-surface-muted: #f5f5f5;
  --color-surface-sunken: #ebebeb;
  --color-surface-search: #f1f3f4;
  --color-border: #e5e5e5;
  --color-border-strong: #767676;
  --color-border-control: #d4d4d4;
  --color-border-selected: #8f8f8f;
  --color-avatar-placeholder: #c4c4c4;
  --color-ink: #171717;
  --color-ink-muted: #404040;
  --color-ink-subtle: #8a8a8a;
  --color-ink-soft: #737373;
  --color-ink-placeholder: #a3a3a3;
  --color-ink-nav: #000000;
  --color-on-ink: #ffffff;
  --color-accent-tint: #fff4ee;
  --color-accent: #ff4d00;
  --color-on-accent: #ffffff;
  --color-success: #16a34a;
  --color-success-surface: #f0fdf4;
  --color-success-on-dark: #22c55e;
  --color-on-success: #ffffff;
  --color-danger: #dc2626;
  --color-danger-surface: #fef2f2;
  --color-on-danger: #ffffff;
  --color-ink-on-dark: #a3a3a3;
  --color-line-on-dark: #333333;
  --color-perforation-on-dark: #525252;
  --color-chip-on-photo: rgba(23, 23, 23, 0.72);
  --color-map-user-halo: rgba(23, 23, 23, 0.12);
  --color-map-pin-ground: rgba(23, 23, 23, 0.14);
  /* Only the two previews in the "Typ mapy" sheet. */
  --color-preview-shade: #171717;
  --color-preview-street: #c9d0d6;
  --color-preview-ground: #f1f2e6;
  --color-preview-park: #c4e3a2;
  --color-preview-water: #9fd0e6;
  --color-preview-building: #d9d6cb;
  --color-preview-asphalt: #85888a;
  --color-preview-grass: #7b9161;
  --color-preview-meadow: #6d8a52;
  --color-preview-path: #c6b894;
  --color-preview-pond: #47717c;
  --color-preview-tile-light: #c07a5e;
  --color-preview-tile-dark: #9f5f48;
  --color-preview-slate-light: #a9a59b;
  --color-preview-slate-dark: #8f8b82;
  --color-preview-tree: #4d6b3c;
  --color-preview-tree-light: #64864d;
  /* Only the three drawings on Vzhľad (appearance). */
  --color-preview-light-ground: #f5f2e9;
  --color-preview-light-park: #c7e5a5;
  --color-preview-light-street: #ffffff;
  --color-preview-light-road: #cdd2d5;
  --color-preview-light-card: #ffffff;
  --color-preview-light-edge: #e3e3e3;
  --color-preview-light-photo: #dfe1e3;
  --color-preview-light-line: #404040;
  --color-preview-light-subline: #b8b8b8;
  --color-preview-dark-ground: #1e2125;
  --color-preview-dark-park: #25382a;
  --color-preview-dark-street: #3d4248;
  --color-preview-dark-road: #565d65;
  --color-preview-dark-card: #2d3136;
  --color-preview-dark-edge: #3a3f45;
  --color-preview-dark-photo: #4a5058;
  --color-preview-dark-line: #dedede;
  --color-preview-dark-subline: #7b8087;
  --color-map-base: #edf0df;
  --color-pred-easy: rgba(22, 163, 74, 0.38);
  --color-pred-mid: rgba(234, 179, 8, 0.42);
  --color-pred-hard: rgba(220, 24, 24, 0.58);
  --color-scrim: rgba(23, 23, 23, 0.40);
  --color-on-photo-muted: rgba(255, 255, 255, 0.78);
  --color-handle-on-photo: rgba(255, 255, 255, 0.70);
  /* Card backgrounds of Moje vozidlá and Platobné karty (2.0 mockup, sections 8 and 9): from / to of a 135deg gradient.
     White text on the lightest stop has a contrast of at least 5.4 (see lib/cardGradient.js). */
  --color-card-indigo-from: #3730a3;
  --color-card-indigo-to: #1e1b4b;
  --color-card-teal-from: #0f766e;
  --color-card-teal-to: #134e4a;
  --color-card-forest-from: #166534;
  --color-card-forest-to: #052e16;
  --color-card-burgundy-from: #9f1239;
  --color-card-burgundy-to: #4c0519;
  --color-card-ocean-from: #0369a1;
  --color-card-ocean-to: #082f49;
  --color-card-plum-from: #7e22ce;
  --color-card-plum-to: #3b0764;
  --color-card-slate-from: #475569;
  --color-card-slate-to: #0f172a;
  --color-card-umber-from: #92400e;
  --color-card-umber-to: #451a03;
  --color-card-emerald-from: #047857;
  --color-card-emerald-to: #022c22;
  --color-card-magenta-from: #a21caf;
  --color-card-magenta-to: #4a044e;
  /* The two payment cards of the mockup keep their drawn colours: Visa 4242 (black) and Mastercard 8817 (charcoal). */
  --color-card-black-from: #2a2a2a;
  --color-card-black-to: #0a0a0a;
  --color-card-charcoal-from: #404040;
  --color-card-charcoal-to: #262626;
  /* The pale circle in the corner of a payment card. */
  --color-card-sheen: rgba(255, 255, 255, 0.06);

  --text-*: initial;
  --text-title-login: 40px; /* the product name on Prihlásenie */
  --text-title-login--line-height: 46px;
  --text-title-login--font-weight: 800;
  --text-display: 30px;   --text-display--line-height: 36px;   --text-display--font-weight: 800;
  --text-title-lg: 26px;  --text-title-lg--line-height: 32px;  --text-title-lg--font-weight: 700;
  --text-title-main: 32px; --text-title-main--line-height: 38px; --text-title-main--font-weight: 800;
  --text-title-wizard: 28px; --text-title-wizard--line-height: 34px; --text-title-wizard--font-weight: 800;
  --text-title: 22px;     --text-title--line-height: 28px;     --text-title--font-weight: 800;
  --text-heading: 18px;   --text-heading--line-height: 24px;   --text-heading--font-weight: 700;
  --text-subhead: 16px;   --text-subhead--line-height: 22px;   --text-subhead--font-weight: 600;
  --text-body: 16px;      --text-body--line-height: 24px;      --text-body--font-weight: 500;
  --text-body-strong: 16px; --text-body-strong--line-height: 24px; --text-body-strong--font-weight: 600;
  --text-body-sm: 14px;   --text-body-sm--line-height: 20px;   --text-body-sm--font-weight: 500;
  --text-label: 14px;     --text-label--line-height: 20px;     --text-label--font-weight: 600;
  --text-button: 19px;    --text-button--line-height: 24px;    --text-button--font-weight: 700;
  --text-button-sm: 15px; --text-button-sm--line-height: 20px; --text-button-sm--font-weight: 600;
  --text-segment: 15px;   --text-segment--line-height: 20px;   --text-segment--font-weight: 600;
  --text-label-sm: 13px;  --text-label-sm--line-height: 16px;  --text-label-sm--font-weight: 600;
  --text-caption: 12px;   --text-caption--line-height: 16px;   --text-caption--font-weight: 600;
  --text-nav: 12px;       --text-nav--line-height: 16px;       --text-nav--font-weight: 800;
  --text-micro: 11px;     --text-micro--line-height: 14px;     --text-micro--font-weight: 700;
  --text-plate: 16px;     --text-plate--line-height: 22px;     --text-plate--font-weight: 700;
  --text-num-photo: 20px; --text-num-photo--line-height: 26px; --text-num-photo--font-weight: 800;
  --text-wheel: 20px;     --text-wheel--line-height: 24px;     --text-wheel--font-weight: 500;
  --text-num-hero: 44px;  --text-num-hero--line-height: 46px;  --text-num-hero--font-weight: 800;
  --text-num-hero-unit: 22px; --text-num-hero-unit--line-height: 28px; --text-num-hero-unit--font-weight: 600;
  --text-num-xl: 34px;    --text-num-xl--line-height: 38px;    --text-num-xl--font-weight: 700;
  --text-num-lg: 26px;    --text-num-lg--line-height: 30px;    --text-num-lg--font-weight: 700;
  --text-num-sheet: 28px;  --text-num-sheet--line-height: 32px;  --text-num-sheet--font-weight: 800;
  --text-num-md: 20px;    --text-num-md--line-height: 24px;    --text-num-md--font-weight: 700;
  --text-num-card: 18px;  --text-num-card--line-height: 24px;  --text-num-card--font-weight: 700;
  --text-num-total: 18px; --text-num-total--line-height: 24px; --text-num-total--font-weight: 600;
  --text-num-sm: 15px;    --text-num-sm--line-height: 20px;    --text-num-sm--font-weight: 700;

  --radius-*: initial;
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-preview: 18px; /* the previews of the "Typ mapy" sheet */
  --radius-lg: 20px;
  --radius-photo: 26px;
  --radius-xl: 28px;
  --radius-full: 9999px;

  --shadow-*: initial;
  --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.05);
  --shadow-sheet: 0 -1px 2px rgba(0, 0, 0, 0.06), 0 -4px 12px rgba(0, 0, 0, 0.05);
  --shadow-popover: 0 2px 6px rgba(0, 0, 0, 0.10), 0 12px 32px rgba(0, 0, 0, 0.18);
  --shadow-map: 0 1px 3px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.10);
  --shadow-switch-thumb: 0 1px 3px rgba(0, 0, 0, 0.10), 0 3px 8px rgba(0, 0, 0, 0.08);
  --shadow-switch-on: 0 2px 4px rgba(0, 0, 0, 0.18), 0 8px 18px rgba(0, 0, 0, 0.16);
  --drop-shadow-pin: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.12)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.10));

  --font-*: initial;
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  --spacing-touch: 44px;
  --spacing-gutter: 16px;
  --spacing-safe-top: env(safe-area-inset-top);
  --spacing-safe-bottom: env(safe-area-inset-bottom);
  /* Top of the floating search pill on Mapa: 16px below the safe area (0 in a desktop browser). */
  --spacing-map-top: calc(env(safe-area-inset-top) + 16px);

  --animate-skeleton: skeleton 1.2s ease-in-out infinite;
  /* Motion (design.md, Motion): short entrances for things that pop up. Sheets use transitions in BottomSheet. */
  --animate-fade-up: fade-up 150ms ease-out;
  --animate-pop-in: pop-in 150ms ease-out;
  --animate-row-in: row-in 200ms ease-out;
  --animate-pin-in: pin-in 200ms ease-out;
  @keyframes fade-up {
    from { opacity: 0; transform: translateY(8px); }
  }
  @keyframes pop-in {
    from { opacity: 0; transform: translateY(-4px); }
  }
  @keyframes row-in {
    from { opacity: 0; transform: translateY(12px); }
  }
  @keyframes pin-in {
    from { opacity: 0; }
  }
  @keyframes skeleton {
    50% { opacity: 0.5; }
  }
}

/* The `photo-fade` gradient as one utility (spot sheet photo). */
@utility bg-photo-fade {
  background-image: linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0) 22%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.55) 70%, rgba(0, 0, 0, 0.88) 100%);
}

@utility bg-card-indigo {
  background-image: linear-gradient(135deg, var(--color-card-indigo-from), var(--color-card-indigo-to));
}
@utility bg-card-teal {
  background-image: linear-gradient(135deg, var(--color-card-teal-from), var(--color-card-teal-to));
}
@utility bg-card-forest {
  background-image: linear-gradient(135deg, var(--color-card-forest-from), var(--color-card-forest-to));
}
@utility bg-card-burgundy {
  background-image: linear-gradient(135deg, var(--color-card-burgundy-from), var(--color-card-burgundy-to));
}
@utility bg-card-ocean {
  background-image: linear-gradient(135deg, var(--color-card-ocean-from), var(--color-card-ocean-to));
}
@utility bg-card-plum {
  background-image: linear-gradient(135deg, var(--color-card-plum-from), var(--color-card-plum-to));
}
@utility bg-card-slate {
  background-image: linear-gradient(135deg, var(--color-card-slate-from), var(--color-card-slate-to));
}
@utility bg-card-umber {
  background-image: linear-gradient(135deg, var(--color-card-umber-from), var(--color-card-umber-to));
}
@utility bg-card-emerald {
  background-image: linear-gradient(135deg, var(--color-card-emerald-from), var(--color-card-emerald-to));
}
@utility bg-card-magenta {
  background-image: linear-gradient(135deg, var(--color-card-magenta-from), var(--color-card-magenta-to));
}

@utility bg-card-black {
  background-image: linear-gradient(135deg, var(--color-card-black-from), var(--color-card-black-to));
}
@utility bg-card-charcoal {
  background-image: linear-gradient(135deg, var(--color-card-charcoal-from), var(--color-card-charcoal-to));
}
/* The fade over the photo of a ticket; it ends in solid ink, so the photo meets the dark body without an edge. */
@utility bg-photo-fade-ticket {
  background-image: linear-gradient(180deg, transparent 58%, color-mix(in srgb, var(--color-ink) 38%, transparent) 78%, var(--color-ink) 100%);
}

/* The tear lines of tickets and stubs. A CSS border cannot set the dash length, so it is a repeated tile with the dash centred
   (20 % to 80 %); `round` resizes the tile so only whole dashes fit. */
@utility bg-perforation-dark {
  background-image: linear-gradient(90deg, transparent 20%, var(--color-perforation-on-dark) 20% 80%, transparent 80%);
  background-size: 30px 100%;
  background-repeat: round no-repeat;
}
@utility bg-perforation-stub {
  background-image: linear-gradient(180deg, transparent 20%, var(--color-border-control) 20% 80%, transparent 80%);
  background-size: 100% 16px;
  background-repeat: no-repeat round;
}

/* Press feedback of buttons and chips (design.md, Components): darker and, unless motion is reduced, slightly smaller. */
@utility press {
  transition: scale 120ms, filter 120ms;
  &:active:not(:disabled, [aria-disabled="true"], [aria-busy="true"]) {
    filter: brightness(0.9);
    @media (prefers-reduced-motion: no-preference) {
      scale: 0.97;
    }
  }
}
/* The same feedback for a whole card whose link or button (marked data-card-tap) is laid over it. */
@utility press-card {
  transition: scale 120ms, filter 120ms;
  &:has([data-card-tap]:active) {
    filter: brightness(0.9);
    @media (prefers-reduced-motion: no-preference) {
      scale: 0.97;
    }
  }
}
@utility scrollbar-none {
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}

@layer base {
  body { @apply bg-surface-muted font-sans text-body text-ink; }
  input, textarea { caret-color: var(--color-accent); }
  .tnum { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }
}
```

Inter comes from `body`, so no element names a family. Two traps: a bare `border` sets width only and paints in `currentColor`, so always name the color (`border border-border`, `border-[1.5px] border-accent`); and focus never uses `ring` (`border-border-control` and `border-border-selected` are the control edge classes). Tailwind 4 needs Chrome 111, Safari 16.4 or Firefox 128, which sets the oldest Android WebView the Capacitor build supports. An earlier version of this block compiled clean under Tailwind 4.3.5 and emitted no default classes; the tokens added since follow the same format and have not been recompiled.

## Iconography

Fluent System Icons (the official `@fluentui/react-icons` package) are the default set, imported by name. There are exactly three exceptions from Phosphor (`@phosphor-icons/react`, Regular weight, imported by name): `SignOut` ("Odhlásiť sa") and `SlidersHorizontal` (the filter button, the one Phosphor icon in `bold` weight, size 24, in `ink`) and `Stack` (the map type button: `bold` like the filter icon, size 20, `ink`). Every car or vehicle icon is Fluent `VehicleCarProfile` (the side view). Moje miesta uses Fluent `Location` (`LocationRegular` inactive, `LocationFilled` active); there is no MingCute. The only drawn icons are the locate glyph and the avatar placeholder. **Regular** is the default variant for every icon in the product. The **Filled** variant is used for the active bottom-navigation item (in `accent`), the `MapPin` inside the booked pin and in the pin-adjust map of Pridať and Upraviť miesto, the `SealCheck` on the payment-confirmed sheet and the `Bell` of the notification button (in `ink`). Where Fluent has no separate filled variant of an icon, the same glyph serves both states and only the colour and the indicator bar change. The icon names used in the lists below (`MapTrifold`, `CaretRight`, …) are semantic names from the Phosphor era; the table after the lists gives the Fluent export to build each with, and anything new is added there in the same PR. Icons take their size with `fontSize` and their colour from `currentColor`. Fluent has no bold weight, so the search icon in the map search pill (`MagnifyingGlass`) carries a 1px outline in its own colour (`stroke-current stroke-1`) to read as heavy as the old bold icons; the Phosphor filter icon is bold by its own weight and needs none. The two drawn glyphs are the one on the locate button and the avatar placeholder.

Sizes: 16 in badges, status labels and captions; 20 in buttons, inputs, search rows, trailing carets and floating map buttons; 30 for the bottom navigation (24 for the bell, list-leading, row menus and the app bar; 32 for photo placeholders and empty or error states). Colors: `ink` by default, `ink-muted` when inactive or secondary, `border-strong` for a placeholder glyph, `accent` only for the active nav item, `on-accent` on the orange button, `success` or `danger` only inside a badge or message, plus the one large `SealCheck` (96, `success` over a `success-surface` fill) on the payment-confirmed sheet. Every icon-only button has a Slovak `aria-label` and a 44px hit area; a decorative icon is `aria-hidden`.

- **Navigation:** `MapTrifold` (Mapa), `CalendarCheck` (Rezervácie; also a reservation in the availability calendar), `User` (Profil, in the navigation replaced by the avatar), `MapPin` (Moje miesta, Regular and Filled), `ChartBar` (Prehľad).
- **Everywhere:** `Bell` (notifications), `DotsThreeVertical` (row menu), `CaretRight` / `CaretLeft` (`CaretLeft` is the only back icon, search included), `X` (close a sheet), `Image` (a photo, in place of the real one).
- **Map:** `MagnifyingGlass`, `SlidersHorizontal`, `MapPin`, `NavigationArrow`, `Bookmark`, `Car`, `ClockCounterClockwise` (recent address), `ArrowUpLeft` (put a suggestion into the field).
- **Spot:** `Ruler` (height limit), `Key`, `Keypad`, `Gate`, `VideoCamera`, `Door`, `Clock`, `Buildings`, `WarningOctagon` (report a listing).
- **Reservation:** `Clock` (in progress), `CalendarBlank` (upcoming), `CalendarX` (empty), `XCircle` (cancelled), `FileText` (withdrawal), `CheckCircle` (completed, paid), `CarProfile`, `Check`, `SealCheck` (payment confirmed), `Receipt`, `ArrowClockwise` (retry, extend), `WarningCircle` (problem).
- **Owner:** `Camera` (an empty photo slot), `Prohibit` (paused), `Folder` (cases), `CurrencyEur`, `IdentificationCard`, `Buildings`, `Percent`.
- **Forms and editing:** `PencilSimple` (edit), `Trash` (delete), `Plus` / `Minus` (stepper), `Lock` (locked field), `Images` (choose from gallery), `Phone`, `ChatText` (contact the customer).
- **Profile rows:** `CarProfile`, `CreditCard`, `Bell`, `Gear`, `Folder`, `Question`, `FileText`, `ShieldCheck`, `Info`, `SignOut`, `Receipt`, `Buildings`, `Percent`.
- **States:** `CheckCircle`, `WarningCircle`, `XCircle`, `Prohibit`, `WifiSlash`, `CircleNotch` (animated), `Info`.

**Fluent export names** (each has a `Regular` and a `Filled` export, e.g. `MapRegular`, `MapFilled`; checked against `@fluentui/react-icons` 2.0.348):

| Semantic name | Fluent | Semantic name | Fluent |
|---|---|---|---|
| `MapTrifold` | `Map` | `Ruler` | `Ruler` |
| `Stack` (map type) | `Stack` (Phosphor) | | |
| `CalendarCheck` | `CalendarCheckmark` | `Key` | `Key` |
| `User` | `Person` | `Keypad` | `Dialpad` |
| `ChartBar` | `DataBarVertical` | `Gate` | `Door` (Fluent has no gate or barrier) |
| `Bell` | `Alert` | `VideoCamera` | `Video` |
| `DotsThreeVertical` | `MoreVertical` | `Door` | `Door` |
| `CaretLeft` / `CaretRight` | `ChevronLeft` / `ChevronRight` | `Clock` | `Clock` |
| `X` | `Dismiss` | `Buildings` | `BuildingMultiple` |
| `Image` | `Image` | `WarningOctagon` | `Warning` |
| `MagnifyingGlass` | `Search` | `CalendarBlank` | `Calendar` |
| `SlidersHorizontal` | `SlidersHorizontal` (Phosphor) | `CalendarX` | `CalendarCancel` |
| `MapPin` | `Location` | `XCircle` | `DismissCircle` |
| `NavigationArrow` | `LocationArrow` | `FileText` | `DocumentText` |
| `Bookmark` | `Bookmark` | `CheckCircle` | `CheckmarkCircle` |
| `Car`, `CarProfile` | `VehicleCarProfile` | `Check` | `Checkmark` |
| `ClockCounterClockwise` | `History` | `SealCheck` | `CheckmarkStarburst` |
| `ArrowUpLeft` | `ArrowUpLeft` | `Receipt` | `Receipt` |
| `ArrowClockwise` | `ArrowClockwise` | `WarningCircle` | `ErrorCircle` |
| `Camera` | `Camera` | `Prohibit` | `Prohibited` |
| `Folder` | `Folder` | `CurrencyEur` | `CurrencyDollarEuro` |
| `IdentificationCard` | `ContactCard` | `Percent` | `TagPercent` |
| `PencilSimple` | `Edit` | `Trash` | `Delete` |
| `Plus` / `Minus` | `Add` / `Subtract` | `Lock` | `LockClosed` |
| `Images` | `ImageMultiple` | `Phone` | `Call` |
| `ChatText` | `Chat` | `CreditCard` | `Payment` |
| `Gear` | `Settings` | `Question` | `QuestionCircle` |
| `ShieldCheck` | `ShieldCheckmark` | `Info` | `Info` |
| `SignOut` | `SignOut` (Phosphor) | `WifiSlash` | `WifiOff` |
| `CircleNotch` | `SpinnerIos` | | |

## Components

Global rules. A control edge is 1px `border-control` with `shadow-card`, 2px `border-selected` when focused or selected (see Elevation and focus); a card or grouped list is 1px `border`; Minimum target 44px. Pressed: filled buttons (orange and red included), text buttons, icon buttons and chips scale to 97% and darken (`brightness(0.9)`, the `press` utility), with reduced motion they only darken; disabled and busy ones do not react. A black glyph or label with no fill of its own shows almost no darkening, so where such a button already takes a `surface-muted` fill it keeps it. Cards and tiles scale to 97% and darken the same way (a card whose link lies over it uses `press-card`). Full-width list and menu rows, tabs and nav items only darken, to a `surface-muted` fill (`surface-sunken` on the grey page), and do not scale. The mode switch, the time wheel and the map surface itself have no press feedback; the spot pins and the controls over the map do. Transitions 120ms for pressed and hover states; things that pop up follow Motion. Everything honors `prefers-reduced-motion`. Every interactive element gets the focus treatment from Elevation and focus.

**Button.** A pill: `h-14` (56px), `px-6`, `radius-full`, label in `button`, never a border, never a shadow. There is one filled button and everything else is text. The one outlined button is "Pokračovať cez Google" (below).
- *Primary (orange):* `accent` fill, `on-accent` label. The single commit action on a screen, in both modes: Rezervovať, Zaplatiť, Potvrdiť, Pridať miesto, Navigovať, Použiť. One per screen, label one to three words, never wrapped. In a sticky bar the amount sits at the left in `num-lg` and the button takes the rest of the width; an amount never goes inside a label. On the booking card the button keeps its height but takes only its label plus `px-5`.
- *Text button:* no fill, no border, label `button-sm` in `ink`, `px-4`, 44px min height, pressed fill `surface-muted`. Every quieter, reversible action: Zobraziť detail, Späť, Ponechať, Vymazať, Skúsiť znova, Dokončiť. Never orange. Two actions on a screen are the orange button and a text button, stacked and full width.
- *Destructive:* in place, a text button with its label and leading icon in `danger`; the final confirm in a destructive sheet is a solid `danger` fill with `on-danger`. Orange never carries a delete.
- *Google:* the only outlined button, only on Prihlásenie: `surface` pill, 1px `border-control`, `shadow-card`, label in `heading` (18px) `ink`, the Google logo at 22px in its own colours with a 12px gap. The logo is never redrawn or recoloured.
- *Disabled:* `surface-muted`, `ink-subtle`, no pressed. *Loading:* the label is replaced by an animated `CircleNotch` 20 at unchanged width, the label stays for screen readers, `aria-busy`.

**Input.** `h-12` (48px), `radius-md`, 1px `border-control`, `shadow-card`, `surface` fill, `px-4`; value `body` `ink`, placeholder `ink-muted`. A *locked* field (set once and no longer editable, such as the address of a published spot) is not a disabled control and does not follow Disabled: `surface-sunken` fill, no edge, the value in `ink-muted` and a `Lock` 20 in `ink-muted` at the right. Label above in `label` `ink`, never a placeholder standing in for a label; helper below in `caption` `ink-muted`. Focus: 2px `border-selected`, no outline. Error: 1.5px `danger` edge and a `caption` `danger` message with `WarningCircle` 16. The map search field is the same control as a pill with a leading `MagnifyingGlass` 20 in `ink-muted`.

**Text area.** The multi-line cousin of the input, used for the spot description ("Popis") in Pridať miesto and Upraviť miesto: `min-h-24` (96px), `radius-md`, 1px `border-control`, `shadow-card`, `surface` fill, `px-4 py-3`, value in `body` `ink`, placeholder in `ink-muted`, growing with its content. Label above in `label` `ink`; below it one row with the helper in `caption` at the left and a character counter at the right in `caption` `ink-muted` with `.tnum`, written `62 / 200`. The limit is 200 characters, enforced by the field and not only by the counter; the counter does not change colour near the limit. Focus: 2px `border-selected`, no outline. An error uses the input's error treatment and the counter stays. The description stays editable after a spot is published. It is optional: its label says "(nepovinné)", it can be left empty or deleted, and where it is empty the whole "Popis" block is left out.

**Chip.** Height `touch`, `px-4`, `radius-full`, `label`. Default `surface` with a 1px `border-control` edge, `shadow-card` and `ink` label; selected `accent` fill, white label and a white `Check` 16 before it so selection is not colour alone. Rows scroll horizontally, `gap-2`, `gutter` edge padding.

**Time capsule.** The window of a weekday in the weekly schedule: a pill, `touch` high, `px-4`, `label` with `.tnum`, `surface`, 1px `border-control`, `shadow-card`. It is a button that opens the window sheet, not a selectable chip.

**Segmented control.** Full width, equal segments on one line, never wrapped or truncated. Track `surface-sunken`, no border, no shadow, `radius-full`, `p-1`. Segment 44px min, `radius-full`, `segment` style; selected `accent` fill with a white label, unselected no fill and `ink-muted`. `role="tablist"`, arrow keys move the selection, content switches immediately, the control sticks under the title in the white header.

**Tabs.** The three-tab switch of Rezervácie: Aktuálne / História / Uložené. Equal width, 44px high, a 1px `border` line under the row, labels in `segment` (selected weight 700 `ink`, unselected 600 `ink-soft`) and a 3px `accent` underline with rounded top corners, inset 24px from the tab edges, sitting on the line. It replaces the two-segment control on Rezervácie; the segmented control stays for Pridať miesto and the filter sheet.

**Ticket (active reservation).** `ink` fill, `radius-photo` (26), a semicircular notch cut with a mask on each side of the perforation, and the ticket shadow. The perforation is 2px of `perforation-on-dark`, dash 18px and gap 12px, resized so only whole dashes fit, from 20px inside each edge (`bg-perforation-dark`). The photo at the top fades into the body: clear to 58 %, `ink` at 38 % at 78 %, solid `ink` at the bottom (`bg-photo-fade-ticket`). The same ticket and fade are used for the owner's reservation. Above the perforation: the status ("Práve prebieha"), the spot name in `num-photo` and the time range in `ink-on-dark`; the remaining time is a `num-hero` figure inside a circular progress ring (`accent` arc on `line-on-dark`). Below it: the entry code in `micro` + 30/36/800 with .32em tracking, and a round 56px `accent` "Navigovať" button with a white glyph. The code appears only once the server has released it; before that the slot is a lock with the release time.

**Ticket stub (upcoming).** The same notched silhouette in `surface` with a 1px `border`: a 96px photo at `radius-md`, the name in `heading`, "Zajtra · 08:00 – 12:00" in `body-sm` `ink-muted` (the day word is `ink`, never orange) and the day-of-month number in `num-md` at the right. Before the number stands a vertical dashed line, 2px of `border-control`, dash about 10px in a 16px step, inset 12px at the top and bottom (`bg-perforation-stub`); the owner's reservation row has the same line. Stubs sit under a collapsible "Nadchádzajúce" header with a count and a `CaretDown`.

**History timeline.** História is a vertical timeline: a month heading in `title` (22/28/800), then one row per visit with the day number in `ink-soft` 20/22/800 right-aligned in a 34px column, a 1px `border` line with a dot, a 52px thumbnail at `radius-md` and the name with the time range. A cancelled or withdrawn entry is struck through and greyed with its quiet label. Rows are not cards.

**Saved (Uložené).** Large photo cards, 208px high, the name over `photo-fade`, a white round bookmark button (`BookmarkFilled` when saved) at the top right.

**Photo-first card.** The card of Moje miesta and of the vehicles: a 208px photo with `radius-photo`, `photo-fade` from transparent to 0.70, the name in `num-photo` white at the bottom left, a price pill (`chip-on-photo`, white `label`) and a status badge (a `success-on-dark` dot and the word on a `chip-on-photo` pill) at the top left, and a 40px dark round ⋮ button at the top right. On a vehicle the plate (`plate`, white) sits on the photo. The whole card opens the detail; ⋮ opens the actions.

**Payment card.** A card with a gradient from Card gradients (`radius-photo`): the two drawn cards are `card-black` and `card-charcoal`, a card added later gets a random unused one of the ten. A white chip holds the brand logo (Visa or Mastercard), then a chip-and-contactless decoration, a translucent white circle (`card-sheen`) in the corner, the masked number in `heading` white and the expiry in `ink-on-dark`. The colour never depends on the brand. The row menu is the only tap target. The screen is called "Platobné karty" in the prototype; the mockup says "Platobné metódy" (see Open question 36).

**Wizard (Pridať miesto).** Six steps, 6a to 6e plus the pin adjust. A top bar with back, five 4px segments (`accent` done, `border` to come, 4px gap) and a 44px X. Step heading in `title-wizard`, an optional `body` line in `ink-soft`, content at `gutter`, a sticky bottom bar with the single primary button. Option rows are a grouped list: title in `subhead`, one hint line in `ink-soft`, a 22px radio at the right. **Radio:** a 22px ring, 2px `border-strong` when off; on, the ring is `accent` with a 10px `accent` dot. **Type tile:** a `surface` tile with a glyph and a word; selected is a 2px `accent` edge, an `accent-tint` fill and an `accent` glyph (the payment-method tile in Pridať platobnú metódu keeps the 2px `ink` edge with a `Check`, as in Selected option). **Stepper row:** an 80px pill with two 56px round buttons (`surface-muted`, `Minus` and `Plus` 22) around a `num-hero` value and its unit in `body`; in a list a 40px stepper (touch area extended to 44, Open question 27) is used. The suggested price is a callout: 24px radius, 1.5px `accent` edge, `accent-tint` fill, `body-sm` `ink` text with the figure in bold.

**Booking card code pill.** On the booked card over the map the entry code sits at the top right in a 48px pill (`surface-muted`, `radius-md`, a `Lock` 18 and the code in 22/28/800 with .12em tracking, `.tnum`), and the name block keeps 120px clear on its right.

**Slide switch.** The customer/owner mode switch, directly under the account card in Profil. Full width inside the gutter, 56px high, `radius-full`, a centered `segment` label and a 48px `surface` thumb inset 4px. Off: `surface-sunken` track with `shadow-card`, `ink-muted` label "Potiahnite pre režim majiteľa", thumb left with its arrow (`CaretRight` 20) pointing right in `ink-muted`. On: `accent` track with `shadow-switch-on`, white label "Potiahnite pre režim zákazníka", thumb right with the same arrow turned to point left in `accent`. It is one arrow that rotates and changes colour with the drag (see Motion), not two. The thumb carries `shadow-switch-thumb` in both states. The thumb drags 1:1 up to 70% with slight resistance after it (see Motion); the mode commits when it is released at 70% of the travel or further, or on a quick flick toward the other side (at least 0.5px per ms over the last 60ms before the release, and at least 20% of the travel). Otherwise it snaps back, and so does a quick move back at the end of the drag, even past 70%. A tap does nothing: the drag is the only touch gesture. Enter and Space switch it from a keyboard, and assistive technology (TalkBack, VoiceOver) can activate the switch directly, which arrives as a click without a finger or mouse (`detail` 0). `role="switch"` with `aria-checked`, labelled "Režim majiteľa". It is a switch and is never styled as a commit button.

**Switch (settings).** 52 x 32px, `radius-full`; off a `border-strong` track with a `surface` thumb, on an `accent` track with a `surface` thumb. Settings, the weekdays of the availability schedule and "Celý deň" in the window sheets only. Its state is always also written in words beside it.

**Active surface.** The reservation that is happening now. It is an ordinary reservation card (`surface`, 1px `border`, `radius-lg`, `p-4`, `shadow-card`) with no orange tint and no orange outline; "live" is carried by its content, not by colour. Top row: a decorative `Clock` 16 in `ink` with "Práve prebieha" in `label-sm` at weight 700 `ink`. with a `CaretRight` 20 `ink-muted` at the far right. Left of the caret, right-aligned and starting on the same line as "Práve prebieha", is the remaining-time block: "Zostáva" in `label-sm` `ink-muted` over the time in `num-md` with `.tnum`. Then the spot name in `heading` and the address in `body-sm` `ink-muted`; neither may run under the remaining-time block. Below the address, a progress bar across the full width of the card: 6px high, `radius-full`, a `surface-sunken` track and a solid `accent` elapsed part. Then the term in `body-sm` `ink` and the amount in `num-card` with its `€` in `label-sm` at 700. Last, the primary "Navigovať" at full width. The card never shows the entry code; the code lives in the reservation detail and follows the release rule in Screen patterns.

**Reservation card.** `surface`, 1px `border`, `radius-lg`, `p-4`, `gap-1.5`, `shadow-card`. The whole card opens the reservation detail, and **the actions (storno, navigate, report a problem, withdrawal) live only in that detail**; a reservation card has no row menu. *Upcoming:* a status row (`CalendarBlank` 16 and "Nadchádzajúca" in `label-sm`, both `ink-muted`) with a `CaretRight` 20 `ink-muted` at its right, then the name in `heading`, the address in `body-sm` `ink-muted`, a 1px `border` divider, and a bottom row with the term in `body-sm` `ink` and the amount in `num-card` with its `€` in `label-sm` `ink-muted`. *History:* no status row for a completed visit, since completed is what history means; name and address at the top with a `Bookmark` (filled `ink` when the spot is saved, an `ink` outline when it is not, a 44px button) and a `CaretRight` beside them, the divider, then the date and the amount. *Cancelled or withdrawn:* a status row above the name (`XCircle` and "Stornovaná", or `FileText` and "Odstúpené", in `ink-muted`) and **no amount** — in its place the words "Suma vrátená" in `body-sm` `ink-muted`, so a missing figure reads as a fact and not as a bug.

**Spot card.** `surface`, 1px `border`, `radius-lg`, `p-4`. Photo at its ratio (`radius-sm`, concentric with the card), name in `heading`, address in `body-sm` `ink-muted`, price in `num-md` with `€ / hod` in `body-sm`, status badge beside the name. One tap target. Unavailable: the name stays `ink`, the price goes `ink-muted` with a line-through and the badge says why. Cards stack with `gap-3`, never three across.

**Listing card.** `surface`, 1px `border`, `radius-lg`, clipped, with no padding of its own: the photo spans the full width at the top, and a `p-4` block below holds a title row (name in `heading` truncated to one line, the status badge, the row menu), the address in `body-sm` `ink-muted`, and the price in `num-md` with `€ / hod`.

**Nearest-spot card.** Compact and horizontal: 354 x 110px, `surface`, 1px `border`, `radius-lg`, `shadow-map`, no padding on the left and top: a 112px wide thumbnail on `surface-muted` fills the full height of the card flush with its left edge (clipped by the card's corners, `Image` 24 in `border-strong` standing in for the photo), then `gap-3` and the text with `pr-3`: the spot name in `heading` (one line, truncated), the distance and the free-until time in `body-sm` `ink-soft` (`0,6 km · voľné do 18:00`, never a walking time — the customer arrives by car), and the price in `num-md` with `€ / hod` in `body-sm` `ink-muted`. "Voľné do" is the end of the spot's availability window on the chosen day (the filter date, else today); on a day without a window only the distance is shown. There is no trailing caret: the card opens the spot sheet, so the card itself is the one tap target. On Mapa the cards sit in one horizontal row with `gap-2`.

**Row menu.** `DotsThreeVertical` 24 `ink` in a 44px target with negative margins so the row does not grow, at the top right of every listing card, owner list row, vehicle card and payment-method card. It opens that item's actions and **never** the detail where there is one: the card itself is the tap target for the detail, so one gesture always means one thing. On vehicle and payment-method cards the menu is the only tap target. The popup it opens is a `surface` `radius-lg` panel with `shadow-card`, beside the ⋮, closing on a tap outside. Reservation cards do not have a row menu (see Reservation card). On a photo-first card the button is a 40px dark circle on the photo (Open question 27).

**List row.** 56px min, 64px with two lines, `px-4`, a 1px `border` at the bottom except on the last. Optional leading icon 24 `ink-muted`, title `body` `ink`, subtitle `body-sm` `ink-muted`, and at the right a `CaretRight` 20 `ink-muted`, a value, or the row menu. A value is 15/20 in `ink-soft`, on one line, before the caret. Rows are grouped in a `radius-lg` container with a 1px `border`; groups are separated by `gap-6`.

**Status badge, and the quiet label.** A badge is 24px high, `px-2`, `radius-xs`, `caption`, with a tint fill, the word in `ink` and a 16 icon in the status colour, `gap-1`, not tappable. A tinted badge is for a status about something the user owns or must act on: a listing, Stripe verification. A **default badge** marks the default vehicle ("Predvolené") and the default payment method ("Predvolená"): the same 24px badge with a `surface-sunken` fill, the word in `ink` and a `CheckCircle` 16 in `ink-muted`; it is neutral, not a status colour. In the user's own reservation list the status is instead a **quiet label** — the same icon at 16 and the word in `label-sm`, both `ink-muted`, no fill — so a list of reservations does not become a wall of colour.

**Bottom navigation.** `h-[76px]` plus the safe-area inset, `surface` fill, 1px `border` on top, exactly three items of equal width with the main tab in the centre. The 76px includes the 1px top border, the safe-area inset is added below it. Each item is a 30 icon centred in a 64 x 32px box, `gap-1` over a `nav` label (12px, weight 800), both always shown, 44px min. Icons and labels are `ink-nav` (black). The active item has its icon in the filled variant and `accent`, and a 2px `accent` bar across the top of the item; its label stays `ink-nav`. There is no pill or other shape behind the icon. **Profil** is the exception: its icon is the user's own avatar, a 28px circle (an `avatar-placeholder` disc with a light `surface-muted` silhouette until a photo is set), which gets a 2px `accent` ring at a 2px offset when Profil is active (the one orange ring in the product, and not a control edge), in addition to the `accent` bar; the label stays `ink-nav`. Customer, left to right: Rezervácie, Mapa, Profil. Owner: Moje miesta, Prehľad, Profil.

**Owner-mode chip.** An `ink` pill reading "Majiteľ", 24px high, `px-2.5`, `radius-full`, `caption` in `on-ink`, in the white header of every owner screen: at the right of the title row before the notification button on the main screens (Prehľad, Moje miesta, Profil), and at the right of the back-arrow header on owner detail and form screens. The header stays white in both modes; this chip and the switch are the only mode markers.

**Notification button.** A filled `Bell` 24 in `ink` in a 40px target with no background, at the right of the title row of Profil only (the frames show it nowhere else; Notifikácie is reached from the bell on Profil and from its "Notifikácie" row). Unread notifications add a 9px `accent` dot at its top right with a 1.5px `surface` ring (the header colour), so the dot never touches the glyph.

**Spot sheet.** The bottom sheet opened by a spot pin or a recommended card (mockup 1c): a drag handle and no `X`, the handle (40 x 5px, `handle-on-photo`) lying over the photo, 8px from the top. The photo is full width and 230px high, flush with the sheet's top corners, with the `photo-fade` gradient; on it, 20px from the sides and 16px from the bottom, the spot name in `title` at weight 800 in `on-ink` (truncates) and under it the district and the city ("Staré Mesto, Košice") in `body-sm` `on-photo-muted`. Below, with 20px at the sides and 16px above: the price in `num-sheet` with `€ / hod` in `body-sm` `ink-soft` at the left, and the distance at the right in a 32px `surface-muted` pill (`Location` 16 and the figure in `body-sm` at weight 700). Then, at `px-4` and 14px above, the primary "Rezervovať" (56px) and the text button "Zobraziť detail" (52px), 2px apart. The selected pin stays above the `scrim`, in place, while the sheet is open. There is no circle or radius anywhere: the sheet shows the district only.

**Bottom sheet.** `surface` fill, top corners `radius-lg` (`radius-xl` on the large payment-confirmed sheet), `shadow-sheet`, a `scrim` behind it down to the top of the bottom navigation, closing on a scrim tap. Content padding `gutter`, a close `X` 24 in a 44px target at the top right. One automatic height: there is no multi-detent sheet. The exception is the spot sheet, the filter sheet and the map type sheet on Mapa: they have no `X` but a drag handle (40 x 5px, `radius-full`, `border-control`, centred at the top, `aria-hidden`). Dragging down past about 40% of the sheet height, or a fast flick, closes the sheet, otherwise it snaps back (without animation under reduced motion); the gesture lives on the header row (handle and title), never on the scrolling body, and a tap on the `scrim` closes it too. There are no centered modals: every sheet rises from the bottom. Where a sheet offers two actions they are stacked and full width, the orange button above the text button. Every sheet title is `title`. The one exception to the stacked buttons is the confirm sheet below. It is the only form of an "are you sure?" question (there are no centered modals): deleting a spot, vehicle or card, cancelling a booking and removing a schedule window all use it.

**Keyboard.** The on-screen keyboard looks as if it slid over the app: the page, the map and the bottom navigation stay where they are, and the navigation is covered, never hidden (it takes no taps while a field has focus). An open sheet moves up and sits directly on the keyboard; if it does not fit, its header stays visible and its body scrolls. On a form screen with a sticky bar the bar sits on the keyboard and the body between the header and the bar scrolls; on the address search the list ends at the keyboard. The focused field, with its label, is scrolled into view. It behaves the same over http and https: the window shrinks (`interactive-widget=resizes-content`), the app keeps its full height and is only cut off at the bottom (`#root` is fixed and clipped), and the `pb-keyboard` utility is the only thing that lifts content. A rotation while typing closes the keyboard. Because the keyboard shrinks the window, `vh`, `dvh`, `svh` and `position: fixed` follow it and are not used to size a screen.

**Confirm sheet.** A bottom sheet that asks one question before an action takes effect (mockup 11j and 11k). It has the drag handle and no `X`, like the spot sheet. Then: the question in `title` (the title ends in a question mark: "Odstrániť pravidelné okno?"), 12px below it the consequences in `body-sm` `ink-muted`, and 24px below that the two buttons **side by side at the right**, 12px apart, never stacked: the cancel button "Ponechať" first (56px high, `px-6`, `radius-full`, `surface` fill, 1px `border-control`, label `button-sm` at 600 `ink`; it is "Ponechať" in every confirm sheet except "Nahradiť jednorazové okná?", where it is "Zrušiť") and the confirm button a little wider (56px high, `px-8`, solid `danger` fill, `on-danger` label in `button`). The title and the confirm button use the same verb as the action, and the confirm label is that verb alone ("Stornovať", "Odstrániť", "Nahradiť"), never "Áno, …". It closes, and nothing changes, on the cancel button, a tap on the `scrim`, a drag down and Escape; only the confirm button carries the action out. The sheet appears right after the tap that causes the consequence, not at a later "Uložiť". It is used only when the owner could lose something; an action without a consequence never asks.

**Income card.** `surface`, 1px `border`, `radius-xl`, `p-3.5`, `shadow-card`. The label "Príjem dnes" in `caption` at weight 500 `ink-muted`. Below it one row: today's amount in `num-hero` `ink` (its `€` 22/600) at the left, the chart filling the rest. Chart: 56px high, the last seven days left to right with today last, six 1px `border` separators between the day columns and a 1px `border` baseline; a monotone 2px `accent` line with rounded caps and joins that never overshoots a data point; a flat `accent` area beneath it at 16% opacity down to the baseline; and an `accent` end dot (r 4) with a 2px `surface` ring at today. No grid lines, no axis values and no label above the dot, because the big amount already states today's figure. Touch or drag along the chart moves the dot to the nearest of the seven days, shows that day's amount above it (a small `ink` label that stays inside the chart at both ends) and highlights its weekday; on release the dot returns to today. A vertical swipe that starts on the chart still scrolls the page. The chart is focusable and the left and right arrow keys move between days. Day labels under the chart in `caption` at weight 500 `ink-muted`, today's (or, while the chart is touched, the shown day's) in `ink` at 700. Below, two equal columns, "Tento týždeň" and "Tento mesiac", labels in `caption` 500 `ink-muted` and amounts in `num-total` `ink`. The figures must agree: today's amount is the chart's last point, and the week total is the sum of the current week's days.

**Inline banner.** A full-width `surface` block, 1px `border`, `radius-lg`, `p-4`: a `WarningCircle` 20 `ink`, the task in `body-sm` `ink`, and an underlined text button. No colour fill; attention comes from placement, not a tint. It carries the owner-registration task on Prehľad (Open question 12).

**Message block.** The result of an action, inside a form or sheet: a full-width block, `radius-md`, `p-4`, `gap-3`, a `danger-surface` fill with `WarningCircle` 20 in `danger` (error) or a `success-surface` fill with `CheckCircle` 20 in `success` (success), and the sentence in `body-sm` `ink`. No border, no shadow, no action inside; a retry is a separate text button below.

**Selected option.** A choice that is neither a chip nor a segment (a vehicle in the booking form, the payment-method type tile) is a `surface` row or tile whose edge turns to 2px `border-selected`, with a trailing `Check` 20 `ink`. It never turns orange.

**Time grid.** The start and end time pickers of Rezervovať: three equal columns of 48px cells, `radius-md`, 30-minute steps, `.tnum`. **Only available times are shown**; a taken time is absent, not greyed out. A selected cell follows Selected option.

**Date picker.** The same calendar card as the availability calendar, Monday first. In Rezervovať an `ink` dot marks a day with free time; a booked day has its number in `ink-subtle` and no dot, with no strikethrough. In the filter sheet there are no dots and no booked days (the filter is not about one spot): past days are disabled in `ink-subtle`, and the previous-month arrow is disabled in the current month. The month arrows are `ChevronLeft` / `ChevronRight` 20 in 44px targets. The selected day is the `accent` circle.

**Picker window.** The small window that enters a date or a time, anchored to its field. Used in the filter sheet (Dátum, Od, Do), in the two window sheets (Od, Do) and for Dátum in Rezervovať. `surface`, 1px `border`, `radius-md`, `shadow-map`, `p-2`, no title and no confirm button. It is exactly as wide as its field and opens 6px below it; when it does not fit there, it opens above. The field it belongs to follows Selected and focused (2px `border-selected`). Only one window is open at a time; tapping another field moves it there. Tapping a day writes the date and closes the window. The time wheel writes its value while it turns. A tap outside, Escape or the system back closes only the window, never the sheet under it, and focus returns to the field. It is not used to pick from the free times of a spot: that stays the Time grid in a bottom sheet.

**Time wheel.** Used by the owner for the times of an availability window and by the customer for Od and Do in the filter sheet. Like on an alarm clock: two scrolling columns, hours and minutes, separated by ":", with 44px rows. Five rows are visible (three in the two window sheets) and the chosen one is in the middle. The hour column scrolls endlessly. Minutes are only 00 and 30, each listed once: the minute column does not repeat, it has empty space above and below so either value can sit in the middle row, and scrolling, tapping and the arrow keys stop at the two ends. The columns are a fixed 64px wide (`w-16`) with `gap-2`, centred in the Picker window with the ":" between them. In the filter sheet and the window sheets the wheel sits in the Picker window. A `radius-sm` band in `surface-muted` (no orange, no divider lines) marks the chosen row; the chosen value is `title` `ink`, the others `wheel` `border-strong`.

**Vehicle card and payment-method card.** The listing-card pattern with the row menu as the only tap target. Vehicle: a 180px photo area on top (`Image` when a photo exists), then the name in `heading`, the plate in `body-sm` `ink`, the colour and year in `body-sm` `ink-muted`, and the default badge. Payment method: `CreditCard` 24 `ink-muted`, the masked number in `heading`, the expiry in `body-sm` `ink-muted`, the default badge, no photo area.

**Notification card.** A tappable card (`surface`, 1px `border`, `radius-lg`, `p-4`, `shadow-card`, 72px min) with a leading icon 24 `ink-muted`, the title in `body` (weight 700 while unread) over a `body-sm` `ink-muted` line, the time in `body-sm` `ink-muted` at the right and, while unread, an 8px `accent` dot under it. Cards are grouped under `heading` lines "Dnes", "Včera", "Staršie" (`gap-2` to the cards, `gap-3` between cards, `gap-6` between groups). The title and the text are each one line, cut with an ellipsis. The time reads `HH:MM` today, "včera" yesterday and `23. 11.` before. At the top right of the list a text button "Označiť všetko ako prečítané" with `Checkmark` 20 (`button-sm`, 44px target). The screen is a detail screen with a back arrow and no bottom navigation, with the owner chip in owner mode.

## Map

The base map is the OpenFreeMap Positron vector style, restyled in code: the style's layers are recoloured from the tokens in `@theme` (read from the CSS variables at runtime, never raw hex in the map code), so the base is purely black and white and the orange spot pins are the only colour. OpenFreeMap needs no key. The attribution is a licence requirement of OpenMapTiles and the ODbL, so its wording and links are never altered; how it is shown is defined in Map attribution below. Points of interest, transit stops and every other icon the tile style draws are filtered out: the only pins in the product are the spot pins and the booked pin. The map fills the space between the header and the bottom navigation and does not support manual panning; selecting an address or tapping locate may recenter it programmatically.

**Header.** There is no white header on Mapa: no title and no notification button. The map covers the whole screen under the status bar, and the search row floats over it: 16px below the top safe-area inset (the `map-top` spacing token; the safe area is the status bar in an installed app and 0 in a desktop browser), 12px at the sides, one pill search field "Kde chcete zaparkovať?" (50px, `shadow-map`, no focus outline on the search button, `MagnifyingGlass` 20 in `ink-muted` at the left; "Zadajte adresu" in the states where a search is already being typed or a sheet is open) that holds the filter button at its right end (`SlidersHorizontal` 24, Phosphor `bold` weight, in `ink`, in a 44 x 40px target, no edge of its own, `aria-label` "Filtre"). Its edge is 1px `border` with `shadow-card`. Search and filter are one control, not two. The logo is not used and there is no profile shortcut — Profil is a tab. Date and time live in the filter sheet.

**Predikcia pill.** Floating over the map under the search field, left at 12px from the screen edge, 12px below the search pill: 38px high (matches Google Maps), `px-3`, `radius-full`, `caption`-size label (12 / 600). Its tap area is extended to 44px with an invisible pseudo-element, without changing the layout. Off: `surface`, 1px `border`, `shadow-map`, `ink` label. On: `accent` fill, white label, no border. Hidden after payment along with the discs and the cards.

**Map type button and sheet.** A button shaped like the locate button (44px, `radius-md`, `surface`, 1px `border`, `shadow-map`, press feedback) with the Phosphor `Stack` icon, `bold`, 20, `ink`, `aria-label` "Typ mapy". It floats at the bottom right, 8px directly above the locate button with the same right edge, and shows in the same states; the attribution stays level with the locate button and never goes under either, and the map to the left of the button still takes taps. It opens a sheet with a drag handle and no `X`, titled "Typ mapy", with two options of equal width, "Predvolená" (selected at first) and "Satelitná": each an 88px preview with 18px corners (`radius-preview`), clipped (two drawings with the `preview-*` tokens showing the same place, turned 14 degrees: "Predvolená" as a map with streets, building blocks, a park and water, "Satelitná" from above with roofs in two shades, trees and soft shadows in `preview-shade`) over its label, the whole option one tap target. Selected: a 2px `ink` outline 2px away from the preview and a bold label, no orange. A tap moves the selection and the sheet stays open. It is a radio group with arrow keys. **The switch is not connected yet:** the choice is kept while the map screen stays open but changes nothing on the map until a satellite source is chosen.

**Map attribution.** A small info button (`Info` 16 in `ink-muted` on a 28px `surface` circle with a 1px `border` and `shadow-map`, 44px target, labelled "Zdroje mapových údajov") sits 12px from the left edge, 8px above the recommended-spot row, and is always visible. The first time the base map has loaded in an app session, the text from the style is shown directly to the right of the button, 8px from it and vertically centred on it, as a `caption` `ink-muted` label on a `surface` chip at `radius-xs`; it may wrap to two lines and never reaches under the locate button. It collapses 5 seconds later (the timer starts once the tiles are on screen, not on mount). On later visits to the map screen in the same session it starts collapsed and only the info button is shown; this is a flag in memory, not in storage, so a full page reload shows the text again. A tap on the button shows it again in the same place; it closes on a second tap or after another 5 seconds. Showing or hiding the attribution never moves the recommended-spot row, the locate button or the info button. When the row is replaced by the booking card, the info button and its text sit above that card; while Predikcia is on they are in the bottom left corner beside the legend, on the line where the legend ends (on the satellite map with the Mapy.com logo above its text); while a filter sheet or spot sheet is open they are hidden with the row.

**Locate button.** A 44px `surface` square, 1px `border`, `shadow-map`, `radius-md`, labelled "Moja poloha", floating at the bottom right of the map, 12px from the right edge, 8px above the recommended spot row (above the legend while Predikcia is on). Its glyph is drawn, not an icon from the library, and is the one exception to "Fluent only": a 28px `surface-sunken` disc with a 10px `ink` dot ringed in 2px `surface`, echoing the user dot. Without it a customer who has panned the map has no way back to their own position, so it is on every map state except after payment, where the map is pinned to the booked spot. When a searched address is active, tapping it clears that address and returns the map and recommendations to the device position. While the position is being found the button keeps its glyph and its size: it is disabled with `aria-busy` and nothing else changes, no spinner and no swapped glyph. This is a deliberate exception to the button loading rule (a label replaced by `CircleNotch`), because an icon-only button has no label to replace and a changing glyph reads as a different button.

**Map loading.** While the base map loads, nothing floats over it as a status message: no capsule, no "Načítavam mapu" text. The map area shows `surface-muted` until the tiles arrive, the header, the Predikcia pill and the locate button stay in place and untouched, and the spot pins fade in after the tiles. A failure uses the inline error block with "Skúsiť znova" in the content area, never a capsule over the controls.

**Spot pin.** A spot on the map is a pin, 40 x 48px (mockup 16a, viewBox 60 x 71.5): a white teardrop with a soft shadow (`drop-shadow-pin`), inside it an `accent` disc (radius 25) shaded to 22 % black towards the bottom from 35 % of its height, and a white "P" (stroke 3.6, round ends, scale 1.5). There is no outline and no ground mark; the ground mark belongs to the booked pin only. It is the only way an available spot is shown before payment, never with a price on it. It is a tap target of 40 x 48px (Open question 27) and its tip stands on the spot's exact position. Tapping a pin opens the spot sheet. Few pins, about six in view, none overlapping and none on water; pins never cluster into counts. Pins fade in after the tiles. The nearby API returns the exact stored position in `position`; the client does no shifting. Frontend fixtures use the same fixed positions as the backend fixtures. There is no circle or radius on the map: the old 100 m disc is retired.

**Exact spot.** The public map pin marks the exact stored coordinates. The street address remains hidden until payment. After payment, the booked pin uses the same coordinates and the booking card also shows the exact address.

**User position.** A 16px `ink` dot with a 3px `surface` ring and a 30px `map-user-halo`. Not blue, not orange. In the screens the base is `map-base` with white streets until the real tiles are used.

**Recommended spot.** The row holds the 9 spots nearest the selected search address, or nearest the user dot when no address is selected, in a horizontal row above the bottom navigation. Distances use the spots' exact positions. The cards are ordered by distance from left to right: the nearest spot is the first card and sits at the left edge, 18px from the screen edge, and each next spot is farther away. 10px of the next card shows at the right edge (the row is padded 18px on both sides, so the card is the row width minus 36px, 354px at 390px, the gap 8px) so the row reads as scrollable. The row is moved by our own swipe, not by native scrolling: one swipe moves exactly one card, however far or fast the finger goes (a drag past about 20% of a card or a quick flick; the row resists at the first and last card), and a tap on a card opens the spot sheet. If neither a searched address nor a device position is available, the row carries one message card of the same size instead of the spots, with the sentence "Odporúčané miesta nie sú dostupné." in `body-sm` `ink-muted` and no action. When loading the spots fails, the row carries an error card instead, with priority over those messages: the same size and position as a spot card (110px, `surface`, 1px `border`, `radius-lg`, `shadow-map`, `role="alert"`), a 112px `surface-muted` panel at the left with `ErrorCircle` 32 in `border-strong`, and at the right the sentence "Miesta sa nepodarilo načítať" in `heading` over a text button "Skúsiť znova" with `ArrowClockwise` 18 in `ink` (44px target) that loads the spots again. While they load again, the row shows its skeleton card. The row is hidden while a sheet is open, while Predikcia is on, and after payment. The bottom edge of the row (the cards, the error card and the skeleton alike) sits 16px above the bottom of the map and stays there; the map attribution is above the row, next to its info button (see Map attribution).

**Booked spot.** Once payment succeeds every spot pin, the recommended cards and the Predikcia pill disappear, the map zooms about 2x on the exact location, and a single **booked pin** appears: a teardrop `MapPin` Fill 60px in `accent`, no outline, with a flat `map-pin-ground` circle about half its width under the tip. The same pin, with its tip on the centre of the map, marks the location in the pin-adjust map of Pridať and Upraviť miesto, without the ground mark. No label, no price. The booking card at the bottom carries the exact address in `body-strong`, the term and the entry code in `body-sm` `ink-muted`, and the primary "Navigovať" beside them.

**Prediction layer.** The pill turns it on and off. On: the spot pins and the cards give way to translucent soft blobs on a green-to-red scale, the user dot stays. The colour runs smoothly from `pred-easy` (usually free) through `pred-mid` to `pred-hard` (usually taken), and neighbouring blobs flow into each other. A blob fades out where there is less data, and a place without enough data has no colour. The layer covers all of Slovakia; zoomed out, neighbouring blobs join, so a town stays visible as one; when nothing in view has a colour, the inline message under the pills says "V tejto oblasti zatiaľ nemáme pre tento čas dosť údajov." The layer lies under the street names. Pure `pred-easy` starts at 28 % taken and pure `pred-hard` at 72 %. Right of Predikcia are three more controls in its off look, 6px apart: a 38px round button "O hodinu skôr" (`ChevronLeft` 16, disabled at the first hour of today), a pill and a round button "O hodinu neskôr" (`ChevronRight` 16); the picture changes in place, without blinking. The pill shows the day and time the colours are for ("dnes 09:00") with `ChevronDown` 16 and opens the sheet "Čas predikcie": the calendar card, the time wheel with three rows and the primary "Použiť". Until a time is picked there, the layer shows the start of the time in the filters, or now; applying a filter replaces the picked time. A legend sits at the bottom right: a `surface` `radius-lg` chip with `p-3` and `shadow-card`, and the heading "Miesta v ParkPointe" in `caption` `ink`, three rows, each a 16px swatch (5px corner radius) with a `caption` `ink` label ("Väčšinou voľné", "Napoly obsadené", "Väčšinou obsadené"), and "Ukážkové dáta" in `caption` `ink-muted` while the model is trained on mock data. The words are about ParkPoint spots only, never about how easy it is to park: the model knows nothing about the street. Meaning is in the words, not only the colours; colour-blindness is out of scope for v1. While it loads for another time, the last colours stay; a failure uses the inline message with "Skúsiť znova" under the pill.

## Screen patterns and states

**Shell.** 390px design width, content capped at 480px and centred on anything wider with `surface-muted` outside. Every screen except Mapa has a white header with its title in `title-lg`. A main screen (Mapa, Moje rezervácie, Prehľad, Moje miesta, Profil) has a title row with the owner chip in owner mode (and the notification button on Profil only), and where there is one the segmented control or the search row beneath. A detail or form screen has a 56px header with `CaretLeft` in a 44px target, the title, and where needed the owner chip or a row menu at the right. A design frame is at least 844px high including a 44px status bar; taller content keeps its height and a pinned bar stays at the bottom edge. In an installed app (standalone) every fixed element at the bottom adds the bottom safe-area inset (`safe-bottom`) and every floating element at the top sits below the top inset (`safe-top`), so nothing is covered by a system bar. A flow that ends in a commitment ends in a sticky bottom bar: `surface`, 1px `border` on top, `p-4`, one primary button. The map is full-bleed; every other screen scrolls on `surface-muted` with `p-4` around the content and `gap-6` between groups.

**Six patterns, not 38 screens.** Everything is a form, a list, a detail, a bottom sheet, a confirmation, or one of the states below. A screen that does not have a layout note in this document follows its pattern.

**Four states, on every screen.** *Loading:* skeleton blocks in `border` at the final layout's heights with a 1.2s opacity pulse, static under reduced motion; the map shows tiles first and fades the spot pins in. *Error:* an inline block with `WarningCircle` 32 (on Mapa the error is the card in the recommended-spot row, see Recommended spot), one sentence saying what failed and what is safe, and one text button "Skúsiť znova"; never a toast alone and never a code. A failed action inside a form or sheet uses the message block instead. *Empty:* centred in the content area, a 72px `surface-sunken` circle with a 32px icon in `ink-muted`, one `heading` line of why at most 260px wide, one `body-sm` `ink-muted` hint, and no illustration. An empty state carries an action only where the screen has none of its own; where a sticky button or a tab bar already offers the way out, it stays quiet. *Offline:* a banner under the header in `ink` with `on-ink` text and `WifiSlash` 20.

**Status vocabulary.** *Reservation,* as quiet labels: `Prebieha` is not a label, the card itself is the active surface; `Nadchádzajúca` takes `CalendarBlank`; `Ukončená` takes no label in history and `CheckCircle` where one is needed; `Stornovaná` takes `XCircle`; `Odstúpené` takes `FileText`. The last two show "Suma vrátená" where the amount would be. *Listing,* as tinted badges: `Aktívne` success, `Pozastavené` neutral with `Prohibit`, `Čaká na doplnenie` danger. *Case,* as neutral badges: `Otvorený` with `Folder`, `Čaká na odpoveď` with `Clock`, `Uzavretý` with `CheckCircle` in `ink-muted`, plus a second badge for the type. *Stripe:* `Prepojený` success, `Nedokončené overenie` danger, `Pozastavený` neutral. Instant booking means there is no `Čaká na potvrdenie` and no `Zamietnuté`.

**What cancellation does to the UI.** Free cancellation runs until 60 minutes **before** the start; after that deadline a reservation cannot be cancelled and runs to its end. Two consequences for the design: "Stornovať rezerváciu" is present only before the deadline and is removed, not disabled, once it passes; and "Odstúpiť od zmluvy" is a separate statutory right with its own 14-day clock, so it stays on the screen after storno is gone and the two are never hidden together. Because a cancellation therefore always happens before the reservation begins, the full amount always comes back, which is why a cancelled card reads "Suma vrátená". The entry code is not shown until 5 minutes before the start (at payment, if the reservation is paid after the free-cancellation deadline), so before that moment the reservation detail shows the code row with a short line that the code will appear 5 minutes before the start, and no code.

### Mapa

The home screen. No header: the map fills the screen between the status bar and the bottom navigation (the floating controls stay below the top safe-area inset), with the search row floating at the top. The Predikcia pill floats at the left under the header, the map type button above the locate button, the locate button at the bottom right above the card, about six spot pins mark spots for the chosen time, the user dot is on the map and the recommended-spot row (the 9 nearest spots, the nearest first, at the left edge) sits above the navigation, with the edges of the neighbouring cards visible. Filters open as a sheet and update the spot pins. Empty: the map with a `surface` `radius-lg` note and a text button "Zmeniť čas". Error: the map with the error card in the place of the recommended-spot row.

### Moje rezervácie

Title in `title-main` (no notification button), the three Tabs **Aktuálne / História / Uložené** under it. Aktuálne leads with the Ticket for the reservation happening now, then a collapsible stack of Ticket stubs in chronological order. História is the History timeline, newest first. Uložené shows the large Saved photo cards: a favourite is a saved spot, marked with `Bookmark`. Three tabs, not two (Open question 5).

### Prehľad (owner)

The first screen after switching modes. A title row "Môj prehľad" with the "Majiteľ" chip at its right (no notification button); no search row. Then, with `gap-6`: the income card, and the sections "Aktuálne obsadené" and "Dnešné nadchádzajúce", each a `heading` over a stack of cards (`gap-2`) rather than a grouped list. A card is 64px minimum, `surface`, 1px `border`, `radius-lg`, `shadow-card`, `px-4 py-3`, with a leading icon 24 `ink-muted` (`CarProfile` for a spot occupied now, `Clock` for an upcoming one), the street and plate in `body` over the time in `body-sm` `ink-muted` ("do 12:00", "17:00 – 20:00"), and a `CaretRight` 20 `ink-muted` in a 44px target that opens the reservation detail. There is no row menu and no inline banner: the unfinished registration is a notification (specification, section 8). In the 2.0 mockup the income card has the `micro` label "PRÍJEM DNES", a `num-hero` amount (40/44) and seven weekday initials under accent bars; owner rows show a `success-on-dark`-style green dot and the time at the right. "Dnešné nadchádzajúce" is a rolled-out stack like the vehicle and reservation stacks: the first card on top, the others folded behind it, a chevron expands it and folds it back, and the heading carries the number of reservations as a count badge next to it. Folded cards are not reachable by keyboard or screen reader.

### Moje miesta (owner)

Title ("Moje miesta") and the chip in the header (no notification button), listing cards stacked with `gap-3`, and above the bottom navigation a sticky `surface` bar with a 1px top `border` and `p-4` holding the primary "Pridať miesto". The empty state uses `Location` and carries no action of its own, because the sticky button is already on screen. The photo area of a listing card is `surface-sunken`, not `surface-muted`. The 2.0 mockup draws the listings as Photo-first cards. A listing card does not open anything when tapped; its only action is the row menu (`DotsThreeVertical`), whose first item opens Upraviť miesto. This is the one place where "the card itself opens the detail" (Before shipping, item 11) does not hold. The area line under the name ("Ťahanovce, Košice") is text only, with no icon.

### Upraviť miesto (owner)

A photo header with the status badge, then tiles Fotky, Kód a popis, Cena and Dostupnosť, then the locked group (address, type, entry, height, capacity) with a lock icon, no caret and no tap. The name is not editable. Every edit screen has a draft: the screen works on a copy, and "Uložiť" writes it, then **leaves the screen with no success message**; a failed save shows the message block and stays. *Fotky:* always three slots (cover first); an empty slot is a placeholder, a photo has a pencil to replace it and no remove button. *Cena:* the amount is a text field in `num-ticket` (decimal keyboard, comma or dot, tidied to two decimals and limited to 0,10 – 20,00 € when it loses focus) between the − and + buttons that step by 0,10 €; under it the recommended price callout.

### Detail miesta

A detail screen opened from "Zobraziť detail" on the spot sheet: 56px header with `CaretLeft`, the title "Detail miesta" and a row menu (`DotsThreeVertical`), no bottom navigation. The photo swiper sits `gutter` from the edges, 260px high, `radius-md`, on `surface-sunken` when there is no photo. Below, `gap-6`: a block (`gap-2`) with the spot name in `heading`, the district in `body-sm` `ink-muted`, the line "Presnú adresu uvidíte po zaplatení rezervácie." in `body-sm` `ink-muted`, the price in `num-md` with `€ / hod` at the left and the distance ("180 m od vás") at the right, and the provider ("Súkromná osoba" with `User` 16, `label-sm` `ink-muted`); then a grouped list of facts, 56px rows with the label in `body` at the left and the value in `body-sm` `ink-muted` at the right (Typ miesta, Spôsob vstupu, Výškový limit, Kapacita), and a last stacked row for Dostupnosť. The exact position is shown by the map pin; the street address is withheld until payment. The sticky bar holds the price in `num-lg` with `€ / hod` and the primary "Rezervovať".

### Dostupnosť miesta (owner)

On the customer's spot detail, availability is a stacked row: "Dostupnosť" in `body`, the line "Momentálne dostupné", then the caption "Presné voľné časy uvidíte pri výbere termínu." in `caption` `ink-muted`. Weekly hours are not listed, because one-off windows, blocks and reservations are resolved only in Rezervovať.

Availability has two layers: a **weekly schedule** that repeats every week, and a **calendar** of concrete dates where the schedule is adjusted for one day. Editing either never changes a confirmed reservation.

**Entry point.** In Pridať miesto and Upraviť miesto availability is a single link, not fields: a grouped card (`surface`, 1px `border`, `radius-lg`, `shadow-card`) holding one 56px row with `Clock` 24 `ink-muted`, "Dostupnosť" in `body` `ink` and a `CaretRight` 20 `ink-muted`; under the card the helper "Nastavte dni a časy, kedy je miesto voľné." in `caption` `ink-muted`. The row shows no summary. It opens the weekly schedule.

**Weekly schedule** (screen "Dostupnosť"). Detail header with the owner chip, a `body-sm` `ink-muted` intro that says each day can have one time window, then a grouped card with one row per weekday, Pondelok to Nedeľa, `px-4 py-3`, a 1px `border` between rows. A row holds, left to right: the day name in `body` at 700 in a fixed 88px column, the time capsule ("17:00 – 22:00"), and the settings switch at the right. Off: the word "Nedostupné" in `body-sm` `ink-muted` takes the capsule's place in the same row. **A day has at most one time window**, so there is no add action next to it. A window whose end is earlier than its start continues into the next day ("17:00 – 02:00"). Tapping the capsule opens its window sheet. Switching a day **off** removes its window at once (in the draft); switching it **on** gives it a default window (09:00 – 17:00) at once and opens the window sheet to change it. The rows have one fixed height (64px, capsule 40px) so the rest of the screen does not move when a day is switched. Everything on this screen is a draft until "Uložiť rozvrh", which saves it and closes the screen. The draft is also shown in the calendar: opening "Kalendár a výnimky" and coming back keeps it, and the calendar draws the days as they will be after the save. Below the card, a grouped row with `CalendarBlank`, "Kalendár a výnimky" and the subtitle "Jednorazové okná a blokovania", opening the calendar; then the helper "Zmena rozvrhu neovplyvní potvrdené rezervácie."; a sticky bar holds the primary "Uložiť rozvrh". One-off windows never appear in the weekly schedule, because they belong to a date, not to a weekday.

**Availability calendar** (screen "Kalendár"). A card (`surface`, 1px `border`, `radius-lg`, `p-4`, `shadow-card`) with the month in `heading` between `CaretLeft` and `CaretRight` 20 in 44px targets, the weekday initials in `caption` `ink-muted`, and a seven-column grid of 48px day cells starting on Monday. A day number is `segment` `ink` with `.tnum`. A 6px dot under the number marks the day: `accent` when the day has a confirmed reservation (also when it has no bookable window left), otherwise `ink` when it has at least one bookable window. A day with neither has no dot, and blocks and one-off windows are not marked in the grid. Today has a transparent 44px `accent` circle (20% opacity) behind the number; with a reservation it shows both the circle and the orange dot. The selected day is a solid 44px `accent` circle with the number in white at 700 and the dot in white, also when it is today. For a screen reader the day also says "dnes" and "rezervácia". The calendars in the filter sheet and in Rezervovať do not have the circle or the orange dot.

Under the card the selected day in `heading` ("Štvrtok 10. 12.") and a grouped list for that day, 64px rows, each with an icon 24 `ink-muted`, the time range in `body` with `.tnum`, a line in `body-sm` `ink-muted` and at most one text action at the right in `button-sm` `ink`:
- recurring window: `ArrowClockwise`, "Miesto nebude dostupné v tento deň.", action "Zablokovať" (blocks it for this date only);
- recurring window blocked for this date: the time in `ink-muted` and struck through, "Pravidelné, zablokované na tento deň", action "Aktivovať";
- one-off window: `Plus`, "Jednorazové okno", action "Odstrániť";
- a window that contains a confirmed reservation: **no action**, "Čas je rezervovaný, nedá sa zablokovať.", and under it a reservation row: `CalendarCheck`, the reserved time ("17:30 – 19:30"), "Rezervácia, KE 412 BC". A booking anywhere inside the window locks the whole window.

A day without a window shows "V tento deň nie je žiadne okno." and the text button "Pridať jednorazové okno" with `Plus` 20; a day that has a window has no add button. The calendar has no sticky bar: each action applies when its sheet or row action commits.

**Window sheets.** *Pravidelné okno*, from the time capsule in the weekly schedule: the title, the weekday in `body-sm` `ink-muted` ("Každý štvrtok"), Od and Do time fields side by side with a `Clock` 20, the primary "Uložiť okno" and the text button "Späť". *Jednorazové okno*, from the calendar: the same layout with the full date ("Štvrtok 10. 12. 2026") and the primary "Pridať okno". Above Od and Do both sheets have the row "Celý deň" in `body` with a settings switch at the right. When it is on, Od and Do stay in place but are disabled (`surface-muted` fill, 1px `border`, no shadow; the label, the time, the note and the `Clock` in `ink-subtle`; no tap and no focus), they keep showing their times, the sheet does not change its height, and the window covers the whole day (00:00 to 00:00), and wherever its times would be written it reads "Celý deň" ("voľné celý deň" on a nearest-spot card). Switching it off makes the same times (the ones entered before, or 09:00 – 17:00) editable again. Neither sheet has a helper text. Two changes ask a question first, with the confirm sheet (mockup 11j, 11k), right after the tap: removing the window of a weekday that has a confirmed reservation ("Odstrániť pravidelné okno?", "Nové rezervácie už nebudú možné. Rezervácie, ktoré sú už potvrdené, zostanú v platnosti.", button "Odstrániť"), and a recurring window that would overwrite one-off windows ("Nahradiť jednorazové okná?", "Jednorazové okná (17. 12.) sa nahradia pravidelným oknom.", button "Nahradiť"). A weekday without a reservation turns off without a question. The calendar marks a day that has a confirmed reservation with an `accent` dot; the transparent `accent` circle there marks today (see Availability calendar). Editing an existing window opens the sheet with its times filled in.

**Choosing a window time.** Tapping Od or Do opens the Picker window with the time wheel. The sheet stays as it is and nothing is confirmed separately; "Uložiť okno" / "Pridať okno" still saves the window. Here the window opens below the field, over the buttons of the sheet; the three-row wheel fits there without the sheet growing.

### Rezervovať

The form shows Dátum, Od and Do, with the helper "Zobrazené sú len voľné časy.". "Dátum" opens the Picker window with the date picker and the caption "Bodka označuje dni s voľným časom.". Od and Do each open a bottom sheet ("Začiatok", "Koniec") with the spot or start time as its subtitle and the primary "Potvrdiť"; they hold the time grid and, when part of the day is taken, one line saying which ("Od 11:00 do 13:00 je miesto obsadené."). The end times stop where the next booking starts. If someone else books the term before payment, Od and Do take the error edge with "Tento termín si medzitým rezervoval niekto iný. Vyberte iný čas.".

### Súhrn: Platba (prototype addition, not in the mockup)

Under the price breakdown a "Platba" block (`subhead`) holds one row: a 56 x 36px `surface` tile with a 1px `border` edge and the logo of the chosen way to pay (Visa, Mastercard or Google Pay), its name ("Visa ···· 4242" or "Google Pay") in `subhead`, and "Zmeniť" with a `ChevronRight` in `ink-muted`. The row is a 1px `border` card with `radius-lg` and no shadow. The default card is chosen first; with no saved card, Google Pay is chosen. A tap opens the sheet "Spôsob platby" (a drag handle, no X): one 64px row per saved card (logo tile, name, "Platná do MM/RR") and one for Google Pay, a 24px ring on the right that is a filled `CheckmarkCircle` on the chosen one; choosing closes the sheet. After a failed payment the text button "Zmeniť spôsob platby" opens the same sheet. The sheet has no "add a card": leaving the booking for Platobné karty would lose the chosen term and vehicle.

### Hľadanie adresy

Tapping the search field on Mapa opens its own screen with the same search row and bottom navigation. The field is a flat `surface-search` pill with no edge and no shadow (the orange caret shows the focus), `CaretLeft` replaces the magnifier, there is no filter button, and the map is replaced by the recent searches under "Nedávne" (`label` in `ink-muted`, padding 12px 16px 4px). A row is 64px with a 40px `surface-sunken` circle holding the clock icon 20 in `ink-muted` at the left, `gap` 14px, the title in `body-strong` over the subtitle in `body-sm` `ink-muted`, a divider under every row but the last, and an arrow 20 in `ink-muted` at the right. While typing, matching addresses replace the history. No result: "Adresu sme nenašli. Skontrolujte jej zápis.". Empty history: "Zatiaľ ste nič nehľadali. Vyhľadané adresy sa zobrazia tu.".

### Filtre

Tapping the filter button on Mapa opens a bottom sheet over the map (the Bottom sheet pattern: `scrim` down to the top of the bottom navigation, which stays visible, `shadow-sheet`, no close `X` but the drag handle, title "Filter miest" in `title`, left-aligned, with the text button "Vymazať filtre" in the same row at the right (`button-sm` `ink`, 44px target); it closes by dragging down or by a tap on the `scrim`). The recommended-spot row is hidden while it is open. The title row with the handle is fixed at the top of the sheet on `surface` while the body scrolls under it. The primary "Použiť" (56px, full width) is the last element of the body, 16px under the last field, and moves with the content; it is not pinned. Nothing sits under "Použiť". "Vymazať filtre" resets the fields to their defaults, removes the applied filter (every spot is shown again) and closes the sheet. The sheet is at most as high as the space above the bottom navigation minus a 32px strip, so a strip of `scrim` and map always stays visible above it, and no content may sit under the button. Body `gap-6`, 24px under the title. Sections are separated by `gap-6`; a field carries its own `label` above it and the sections have no `heading` of their own. In this order:

- **Termín:** "Dátum" as a full-width field ("Dnes", "Zajtra", otherwise "pia 27. 11."), then "Od" and "Do" side by side with `gap-3` ("09:30", "12:30"). Each field is an Input-height control (48px, `radius-md`, 1px `border-control`, `shadow-card`, `px-4`, value in `body` `ink`) with its `label` above. Defaults: today, Od the next half hour, Do three hours later. Tapping a field opens the Picker window at that field (date picker or time wheel); the other fields stay visible. Time rules: with today as the date, an Od in the past moves to the next half hour; when Od moves and Do is no longer after it, Do moves so the duration stays; a Do earlier than Od means the next day (overnight); Do equal to Od becomes Od + 30 minutes. The rules are applied when the Picker window closes, not while the wheel turns. While Do means the next day, the Do field shows "+1 deň" at its right in `body-sm` `ink-muted`.
- **Typ miesta:** a two-segment segmented control "Vonkajšie" / "Kryté", full width, with no label of its own.
- **Cena za hodinu:** one field with the label "Cena za hodinu", the value (the highest price the customer accepts) at the left and "€" in `body-sm` `ink-muted` at the right ("2,00").

There is no vehicle height field.

Nothing is filtered until the first "Použiť". After that the applied filter controls both the spot pins and the recommended-spot row (type, the highest price, and the whole interval inside one availability window of the spot); the row starts again at its first card when the list changes. When no spot matches, the map shows the empty note "Filtru nezodpovedá žiadne miesto." and no cards. Date and time live here and not in the header.

### Profil

Title ("Môj profil") and notification button in the header, plus the chip in owner mode. With `gap-6`: the account card (the 64px avatar placeholder, the same grey disc with a light silhouette as in the bottom navigation, the name in `heading`, the e-mail in `body-sm` `ink-muted`, a trailing `CaretRight`; it opens Upraviť profil), then the slide switch, then grouped lists. In owner mode one extra group sits directly under the switch, above every customer group, and carries the Stripe status badge under its first row when verification is unfinished. Moje miesta is not a row here because it is a tab, and there is one Notifikácie row for both modes.

### Upraviť profil

A detail screen (56px header, no bottom navigation, the owner chip in owner mode). A 96px avatar centred at the top with a "Zmeniť fotografiu" button on its lower right corner: a 36px `surface` circle with a 1px `border-control` edge, `shadow-card` and `PencilSimple` 18, inside a 44px hit area. Below, `gap-4`: "Meno" and "Priezvisko" side by side (`gap-3`), then "E-mail" and "Telefón", all ordinary inputs. The primary "Uložiť zmeny" is pinned at the bottom in a sticky bar while the body scrolls.

**Profile photo.** "Zmeniť fotografiu" in Upraviť profil opens a sheet titled "Profilová fotografia" (a drag handle and no `X`, like the spot sheet) with 64px list rows: `Images` "Vybrať z galérie", `Camera` "Odfotiť" and, only when there is a photo, `Trash` "Odstrániť fotografiu". After a photo is picked or taken, the same sheet changes to the preview "Náhľad fotografie": the photo in a 240px circular crop centred (drag or arrow keys move it, pinch or the slider under it zoom from 1× to 4×, the photo always fills the circle and the saved image is the square around it), the caption "Takto ju uvidia ostatní." in `caption` `ink-muted`, the primary "Uložiť fotografiu" and the text button "Vybrať inú", which returns to the options. The sheet closes with X or a tap on the scrim; nothing is saved until "Uložiť fotografiu".

### Prihlásenie

No header, no back button, no bottom navigation; `surface` page, `gutter` at the sides, safe areas at the top and bottom. The block from the logo to the Google button is centred in the free space: the logo as a 96px square at `radius-lg`, 16px below it "ParkPoint" in `title-login`, 40px below it the fields "E-mail" and "Heslo" (14px apart; the password has an eye button, `Eye` / `EyeOff` 22 in a 44px target, "Zobraziť heslo" / "Skryť heslo"), the right-aligned text link "Zabudli ste heslo?" (`label`, 44px), the primary "Prihlásiť sa", the divider "alebo" (1px `border` lines, `body-sm` `ink-soft`, 12px above and below) and the Google button. Pinned to the bottom: "Nemáte účet?" and the underlined link "Vytvoriť účet". The screen scrolls when it is short or the keyboard is open. Field errors show under the field after a submit; a failed sign-in shows the message block above the button that was pressed. While one way of signing in waits, its button is busy and the other disabled.

### Nastavenia a bezpečnosť

A detail screen on `surface-muted`, groups 22px apart, section labels in `segment` `ink-soft` 8px above their card. Vzhľad (`DarkTheme`, value: the current choice); "Prihlásenie": Heslo (`Key`, "Zmeniť"), Google (the logo at 20px, "Pripojené"); "Súkromie a zmluva": Povolenia aplikácie (`ShieldKeyhole`), Odstúpiť od zmluvy (`DocumentArrowLeft`, "do 24. 12. 2026", shown only for 14 days after registration); last, alone, Zrušiť účet (`Delete`, `danger`, no caret). In owner mode the title may truncate beside the chip.

### Vzhľad

A detail screen with one card (`surface`, 1px `border`, `radius-lg`, `shadow-card`, 18px top padding) and nothing else: three radio options side by side, "Svetlý", "Tmavý", "Predvolený". Each is a 100 x 128px drawing with `radius-preview` (they shrink on a narrow screen), 14px below it the label in `segment`, 8px below that a 20px radio. Not selected: a 1px `border` edge and a 2px `border-strong` ring. Selected: a 2px `accent` outline 2px away from the drawing, a 2px `accent` ring and a 10px `accent` dot. The drawings (tokens `preview-light-*` and `preview-dark-*`) show a small map, a card and the spot pin without its bottom shade; "Predvolený" is the light one with its right half dark. It is a native radio group with arrow keys.

## Content style

Slovak, formal vykanie, calm and exact like a bank: short sentences, say what happened and what to do, address through verbs ("Vyberte čas"), never "Ty" — including on controls, so the switch reads "Potiahnite". No humour, no exclamation marks, no emoji, no slang. Every string lives in one Slovak dictionary file, never inline.

**Money.** `0,80 € / hod`: decimal comma, two decimals, a non-breaking space before `€` and around `/`. Units `/ hod`, `/ deň`, `/ mes.`; a total is `3,20 €`; free is `Zadarmo`. Never `€0.80`, `0.8€` or `EUR`. Prices always include VAT and a fee breakdown appears before payment.

**Licence plate.** Written with spaces and no hyphen: `KE 412 BC`.

**Distance and time.** Under 1 km in metres rounded to 10 m (`350 m`), from 1 km with a comma (`1,2 km`). On the map, distance is measured from the selected search address, or from the customer's device position when no address is selected. Walking times never appear, because the customer arrives by car. A clock is 24h with a leading zero (`08:00`), a range takes an en dash with spaces (`14:00 – 18:00`), remaining time reads `zostáva 1:49 h` and a duration `4 hod 30 min`. Dates are `dnes`, `zajtra`, otherwise `pon 23. 11.`, and in history with the year, `18. 11. 2026`. Timezone Europe/Bratislava including DST. Currency and dates never wrap mid-value.

**Labels.** A button is an infinitive verb, one or two words, sentence case, no period; `OK`, `Odoslať` and `Ďalej` are banned on their own. A destructive label names the thing ("Stornovať rezerváciu") and its counter-option is "Ponechať" ("Zrušiť" for "Nahradiť", where keeping has no clear object). An error says what happened and then what to do, in two sentences at most.

**Mock data is held to the same standard as copy.** A term, a remaining time and a progress bar on one screen describe the same moment; the figures on the income card add up; and an owner screen never shows a reservation at an address that owner does not list.

## UX principles

How the interface should *behave and feel*, as principles that the layout rules above serve. They add no screens and no product logic; where a principle needs a number or a decision that does not exist yet, it is logged in Open question 16 and settled when the code exists.

1. **The customer is a driver, often in the car and often in a hurry.** The path from the map to a paid reservation is as short as the product allows, one decision per step, and nothing on it asks for a decision that can wait until after payment. A screen that adds a step to that path needs a reason written next to it.
2. **Reach with one thumb.** The action that completes a task sits in the lower half of the screen: the sticky bottom bar, the sheet buttons, the bottom navigation. The top of the screen holds what is read or changed rarely (title, bell, search, filters). Floating map controls stay within the thumb's arc at the right.
3. **Every action answers.** A tap changes something visible at once (the pressed fill, the button's loading state, a sheet closing). A result is stated in words where it happened: a confirmation sheet for payment, a message block inside a form, never a toast alone. Nothing happens silently, and nothing is celebrated with motion that delays the next step.
4. **A mistake is cheap before it is final and clear after.** Before money or a commitment, the user sees the amount, the term and the fee breakdown, and a destructive action asks once with its counter-option ("Ponechať"). After the commitment, the screen says what is now true (what was charged, what comes back, what happens next). Reversible actions are not confirmed; irreversible ones are.
5. **Payment failure is the most careful moment in the product.** Whatever fails (the card, the network, the confirmation after a successful charge), the screen first says whether money moved, then what the user can safely do, with one action. It never shows a code and never leaves the reservation in a state the user cannot name.
6. **The app works with what it has.** Without the location the map still opens on the city and asks for the position in context, not at launch. With a poor connection it keeps the last known content, marks it as offline, and does not block reading. Prediction and spot pins may be absent; the booking path may not.
7. **Everything on the screen is available without sight or colour.** Meaning is in words and icons, never colour alone; every control has a name for a screen reader; the map's content is reachable as a list (the nearest spots); text follows the system size up to a limit that keeps the layout intact; reduced motion removes pulses and fades, not information.
8. **First use explains once and gets out of the way.** The first launch asks for the location with one sentence saying why, and a first empty screen says what will appear and how it gets there. Nothing is repeated on later launches.

## Open questions

Appearance-relevant gaps. None of them invents behaviour.

1. **Resolved: ParkPoint commission.** No fee line appears on the main screens; the price shown there is the one the customer pays. The breakdown before payment keeps its `poplatok ParkPoint` line, and the percentage behind it is still a business decision. Resolved 25. 11. 2026.
2. **Resolved: the price-to-distance helper.** It is not built. The map ranks the nearest spots by distance and offers nothing else. Resolved 25. 11. 2026.
3. **Prediction price source.** The prediction layer is defined (soft blobs from the availability model); the city-parking price source behind the ±20 % estimate is not.
4. **The reservation state machine.** The set here is Nadchádzajúca / Prebieha / Ukončená / Stornovaná / Odstúpené. Confirm it matches the terms.
5. **Resolved: Obľúbené.** Superseded 19. 12. 2026 by the mockup: Rezervácie has three Tabs, Aktuálne / História / Uložené. A favourite is a saved spot, marked with `Bookmark`, and lives under Uložené, not at the top of História. `docs/specification.md` (Rezervácie) matches since 20. 12. 2026.
6. **Resolved: Odstúpené.** A withdrawn reservation stays in História. Resolved 25. 11. 2026.
7. **Owner-mode signal.** The black chip and the switch are the only markers. If testing shows people miss it, the fallback is a different bottom navigation in owner mode; for the switch itself, a plain `Zákazník | Majiteľ` segmented control is the fallback if the slide proves unclear.
8. **Resolved: wording of the payment button.** The button reads Zaplatiť. If Marek's review of the terms later demands the long label, it changes on this one button and nowhere else. Resolved 25. 11. 2026.
9. **Resolved: Suma vrátená.** The refund is always the whole amount, so the card states the words and shows no figure. Resolved 25. 11. 2026.
10. **Logo.** The mark is `public/favicon.svg` (a white P with a car on orange); the app icons in `public/icons` are made from it, the maskable one with the mark at 84 % so a round mask does not cut it. It appears in the browser tab, as the app icon and on Prihlásenie, not in the app header. Splash and onboarding are still the team's call.
11. **White on orange below 19px.** The selected segment, selected chip, Predikcia-on and slide-switch-on labels are white at 14 to 15px/600, which is 3.33:1 against the 4.5:1 requirement. The team chose white knowingly, so that every selected control reads the same way; switching those four labels to `ink` (5.39:1) is the entire fix if the choice is revisited.
12. **Resolved: where the owner-registration task lives.** The inline banner carries it on Prehľad. The current mockup does not show it yet. Resolved 25. 11. 2026.
13. **Resolved: Notifications screen.** Designed as a list of notification cards grouped by day (Notification card). Resolved 30. 11. 2026.
14. **The cancellation deadline and the entry code.** Resolved 15. 12. 2026: free cancellation is available until 60 minutes before the start. The entry code is shown 5 minutes before the start, or immediately after payment if the reservation is paid after the free-cancellation deadline. Cancellation terms must use the 60-minute deadline. The statutory right of withdrawal remains separate and unaffected.
15. **Partly resolved: Availability and blocking times.** Designed as a weekly schedule with at most one window per day, an availability calendar, two window sheets and a time wheel (Dostupnosť miesta). A window with a confirmed reservation offers no "Zablokovať". Resolved: one-off windows can be added only on dates without a recurring window; a blocked recurring window must first be reactivated. The mock backend now computes bookable time from weekly windows, one-off windows, date blocks and confirmed reservations, and rejects changes that conflict with confirmed bookings. Still open: (a) the specification allows one block from a date and time to a date and time across several days; the design blocks only one window on one date, so a multi-day absence means blocking day by day; (b) the schedule of a new spot before the owner opens it; (c) persistence in the database and migration; (d) whether an overnight window may overlap the next day's window; (f) the calendar row of a recurring window no longer says that it is the weekly one; (g) the wheel title does not say whether the start or the end is being chosen. Updated 19. 12. 2026.
16. **UX details to settle in code.** The principles in UX principles need figures and a few decisions that do not exist yet: the maximum number of steps from the map to a paid reservation (1); which map controls move down within thumb reach (2); the motion and haptic feedback after a successful payment (3); the exact wording and recovery path for each payment failure, including a successful charge without a confirmation (5); the last-known-content rules offline and how old content is marked (6); the largest system text size the layout supports (7); the first-launch location prompt and the first empty screens (8). Each is decided together with the screen it belongs to and then written into the relevant component or pattern.
17. **Parking labels from the base map.** The current map code draws a grey "P" at every public car park found in the OpenStreetMap data (zoom 16 and closer). The Map section says the only pin in the product is the booked pin and that every other icon is filtered out, and a customer could take such a "P" for a ParkPoint spot. Decide: remove them, or allow them and write the rule here. Until then the Map section stands.
18. **Resolved: pin position.** The 100 m disc (earlier 75 m in code) was retired on 19. 12. 2026 in favour of the spot pin. The nearby API returns the exact stored position in `position`; the client does no shifting. Frontend mock fixtures use the same exact positions as the backend. Resolved 20. 12. 2026.
19. **Unavailable spot on the detail.** Only "Momentálne dostupné" is worded; the text for a spot that is not available right now is missing.
20. **Filter sheet gaps.** The sheet has a clear button "Vymazať filtre" (added 12. 12. 2026, reversing the decision of 5. 12. 2026; moved to the title row 13. 12. 2026). The mockup shows no "all" value for Typ miesta (one of the two segments is always selected), no state for a vehicle higher than every spot, Resolved 13. 12. 2026: the date and time fields open the Picker window at the field (see Filtre), replacing the decision of 12. 12. 2026. Still open: the "all" value and the too-high vehicle; decide before the filters are wired to the API. Updated 12. 12. 2026.
21. **Pure black in the bottom navigation.** The bottom navigation uses `ink-nav` #000000 at weight 800, while all other text is `ink` #171717 at weight 700 or less. Decide whether to unify on `ink` or keep the navigation as the one exception. Updated 6. 12. 2026.
22. **Recommended spot row.** Decided 7. 12. 2026 and changed 11. 12. 2026: the cards run from the nearest at the left edge to the farthest at the right (they first alternated outwards from a centred nearest spot), a swipe moves exactly one card, and a dragged sheet closes past about 40% of its height or on a flick, otherwise it snaps back. Still open: whether a swipe highlights the matching pin, and what the row shows when only one spot is nearby. The row also replaces the "two fixed cards" rule. Updated 7. 12. 2026.
23. **Locate glyph and Fill icons.** The locate glyph is drawn and not from the icon library, and the filled variant is used for five things instead of three. Confirm both or revert. Updated 6. 12. 2026.
24. **Weight 400 on the nearest-spot card.** The mockup draws the distance line on the nearest-spot card in `border-strong` (#767676) at weight 400, while this document says `border-strong` is never a text colour and Inter 400 is not loaded (no Inter font is loaded in the code yet at all). The code uses `border-strong` at 500. Either load Inter 400 and keep it as the one exception, or move the line to `ink-muted` at 500. Updated 11. 12. 2026.
25. **Resolved: Entry code on the active card.** Superseded 19. 12. 2026 by the mockup: the Ticket shows the code once the server has released it, and the booking card on the map carries it in the code pill. `docs/specification.md` (Rezervácie) now says the same; the 5-minute and payment rules in question 14 are unchanged. Resolved 20. 12. 2026.
26. **Type below 12px.** `micro` (11/14, uppercase) is used on the ticket and the income card, and the chart axis labels in 4a are 11px. The rule "caption 12 is the smallest" is broken by the mockup. Either raise `micro` to 12 or accept it as the one exception. Opened 19. 12. 2026.
27. **Tap targets under 44px in the mockup.** The ⋮ circle on photo cards and the stepper buttons in lists are 40px, the 2b chevron and the expand buttons are 36px, the pin is 40 x 48, the avatar edit button is 36px. The pseudo-element extension to 44px must be added in code, or the targets enlarged. Opened 19. 12. 2026.
28. **Resolved: pins versus discs.** The disc is retired and the pin is the only spot marker before payment. Resolved 19. 12. 2026; see Spot pin and Open question 18.
29. **Greys.** The mockup uses #737373 widely (inactive tabs, day numbers, hints). It is now the token `ink-soft`, which breaks the earlier rule of two greys; confirm. #525252 and #767676 in the mockup were normalised to `ink-muted` and `ink-soft`. Opened 19. 12. 2026.
30. **Orange selection in the wizard.** Decided 19. 12. 2026 by the owner of the design: selection in Pridať miesto is orange (type tile, radio, price callout), which breaks "selected never orange" used everywhere else (payment-method tile, vehicle, filters). Revisit if the wizard looks inconsistent next to those screens. The 3 uses are the only orange selection.

31. **Mockup pin versus the earlier rule.** The mockup (1a, 1c, 16a) draws the spot pin as a white teardrop with an orange disc, a shade and a soft shadow, and no ground mark. The earlier text here asked for an orange teardrop with a ground mark and no shadow or gradient. The mockup was followed; the pin shadow and the disc shade are the one exception to "never a shadow" and "no other gradient". Opened 19. 12. 2026.
32. **Spot sheet and row spacing from the mockup.** The spot sheet now follows 1c (full-width photo with the text on it, a distance pill) instead of the older inset 16:9 photo. The row is padded 18px on both sides, sits 16px from the map bottom, and the controls above it are 8px away (earlier 12 / 12 / 12). The title weight on the sheet is 800 (the token `title` is 700). Opened 19. 12. 2026.

33. **Confirm sheet buttons versus the stacked rule.** The Bottom sheet rule stacks two actions full width. The confirm sheet (11j, 11k) puts "Ponechať" and the `danger` confirm side by side at the right, as the owner of the design decided. Either extend the stacked rule with this exception (done in the text above) or move the confirm sheet to the stacked layout. Opened 20. 12. 2026.
34. **Orange markers in the availability calendar.** Today has an `accent` circle at 20% opacity and a day with a confirmed reservation has a 6px `accent` dot (until 22. 12. 2026 the circle marked the reserved days). Neither is in the list under The orange rule, and the transparent circle also stretches "one orange" and "nothing is transparent outside the listed exceptions". Confirm both and add them to the list, or move today to a `border-strong` ring. Opened 20. 12. 2026, changed 22. 12. 2026.
35. **Rows and capsules under 44px.** The weekly-schedule capsule is 40px in the code (44px in 5d) so that fixed 64px rows fit; it is covered by Open question 27. The `danger` confirm label is 19px (`button`), the cancel label 16px at 600. Opened 20. 12. 2026.

36. **Platobné karty and Google Pay.** The prototype calls the screen "Platobné karty" and keeps only cards (Visa or Mastercard by the first digits; any other number gets Visa), while the mockup says "Platobné metódy" and draws a Google Pay tile in the add screen. In the prototype Google Pay exists only as a choice in the checkout sheet "Spôsob platby", with no real Google Pay window. With Stripe, Google Pay is a button at checkout that returns a token which the app passes to Stripe; it is not a saved payment method. Decide how it is wired through Stripe, and whether the screen keeps the name "Platobné karty". The tokens for the card gradients are in Card gradients. Opened 20. 12. 2026.

## Before shipping a screen

A checklist, not a source of rules: where it and the sections above disagree, they win.

1. Every colour, size, radius and spacing comes from a token; no raw hex and no arbitrary value.
2. Shadows only as listed in Elevation and focus, never below a primary, text or destructive button; nothing is transparent outside the listed exceptions.
3. One orange thing that commits; no orange text, no orange selection, no orange icon under 24px.
4. Nothing on orange is under 14px or lighter than weight 600.
5. Text greys only from the list: `ink`, `ink-muted`, `ink-soft`, `ink-placeholder` (and `ink-on-dark` on dark).
6. Every status has an icon and a word, never a colour alone.
7. Every tap target is at least 44px and every icon-only button has a Slovak `aria-label`.
8. Focus is `:focus-visible` with the `ink` outline, except text fields, which show only the 2px `border-selected` edge; no `ring`, no orange border.
9. The loading, error and empty states exist, not just the happy path, and the screen answers every action (UX principles).
10. Slovak is formal, money and times follow the content rules, and the mock data adds up.
11. A row menu opens actions; the card itself opens the detail (except the Moje miesta listing card, which opens nothing).
12. The map carries its attribution: visible on load, then reachable through the info button.
