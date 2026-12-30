# ParkPoint design.md

Revised 30. 12. 2026: every section compared with the code of the app and aligned to it. Where this document and the ParkPoint design 2.0 mockup differ, the mockup is the authority and this document follows it.

## About this document

This document governs **appearance and layout**: tokens, type, spacing, components, states and the way text is formatted. It is written so that a value is stated once, in one place, and everything else points at it.

It deliberately does **not** contain: what a screen does, which fields it has or where it navigates (that is `specification.md`); contractual or legal rules (those are the VOP — only a design consequence of one is recorded here, in a line); product logic and product decisions; file names, mockup inventories or handover notes; any code beyond the copy of `src/index.css` in Tailwind theme.

Where this document and `specification.md` disagree, the specification wins and the gap is logged under Open questions. Build appearance only from here, never product logic.

**Non-negotiables**, each a pointer to the section that defines it: one orange and nothing but (The orange rule) · one soft shadow family, never on buttons (Elevation and focus) · tokens or nothing (Tailwind theme) · one family, the system font (Typography) · every screen designs its loading, error and empty state (Screen patterns and states).

Scope of v1: mobile-first, design width 390 px, light and dark (Dark mode). UI language Slovak with formal vykanie; this document is English, as is everything in the repository. Stack: React (plain JavaScript) + Vite + Tailwind CSS 4 + MapLibre GL JS over OpenFreeMap vector tiles; Capacitor later.

## Color

This section is the light theme; the dark values are in Dark mode. Values live here and in the `@theme` block, which is a verbatim copy. Text needs 4.5:1; large text (24px, or 18.66px bold) and non-text marks (control borders, icons, focus rings) need 3:1 (the resting control edge is the one knowing exception). All ratios are computed, not estimated.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `surface` | #ffffff | Cards, sheets, inputs, nav, header, map controls | ground |
| `surface-muted` | #f5f5f5 | Page background, disabled fills, unavailable states, skeletons, photo placeholder | ground |
| `surface-sunken` | #ebebeb | Segmented track, empty-state circle, leading circle of a search row, the chevron circle of the Nadchádzajúce stack, the ground under a photo and the photo placeholder (the compact card on the map uses `surface-muted`), a pressed row on `surface` in História | decorative |
| `surface-button` | #f0f0f0 | Fill of the quiet buttons: the back caret of the booking header, "Vybrať iný dátum", "Upraviť profil", the calendar button and SMS of the owner, "Nahlásiť prekročenie času", the save button on a nearest-spot card, the chevron of the vehicle stack, the used "Použiť" | ground |
| `surface-hatch` | #e6e6e6 | Ground of an occupied time and of the 10-minute buffer on both timelines (`bg-hatched`), and of its two labels | ink-muted 8.3 on it |
| `hatch` | #d6d6d6 | The diagonal stripes of `bg-hatched`, nothing else | decorative |
| `surface-pressed` | #dedede | The pressed filter button of the search pill, nothing else | ground |
| `surface-search` | #f1f3f4 | The flat search field on Hľadanie adresy, nothing else | ground |
| `border` | #e5e5e5 | 1px dividers, outlines of small tiles and of some surfaces over the map (Map shadows), chart lines, timeline line in História; as a fill: wizard segments to come, an empty photo slot of the wizard | 1.26 on surface (never a control edge) |
| `border-strong` | #767676 | Dashed photo slot, placeholder and error glyphs, the off track of the settings switch, the ring of an unselected radio, unselected values of the time wheel, an unavailable day | 4.54 on surface, 4.17 on surface-muted |
| `border-control` | #d4d4d4 | Resting edge (1px) of inputs, picker fields, time capsules, the Google button and the avatar edit button, with `shadow-card`; without a shadow on "Ponechať" and the 40px stepper buttons | 1.48 on surface (deliberate exception, see Elevation and focus) |
| `border-selected` | #8f8f8f | The 2px edge of a focused field or a selected option | 3.23 on surface, 2.97 on surface-muted |
| `ink` | #171717 | Primary text, icons, amounts; and the dark fills (The other colors) | 17.93 on surface, 16.44 on surface-muted |
| `ink-muted` | #404040 | Every ordinary secondary text: addresses, status labels, hints; icons beside or inside a row (reservation detail, calendar, search) | 10.37 on surface, 9.51 on surface-muted |
| `ink-subtle` | #8a8a8a | Disabled text and non-essential hints only | 3.45 on surface (never essential text) |
| `ink-secondary` | #525252 | The quiet line of the booking screens, the spot sheet and detail, Profil, Upraviť miesto and the owner's timeline: second lines, units, values, hour labels | 7.81 on surface, 7.17 on surface-muted |
| `ink-search` / `ink-search-hint` | #1f1f1f / #5e5e5e | The text of the search pill: an address or a term / the default text. Nothing else | 16.48 / 6.48 on surface |
| `ink-soft` | #737373 | Inactive tab label, section labels, weekday captions, units and the distance line of a nearest-spot card, helper under a wizard field | 4.74 on surface, 4.35 on surface-muted (large text only on the page grey) |
| `ink-placeholder` | #a3a3a3 | Placeholder text, times before the earliest allowed one on the wheel, the lock of a locked row, the dot of a cancelled visit and of a paused listing; never essential text | 2.52 on surface (never essential) |
| `ink-nav` | #000000 | Icons and labels of the bottom navigation | 21.00 on surface |
| `on-ink` | #ffffff | Text and icons on an `ink` fill | 17.93 on ink |
| `accent-tint` | #fff4ee | Fill of the selected type tile in Pridať miesto, always together with a 2px `accent` edge; nowhere else | decorative |
| `accent` | #ff4d00 | The one orange; see the rule below | 3.33 with white; 5.39 with `ink`; 3.33 on surface, 3.05 on surface-muted |
| `on-accent` | #ffffff | Text and marks on `accent` | 3.33 on accent |
| `booking-done` | #e0e0e0 | A finished reservation on the owner's timeline | ink-muted 7.8 on it |
| `booking-next` | #ffcfba | An upcoming reservation on the owner's timeline, nowhere else | ink 12.9 on it |
| `success` | #16a34a | Payment confirmed, the success message block, the shield of free cancellation | 3.30 on surface; 3.15 on success-surface |
| `success-surface` | #f0fdf4 | Success message block | ink 17.13 on it |
| `success-on-dark` | #22c55e | The dot of something active or in progress: on a photo badge, on an `ink` block, beside a spot name on Prehľad and in the reservation sheet | 8.1 on ink |
| `on-success` | #ffffff | Text or icon on a `success` fill (not used at present) | 3.30 on success |
| `danger` | #dc2626 | Error, destructive action, the dot of an incomplete listing | 4.83 on surface, 4.43 on surface-muted, 4.41 on danger-surface |
| `danger-surface` | #fef2f2 | Error message block | ink 16.39 on it |
| `on-danger` | #ffffff | Text or icon on a `danger` fill | 4.83 on danger |
| `ink-on-dark` | #a3a3a3 | Secondary text on an `ink` surface (ticket); the dark end of the chip on a payment card (the light end is `card-chip`) | 7.5 on ink |
| `line-on-dark` | #333333 | Dividers and the empty part of the ring on an `ink` surface | decorative |
| `perforation-on-dark` | #525252 | The dashed tear line of a ticket | decorative |
| `chip-on-photo` | rgba(23,23,23,0.72) | Price pill, status pill, default pill and the round ⋮ button on a photo | n/a |
| `photo-fade-card` | black 0 at 40 % to 0.80 at 100 % | Lower part of every photo that carries white text: photo cards and Photo screens (`bg-photo-fade-card`) | n/a |
| `photo-fade-ticket` | transparent at 58 % to solid `ticket` | The photo of the active ticket (`bg-photo-fade-ticket`) | n/a |
| `map-user-halo` | rgba(10,108,255,0.14) | Halo behind the user-position dot | map layer |
| `user-dot` | #0a6cff | The user-position dot and nothing else | map layer |
| `search-divider` | rgba(0,0,0,0.14) | The line between the two buttons of the search pill | decorative |
| `map-pin-ground` | rgba(23,23,23,0.14) | Ground mark under the booked pin and the pin of the wizard map | map layer |
| `pred-easy` | rgba(22,163,74,0.38) | Prediction: easy to park | map layer |
| `pred-mid` | rgba(234,179,8,0.42) | Prediction: moderate | map layer |
| `pred-hard` | rgba(220,24,24,0.58) | Prediction: hard to park | map layer |
| `scrim` | rgba(23,23,23,0.40) | Behind an open sheet | n/a |
| `on-photo-muted` | rgba(255,255,255,0.78) | Secondary line on a vehicle card and a payment card | n/a |
| `handle-on-photo` | rgba(255,255,255,0.70) | The inactive dots of the photo swiper | n/a |

Three more groups of tokens belong to one place only: the card gradients (Card gradients), `preview-*` (the drawings in Typ mapy and Vzhľad, values in Tailwind theme) and `map-*` colours of the base map (Map; they live in `src/features/map/mapTheme.css`, not in `@theme`).

### The orange rule

There is exactly one orange and no darker or lighter variant. The light orange `booking-next` marks an upcoming reservation on the owner's timeline and nothing else. A pressed control is darkened (in dark mode lightened) by a brightness filter, which is not another color. The only derived values are the same orange with alpha, used under the line of the income chart on Prehľad. A translucent orange anywhere else, including a tinted card, outline or badge, is not allowed. Another derived value is `accent-tint` (#fff4ee), the pale fill of the selected type tile in the Pridať miesto wizard (next paragraph), and nowhere else.

**Orange fills** the Predikcia pill while it is on (dark mode only), the primary (commit) button, the selected segment, the on track of the settings switch, the thumb of the mode switch, the disc inside the spot pin (a white teardrop with a white "P" on the disc), the segments done in the wizard Pridať miesto (4px), the round "Navigovať" button on the active ticket, the round call button in the owner's reservation sheet, the 6px dot of a day with a reservation (owner's timeline and calendars) and the unread dot (9px on the bell, 8px in the notification list). It **colours** the active nav icon with its indicator bar (for Profil, the ring around the avatar), the 3px underline of the active tab in Rezervácie, the remaining part of the ring on the ticket, the line, area and end dot of the income chart, the bookmark of a saved spot, the filter glyph while a filter is applied, the outline, ring and dot of the chosen appearance in Vzhľad, and the text caret with its drop handle. That list is complete: anything not on it is not orange.

**Orange is never** a border of any control (focused and selected included; the one exception is the chosen appearance in Vzhľad), a header, a solid card or panel, body text, or a second filled button on one screen. The exception, decided 19. 12. 2026 from the mockup, is the Pridať miesto wizard, where a selection is orange: the selected type tile (2px `accent` edge on `accent-tint`) and the selected radio (`accent` ring and 10px `accent` dot). Everywhere else a selection is never orange. It is never a text color on white or grey at any size (a day name such as "Zajtra" is `ink`), and never an icon colour under 24px, with two exceptions that mark a state: the filled bookmark of a saved spot (18 or 20 on a card) and the filter glyph (22). Outside those exceptions the selected state of a radio, a tile or a row is a 2px edge or ring in `border-selected` or `ink`.

**A small orange mark on grey** gets a `surface` block or a white ring behind it, because orange on the page grey is 3.05:1, barely over the bar; the end dot of the income chart and the unread dot on the bell carry that ring, and the disc of every pin sits on its white teardrop.

**Text on orange is white.** At `button` size (19px/700) that is 3.33:1 and clears the large-bold bar. Below it, the label of a selected control — the selected segment and the chosen mode on the thumb of the mode switch — is white at 15px/600 or 16px/600, which is 3.33:1 against a 4.5:1 requirement, a knowing exception (Open question 11). Nothing smaller than 14px and nothing lighter than 600 ever sits on orange. White marks that are not text, such as an icon on a round orange button, are allowed on orange at 3:1.

### The other colors

**The text greys, each with a job.** `ink` is primary text. `ink-muted` (#404040) is every ordinary secondary text. `ink-soft` (#737373) is only the quiet layer: inactive tab labels, section labels, weekday captions, units. `ink-placeholder` (#a3a3a3) is placeholder text, never anything the user must read; on an `ink` surface the same value is `ink-on-dark`. `ink-secondary` (#525252) is the quiet line on the 2.0 screens (second lines, units, values and hints on the booking screens, the spot sheet and detail, list rows, Profil, the reservation detail, Upraviť miesto, the price recommendation and the owner's timeline); `ink-search` and `ink-search-hint` only the text of the search pill; #8a8a8a is not a secondary text (`ink-subtle` stays for disabled text). `border-strong` (#767676) is for dashed slots, glyphs and switch tracks; as a text colour only for an unavailable day, the unselected values of the time wheel and the disabled "Použiť" of the price recommendation.

**Green and red are functional, not brand.** They always come with a word, and with a Fluent icon or, for a state, a dot. White on a solid fill is allowed (red 4.83:1; green 3.30:1, which passes only as large bold text), so a solid green or red fill carries only a `button`-size label or an icon. On a tint the word is `ink` and the color lives in the tint and the icon. Text is never green. Red text is allowed on `surface` only, for the message under a field (`caption`) and for a row or menu item that deletes, cancels the account or signs out. They never fill a primary action except the final confirm of a destructive sheet. There is no warning color.

**Black** is text, icons and amounts. It is also a fill where a component below says so, for example the "Majiteľ" chip, the offline banner, a selected day, the active ticket, the chosen time on the booking timeline, a reservation in progress on the owner's timeline, "Použiť" of the price recommendation, the income chart label or the calendar button of the owner's timeline.

**Disabled** is a `surface-muted` fill with `ink-subtle` text and no pressed state. Exceptions: "Použiť" of the price recommendation is a `surface-button` fill with `border-strong` text, a round stepper only turns its glyph `ink-subtle`, and the back button and the payment row go to 35 % opacity while a payment runs.

### Card gradients

The cards of Moje vozidlá and Platobné karty carry a 135° gradient from the first to the second colour. White text on the lightest stop has at least 4.5:1 on every one (teal 5.47 and emerald 5.48 are the lowest). The colour is chosen once when an item is added (a random one that no item in the list has yet, any of the ten when all are used) and is stored with the item as its key, so it never changes. `card-black` and `card-charcoal` are the two payment cards drawn in the mockup (Visa 4242, Mastercard 8817); they are not in the random pool. `card-sheen` is the pale circle in the corner of a payment card. The chip on a payment card goes from `card-chip` (#e5e5e5, the same in both themes) to `ink-on-dark` and is only close to the drawn colours.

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

## Dark mode

Decided 30. 12. 2026 and drawn on the pages "Dark mode" and "Dark mode – states" of the ParkPoint design 2.0 mockup. **Built, the base map included:** the dark values are the `:root[data-theme="dark"]` override in Tailwind theme and in `mapTheme.css` (Map). What has not been checked on a real screen is in Open question 38. This section is the whole specification of the dark theme; every other section describes the light one, and anything not mentioned here (type, spacing, radii, layout, motion, icons, texts) is the same in both.

**Choosing the theme.** Vzhľad offers "Svetlý", "Tmavý" and "Predvolený". The choice is stored on the device, not in the account. With nothing stored the choice is "Predvolený", which follows the setting of the phone and changes with it while the app is open. The theme is marked once on the root element and only token values change; a component never asks which theme is on. It is set before the first paint, so the app does not flash white, and `color-scheme` and the `theme-color` of the browser follow it.

### Principles

- **Higher is lighter.** On a dark ground a shadow is invisible, so height is shown by a lighter grey: page `surface-muted`, card, bar and sheet `surface`, a control or block inside them `surface-raised`, a selected thing `ink-fill`.
- **What is black in light mode is a raised grey in dark mode.** The dark fills do not turn white. This is final (variant B, confirmed 30. 12. 2026); its price is that a selected thing is quieter than in light mode, so it always keeps its second sign (position, word or dot).
- **The orange does not change:** `accent` #ff4d00 with white on it, and The orange rule holds as it is.
- **No pure black and no pure white as a ground or a body text.** White stays only on orange, on red, on a photo and on `ink-fill`.
- **Photos are never darkened** and keep their fades.

### Token values

`=` means the light value stays.

| Token | Dark | Contrast and notes |
|---|---|---|
| `surface-muted` | #121212 | The page |
| `surface` | #1e1e1e | 1.12 against the page: the step is quiet, the content carries the card |
| `surface-sunken` | #2a2a2a | The segmented track, circles, photo placeholder; lighter than the card, not darker |
| `surface-button` | #2a2a2a | `ink` 13.17 on it |
| `surface-pressed`, `surface-search` | #2a2a2a | `surface-search` is not drawn yet |
| `surface-hatch` / `hatch` | #242424 / #383838 | `ink-muted` 10.47 on the ground |
| `border` | #333333 | 1.32 on `surface`, decorative |
| `border-control` | #4a4a4a | 1.88 on `surface`, the same knowing exception as in light mode |
| `border-strong` | #8a8a8a | 4.83 on surface, 5.43 on surface-muted |
| `border-selected` | = #8f8f8f | 5.15 on surface, 4.44 on surface-raised |
| `ink` | #f5f5f5 | 15.29 on surface, 17.18 on surface-muted, 13.17 on surface-raised |
| `ink-muted` | #d4d4d4 | 11.25 on surface, 12.64 on surface-muted |
| `ink-secondary`, `ink-search-hint` | #b3b3b3 | 7.95 on surface, 8.93 on surface-muted |
| `ink-soft` | #a3a3a3 | 6.61 on surface, 7.43 on surface-muted |
| `ink-placeholder`, `ink-subtle` | #8a8a8a | 4.83 on surface, 4.16 on surface-raised; never essential text |
| `ink-search`, `ink-nav` | #f5f5f5 | As `ink`. The shade inside the pin uses `pin-shade` |
| `on-ink`, `on-accent`, `on-success`, `on-danger` | = #ffffff | On `ink-fill` 10.86 |
| `accent` | = #ff4d00 | 5.01 on surface, 5.63 on surface-muted, 4.32 on surface-raised; white on it 3.33 |
| `accent-tint` | #3a1c0e | `ink` 14.24 on it; not drawn yet |
| `booking-done` | #2a2a2a | `ink-muted` 9.68 on it |
| `booking-next` | #5c2a14 | `ink` 10.72 on it |
| `success` | #22c55e | 7.32 on surface, 8.22 on surface-muted; the same value as `success-on-dark` |
| `success-surface` / `danger-surface` | #12291a / #331616 | `ink` 14.19 / 15.20 on it; not drawn yet |
| `danger` | #f87171 | Text, icons, the dot and the error edge: 6.03 on surface, 6.77 on surface-muted |
| `ink-on-dark` | = #a3a3a3 | 5.69 on the ticket |
| `line-on-dark` / `perforation-on-dark` | #4a4a4a / #6b6b6b | Lighter, because the ticket is lighter |
| `chip-on-photo`, `photo-fade-card`, `on-photo-muted`, `handle-on-photo` | = | They lie on a photo |
| `photo-fade-ticket` | transparent at 58 % to solid `ticket` | Must end in the exact fill of the ticket |
| `search-divider` | rgba(255,255,255,0.18) | |
| `map-user-halo`, `user-dot` | = | |
| `map-pin-ground` | rgba(0,0,0,0.35) | |
| `pred-*` | = | Not checked over the dark map yet (Open question 38) |
| `scrim` | rgba(0,0,0,0.60) | Only over an ordinary screen, see Sheets below |
| `card-black-*` | #3d3d3d to #1e1e1e | The light pair would melt into the page; `card-charcoal-*` and the colour gradients stay |

**New tokens.** In light mode one token does two jobs that part in the dark, so these are added in both themes:

| Token | Light | Dark | Takes over |
|---|---|---|---|
| `ink-fill` | #171717 | #3d3d3d | Every dark fill listed under Black (The other colors) except the ticket: the "Majiteľ" chip, a selected day, the chosen time, a reservation in progress, "Použiť" of the price recommendation, the chart label, the offline banner, the calendar button while another day is shown. `ink` stays for text and icons only |
| `ticket` | #171717 | #1e1e1e | The fill of the active ticket |
| `surface-active` | #f5f5f5 | #2a2a2a | A pressed row, tab or text button |
| `card-active` | #ffffff | #2a2a2a | The fill of a pressed card (`press-surface`) |
| `search-active` | #ffffff | #333333 | A pressed icon button on Hľadanie adresy |
| `predict-on` | #171717 | #ff4d00 | The Predikcia pill while it is on |
| `press-brightness` | 0.9 | 1.2 | The press filter: darker in light, lighter in dark. A picker field stays at 0.9 |
| `press-card-brightness` | 0.9 | 1 | The same filter on a card: none in dark, because it would lighten the photo too |
| `surface-raised` | #ffffff | #2a2a2a | Inputs, picker fields and time capsules, which lie on `surface` |
| `code-block` | #f5f5f5 | #2a2a2a | The entry code block on the reservation detail and the tiles on Detail miesta |
| `skeleton` | #e5e5e5 | #2a2a2a | Skeleton blocks |
| `count-fill` | #e5e5e5 | #3d3d3d | The count beside Nadchádzajúce |
| `history-ground` | #ffffff | #121212 | The ground of the tab História |
| `track-off` | #767676 | #5a5a5a | The off track of the settings switch; its white thumb has 6.90 |
| `sheet-handle` | #d4d4d4 | #5a5a5a | The drag handle |
| `perforation-stub` | #d4d4d4 | #525252 | The tear line of the small stubs |
| `danger-fill` | #dc2626 | = | The fill of a destructive button: white 4.83. `danger` stays for text and icons, where #dc2626 has only 3.45 on the dark `surface` |
| `fixed-white` | #ffffff | = | What must stay white: the thumb of a settings switch, the teardrop of the pin, the ring of the user dot, the handles of the chosen time, the tile behind the Visa and Mastercard logos |
| `scrim-map` | rgba(23,23,23,0.40) | transparent | The scrim behind a sheet over the map |
| `ring-map` | transparent | #3a3a3a | The 1px ring of what floats over the map |
| `pred-easy` | rgba(22,163,74,0.38) | rgba(34,197,94,0.65) | Prediction: easy to park |
| `pred-mid` | rgba(234,179,8,0.42) | rgba(250,204,21,0.55) | Prediction: moderate |
| `pred-hard` | rgba(220,24,24,0.58) | rgba(255,64,64,0.72) | Prediction: hard to park |
| `pin-dimmed-brightness` (filter) | 1 | 0.5 | The pins that are not selected while the spot card is open |
| `ink-fill-pressed` | #404040 | #454545 | The pressed `ink-fill`: "Vybrať iný dátum" while another date is chosen |
| `on-fixed-white` | #171717 | = | A brand written as text on the `fixed-white` tile of a payment card |
| `pin-shade` | #000000 | = | The shade inside the spot pin |
| `ring-card` | transparent | #333333 | The 1px ring of a stack card, a payment card and a free hour |
| `sheet-map-drop` | transparent | rgba(0,0,0,0.35) | The `0 -8px 24px` shadow of a sheet over the map |
| `today-fill` | #e5e5e5 | transparent | The square of today in a calendar |
| `today-ring` | transparent | #8a8a8a | The 1px inset ring of today (`shadow-today`): a grey fill would look like the selected day |
| `card-chip` | #e5e5e5 | = | The light end of the metal chip on a payment card |

A colour token must not share its name with a custom utility: `--color-X` also creates the class `bg-X`, so it would collide with `@utility bg-X`.

### Elevation

- The soft shadows stay in the code but do nothing visible. Where two dark surfaces overlap, a 1px ring takes over (as a `box-shadow` of `0 0 0 1px`, so the size does not change). The ring is part of the shadow token: `shadow-stack` (`shadow-group` for a card in a stack), `shadow-payment-card` (`shadow-card` for a payment card), `shadow-hour`, `shadow-sheet-map` (`shadow-sheet` for a sheet over the map) and the four map shadows.
- **Ring in `ring-card` (#333333, the colour of `border`; no ring in light mode):** the cards of a stack (Nadchádzajúce, vehicles), a payment card, a free hour on both timelines.
- **Ring in `ring-map` (#3a3a3a):** everything floating over the map: the search pill, Predikcia, the map type, info and locate buttons, the nearest-spot cards, the booking card and every sheet over the map. No ring in light mode.
- A plain card on the page has no ring; the grey step is enough.
- Today in a calendar has a 1px inset ring (`shadow-today`, `today-ring`) and no fill; a selected today looks like any selected day.

### Sheets

- **Over the map the screen behind is not darkened.** The map is lighter than the sheet, so darkening it would remove the very difference that separates them. The sheet is `surface` with the `ring-map` ring and the shadow `0 -8px 24px` at 35 % black. This holds for the spot card with its detail, the filter and the map type sheet.
- The scrim element stays there with `scrim-map`, which is transparent in dark mode: a tap outside the sheet still only closes it and does not reach the control under the finger.
- **On the spot card the other pins darken to 50 % brightness** (`pin-dimmed`; never see-through) and the selected one stays full, because without the scrim nothing else would mark it. All pins keep the same size and drawing.
- **Over an ordinary screen the `scrim` stays**, at 60 %: the page behind is almost black and the sheet is lighter than it.

### Components that need a word

- **Press:** everything lightens in dark mode (`press-brightness`, `surface-active`); only a picker field darkens. A photo, a logo or a drawing never lightens: a card lightens only its fill (`press-surface`, `card-active`), and what is only a picture (a card in Uložené, the tiles of Typ mapy and Vzhľad with `press-picture`) only scales.
- **Bell:** a `surface-sunken` circle while pressed, in both themes.
- **Typ mapy:** the drawing of the default map uses the dark map colours.
- **Pin:** the same in both themes, a white teardrop with the orange disc and the white "P".
- **Mode switch:** the same as in light mode (Slide switch), an `accent` thumb on a `surface-sunken` track; only the track and the label that is not chosen take their dark values.
- **Settings switch:** a white thumb on `accent` or `track-off`.
- **Owner's timeline:** finished `booking-done`, in progress `ink-fill` with the green dot, upcoming `booking-next`. Finished and in progress are two close greys (1.32), so the state word above the time is never left out.
- **Chart on Prehľad:** the line and area stay orange, the ring of the end dot is `surface`, the grid is `border`.
- **História:** the timeline lies on `history-ground`, in dark mode the colour of the page and not of `surface`, so the ground does not change when the tab changes and the header stays lighter than the content. The dots of the timeline are `ink`, the cancelled one is an empty ring filled with the ground.
- **Vzhľad:** the three drawings keep their own colours in both themes, because they show the themes.
- **Google button and logos of other companies** keep their colours.

### Map

The dark map has a neutral grey ground and grey roads. Greenery and water keep a muted green and blue, so that parks and the river can still be told apart, but they are dark and dull enough that the orange pins and the user position stay the only bright colours on it. The satellite map is the same in both themes. The map reads its colours in code, so a change of theme recolours the existing layers.

| Variable | Dark | Variable | Dark |
|---|---|---|---|
| `map-urban`, `map-paved`, `map-parking-halo`, `map-rock`, `map-sand` | #33373c | `map-road`, `map-road-edge` | #4d5259 |
| `map-meadow`, `map-ground`, `map-farmland` | #30433a | `map-major-road`, `map-major-road-edge` | #6a7079 |
| `map-park`, `map-forest` | #2e5140 | `map-path` | #4d5259 |
| `map-water` | #23546d | `map-building` / `map-building-edge` | #3b4046 / #474c53 |
| `map-water-label` | #7fb0c4 | `map-text`, `map-muted-text` | #d3d7db |
| `map-ice` | #6a7079 | `map-label-halo` | #25282b |
| `map-hill-shadow` | #24272b | `map-hill-light` / `map-hill-accent` | #474c53 / #2c3034 |

In the mockup the map is a recoloured picture. Urban ground, greenery, water, roads and labels come from it; rock, sand, paved, ice, path, buildings and hills are derived and have to be checked on the real tiles. Label text has 8.28 on the urban ground, and `surface` stands against it at 1.39, which is why the controls carry a ring. `color-scheme` of `.map-ground` is `dark` here.

## Typography

The **system font** (`system-ui`, then `-apple-system`, "Segoe UI", Roboto, sans-serif): no font file is loaded. This is a temporary decision; the mockup is still drawn in Inter, so glyph shapes and text widths differ from it. Weights 500, 600, 700, 800; the UI is deliberately heavy and body text is never lighter than 500. The one place with weight 400 is the text of the search pill. Weight 800 is used for titles of main screens, hero figures, names on photos, the bottom navigation and the entry code; everything else stays at 700 or below. A second family for numerals was tried three times (Geist, Poppins, Helvetica Neue) and dropped each time: amounts looked pasted in. Changing the family later is one `--font-sans` token.

| Style | Size / line | Weight | Usage |
|---|---|---|---|
| `title-login` | 40 / 46 | 800 | The product name on Prihlásenie; letter-spacing -0.03em |
| `display` | 30 / 36 | 800 | The entry code on the active ticket, with `tracking-code` (.32em) |
| `title-lg` | 26 / 32 | 700 | Title of a detail, form or list screen, one line, cut with an ellipsis |
| `title-main` | 32 / 38 | 800 | Title of a main screen (Rezervácie, Prehľad, Moje miesta, Profil); letter-spacing -0.025em |
| `title-wizard` | 28 / 34 | 800 | Step heading of Pridať miesto |
| `title` | 24 / 30 | 700 | Sheet title, the chosen value of the time wheel, the code on the booking card; at 800 the day number on a ticket stub |
| `title-section` | 22 / 28 | 800 | Spot name on the spot card, the ticket and a photo screen, month heading in História, name in Profil, units of the remaining time; at 700 the spot name over the owner's timeline |
| `heading` | 18 / 24 | 700 | Section heading, spot name on a nearest-spot card, title of an empty or error state, label of the Google button |
| `subhead` | 16 / 22 | 600 | Small section lead, option title, mode switch label; at 700 the name on a small card (stub, vehicle, spot on Prehľad) |
| `body` | 16 / 24 | 500 | Default text, list-row title, input value |
| `body-strong` | 16 / 24 | 600 | Value of a detail row, address in the search list, a weekday of the schedule (700) |
| `body-sm` | 14 / 20 | 500 | Address, distance, time range, unit suffix beside a price |
| `label` | 14 / 20 | 600 | Field label, the Predikcia pill, labels on the booking timeline |
| `button` | 19 / 24 | 700 | Primary button label |
| `button-sm` | 15 / 20 | 600 | Text button label, menu item, tile of the spot detail, price rows on Súhrn |
| `segment` | 15 / 20 | 600 | Segmented-control and tab label, section label, calendar day, value of a list row (500) |
| `label-sm` | 13 / 16 | 600 | Second line on a photo or a small card, hour labels of a timeline, `€` beside a card amount |
| `search` | 20 / 26 | 400 | The text of the search pill and of the address field |
| `search-both` | 17 / 24 | 400 | The search pill with both an address and a term; letter-spacing -0.01em |
| `search-sub` | 13 / 18 | 500 | The short day name of a day tile |
| `wheel` | 20 / 24 | 500 | The values of the time wheel that are not chosen |
| `micro` | 11 / 14 | 700 | Uppercase tag ("KÓD", "PRÍJEM DNES"), letter-spacing .12em, the weekdays under the income chart (600, the shown day 800) and the satellite credit (500). The only uppercase and the only size under 12 (Open question 26) |
| `caption` | 12 / 16 | 600 | Pill on a photo, prediction time and legend, map attribution, helper and error under a field, weekday initials |
| `nav` | 12 / 16 | 800 | Label of the bottom navigation, nothing else |
| plate | (the size of its row) | 700 | Licence plate: bold with `tracking-plate` (.04em; .025em in the vehicle stack and on Súhrn), no size token of its own |
| `num-photo` | 20 / 26 | 800 | Name on a photo card or payment card, the address on the booking card |
| `code` | 32 / 40 | 800 | The entry code on the reservation detail, letter-spacing 6px, `.tnum` |
| `num-ticket` | 44 / 46 | 800 | The one big figure of a screen: remaining time on the active ticket, the price field of the owner, income for today on Prehľad; letter-spacing -0.03em |
| `num-hero` | 36 / 42 | 600 (drawn at 800) | The time in the owner's reservation sheet; letter-spacing -0.03em |
| `num-lg` | 26 / 30 | 700 (used at 800) | The price in the bottom bar of the spot sheet, the spot detail and the booking screens |
| `num-summary` | 24 / 30 | 700 | The total on Súhrn |
| `time` | 46 / 52 | 800 | The term on Rezervovať and Súhrn ("17:00 – 17:30"), letter-spacing -0.045em, `.tnum` |
| `lead` | 17 / 24 | 500 | The day and length under the term; at 700 with 22px line height the spot name in the booking header |
| `num-md` | 20 / 24 | 700 | Price on a nearest-spot card; at 800 the week and month totals, the earnings in the reservation sheet and the day number in História |
| `num-card` | 18 / 24 | 700 (used at 800) | Paid amount on the reservation detail, the value of a 40px stepper |

Tokens defined but not used by any screen: `num-hero-unit`, `num-xl`, `num-sheet`, `num-total`, `num-sm`, `radius-xl`, `on-success`, `bg-photo-fade`.

Inputs stay at 16px to stop iOS zoom. The page itself never zooms (no pinch, no double tap: viewport meta in `index.html` plus `touch-action` in `index.css`); only the map and the photo crop have their own pinch. Every amount of money uses a `num-*` style and never a smaller or lighter one. A price is the numeral plus its unit in `body-sm` (`0,80` in `num-md`, `€ / hod` in `body-sm`); a paid amount is `num-card` with its `€` in `body-sm` at 600; the price pill on a photo is `body-sm` at 800 with the unit at 600. Numerals are proportional by default so a decimal comma keeps its spacing; add `.tnum` only to amounts right-aligned in a list and to a clock. Sentence case everywhere; no italics; uppercase only in `micro`; no letter-spacing changes beyond the styles that name one and the map's area labels (`caption`, uppercase, wide tracking, grey, map layer only). The UI respects the device text-size setting: sizes scale with it and blocks grow to fit, so larger system text reflows instead of clipping.

## Spacing, radius and photos

Tailwind's default 4px scale: `p-4` is 16px, `h-14` is 56px, `gap-6` is 24px. Two custom tokens only: `touch` 44px and `gutter` 16px. Screen gutter `gutter`; section gap `gap-6`; item gap `gap-3`; heading to content `gap-2`; card padding `p-4`, `p-3` on the compact map card. The spacing scale is not reset, so an off-step value still compiles and is caught in review, not by the build.

Radius: `radius-xs` 8 (attribution chip, chart label, labels on a hatched time), `radius-sm` 12 (hour and reservation blocks, logo tiles, the time wheel band), `radius-thumb` 14 (the 52px thumbnail in História and the 48px photo in the booking header), `radius-day` 14 (selected day and today in a calendar), `radius-md` 16 (White cards and grouped lists, inputs, popover menus, picker windows, day tiles, message blocks, the locate button), `radius-preview` 18 (the drawings in Typ mapy and Vzhľad), `radius-lg` 20 (cards over the map, the prediction legend, the recommended price, the sheet photo, photo slots, the code block of the reservation detail), `radius-photo` 26 (ticket, large photo cards), `radius-sheet` 32 (top corners of every bottom sheet), `radius-full` 9999 (every pill and round button).

**Nested corners are concentric.** When an element sits in the corner of a rounded parent, the gap between the two curves must be even, so its radius is not a free choice. Let `d` be the distance between the parent's outer edge and the element: border plus padding. The element's radius is `max(R − d, R/2)`, where `R` is the parent's radius, and as `d` grows past `R/2` it eases back toward the element's own radius, reaching it fully at `d = 2R`. A 1px border counts in `d`. This applies only to corner-adjacent elements; badges, icons, text and pills in the middle of a card keep their own radius, and a photo that is flush with the card's edge is clipped by the card and rounds with it.

Photos are rectangles of a fixed height, cropped to fill, never circles; the only circle is the profile photo (avatar). A large photo card is 208px high (`radius-photo`; 180px in the vehicle form), a Photo screen 220px at full width without corners, the spot sheet 220px at `radius-lg` inset by 16px, the active ticket 128px. On a small card the photo is flush with the left edge at the full height of the card and is clipped by its corners: 112px wide on a nearest-spot card, 96px on a ticket stub, 92px on Prehľad, 120px in the vehicle stack and in the reservation sheet. White photo dots lie at the top centre, 12px from the top, with `shadow-photo-dot`, only with more than one photo: the current one is 18 x 6px in `on-ink`, the others 6px in `handle-on-photo`. A spot **without a photo** shows a block of the same size with a centred `Image` in `border-strong`: 24 on `surface-muted` on a nearest-spot card, 32 on `surface-sunken` in the spot sheet, a Photo screen and a listing card. A slot where **no photo has been added yet** is an empty slot with `Camera` 24 and a label ("Pridať fotku", `label`), both `ink-muted`: a 2px dashed `border-strong` edge on the edit screens and in the vehicle form, a `border` fill in the wizard (Wizard). It belongs to the user's own forms and never to a screen the customer browses. A vehicle without a photo shows its card gradient with a white `VehicleCarProfile`; in the owner's reservation sheet it shows `surface-sunken` with the car from the front.

## Elevation and focus

Elevation is one soft shadow family, applied sparingly. Surfaces are separated first by whitespace; rows and blocks inside one surface by a 1px `border`. A card with a photo never has an outline: only its shadow sets it apart, and the shadow is not clipped on any side. The one exception is the selected vehicle in the booking stack, which has a 2px `border-selected` edge.

- **White card** (on `surface-muted`: profile, settings, notifications, vehicles, owner availability, booking, adding a spot, Prehľad, the card stacks): `surface`, `radius-md`, no border, `shadow-group` (`0 1px 5px` at 9 % black).

- **Photo dot shadow** `shadow-photo-dot` (`0 1px 3px` at 45 % black): the white photo dots of the spot sheet and of a Photo screen, nothing else.
- **Card shadow** `shadow-card` (`0 1px 2px` at 6 % black plus `0 4px 12px` at 5 %): the large photo cards (vehicles, payment cards, listings, Uložené), the small round buttons on a photo slot, and the controls with a `border-control` edge: inputs, picker fields, time capsules, the Google button and the avatar edit button.
- **Photo button shadow** `shadow-photo-button` (`0 2px 8px` at 18 % black): the white 40px save button on a photo and "Zmeniť fotku" in the vehicle form.
- **Map shadows.** The main floating controls are solid white with no border: `shadow-search` (search pill, `0 .5px 6px` at 19 % black), `shadow-map-button` (Predikcia pill, map type button, info button, `0 .5px 3px` at 20 %) and `shadow-locate` (locate button, `0 2.5px 2.5px` at 15 % plus `0 0 3px` at 8 %). `shadow-map` (`0 1px 3px` at 12 % black plus `0 4px 12px` at 10 %) is on the nearest-spot cards (no border) and, together with a 1px `border` edge, on the booking card after payment, the prediction legend, the prediction time controls and the close button and search field of step Poloha. It is also the shadow of the popup menu (no border) and the Picker window (1px `border`), wherever they open.
- **Bar shadows** `shadow-bar` (under) and `shadow-bar-up` (over): the header and the bottom bar of the wizard (6b to 6e) and of the booking screens, and the header of the owner's timeline. These bars have no border line.
- **Wizard shadows** (Pridať miesto 6b to 6e, on `surface-muted`): `shadow-group` on the white cards (see White card), `shadow-photo-slot` on the empty photo slots. A selected option has no shadow; the orange edge marks it. The two full-width blocks of Upraviť miesto use `shadow-block` (a 1px ring at 5 % black plus `0 1px 6px` at 7 %).
- **Today** `shadow-today` (a 1px inset ring in `today-ring`, transparent in light mode): today in a calendar, nothing else.
- **Hour shadow** `shadow-hour` (a 1px ring at 4 % black plus `0 1px 4px` at 5 %): the white hour blocks of the booking Timeline and of the owner's timeline, nothing else.
- **Sheet shadow** `shadow-sheet`: the same two layers mirrored upward (`0 -1px 2px`, `0 -4px 12px`) on every bottom sheet, together with its `scrim`. The sheet's top radius is `radius-sheet` (32) everywhere. The fixed panel under the map of step Poloha (6a) has the same shadow but `radius-lg`; it is not a sheet.
- **Ticket shadow:** the active ticket uses the `drop-shadow-ticket` filter (`0 2px 4px` at 10 % plus `0 10px 22px` at 16 %), because a plain box-shadow would also fill the notches.
- **Switches:** the thumb of the mode switch carries `shadow-mode-thumb` (`0 1px 2px` at 10 % plus `0 2px 10px` at 16 %). The day switches of availability keep `shadow-switch-thumb` (off) and `shadow-switch-on` (on).
- **Never a shadow:** below the primary, text and destructive buttons, the orange selected segment, the segmented track, pills on a photo, disabled fields, the bottom navigation and the header of a main screen, and anything on the map layer itself. The pins are the exception, the booked one included: they carry the soft pin shadow (`drop-shadow-pin`, a filter on the drawing, `0 1px 1.5px` at 12 % plus `0 4px 6px` at 10 %). Controls and cards floating *over* the map are not part of that layer and use the map shadows above.

Other non-flat things: the shade inside the pin, the user-position halo and its small shadow, the ground mark under a pin, the prediction layer, the sheet scrim, the fades on photos (`photo-fade-card`, `photo-fade-ticket`), which exist only to make white text readable, the fading area under the line of the income chart, the card gradients (Card gradients) with the metal chip and `card-sheen` on a payment card. The attribution chip is `surface` at 70 %. No other gradient or transparency, no blur, no glass, no neumorphism.

**Control edges.** At rest a control has a 1px `border-control` edge (the floating map controls have no edge, see Map shadows), a `surface` fill and `shadow-card`. At 1.48:1 the edge alone does not clear the 3:1 bar for control boundaries; the team accepts this for the lighter look, and the label, value or icon inside and the shadow carry the control. Do not make resting edges lighter than this.

**Selected and focused** look the same: a 2px `border-selected` edge, never orange and never black. The field gives up 1px of padding for the thicker edge, so the content does not move. The error state is a 2px `danger` edge.

The product is used on phones only. Inputs and text areas show focus **only** with the 2px `border-selected` edge, the address field only with its orange caret: browsers match `:focus-visible` on a tapped text field, so the ink outline is removed there and nowhere else. Every other control keeps a 2px solid `ink` outline at a 2px offset on `:focus-visible` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`), never bare `focus:` and never `ring`. Primary, text and destructive buttons have no resting border or ring of any kind.

**Caret and handle.** The text caret is `accent`. When the cursor is placed inside existing text, the drag handle under it is an `accent` drop. In the Capacitor build the handle colour comes from the Android theme (`colorControlActivated` / `colorAccent`), not from CSS.

## Motion

Motion tells the user where something came from and never makes them wait. Everything that pops up animates in; only a sheet and the address search screen also animate out. Entrances decelerate (`ease-out`), exits accelerate (`ease-in`) and are shorter than the entrance. Animate only `opacity` and `transform`; the exceptions are the height of a card stack, of the first card in Profil and of the sheet Čas predikcie while its calendar opens, the `clip-path` of the day strip's black tile and of the slide switch's `on-accent` labels, the fill of the released filter button, and the `left` and `top` with which the dot and the amount label of the income chart glide. Under `prefers-reduced-motion: reduce` nothing moves: things appear and disappear at once (every class is `motion-safe:`, and the sheet skips its travel).

| What | Motion |
|---|---|
| Bottom sheet (every one) | Slides up from the bottom edge on a critically damped spring (about 220ms) and closes on a softer one (about 340ms, so that it can be caught) before it is removed. The `scrim` opacity follows the sheet's position, so the lower the sheet, the lighter the screen behind it. A dragged sheet moves exactly with the finger and springs on with the speed of the last 100ms of the drag. It can be caught by its header at any time, also while opening or closing, and goes on from where it is; one closed by a button closes again on release. Above its open place it resists (at most 16px, also after a fast release) and springs back (the spot card grows into the detail there instead, see below) |
| Spot card hint | The part with the name and the photo jumps twice by 12px, one second together, once, 1s after the card has fully opened (`animate-nudge`). It never repeats while that card is open and does not come at all if the card is touched earlier or opened into the detail. The price and "Rezervovať" stay still. None with reduced motion |
| Spot card and detail | From the moment a vertical drag is recognised (8px) the top edge moves 1:1 with the finger, without resistance, and the detail appears under the photo in step with it; on a low screen the photo gets lower in the same step. The bottom bar does not move. Above the full detail the sheet resists (at most 16px); below the card the whole sheet moves down. On release a flick decides by its direction, otherwise the nearer of card and detail wins; a flick down that starts in the detail stops at the card, and the card closes only when released below its place (past 40% or with a flick). The spring takes over the finger's speed, can be caught at any time, and the address changes only when it has settled. Returning to the detail (Back from Rezervovať) does not animate: the sheet (the detail, or the card left through "Rezervovať") is there, with the full `scrim`, in the first frame, and the card does not jump. A closed card, a reload or a tab switch never brings it back. In every photo row one swipe moves at most one photo |
| Address search screen | Opens in 200ms `ease-out` and closes as the same played backwards (`ease-out-reverse`), then unmounts; nothing moves. The pill stays exactly where the map pill is: first its grey fill covers the map pill's content (100ms), then the arrow and the input appear (100ms), so the two texts are never readable together. The rest fades over the map. While it closes, taps go to the map; opening again goes on from where it is. Reduced motion: at once. Without `@starting-style` (Safari before 17.5) it opens at once and only the closing fades |
| Map message | Fades in while dropping 4px, 150ms (`pop-in`). The message block in a form or sheet appears at once |
| Picker window | Opens in 200ms `ease-out`: fades in while growing from 90 % of its height, from the side of its field. A calendar closes the same way backwards (`ease-out-reverse`); the calendar on the owner's timeline and a time wheel close at once |
| Recommended-spot row | Fades in while rising 12px, 200ms (`row-in`), only the first time it appears on the map screen. When a sheet closes the row is back at once, fully visible and tappable, while the sheet is still sliding out |
| Income chart, dot and amount label | Glide to the chosen day in 150ms `ease-out`; the label fades in and out. With reduced motion they jump |
| Recommended-spot cards | Move one card per swipe with a 200ms ease-out transition |
| Screen opened on top of another (details, forms, settings, the booking flow, Notifikácie) | Fades in while rising 8px, 150ms (`fade-up`); no exit animation. The day of the owner's timeline does the same when another day is chosen |
| Map camera | Moves to a chosen address, the user or the booked spot in 450ms. Reduced motion: at once |
| Day strip, black tile | One black tile slides from the old day to the new one, over the days in between, 150ms `ease-out`, no stretch or spring; the text is white exactly where the tile is (a white-on-black copy of the row, hidden from screen readers, clipped to one tile; only the clip is animated). The time and the day in the text change at once. A tap during the move continues from where the tile is. No move on the first render. When the selected date is not one of the seven days the tile fades out in 100ms where it is, and fades in on the next day chosen in the strip without sliding. The focus ring lies above the tile. Reduced motion: only the final state |
| Mode switch, thumb | Follows the finger 1:1 while dragged. On change it slides, 300ms `ease-out`, with no stretch or spring. The label is `on-accent` exactly where the thumb is and `ink-muted` on the track, at every moment of a drag or a slide (a white copy of the labels, hidden from screen readers, clipped to the thumb). A drag can start while the thumb is still sliding and goes on from where it is. Reduced motion: only the final state |
| Mode switch, the rest | The first card changes its height (420ms, small overshoot) and the "Majiteľ" chip pops in (350ms). The menu rows and the bottom tabs change at once. Only after a switch, never when Profil is opened; reduced motion shows the final state |
| New screen after a mode switch | No animation. The mode and the screen change at once when the thumb is released; the thumb is still finishing its move to the far side and stays there (the switch stays mounted across the change). The screen is replaced in a single frame, so no frame shows faded, empty or old content. Only what differs between the modes changes (badge, menu items, bottom-navigation tabs, switch label and colour). Changing a bottom tab and the Aktuálne / História / Uložené tabs also change content immediately |
| Tabs, underline | One line slides under the chosen tab, 250ms `ease-slide`; the content changes at once. Reduced motion: it jumps |
| Bottom navigation, bar | One bar slides over the items to the active one, 250ms `ease-slide`; the screen and the icons change at once. No slide on the first render. Reduced motion: it jumps |
| Filter button of the search pill | Pressed, its whole side turns `surface-pressed` and the icon (only the icon) scales to 86 %, at once; after release both return over 350ms, so that a short tap is seen. Reduced motion: the icon does not scale and the fill returns at once |
| Map loading | Until the map is ready only its ground colour shows; then the tiles and markers fade in once, 200ms `ease-out`, and the attribution text with them. The search pill, Predikcia and the other controls are there from the start and do not move. Switching the map type does not repeat it. Reduced motion: at once |
| Spot pins | Fade in by `opacity` only, 200ms (`pin-in`), once the tiles are on screen |
| Card stack (Nadchádzajúce, the vehicle choice) | Opens and closes in 300ms `ease-out`: the cards move by `transform` and the height of the stack follows. Both use the same sizes: cards 84px, each a White card (Elevation and focus), 8px apart when open; closed, at most 2 peek out by 10px, each level scaled down by 0.05. The chevron turns by 180 degrees; its circle is 36px `surface-sunken` over Nadchádzajúce and 32px `surface-button` over the vehicles |
| Skeleton | The 1.2s pulse (Screen patterns and states) |

The sheet is moved frame by frame in `useSheetMotion` (it must be interruptible by a drag); the other entrances are one-shot keyframes defined in the `@theme` block. Nothing animates on a tap of a primary action beyond the pressed scale, and nothing celebrates a result.

## Tailwind theme

Tailwind CSS 4 with the Vite plugin; there is no `tailwind.config.js`. This block is the whole of `src/index.css`; the only other stylesheet is `src/features/map/mapTheme.css` with the colours of the base map (Map). Its values are a verbatim copy of the tables above: when one changes, change both in the same commit. Every group starts with `--xxx-*: initial`, which empties Tailwind's own palette, text sizes, radii and shadows (the shadow tokens in this block are the only ones that exist), so an off-system class such as `bg-gray-100`, `text-sm`, `rounded-xl` or `shadow-md` produces no CSS and shows up in review as an unstyled element.

```css

@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-surface: #ffffff;
  --color-surface-muted: #f5f5f5;
  --color-surface-sunken: #ebebeb;
  --color-surface-search: #f1f3f4;
  --color-surface-pressed: #dedede; /* the pressed filter button of the search pill */
  --color-surface-hatch: #e6e6e6; /* an occupied time on the booking timeline */
  --color-hatch: #d6d6d6; /* its stripes */
  --color-border: #e5e5e5;
  --color-border-strong: #767676;
  --color-border-control: #d4d4d4;
  --color-border-selected: #8f8f8f;
  --color-ink: #171717;
  --color-ink-muted: #404040;
  --color-ink-subtle: #8a8a8a;
  --color-ink-soft: #737373;
  --color-ink-placeholder: #a3a3a3;
  --color-ink-nav: #000000;
  --color-on-ink: #ffffff;
  --color-accent: #ff4d00;
  --color-on-accent: #ffffff;
  --color-accent-tint: #fff4ee; /* Pridať miesto only: the selected type tile (design.md) */
  --color-booking-done: #e0e0e0; /* a finished reservation on the owner's timeline */
  --color-booking-next: #ffcfba; /* an upcoming one */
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
  --color-map-user-halo: rgba(10, 108, 255, 0.14);
  --color-user-dot: #0a6cff; /* the user position dot and nothing else */
  --color-search-divider: rgba(0, 0, 0, 0.14); /* between the two buttons of the search pill */
  --color-ink-search: #1f1f1f; /* an address or a term in the search pill */
  --color-ink-search-hint: #5e5e5e; /* its default text */
  --color-ink-secondary: #525252; /* the second line of the booking screens */
  --color-surface-button: #f0f0f0; /* round and secondary buttons of the booking screens and Profil */
  --color-map-pin-ground: rgba(23, 23, 23, 0.14);
  /* One job each, because these part in the dark theme (design.md, Dark mode, New tokens). */
  --color-ink-fill: #171717; /* every dark fill except the ticket; `ink` is for text and icons */
  --color-ink-fill-pressed: #404040;
  --color-ticket: #171717;
  --color-surface-active: #f5f5f5;
  --color-search-active: #ffffff;
  --color-predict-on: #171717;
  --color-card-active: #ffffff; /* the fill of a pressed card (press-surface) */
  --press-brightness: 0.9;
  --press-card-brightness: 0.9; /* 1 in dark: a filter would lighten the photo on the card too */
  --color-surface-raised: #ffffff; /* inputs, picker fields, time capsules */
  --color-code-block: #f5f5f5;
  --color-skeleton: #e5e5e5;
  --color-count-fill: #e5e5e5;
  --color-history-ground: #ffffff;
  --color-track-off: #767676;
  --color-sheet-handle: #d4d4d4;
  --color-perforation-stub: #d4d4d4;
  --color-danger-fill: #dc2626;
  --color-fixed-white: #ffffff; /* stays white in both themes */
  --color-on-fixed-white: #171717;
  --color-pin-shade: #000000;
  --color-scrim-map: rgba(23, 23, 23, 0.40); /* behind a sheet over the map */
  --color-ring-map: transparent; /* the 1px ring of what floats over the map */
  --color-ring-card: transparent; /* the ring of a stack card, a payment card and a free hour */
  --color-sheet-map-drop: transparent; /* the extra shadow of a sheet over the map */
  /* Today in a calendar: a grey square in light, a 1px ring in dark, where the grey looks like the selected day. */
  --color-today-fill: #e5e5e5;
  --color-today-ring: transparent;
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
  /* The light end of the metal chip on a payment card (the other is ink-on-dark); the card looks the same in both themes. */
  --color-card-chip: #e5e5e5;

  --pin-dimmed-brightness: 1; /* the other pins while the spot card is open */

  --text-*: initial;
  --text-title-login: 40px; /* the product name on Prihlásenie */
  --text-title-login--line-height: 46px;
  --text-title-login--font-weight: 800;
  --text-display: 30px;
  --text-display--line-height: 36px;
  --text-display--font-weight: 800;
  --text-title-lg: 26px;
  --text-title-lg--line-height: 32px;
  --text-title-lg--font-weight: 700;
  --text-title-main: 32px;
  --text-title-main--line-height: 38px;
  --text-title-main--font-weight: 800;
  --text-title-wizard: 28px;
  --text-title-wizard--line-height: 34px;
  --text-title-wizard--font-weight: 800;
  /* 22/28/800: the month heading in História and the spot name on the ticket. */
  --text-title-section: 22px;
  --text-title-section--line-height: 28px;
  --text-title-section--font-weight: 800;
  --text-title: 24px;
  --text-title--line-height: 30px;
  --text-title--font-weight: 700;
  --text-code: 32px; /* the entry code on the reservation detail */
  --text-code--line-height: 40px;
  --text-code--font-weight: 800;
  --text-time: 46px; /* the term on Rezervovať and Súhrn */
  --text-time--line-height: 52px;
  --text-time--font-weight: 800;
  --text-time--letter-spacing: -0.045em;
  --text-lead: 17px; /* the day under the term; the spot name in the booking header */
  --text-lead--line-height: 24px;
  --text-lead--font-weight: 500;
  --text-heading: 18px;
  --text-heading--line-height: 24px;
  --text-heading--font-weight: 700;
  --text-subhead: 16px;
  --text-subhead--line-height: 22px;
  --text-subhead--font-weight: 600;
  --text-body: 16px;
  --text-body--line-height: 24px;
  --text-body--font-weight: 500;
  --text-body-strong: 16px;
  --text-body-strong--line-height: 24px;
  --text-body-strong--font-weight: 600;
  --text-body-sm: 14px;
  --text-body-sm--line-height: 20px;
  --text-body-sm--font-weight: 500;
  --text-label: 14px;
  --text-label--line-height: 20px;
  --text-label--font-weight: 600;
  --text-button: 19px;
  --text-button--line-height: 24px;
  --text-button--font-weight: 700;
  --text-button-sm: 15px;
  --text-button-sm--line-height: 20px;
  --text-button-sm--font-weight: 600;
  --text-segment: 15px;
  --text-segment--line-height: 20px;
  --text-segment--font-weight: 600;
  --text-label-sm: 13px;
  --text-label-sm--line-height: 16px;
  --text-label-sm--font-weight: 600;
  --text-search: 20px; /* the search pill */
  --text-search--line-height: 26px;
  --text-search--font-weight: 400;
  --text-search-both: 17px; /* the pill with both an address and a term */
  --text-search-both--line-height: 24px;
  --text-search-both--font-weight: 400;
  --text-search-both--letter-spacing: -0.01em;
  --text-search-sub: 13px; /* the day names of the day strip */
  --text-search-sub--line-height: 18px;
  --text-search-sub--font-weight: 500;
  --text-caption: 12px;
  --text-caption--line-height: 16px;
  --text-caption--font-weight: 600;
  --text-nav: 12px;
  --text-nav--line-height: 16px;
  --text-nav--font-weight: 800;
  --text-wheel: 20px;
  --text-wheel--line-height: 24px;
  --text-wheel--font-weight: 500;
  --text-micro: 11px;
  --text-micro--line-height: 14px;
  --text-micro--font-weight: 700;
  --text-num-photo: 20px;
  --text-num-photo--line-height: 26px;
  --text-num-photo--font-weight: 800;
  /* The remaining time on a ticket and today's income. num-hero below is the time in the owner's reservation sheet. */
  --text-num-ticket: 44px;
  --text-num-ticket--line-height: 46px;
  --text-num-ticket--font-weight: 800;
  --text-num-hero: 36px;
  --text-num-hero--line-height: 42px;
  --text-num-hero--font-weight: 600;
  --text-num-hero-unit: 22px;
  --text-num-hero-unit--line-height: 28px;
  --text-num-hero-unit--font-weight: 600;
  --text-num-xl: 34px;
  --text-num-xl--line-height: 38px;
  --text-num-xl--font-weight: 700;
  --text-num-lg: 26px;
  --text-num-lg--line-height: 30px;
  --text-num-lg--font-weight: 700;
  --text-num-sheet: 28px;
  --text-num-sheet--line-height: 32px;
  --text-num-sheet--font-weight: 800;
  --text-num-summary: 24px; /* the total on Súhrn */
  --text-num-summary--line-height: 30px;
  --text-num-summary--font-weight: 700;
  --text-num-md: 20px;
  --text-num-md--line-height: 24px;
  --text-num-md--font-weight: 700;
  --text-num-card: 18px;
  --text-num-card--line-height: 24px;
  --text-num-card--font-weight: 700;
  --text-num-total: 18px;
  --text-num-total--line-height: 24px;
  --text-num-total--font-weight: 600;
  --text-num-sm: 15px;
  --text-num-sm--line-height: 20px;
  --text-num-sm--font-weight: 700;

  --radius-*: initial;
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-preview: 18px; /* the previews of the "Typ mapy" sheet */
  --radius-lg: 20px;
  --radius-thumb: 14px; /* the 52px thumbnail in História (2.0 mockup) */
  --radius-photo: 26px;
  --radius-xl: 28px;
  --radius-sheet: 32px; /* top corners of a bottom sheet */
  --radius-day: 14px; /* the rounded square of the selected day and today in a calendar */
  --radius-full: 9999px;

  --text-shadow-map-credit: 0 1px 2px rgba(0, 0, 0, 0.6); /* the Mapy.com credit on the satellite imagery */
  --shadow-*: initial;
  --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.05);
  --shadow-sheet: 0 -1px 2px rgba(0, 0, 0, 0.06), 0 -4px 12px rgba(0, 0, 0, 0.05);
  --shadow-map: 0 0 0 1px var(--color-ring-map), 0 1px 3px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.10);
  /* Floating controls over the map, without a grey border. */
  --shadow-search: 0 0 0 1px var(--color-ring-map), 0 0.5px 6px rgba(0, 0, 0, 0.19); /* the search pill */
  --shadow-map-button: 0 0 0 1px var(--color-ring-map), 0 0.5px 3px rgba(0, 0, 0, 0.2); /* Predikcia, map type, the info button */
  --shadow-locate: 0 0 0 1px var(--color-ring-map), 0 2.5px 2.5px rgba(0, 0, 0, 0.15), 0 0 3px rgba(0, 0, 0, 0.08);
  --drop-shadow-user-dot: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.30));
  --shadow-sheet-map: 0 0 0 1px var(--color-ring-map), 0 -1px 2px rgba(0, 0, 0, 0.06), 0 -4px 12px rgba(0, 0, 0, 0.05), 0 -8px 24px var(--color-sheet-map-drop);
  --shadow-stack: 0 0 0 1px var(--color-ring-card), 0 1px 5px rgba(0, 0, 0, 0.09); /* shadow-group for a card in a stack */
  --shadow-payment-card: 0 0 0 1px var(--color-ring-card), 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.05);
  --shadow-bar: 0 1px 6px rgba(0, 0, 0, 0.08); /* the wizard header */
  --shadow-bar-up: 0 -1px 6px rgba(0, 0, 0, 0.08); /* the wizard bottom bar */
  --shadow-group: 0 1px 5px rgba(0, 0, 0, 0.09); /* a white card on the grey page */
  --shadow-block: 0 0 0 1px rgba(0, 0, 0, 0.05), 0 1px 6px rgba(0, 0, 0, 0.07); /* the full-width blocks of Upraviť miesto */
  --shadow-photo-slot: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 1px 7px rgba(0, 0, 0, 0.11); /* an empty photo slot of the wizard */
  --shadow-hour: 0 0 0 1px var(--color-ring-card), 0 0 0 1px rgba(0, 0, 0, 0.04), 0 1px 4px rgba(0, 0, 0, 0.05); /* a free hour of the booking timeline */
  --shadow-today: inset 0 0 0 1px var(--color-today-ring);
  --shadow-switch-thumb: 0 1px 3px rgba(0, 0, 0, 0.10), 0 3px 8px rgba(0, 0, 0, 0.08);
  --shadow-mode-thumb: 0 1px 2px rgba(0, 0, 0, 0.10), 0 2px 10px rgba(0, 0, 0, 0.16); /* the thumb of the mode switch */
  --shadow-switch-on: 0 2px 4px rgba(0, 0, 0, 0.18), 0 8px 18px rgba(0, 0, 0, 0.16);
  --shadow-photo-dot: 0 1px 3px rgba(0, 0, 0, 0.45); /* the photo dots of the spot sheet */

  /* The active ticket: a filter, because a box-shadow would also fill the notches. Values from the 2.0 mockup. */
  --drop-shadow-ticket: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.10)) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.16));
  --shadow-photo-button: 0 2px 8px rgba(0, 0, 0, 0.18); /* the white round button on a photo card (Uložené) */
  --drop-shadow-pin: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.12)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.10));

  --tracking-code: 0.32em;
  --tracking-code-block: 6px; /* the code in the grey block of the reservation detail */
  --tracking-micro: 0.12em;
  --tracking-plate: 0.04em;
  --tracking-name: -0.01em;
  --tracking-section: -0.015em;
  --tracking-day: -0.02em;
  --tracking-hero: -0.03em;


  --font-*: initial;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  --spacing-touch: 44px;
  --spacing-gutter: 16px;
  --spacing-safe-top: env(safe-area-inset-top);
  --spacing-safe-bottom: env(safe-area-inset-bottom);
  /* Top of the floating search pill on Mapa: 16px below the safe area (0 in a desktop browser). */
  --spacing-map-top: calc(env(safe-area-inset-top) + 16px);

  /* The exact reverse of ease-out (0, 0, 0.2, 1): a Picker window closes as it opened, played backwards. */
  --ease-out-reverse: cubic-bezier(0.8, 0, 1, 1);

  --ease-slide: cubic-bezier(0.2, 0.8, 0.2, 1); /* the underline of the tabs */

  --tracking-title: -0.02em; /* the name on the spot card */

  /* The hint on the spot card: two equal jumps in one second, once, 1s after it has opened. */
  --animate-nudge: nudge 1s ease-in-out 1000ms;
  @keyframes nudge {
    0%, 50%, 100% { translate: 0 0; }
    25%, 75% { translate: 0 -12px; }
  }

  --animate-skeleton: skeleton 1.2s ease-in-out infinite;
  /* Motion (design.md, Motion): short entrances for things that pop up. Sheets use transitions in BottomSheet. */
  /* The mode switch: the owner chip. */
  --animate-chip-pop: chip-pop 350ms ease-out 100ms both;
  @keyframes chip-pop {
    from { opacity: 0; transform: scale(0.4); }
    65% { opacity: 1; transform: scale(1.08); }
  }
  --animate-fade-in: fade-in 200ms ease-out; /* the map attribution, together with the map */
  @keyframes fade-in {
    from { opacity: 0; }
  }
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

/* The dark theme (design.md, Dark mode): the same variables with other values, nothing else changes. `data-theme` is set by
   index.html before the first paint and by src/api/appearance.js. */
:root {
  color-scheme: light;
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-muted: #121212;
  --color-surface: #1e1e1e;
  --color-surface-sunken: #2a2a2a;
  --color-surface-button: #2a2a2a;
  --color-surface-pressed: #2a2a2a;
  --color-surface-search: #2a2a2a;
  --color-surface-hatch: #242424;
  --color-hatch: #383838;
  --color-border: #333333;
  --color-border-control: #4a4a4a;
  --color-border-strong: #8a8a8a;
  --color-ink: #f5f5f5;
  --color-ink-muted: #d4d4d4;
  --color-ink-secondary: #b3b3b3;
  --color-ink-search-hint: #b3b3b3;
  --color-ink-soft: #a3a3a3;
  --color-ink-placeholder: #8a8a8a;
  --color-ink-subtle: #8a8a8a;
  --color-ink-search: #f5f5f5;
  --color-ink-nav: #f5f5f5;
  --color-accent-tint: #3a1c0e;
  --color-booking-done: #2a2a2a;
  --color-booking-next: #5c2a14;
  --color-success: #22c55e;
  --color-success-surface: #12291a;
  --color-danger-surface: #331616;
  --color-danger: #f87171;
  --color-line-on-dark: #4a4a4a;
  --color-perforation-on-dark: #6b6b6b;
  --color-search-divider: rgba(255, 255, 255, 0.18);
  --color-map-pin-ground: rgba(0, 0, 0, 0.35);
  --color-scrim: rgba(0, 0, 0, 0.60);
  --color-card-black-from: #3d3d3d;
  --color-card-black-to: #1e1e1e;
  --color-ink-fill: #3d3d3d;
  --color-ink-fill-pressed: #454545;
  --color-ticket: #1e1e1e;
  --color-surface-active: #2a2a2a;
  --color-search-active: #333333;
  --color-predict-on: #ff4d00;
  --color-card-active: #2a2a2a;
  --press-brightness: 1.2;
  --press-card-brightness: 1;
  /* The drawing of the default map in Typ mapy takes the colours of the dark map (mapTheme.css). */
  --color-preview-street: #4d5259;
  --color-preview-ground: #33373c;
  --color-preview-park: #2e5140;
  --color-preview-water: #23546d;
  --color-preview-building: #3b4046;
  --color-surface-raised: #2a2a2a;
  --color-code-block: #2a2a2a;
  --color-skeleton: #2a2a2a;
  --color-count-fill: #3d3d3d;
  --color-history-ground: #121212;
  --color-track-off: #5a5a5a;
  --color-sheet-handle: #5a5a5a;
  --color-perforation-stub: #525252;
  --color-scrim-map: transparent;
  --color-ring-map: #3a3a3a;
  --color-ring-card: #333333;
  --color-sheet-map-drop: rgba(0, 0, 0, 0.35);
  --color-today-fill: transparent;
  --color-today-ring: #8a8a8a;
  --pin-dimmed-brightness: 0.5;
  /* Stronger than in light, where they would disappear in the dark ground and its parks. */
  --color-pred-easy: rgba(34, 197, 94, 0.65);
  --color-pred-mid: rgba(250, 204, 21, 0.55);
  --color-pred-hard: rgba(255, 64, 64, 0.72);
}
/* Set for one moment while the theme changes, so the colours change at once. */
.theme-switching *, .theme-switching *::before, .theme-switching *::after {
  transition: none !important;
}

/* Darkens the lower part of a photo so white text on it is readable (design.md, photo-fade). */
@utility bg-photo-fade {
  background-image: linear-gradient(180deg, rgba(0, 0, 0, 0.35) 0%, rgba(0, 0, 0, 0) 22%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.55) 70%, rgba(0, 0, 0, 0.88) 100%);
}

/* The lighter fade of a 208px photo card (Uložené): 0 to 0.70 over the lower 55 %. */
@utility bg-photo-fade-card {
  background-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.8) 100%);
}

/* The fade over the photo of a ticket; it ends in the solid ticket fill, so the photo meets the dark body without an edge. */
@utility bg-photo-fade-ticket {
  background-image: linear-gradient(180deg, transparent 58%, color-mix(in srgb, var(--color-ticket) 38%, transparent) 78%, var(--color-ticket) 100%);
}

/* The tear lines of tickets and stubs. A CSS border cannot set the dash length, so it is a repeated tile with the dash centred
   (20 % to 80 %); `round` resizes the tile so only whole dashes fit. */
@utility bg-perforation-dark {
  background-image: linear-gradient(90deg, transparent 20%, var(--color-perforation-on-dark) 20% 80%, transparent 80%);
  background-size: 20px 100%;
  background-repeat: round no-repeat;
}
@utility bg-tear-stub {
  background-image: linear-gradient(180deg, transparent 20%, var(--color-perforation-stub) 20% 80%, transparent 80%);
  background-size: 100% 12px;
  background-repeat: no-repeat round;
}

/* An occupied time of the booking timeline: thin diagonal stripes. */
@utility bg-hatched {
  background-color: var(--color-surface-hatch);
  background-image: repeating-linear-gradient(135deg, var(--color-hatch) 0 2px, transparent 2px 9px);
}

/* The ten card gradients (sections 8 and 9), 135 degrees as the drawn cards. One utility each, used by lib/cardGradient.js. */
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

/* The term on Rezervovať and Súhrn: `text-time`, smaller on a narrow screen so both times and the caret fit the screen. */
@utility text-time-fit {
  font-size: min(var(--text-time), 11.3vw);
  line-height: var(--text-time--line-height);
  font-weight: var(--text-time--font-weight);
  letter-spacing: var(--text-time--letter-spacing);
}

/* Space under the lowest button of a bottom sheet: 24px above the screen edge (plus the safe area), 16px when the bottom
   navigation is under the sheet. --nav-height (AppLayout) is 0px without navigation. */
@utility pb-sheet {
  padding-bottom: max(16px, 24px + env(safe-area-inset-bottom) - var(--nav-height, 0px));
}

/* Keeps the content of a screen or sheet above the on-screen keyboard. --keyboard-height comes from hooks/useKeyboardOpen;
   --nav-height (AppLayout) is the part of the keyboard that lies over the bottom navigation, so it is not added. */
@utility pb-keyboard {
  padding-bottom: max(0px, var(--keyboard-height, 0px) - var(--nav-height, 0px));
}

/* Fluent has no 1.7px weight: an outline in the icon's own colour brings the icons over the map to about that. */
@utility stroke-icon-search {
  stroke: currentColor;
  stroke-width: 0.6px;
}
@utility stroke-icon-fine {
  stroke: currentColor;
  stroke-width: 0.25px;
}
/* The black outline icons of the bottom navigation; the width is in the icon's 20 x 20 units. */
@utility stroke-icon-nav {
  stroke: currentColor;
  stroke-width: 0.5px;
  stroke-linejoin: round;
}

/* The photo of the spot card: 220px, lower by what the detail needs on a low screen (features/map/useCardStretch). */
@utility h-card-photo {
  height: calc(--spacing(55) - var(--photo-shrink, 0px));
}

/* A pin that is not the chosen one while the spot card is open: darker, never see-through (design.md, Dark mode). */
@utility pin-dimmed {
  filter: brightness(var(--pin-dimmed-brightness));
}
/* A field you fill in (PickerField) darkens when pressed in both themes. */
@utility press-field {
  --press-brightness: 0.9;
}
/* Beside `press` on a white card: in dark only its fill lightens, never the photo or logo on it.
   The second selector is the card inside a collapsed stack, where the tap lands on the stack (press-card). */
@utility press-surface {
  --press-brightness: var(--press-card-brightness);
  &:active:not(:disabled, [aria-disabled="true"], [aria-busy="true"]),
  .press-card:has([data-card-tap]:active) & {
    background-color: var(--color-card-active);
  }
}
/* Press feedback of buttons and chips (design.md, Components): darker (lighter in dark) and, unless motion is reduced, slightly smaller. */
@utility transition-height {
  @media (prefers-reduced-motion: no-preference) {
    transition: height 420ms cubic-bezier(0.3, 1.15, 0.4, 1);
  }
}
@utility press {
  /* Shows at once and fades out: a quick tap on a button that opens a sheet is over before a fade-in could be seen. */
  transition: scale 200ms, filter 200ms, background-color 200ms;
  &:active:not(:disabled, [aria-disabled="true"], [aria-busy="true"]) {
    transition-duration: 0s;
    filter: brightness(var(--press-brightness));
    @media (prefers-reduced-motion: no-preference) {
      scale: 0.97;
    }
  }
}
/* The same as press, a little deeper: the large empty photo slots of the wizard. */
@utility press-slot {
  transition: scale 200ms, filter 200ms;
  &:active {
    transition-duration: 0s;
    filter: brightness(var(--press-brightness));
    @media (prefers-reduced-motion: no-preference) {
      scale: 0.95;
    }
  }
}
/* Beside `press` on a tile that is only a picture (Typ mapy, Vzhľad): in dark it only scales. */
@utility press-picture {
  --press-brightness: var(--press-card-brightness);
}
/* The same feedback for a whole card whose link or button (marked data-card-tap) is laid over it. */
@utility press-card {
  transition: scale 120ms, filter 120ms;
  &:has([data-card-tap]:active) {
    filter: brightness(var(--press-card-brightness));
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
  /* The document itself never scrolls or rubber-bands, so the bars stay put; inner containers scroll on their own. */
  html, body {
    height: 100%;
    overflow: hidden;
    overscroll-behavior: none;
  }

  /* The on-screen keyboard shrinks the window, and the app keeps its full height (AppLayout). Fixed and clipped, so the
     bottom is only cut off: unlike `hidden`, `clip` cannot be scrolled, not even by the browser revealing a focused field. */
  #root {
    position: fixed;
    inset: 0;
    overflow: clip;
  }

  body {
    @apply bg-surface-muted font-sans text-body text-ink;
  }

  /* No pinch or double-tap zoom of the page: iOS ignores user-scalable=no in index.html. The map and PhotoCropper read the fingers in JavaScript, so their pinch still works. */
  html {
    touch-action: pan-x pan-y;
  }

  /* Taps fire at once (no wait for a possible double-tap zoom) and there is no grey flash on iOS and old Android. */
  a, button, [role="button"], [role="switch"], input, select, textarea, label {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  input, textarea {
    caret-color: var(--color-accent);
  }

  .tnum {
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
  }
}
```

The font comes from `body`, so no element names a family. Two traps: a bare `border` sets width only and paints in `currentColor`, so always name the color (`border border-border`, `border-[1.5px] border-accent`); and focus never uses `ring` (`border-border-control` and `border-border-selected` are the control edge classes). Tailwind 4 needs Chrome 111, Safari 16.4 or Firefox 128, which sets the oldest Android WebView the Capacitor build supports. An earlier version of this block compiled clean under Tailwind 4.3.5 and emitted no default classes; the current block builds with the app.

## Iconography

Fluent System Icons (the official `@fluentui/react-icons` package) are the default set, imported by name. This document writes the Fluent export without its variant: `Alert` stands for `AlertRegular` or `AlertFilled`. Custom drawn icons: the two filter sliders in the map search pill (22, stroke 1.9), the four bars of the Predikcia pill (16), the car from the front (`CarFrontIcon`: the vehicle row of Profil and of the reservation detail, the capacity tile of the spot detail, a vehicle without a photo in the reservation sheet) and the spot pin (`SpotPin`). The one Phosphor icon is `SignOut` ("Odhlásiť sa", Regular weight). Every other car or vehicle icon is Fluent `VehicleCarProfile` (the side view).

**Regular** is the default variant. **Filled** is used only for: the active item of the bottom navigation (`TicketHorizontal`, `Map`, `Location`, `DataBarVertical`, in `accent`), the bell of the notification button (`Alert`), the bookmark of a saved spot (`Bookmark`), the arrow of "Navigovať" (`LocationArrow`), the phone (`Call`, always) and the mark of the chosen way to pay (`CheckmarkCircle`).

Icons take their size with `fontSize` and their colour from `currentColor`. Fluent has no weight between Regular and Filled, so some glyphs get an outline in their own colour: `stroke-icon-search` (0.6px, the magnifier of the search pill), `stroke-icon-fine` (0.25px, the locate and map type buttons and the tiles of the spot detail), `stroke-icon-nav` (0.5 on the 20 x 20 grid, the inactive icons of the bottom navigation); the magnifier of step Poloha has a 1px stroke.

Sizes: 14 on a photo slot; 16 in pills, captions and small carets; 18 in round 32 to 36px buttons and beside the entry code; 20 in buttons, inputs, search rows, trailing carets and the map type button; 22 in the search pill, the tiles of the spot detail, the 56px stepper and the notification icon; 24 for the locate button, back, the bell, list-leading icons; 26 on a type tile; 30 in the bottom navigation; 32 for photo placeholders, empty and error states; 64 for the confirmation of a payment and a vehicle card without a photo. Colours: `ink` by default, `ink-muted` when secondary, `border-strong` for a placeholder glyph, `accent` only as listed in The orange rule, `on-accent` on orange, `success` or `danger` in a message, on the payment confirmation, on the free-cancellation line and in a destructive row. Every icon-only button has a Slovak `aria-label` and a 44px hit area (exceptions in Open question 27); a decorative icon is `aria-hidden`.

The complete list of the Fluent icons in the app; a new one is added here in the same PR.

| Area | Icons |
|---|---|
| Bottom navigation | `TicketHorizontal` (Rezervácie), `Map` (Mapa), `Location` (Moje miesta), `DataBarVertical` (Prehľad); Profil is the avatar |
| Everywhere | `ChevronLeft` (back, the only back icon; previous), `ChevronRight` (opens; next), `ChevronDown` (expands), `Dismiss` (close, clear), `Alert` (notifications), `MoreVertical` (row menu), `SpinnerIos` (busy), `ErrorCircle` (error), `CheckmarkCircle` (success), `Checkmark` (chosen), `Info`, `WifiOff` (offline), `ArrowClockwise` (retry), `Image` (no photo), `LockClosed` (locked or not released yet) |
| Map and search | `Search`, `Layer` (map type), `MyLocation` (locate), `Location` (a found address, an empty map message), `History` (recent address), `ArrowUpLeft` (put into the field), `LocationArrow` (Navigovať), `Bookmark` |
| Spot | `Home` (type, also "Kryté" in the wizard), `WeatherSunny` ("Vonkajšie"), `Dialpad` (entry), `Ruler` (height) |
| Booking and reservation | `Calendar` (other date), `CalendarCancel` (no free date), `CalendarLtr` (term; the calendar button of the owner's timeline), `NumberSymbol` (number), `Payment` (paid), `ShieldCheckmark` (free cancellation), `TicketDiagonal` (no reservations), `VehicleCarProfile` |
| Owner | `Add` / `Subtract` (stepper, one-off window), `Camera` (empty slot), `Edit`, `Delete`, `Clock` (time field), `ArrowClockwise` (recurring window), `CalendarCheckmark` (reservation), `Call`, `Chat` (SMS) |
| Profil and settings | `Payment`, `Settings`, `Folder` (cases), `QuestionCircle`, `DocumentText`, `ShieldCheckmark` (privacy), `Info`, `Receipt` (payouts), `BuildingMultiple` (business), `TextPercent` (tax), `DarkTheme`, `Key`, `ShieldKeyhole` (permissions), `DocumentArrowLeft` (withdrawal), `Delete`, `Star` (make default), `ImageMultiple` (gallery), `Camera`, `Eye` / `EyeOff` (password) |
| Notifications | `Clock`, `CalendarCheckmark`, `Key`, `Payment`, `DismissCircle`, `Info`, `CheckmarkCircle`, `ErrorCircle`, `BuildingMultiple`; `Alert` for an unknown kind |

## Components

Global rules. A control edge is 1px `border-control` with `shadow-card`, 2px `border-selected` when focused or selected (see Elevation and focus). A card or grouped list on the grey page is a White card (Elevation and focus). Minimum target 44px. Pressed: filled buttons (orange and red included), text buttons and icon buttons scale to 97% and darken (`brightness(0.9)`, the `press` utility), with reduced motion they only darken; disabled and busy ones do not react. A black glyph or label with no fill of its own shows almost no darkening, so where such a button already takes a `surface-muted` fill it keeps it. Cards and tiles scale to 97% and darken the same way (a card whose link lies over it uses `press-card`). Full-width list and menu rows, tabs and nav items only darken, to a `surface-muted` fill (`surface-sunken` on the grey page), and do not scale. The mode switch, the time wheel and the map surface itself have no press feedback; the spot pins and the controls over the map do. The pressed look comes at once and fades out in 200ms (120ms on a card with `press-card`); an empty photo slot of the wizard shrinks to 95% (`press-slot`). There are no hover states. Things that pop up follow Motion. Everything honors `prefers-reduced-motion`. Every interactive element gets the focus treatment from Elevation and focus.

**Button.** A pill: `h-14` (56px), `px-6`, `radius-full`, label in `button`, never a border, never a shadow. There is one filled orange button per screen; everything else is a text or a quiet button. The outlined ones are "Pokračovať cez Google" (below) and the cancel button of a confirm sheet.
- *Primary (orange):* `accent` fill, `on-accent` label. The single commit action on a screen, in both modes: Rezervovať, Pokračovať, Zaplatiť, Potvrdiť, Pridať miesto, Ďalej, Uložiť, Navigovať, Použiť (filter and prediction time sheets). One per screen, label one to three words, never wrapped. In a sticky bar the amount sits at the left in `num-lg` and the button takes the rest of the width; an amount never goes inside a label.
- *Text button:* no fill, no border, label `button-sm` in `ink`, `px-4`, 44px min height, pressed fill `surface-muted`. Every quieter action: Späť, Vymazať, Skúsiť znova, Stornovať rezerváciu (it only opens the confirm sheet). Never orange. Two actions on a screen are the orange button and a text button, stacked and full width.
- *Destructive:* in place, a list row or a menu item with its label and leading icon in `danger`; the final confirm in a destructive sheet is a solid `danger` fill with `on-danger`. Orange never carries a delete.
- *Quiet:* a `surface-button` pill without a border or shadow, label `button-sm` or `segment` in `ink`, 44px high ("Vybrať iný dátum", "Upraviť profil"; "Nahlásiť prekročenie času" is 48px with `body-strong`).
- *Google:* only on Prihlásenie: `surface` pill, 1px `border-control`, `shadow-card`, label in `heading` (18px) `ink`, the Google logo at 22px in its own colours with a 12px gap. The logo is never redrawn or recoloured.
- *Disabled:* `surface-muted`, `ink-subtle`, no pressed. *Loading:* the label is replaced by an animated `SpinnerIos` 24, the label stays for screen readers, `aria-busy`.

**Input.** `h-12` (48px), `radius-md`, 1px `border-control`, `shadow-card`, `surface-raised` fill, `px-4`; value `body` `ink`, placeholder `ink-placeholder`. Label above in `label` `ink`, never a placeholder standing in for a label; a unit or logos at the right in `body-sm` `ink-muted`; a helper below in `caption` `ink-soft`. Focus: 2px `border-selected`, no outline. Error: a 2px `danger` edge and under the field the message in `caption` `danger`, with no icon.

**Text area.** The multi-line cousin of the input, used for the spot description in Pridať miesto and Upraviť miesto: four rows, at least 96px, `radius-md`, 1px `border-control`, `shadow-card`, `surface-raised` fill, `px-4 py-3`, value in `body` `ink`, placeholder in `ink-placeholder`; longer text scrolls inside. Label above in `label` `ink` ("Popis miesta (nepovinné)"); below it the helper in `caption` `ink-soft`, which names the limit of 200 characters. The field enforces the limit; there is no counter. Focus: 2px `border-selected`, no outline. The description stays editable after a spot is published. It is optional: it can be left empty or deleted, and where it is empty the whole "Popis" block is left out.

**Time capsule.** The window of a weekday in the weekly schedule: a pill, 40px high, `px-4`, `body-sm` at 600 with `.tnum`, `surface-raised`, 1px `border-control`, `shadow-card`. It is a button that opens the window sheet.

**Segmented control.** Full width, equal segments on one line, never wrapped or truncated. Track `surface-sunken`, no border, no shadow, `radius-full`, `p-1`. Segment 44px min, `radius-full`, `segment` style; selected `accent` fill with a white label, unselected no fill and `ink-muted`. `role="tablist"`, arrow keys move the selection, content switches immediately. Used for Typ miesta in the filter sheet.

**Tabs.** The three-tab switch of Rezervácie: Aktuálne / História / Uložené. Equal width, 44px high, a 1px `border` line under the row, labels in `segment` (selected weight 700 `ink`, unselected 600 `ink-soft`) and a 3px `accent` underline with rounded top corners, inset 24px from the tab edges, sitting on the line. It is one line for the three tabs and slides to the chosen one (Motion).

**Ticket (active reservation).** `ticket` fill, `radius-photo` (26), a semicircular notch cut with a mask on each side of the perforation, and the ticket shadow. The perforation is 2px of `perforation-on-dark`, 12px dashes with 8px gaps (`bg-perforation-dark`); the small stubs use about 7px with 5px gaps (`bg-tear-stub`). The lower part overlaps the upper one by 1px, so the background never shows through. The photo is 128px high with `photo-fade-ticket`; on it "Prebieha" with a `success-on-dark` dot at the left and "Podrobnosti" with a `ChevronRight` 16 at the right, both 28px pills in `caption` at 700 on `chip-on-photo`; "Podrobnosti" (44px target) is the only way to the detail, and apart from the navigation button the ticket does nothing on a tap. The remaining time reads "1 h 49 min" (under an hour "49 min", a whole hour "2 h"): numbers in 44px, units in 22px. Under it "zostáva · do 18:00" in `label-sm` `ink-on-dark`, and at the right a 60px ring, 6px thick, whose `accent` part is the share of the time that remains on a `line-on-dark` track. Under the perforation "KÓD" in `micro` over the code in `display` (nothing before the code is released) and a round 56px `accent` button with `LocationArrow` 24 ("Navigovať"). The same time format is in the owner's reservation sheet.

**Photo screen** (`PhotoScreen`; reservation detail, Detail miesta, Upraviť miesto). A white header (back, title in `title-lg`), then a full-width photo, 220px high, without rounded corners, with `photo-fade-card` and on it the name (`title-section`, white) over a second line (`body-sm`, 600, white). Photo dots at the top centre, 12px down, with `shadow-photo-dot`, only with more than one photo. The photo scrolls with the content; the header stays.

**Reservation detail** (mockups 3e in progress, 14a upcoming, 14b completed). A Photo screen titled "Detail rezervácie": the second line is the address, the save button (white 40px circle, `accent` bookmark when saved) sits at the top right of the photo. Under the photo a `surface-muted` block (`radius-lg`, 16px from the edges, at least 72px) "Kód vstupu" in `heading`: the code in `code` at the right, or before it is released a lock at the left and "Uvidíte ho 5 minút pred začiatkom"; a completed reservation has no block. Then four 52px rows with an icon and a thin line (number, term, vehicle, paid amount) and the description. Sticky bar with a 1px `border` on top: in progress "Navigovať"; upcoming also the text button "Stornovať rezerváciu" with the exact time under it ("Zadarmo zrušíte do zajtra 07:00"), and after that time only an `Info` icon with "Túto rezerváciu už nezrušíte zadarmo"; completed "Rezervovať znova" without an icon.

**Detail miesta** (mockup 3f), opened by a saved spot, without bottom navigation. A Photo screen titled "Detail miesta": the second line is the district and city, never the street address, and the save button sits on the photo. Under it the content of the spot detail (four tiles, "Kedy je voľné", the owner), and a sticky bar with the price and "Rezervovať". Back returns to Uložené; Back from Rezervovať returns here. Loading is a photo-sized skeleton; a load error offers "Skúsiť znova"; a spot that no longer exists shows "Toto miesto už nie je v ponuke.".

**Upraviť miesto** (mockup 5c). A Photo screen on `surface-muted` titled "Upraviť miesto": name and address on the photo, no save button, the listing status pill (as on the listing card) at its top left. The editable rows and the locked rows are two full-width `surface` blocks without rounded corners, with `shadow-block` and the text 20px from the screen edge.

**Ticket stub (upcoming).** A White card (Elevation and focus), 84px high, without notches: a 96px wide photo flush with the left edge, the name in `subhead` at 700, "Zajtra · 08:00 – 12:00" in `body-sm` `ink-muted` (the day word is `ink` at 700, never orange) and at the right a 64px column with the weekday in `caption` `ink-soft` over the day number in `title` at 800. Before the column stands a vertical dashed line, 2px of `perforation-stub`, dash about 7px in a 12px step, inset 12px at the top and bottom (`bg-tear-stub`). Stubs sit under the header "Nadchádzajúce" (`segment` at 700, `ink-soft`) with the count in a 22px `count-fill` pill and, with more than one, a `ChevronDown` that opens the stack.

**History timeline.** História is a vertical timeline on `surface`: a month heading in `title-section`, then one row per visit: in a 34px column, right-aligned, the day number (20/24/800, `ink`) over the weekday in `caption` `ink-soft`; a 2px `border` line with a 14px `ink` dot; a 52px thumbnail at `radius-thumb`; the name (`button-sm` at 700) over the length and the amount ("2 h · 5,60 €", `label-sm` at 500, `ink-soft`). A row opens the detail. A cancelled visit opens nothing: the number and the struck-through name are `ink-soft`, the photo is grey at 55 %, the dot is hollow with an `ink-placeholder` edge and the second line reads "Stornovaná · vrátené". Rows are not cards.

**Saved (Uložené).** Large photo cards (a tap opens Detail miesta), 208px high, 14px apart: the name (`num-photo`) over the district and city (`label-sm`) at the bottom left, the price pill at the bottom right, and at the top right a white 40px button with a filled `accent` bookmark (`shadow-photo-button`), which removes the spot.

**Photo-first card.** The card of Moje miesta and of the vehicles: a 208px photo with `radius-photo`, `shadow-card` and `photo-fade-card`, 14px between cards. At the bottom left the name in `num-photo` white over one line in `label-sm` (the address and city; the colour and year of a vehicle in `on-photo-muted`). At the bottom right a listing has the price pill (32px, `chip-on-photo`), a vehicle its plate. At the top left a 28px pill on `chip-on-photo`: the listing status, or "Predvolené" with `CheckmarkCircle` 16 on the default vehicle. At the top right the 40px round ⋮ button on `chip-on-photo`. The card itself opens nothing; ⋮ opens the actions.

**Payment card.** A card with a gradient from Card gradients (`radius-photo`): the two drawn cards are `card-black` and `card-charcoal`, a card added later gets a random unused one of the ten. 208px high. At the bottom left the name with the last four digits in `num-photo` over "Platná do 08/28" in `label-sm` `on-photo-muted`; at the bottom right a 36px `fixed-white` tile (`radius-sm`) with the brand logo; a 40 x 30px metal chip at the left, a translucent white circle (`card-sheen`) in the top right corner, "Predvolená" as a pill at the top left and ⋮ at the top right, both as on a Photo-first card. The colour never depends on the brand. The row menu is the only tap target. The screen is called "Platobné karty" in the prototype; the mockup says "Platobné metódy" (see Open question 36).

**Wizard (Pridať miesto).** Five steps, 6a to 6e: Poloha, údaje, vstup, fotky, cena; the availability opens from the last one. A top bar with back, five 4px segments (`accent` done, `border` to come, 4px gap) and a 44px X. Step heading in `title-wizard`, an optional `body` line in `ink-muted`, content at `gutter` on `surface-muted`, a sticky bottom bar with the single primary button (header and bar are `surface`, separated by `shadow-bar` and `shadow-bar-up`). Data that belong together sit in a White card. Step Poloha (6a) is a full-screen map with a fixed pin in the middle: a 50px round close button and a 50px search field (18px, weight 500) float at the top, the locate and info buttons above a fixed `surface` panel at the bottom (`radius-lg` on top, `shadow-sheet`) with the segments, the heading, a hint, the found address in a `surface-muted` block and "Potvrdiť polohu". An empty photo slot (6d) is a `border`-grey surface with no edge and `shadow-photo-slot`; the whole slot is tappable and shrinks to 95 % when pressed (`press-slot`). Option rows are a grouped list, 58px high: title in `subhead`, one hint line in `label-sm` `ink-soft`, a 22px radio at the right. **Radio:** a 22px ring, 2px `border-strong` when off; on, the ring is `accent` with a 10px `accent` dot. **Type tile:** a White card with a 26 glyph, a word (`subhead` at 700) and a hint (`label-sm`, `ink-muted`); selected is a 2px `accent` edge without a shadow, an `accent-tint` fill and an `accent` glyph. **Price field:** an 80px `surface` pill with `shadow-group`, two 56px round buttons (`surface-muted`, `Subtract` and `Add` 22) around a `num-ticket` value that can also be typed, and its unit in `body-strong` `ink-muted`. **Stepper row:** in a list, 64px high, two 40px round buttons (1px `border-control`, `Subtract` and `Add` 18, Open question 27) around the value in `num-card` at 800. The suggested price (6e and Cena) is a white card, `radius-lg`, `shadow-group`: "Odporúčame 2,80 €" (`subhead`) over "Podľa podobných miest v okolí" at the left and a black "Použiť" at the right, which sets that price. It always shows; while the price is already the recommended one, "Použiť" is grey (`surface-button`, `border-strong` text) and disabled. "Zverejniť miesto" is never grey or disabled; without at least one availability window a press sends nothing and shows the inline error block "Najprv nastavte dostupnosť miesta." above the button (announced, gone once availability is set), and the draft stays.

**Booking card.** The card over the map after payment: `surface`, 1px `border`, `radius-lg`, `shadow-map`, `p-4`, 12px from the screen edges. The exact address in `num-photo` over the term in `body-sm` `ink-muted`, and under them the primary "Navigovať" at full width with `LocationArrow` 20. Once the server has released the entry code, it sits at the top right in a 48px pill (`surface-muted`, `radius-full`, `px-3.5`, a `LockClosed` 18 and the code in `title` with .1em tracking, `.tnum`), and the text keeps 120px clear on its right.

**Slide switch.** The customer / owner mode switch, under "Upraviť profil" in the white area of Profil. Full width inside the gutter, 56px high, `radius-full`, a `surface-sunken` track with 4px padding and two halves with text only, "Zákazník" and "Majiteľ" (16 / 600, no icons). An `accent` thumb with `shadow-mode-thumb` covers the chosen half: its label is `on-accent`, the other one `ink-muted`, in both modes. So orange marks what is chosen, as in the segmented control. A tap anywhere on the switch flips the mode, also on the chosen half (from the keyboard or a screen reader the focused half is chosen); the thumb can also be dragged and commits to the half it is closer to. Both halves are buttons with `aria-pressed` inside a group labelled "Režim", and a polite live region announces the new mode.

**Switch (settings).** 52 x 32px, `radius-full`; off a `track-off` track, on an `accent` track, with a 26px `fixed-white` thumb. Only the weekdays of the availability schedule and "Celý deň" in the window sheets only. Its state is always also written in words beside it.

**Listing card.** A large photo card (Photo-first card): 208px, `radius-photo`, `shadow-card`, no outline; the name, price, status and row menu lie on the photo. The status pill is a dot and a word: "Aktívne" `success-on-dark`, "Pozastavené" `ink-placeholder`, "Čaká na doplnenie" `danger`.

**Nearest-spot card.** Compact and horizontal: 110px high, as wide as the screen less 30px (360px at 390px), `surface`, no border, `radius-lg`, `shadow-map`, no padding on the left and top: a 112px wide thumbnail on `surface-muted` fills the full height of the card flush with its left edge (clipped by the card's corners, `Image` 24 in `border-strong` standing in for the photo), then `gap-3` and the text with `pr-3`: the spot name in `heading` (one line, truncated), the distance and the free-until time in `body-sm` `ink-soft` (`0,6 km · voľné do 18:00`, never a walking time — the customer arrives by car), and the price in `num-md` with `€ / hod` in `body-sm` `ink-muted`. "Voľné do" is the end of the spot's availability window on the chosen day (the filter date, else today); on a day without a window only the distance is shown. At its top right, 10px from the edges, the save button: a 36px `surface-button` circle without a shadow, `Bookmark` 18 (44px target). There is no trailing caret: the card opens the spot sheet, so the card itself is the one tap target. On Mapa the cards sit in one horizontal row with `gap-2`.

**Row menu.** `MoreVertical` 20 in a 40px round `chip-on-photo` button at the top right, 12px from the edges, on every listing, vehicle and payment card (Open question 27). It is the only tap target of those cards. The popup it opens is a 240px wide `surface` panel, `radius-md`, `shadow-map`, no border, under the button at the right: rows of at least 48px with an icon 20 and a `button-sm` label, 1px `border` between them, the deleting one last and in `danger`. It closes on a tap outside and Escape. Reservations have no row menu.

**List row.** 56px min, 64px with two lines, `px-4`, a 1px `border` at the bottom except on the last. In Profil and Nastavenia: a leading icon 24 `ink`, the title in `body` `ink`, and at the right a value (15/20 at 500, `ink-secondary`, on one line) and a `ChevronRight` 20 `ink`. A row that signs out or deletes has its icon and label in `danger` and no caret. In the availability and calendar screens the icon and the caret are `ink-muted` and there is a subtitle in `body-sm` `ink-muted`. Rows are grouped in a White card (Elevation and focus).

**Bottom navigation.** `h-[76px]` plus the safe-area inset, `surface` fill, 1px `border` on top, exactly three items of equal width with the main tab in the centre. The 76px includes the 1px top border, the safe-area inset is added below it. Each item is a 30 icon centred in a 64 x 32px box, `gap-1` over a `nav` label (12px, weight 800), both always shown, 44px min. Icons and labels are `ink-nav` (black). The active item has its icon in the filled variant and `accent`; the black outline icons are thickened by `stroke-icon-nav` (an extra 0.5 stroke on the 20 x 20 grid, round joins), the orange filled one is not. The active item also has a 2px `accent` bar across the top of the item (one bar for all items, it slides, see Motion; none without an active item); its label stays `ink-nav`. There is no pill or other shape behind the icon. **Profil** is the exception: its icon is the user's own avatar, a 28px circle (the initials avatar until a photo is set), which gets a 2px `accent` ring at a 2px offset when Profil is active (the one orange ring in the product, and not a control edge), in addition to the `accent` bar; the label stays `ink-nav`. Customer, left to right: Rezervácie, Mapa, Profil. Owner: Moje miesta, Prehľad, Profil.

**Owner-mode chip.** An `ink` pill reading "Majiteľ", 24px high, `px-2.5`, `radius-full`, `caption` in `on-ink`. On the main owner screens (Prehľad, Moje miesta, Profil) it is at the right of the title row, on Profil before the notification button. On detail screens it is in the header of Dostupnosť, Kalendár, Notifikácie and Upraviť profil. Upraviť miesto with its Fotky, Kód a popis and Cena, the owner's timeline, the wizard, Nastavenia and Vzhľad do not have it. The header stays white in both modes; this chip and the switch are the only mode markers.

**Notification button.** A filled `Alert` 24 in `ink` in a 44px target with no background, at the right of the title row of Profil only; it is the only way to Notifikácie. Unread notifications add a 9px `accent` dot at its top right with a 1.5px `surface` ring (the header colour), so the dot never touches the glyph.

**Spot sheet (spot card).** The bottom sheet opened by a spot pin or a recommended card (mockup 1c), over the bottom navigation. From the top: the drag handle (40 x 5px, `sheet-handle`, 8px from the top, no `Dismiss`); the name in `title-section` with `tracking-title` (truncates) over "Staré Mesto · 600 m" in `body-sm` `ink-secondary` (the district alone while the user position is unknown), with a plain 48px save button (`Bookmark` 24, filled and `accent` when saved) at the right; the photo, 220px high, 16px side margins, `radius-lg`, no text and no gradient, swiping sideways, with white dots at the top centre, 12px from its top edge, with `shadow-photo-dot` and only when there is more than one photo (the same in the detail); then 16px, a 1px `border` line across the whole width and the bottom bar: the price in `num-lg` at weight 800 with `€ / hod` in `body-sm` `ink-secondary` and the primary "Rezervovať" filling the rest. A tap anywhere above the photo (the handle, the name and the district line, over the full width, down to the photo) opens the detail, and in the detail returns to the card; the save button is excluded and stays its own target, and a tap on the photo does nothing. It is one button, the handle, with an invisible tap area as high as the header: the focus ring stays around the handle, the name stays a heading and nothing changes visually on press. There is no visible "Zobraziť detail" button: dragging the card up opens the detail too, dragging it down or tapping the `scrim` closes it. A vertical drag works anywhere on the card and the detail, the bar included, and never changes the photo; a sideways swipe changes the photo and never moves the card. The handle is also a button ("Zobraziť detail" / "Zavrieť detail") for the keyboard and screen readers. The selected pin stays above the `scrim`, in place. The sheet shows the district only.

**Bottom sheet.** `surface` fill, top corners `radius-sheet` (32), the lowest button ends 24px above the screen edge (plus the safe-area inset), or 16px above the bottom navigation where it lies under the sheet (`pb-sheet`), `shadow-sheet`, a `scrim` behind it down to the top of the bottom navigation, closing on a scrim tap. Content padding `gutter`. One automatic height: there is no multi-detent sheet; only the spot sheet has two states (card and detail). Every sheet has a drag handle (40 x 5px, `radius-full`, `sheet-handle`, centred at the top) and no close `Dismiss`. Releasing it past about 40% of the sheet height, or with a fast downward flick, closes the sheet, otherwise (also after an upward flick) it springs back (under reduced motion nothing animates, dragging still works); the gesture lives on the header row (handle and title), never on the scrolling body, and a tap on the `scrim` closes it too. There are no centered modals: every sheet rises from the bottom. Where a sheet offers two actions they are stacked and full width, the orange button above the text button. Every sheet title is `title`. The one exception to the stacked buttons is the confirm sheet below. It is the only form of an "are you sure?" question (there are no centered modals): deleting a spot, vehicle or card, cancelling a booking and removing a schedule window that has reservations all use it. The spot, filter and map type sheets cover the bottom navigation and reach the bottom of the screen (`coverNav`).

**Keyboard.** The on-screen keyboard looks as if it slid over the app: the page, the map and the bottom navigation stay where they are, and the navigation is covered, never hidden (it takes no taps while a field has focus). An open sheet moves up and sits directly on the keyboard; if it does not fit, its header stays visible and its body scrolls. On a form screen with a sticky bar the bar sits on the keyboard and the body between the header and the bar scrolls; on the address search the list ends at the keyboard. The focused field, with its label, is scrolled into view. It behaves the same over http and https: the window shrinks (`interactive-widget=resizes-content`), the app keeps its full height and is only cut off at the bottom (`#root` is fixed and clipped), and the `pb-keyboard` utility is the only thing that lifts content. A rotation while typing closes the keyboard. Because the keyboard shrinks the window, `vh`, `dvh`, `svh` and `position: fixed` follow it and are not used to size a screen.

**Confirm sheet.** A bottom sheet that asks one question before an action takes effect (mockup 11j and 11k). Under the drag handle: the question in `title` (the title ends in a question mark: "Odstrániť pravidelné okno?"), below it the consequences in `body` `ink-muted`, and below them the two buttons **side by side at the right**, 12px apart, never stacked: the cancel button "Ponechať" first (56px high, `px-6`, `radius-full`, `surface` fill, 1px `border-control`, label `button-sm` at 600 `ink`; it is "Ponechať" in every confirm sheet except "Nahradiť jednorazové okná?", where it is "Zrušiť") and the confirm button a little wider (56px high, `px-8`, solid `danger` fill, `on-danger` label in `button`). The title and the confirm button use the same verb as the action, and the confirm label is that verb alone ("Stornovať", "Odstrániť", "Nahradiť"), never "Áno, …". It closes, and nothing changes, on the cancel button, a tap on the `scrim`, a drag down and Escape; only the confirm button carries the action out. The sheet appears right after the tap that causes the consequence, not at a later "Uložiť". It is used only when the owner could lose something; an action without a consequence never asks.

**Income (Prehľad).** A full-width `surface` area under the header with a 1px `border` line under it, not a card; 16px from the screen edges. The `micro` label "PRÍJEM DNES", today's amount in `num-ticket` (44 / 46 / 800) with its `€` in `heading` `ink-soft`, then the chart of the last seven days, today last: 46px high, seven 1px `border` grid lines, a monotone 2.5px `accent` line that never overshoots a data point, a fading `accent` area under it and an `accent` dot with a `surface` ring that rests on today; two-letter weekdays in `micro` under it. Touch or drag along the chart moves the dot to the nearest day and shows its amount in a small `ink` label that stays inside the chart; on release the dot returns to today. A vertical swipe that starts on the chart still scrolls the page. The chart is focusable and the left and right arrow keys move between days. Below, after a 2px dashed `border` line, two equal columns "Tento týždeň" and "Tento mesiac" (`caption`, `ink-soft`) with the amounts in `num-md` at 800. The figures must agree: today's amount is the chart's last point, and the week total is the sum of the current week's days.

**Map message.** A message over the map, under the pills, and in the address search: full width, `surface`, 1px `border`, no shadow, `radius-md`, `p-3`, an icon 20 (`ErrorCircle`, `Location` for nothing found, `SpinnerIos` while loading), the sentence in `body-sm` and where it helps the text button "Skúsiť znova". Offline it is `ink` with `on-ink` text and `WifiOff`.

**Message block.** The result of an action, inside a form or sheet: a full-width block, `radius-md`, `p-4`, `gap-3`, a `danger-surface` fill with `ErrorCircle` 20 in `danger` (error) or a `success-surface` fill with `CheckmarkCircle` 20 in `success` (success), and the sentence in `body-sm` `ink`. No border, no shadow, no action inside; a retry is a separate text button below.

**Selected option.** A vehicle in the booking form: a White card whose edge turns to 2px `border-selected` while the stack is open, with a trailing `Checkmark` 20 `ink`. A way to pay in the sheet "Spôsob platby": a filled `CheckmarkCircle` 24 instead of the empty 24px ring. Neither turns orange.

**Timeline.** Choosing the booking time (mockup 12e, "Výber času") is a full screen of its own on `surface-muted`: the back arrow and the title in a white header with `shadow-bar`, a scrolling day, and the sticky payment bar with the price ("vrátane poplatku") and "Potvrdiť". The back arrow (or the phone's back) keeps the old time. One hour is 96px and 10 minutes are 16px. Every hour inside the owner's windows is its own white block (`radius-sm`, `shadow-hour`), with the full hour at its left in `label-sm` `ink-secondary`. The chosen time is an `ink` block (`radius-sm`) with the term and its length in `label` `on-ink`, two round handles (14px `surface` dot with a 3px `ink` edge in a 44px target, the start above at the left, the end below at the right) and its two times in the label column in `ink` 800. Dragging a handle changes the start or the end, dragging the block moves it, tapping a free time moves it there; it snaps to 10 minutes, lasts at least 30 minutes and never crosses an occupied time. Near the top or bottom edge the day scrolls by itself. The handles are vertical sliders for the keyboard and screen readers (arrows move 10 minutes, focus is a 2px `border-selected` outline so it shows on the black block too). Occupied times (other bookings with their 10 minute buffer, blocks, gaps under 30 minutes) are `bg-hatched` with "Obsadené" and the blocked range; a range under 40px keeps that text for screen readers only. Between two windows of one day the gap says "Nedostupné". Passed times are not shown.

**Date picker.** The same calendar card as the availability calendar, Monday first. The month name is centred between the arrows. The selected day is a 44px `ink` rounded square (`radius-day`) with a white number; today is the same square in `today-fill` grey (in dark mode no fill but the `shadow-today` ring), and `ink` when it is also selected. In Rezervovať there are no dots: an unavailable day is grey (`border-strong`) and crossed out, and a past day is only `ink-subtle`. In the filter sheet there are no dots and no booked days (the filter is not about one spot): past days are disabled in `ink-subtle`, and the previous-month arrow is disabled in the current month. The month arrows are `ChevronLeft` / `ChevronRight` 20 in 44px targets. In Rezervovať the calendar is a Picker window under "Vybrať iný dátum" (mockup 12d); a tap on a day applies it.

**Picker window.** The small window that enters a date or a time, anchored to its field. Used in the filter sheet (Dátum, Od, Do), in the two window sheets (Od, Do), in Rezervovať and on the owner's timeline. `surface`, 1px `border`, `radius-md`, `shadow-map`, `p-2`, no title and no confirm button. The calendar windows (Dátum) close as they open, played backwards: 200ms, `ease-out-reverse`. It is exactly as wide as its field (on the owner's timeline, where the field is a round button, as wide as the header less 16px on each side) and opens 6px below it; when it does not fit there, it opens above. The field it belongs to follows Selected and focused (2px `border-selected`). Only one window is open at a time; tapping another field moves it there. Tapping a day writes the date; the window stays for 150ms so the selection is seen, then closes (on the owner's timeline at once). The time wheel writes its value while it turns. A tap outside, Escape or the system back closes only the window, never the sheet under it, and focus returns to the field. Rezervovať uses it for the date (under "Vybrať iný dátum"); its time is chosen on a screen of its own (Timeline).

**Time wheel.** Used by the owner for the times of an availability window and by the customer for Od and Do in the filter sheet and for Čas predikcie. Like on an alarm clock: two scrolling columns, hours and minutes, separated by ":", with 44px rows. Five rows are visible in the filter sheet, three in the window sheets and Čas predikcie, and the chosen one is in the middle. The hour column scrolls endlessly. Minutes are 00, 10, 20, 30, 40 and 50, each listed once: the minute column does not repeat, it has empty space above and below so any value can sit in the middle row, and scrolling, tapping and the arrow keys stop at the two ends. The columns are a fixed 64px wide (`w-16`) with `gap-2`, centred in the Picker window with the ":" between them. In the filter sheet and the window sheets the wheel sits in the Picker window. A `radius-sm` band in `surface-muted` (no orange, no divider lines) marks the chosen row; the chosen value is `title` `ink`, the others `wheel` `border-strong`. Where there is an earliest time (Od for today), the hours do not go round and the earlier hours and minutes are still listed, in `ink-placeholder`, so no row above the chosen one is empty. They cannot be chosen: a wheel that stops on one scrolls back to the earliest allowed time.

**Vehicle card and payment-method card.** The vehicle card is the Photo-first card (a card gradient when there is no photo); the payment-method card is the Payment card.

**Notification card.** A tappable White card, 14px padding, at least 76px high: a 44px `surface-muted` circle with an icon 22 `ink`, the title in `body` (weight 700 while unread) over a `body-sm` `ink-muted` line, the time in `body-sm` `ink-muted` at the right and, while unread, an 8px `accent` dot under it. The title and the text are each one line, cut with an ellipsis. The time reads `HH:MM` today, "včera" yesterday and `23. 11.` before.

## Map

The base map is the OpenFreeMap Positron vector style, restyled in code. It is a **coloured**, quiet map: warm built-up areas, green parks and forests, pale blue water, white roads with a grey outline and grey main roads. The colours are the `map-*` variables of the `.map-ground` container in `src/features/map/mapTheme.css`, read at runtime, never raw hex in the map code:

| Variable | Hex | Variable | Hex |
|---|---|---|---|
| `map-ground`, `map-meadow`, `map-farmland` | #edf0df | `map-road` | #ffffff |
| `map-urban`, `map-paved` | #f5f2e9 | `map-road-edge` | #929da5 |
| `map-forest` | #c2dda7 | `map-major-road` | #cdd2d5 |
| `map-park` | #c7e5a5 | `map-major-road-edge` | #a8afb5 |
| `map-rock` | #e8e5dc | `map-path` | #9aa799 |
| `map-sand` | #f3ebd5 | `map-building` / `map-building-edge` | #e8e7df / #d4d1c7 |
| `map-ice` | #ffffff | `map-text` / `map-muted-text` | #343b3e / #566167 |
| `map-water` | #9fd8e8 | `map-label-halo` | #ffffff |
| `map-water-label` | #37677c | `map-hill-shadow` / `-light` / `-accent` | #98ab89 / #ffffff / #ccd9b9 |
| `map-parking-halo` (the halo of the parking "P") | #f5f2e9, as `map-urban` | | |

Orange stays the colour of the pins only. A weak relief (hillshade, 0.2) lies under water, roads and buildings; buildings show from zoom 15. OpenFreeMap needs no key. The attribution is a licence requirement of OpenMapTiles and the ODbL, so its wording is not altered; only the optional OpenFreeMap link is left out. How it is shown is defined in Map attribution below. Points of interest, transit stops and the icons of the tile style are removed, except a "P" at public car parks from zoom 16 (Open question 17). The map covers the screen down to the bottom navigation and can be moved and zoomed with the fingers; choosing an address or tapping locate moves it there at zoom 15.

**Header.** There is no white header on Mapa: no title and no notification button. The map covers the screen under the status bar; the status bar area itself is white (`safe-top`). The search pill floats 16px below it (`map-top`), 12px from the sides: 50px high, `radius-full`, `surface`, `shadow-search`, no border. Inside, `Search` 22 (outline thickened by `stroke-icon-search`), then one line in `search` (20px, weight 400), vertically centred, `ink-search-hint` for the default text and `ink-search` for an address or a term, `search-both` (17px) when it holds both: "Hľadať miesta v okolí" by default; "Dnes · 12:00 – 14:00" with an applied filter for today, or "28. 12. · 12:00 – 14:00" for another day; after an address is chosen its name, "Hlavná 68"; with both, "Hlavná 68 · Dnes 12:00 – 14:00" or "Hlavná 68 · 28. 12. 12:00 – 14:00" (no dot between the day and the time). When that last text does not fit, only the address is shortened with dots; the separator and the term stay whole. The number of results is never shown. A `search-divider` line, 1px wide and 32px high, vertically centred, separates the search button from the filter button. It is decorative and takes no taps. The filter button is everything right of it: 52px wide, the full height, up to the round end of the pill, which has no padding there; its drawn two-slider glyph (22, stroke 1.9) is centred 30px from the end. Pressed, each button is filled on its whole side, straight at the divider and round at the pill's end, without scaling: the search button `surface-muted`, the filter button `surface-pressed` with its icon at 86 % (Motion). The filter button's focus ring is drawn inside it. With an applied filter the glyph is `accent` (not while the sheet is only open; `ink` again after "Vymazať filtre") and the button's name is "Filtre, filter je zapnutý". It never has a dot. On the map after payment the pill is only a picture: it takes no taps. Search and filter are one control. Date and time live in the filter sheet.

**Predikcia pill.** Floating under the search pill, 12px from the screen edge and 12px below the pill: 38px high (the touch target is 44px: an invisible 3px above and below), `radius-full`, `label` (14 / 600), a drawn four-bar glyph 16, 7px before the text, 12px padding left and 14px right, `shadow-map-button`, no border. Off: `surface`, `ink`. On: `predict-on` fill (black in light, `accent` in dark), white label. This is the one exception to the rule that active controls are orange. While it is on, the time pill and the hour buttons beside it have the same 38px height, on one line with it, 8px away (when a long date does not fit beside the map type button, the time pill and its buttons wrap under the Predikcia pill). Hidden after payment along with the pins and the cards.

**Map type button and sheet.** The map type button (`Layer` 20, `ink`, `aria-label` "Typ mapy") is a white circle of 38px (44px target) at the top right, 12px from the screen edge, in one row with the Predikcia pill: `shadow-map-button`, no border. It is hidden after payment. It opens a sheet with a drag handle and no `Dismiss`, titled "Typ mapy", with two options of equal width, "Predvolená" (selected at first) and "Satelitná": each an 88px preview with 18px corners (`radius-preview`) and a 1px `border` edge, clipped (two drawings with the `preview-*` tokens showing the same place, turned 14 degrees: "Predvolená" as a map with streets, building blocks, a park and water, "Satelitná" from above with roofs in two shades, trees and soft shadows in `preview-shade`) over its label, the whole option one tap target. Selected: a 2px `ink` outline 2px away from the preview and a bold label, no orange. A tap moves the selection and the sheet stays open. It is a radio group with arrow keys. "Satelitná" puts the aerial tiles of Mapy.com over the base map and under its labels, fading in over 200ms; the logo of Mapy.com and its credit (white, `micro` at 500 with `text-shadow-map-credit`) then stay beside the info button. If the tiles cannot load, the map message "Mapu sa nepodarilo načítať. Skúste znova." shows for 5 seconds and the choice returns to "Predvolená". The choice lasts while the map screen stays open.

**Map attribution.** MapLibre's element is never visible inside the map itself, only in the chip described here. A small info button (`Info` 16 in `ink-muted` on a 28px `surface` circle with `shadow-map-button` and no border, 44px target, labelled "Zdroje mapových údajov") sits 12px from the left edge, 8px above the recommended-spot row, and is always visible. The first time the base map has loaded in an app session, the text from the style is shown directly to the right of the button, 8px from it and vertically centred on it, as a `caption` `ink-muted` label on a chip of `surface` at 70 % with `radius-xs`; it may wrap to two lines and never reaches under the locate button, whose centre is on the line of the info button. It collapses 5 seconds later (the timer starts once the tiles are on screen, not on mount). On later visits to the map screen in the same session it starts collapsed and only the info button is shown; this is a flag in memory, not in storage, so a full page reload shows the text again. A tap on the button shows it again in the same place; it closes on a second tap, a tap elsewhere or after another 5 seconds. Showing or hiding the attribution never moves the recommended-spot row, the locate button or the info button. When the row is replaced by the booking card, the info button and its text sit above that card; while Predikcia is on they are in the bottom left corner beside the legend, on the line where the legend ends (on the satellite map with the Mapy.com logo above its text); while a filter sheet or spot sheet is open they are hidden with the row.

**Locate button.** A white rounded square of 48px (`radius-md`, `shadow-locate`, no border; `MyLocation` 24, `ink`, labelled "Moja poloha") at the bottom right, 12px from the screen edge, above the recommended-spot row (above the legend while Predikcia is on). Without it a customer who has panned the map has no way back to their own position, so it is on every map state except after payment, where the map is pinned to the booked spot. When a searched address is active, tapping it clears that address and returns the map and recommendations to the device position. While the position is being found the button keeps its glyph and its size: it is disabled with `aria-busy` and nothing else changes, no spinner and no swapped glyph. This is a deliberate exception to the button loading rule (a label replaced by `SpinnerIos`), because an icon-only button has no label to replace and a changing glyph reads as a different button.

**Map loading.** While the base map loads, nothing floats over it as a status message: no capsule, no "Načítavam mapu" text. Until the map is ready its area shows only the map ground colour (`map-meadow`), then the tiles and the markers fade in once (Motion); the search pill, the Predikcia pill and the locate button stay in place and untouched. A failure uses the map message with "Skúsiť znova" under the search pill and the Predikcia pill, never a capsule over the controls.

**Spot pin.** A spot on the map is a pin, 40 x 48px (mockup 16a, viewBox 60 x 71.5): a white teardrop with a soft shadow (`drop-shadow-pin`), inside it an `accent` disc (radius 25) shaded to 22 % black towards the bottom from 35 % of its height, and a white "P" (stroke 3.6, round ends, scale 1.5). There is no outline and no ground mark; the ground mark belongs to the booked pin and the pin of step Poloha. It is the only way an available spot is shown before payment, never with a price on it. It is a tap target of 40 x 48px (Open question 27) and its tip stands on the spot's exact position. Tapping a pin opens the spot sheet. Few pins, about six in view, none overlapping and none on water; pins never cluster into counts. Pins fade in after the tiles. The nearby API returns the exact stored position in `position`; the client does no shifting. Frontend fixtures use the same fixed positions as the backend fixtures. There is no circle or radius on the map: the old 100 m disc is retired.

**Exact spot.** The public map pin marks the exact stored coordinates. The street address remains hidden until payment. After payment, the booked pin uses the same coordinates and the booking card also shows the exact address.

**User position.** A `user-dot` blue dot, 16px, with a 3px `surface` ring, `drop-shadow-user-dot` and a 42px `map-user-halo` circle. This blue is used for nothing else.

**Recommended spot.** The row holds the 9 spots nearest the selected search address, or nearest the user dot when no address is selected, in a horizontal row above the bottom navigation. Distances use the spots' exact positions. The cards are ordered by distance from left to right: the nearest spot is the first card and sits at the left edge, 15px from the screen edge, and each next spot is farther away. 7px of the next card shows at the right edge (the row is padded 15px on both sides, so the card is the row width minus 30px, 360px at 390px, the gap 8px) so the row reads as scrollable. The row is moved by our own swipe, not by native scrolling: one swipe moves exactly one card, however far or fast the finger goes (a drag past about 20% of a card or a quick flick; the row resists at the first and last card), and a tap on a card opens the spot sheet. If neither a searched address nor a device position is available, the row carries one message card of the same size instead of the spots, with no action. When location permission is missing the card has a 112px `surface-muted` panel at the left, in the place of the spot photo, with a decorative `ErrorCircle` 32 in `border-strong` (the same panel as on the error card below), and 12px from it "Bez prístupu k polohe" in `heading` over "Povoľte ho, aby ste videli miesta v okolí." in `body-sm` `ink-muted`, which may wrap to two lines and is never shortened; the pins stay and there is no user dot. When the position cannot be found for another reason it says so in `body-sm` `ink-muted`. When loading the spots fails, the row carries an error card instead, with priority over those messages: the same size and position as a spot card (110px, `surface`, no border, `radius-lg`, `shadow-map`, `role="alert"`), a 112px `surface-muted` panel at the left with `ErrorCircle` 32 in `border-strong`, and at the right the sentence "Miesta sa nepodarilo načítať" in `heading` over a text button "Skúsiť znova" with `ArrowClockwise` 18 in `ink` (44px target) that loads the spots again. While they load again, the row shows its skeleton card. The row is hidden while a sheet is open, while Predikcia is on, and after payment. The bottom edge of the row (the cards, the error card and the skeleton alike) sits 16px above the bottom of the map and stays there; the map attribution is above the row, next to its info button (see Map attribution). Under the name a card says when the spot is free, counted from now with reservations and blocked times: "voľné do 18:00" (free now), "voľné od 17:00" (opens later today), "voľné zajtra od 08:00" or "voľné 17. 12. od 08:00" (nothing left today), and "voľné celý deň".

**Booked spot.** Once payment succeeds every spot pin, the recommended cards and the Predikcia pill disappear, the map zooms 2x on the exact location, and a single **booked pin** appears: the spot pin at 50 x 60px with a flat 28 x 14px `map-pin-ground` ellipse under the tip. No label, no price. The map type and locate buttons are hidden too. The booking card at the bottom is described in Components. The same pin at 56 x 67px, with its ground mark and its tip on the centre of the map, marks the location in step Poloha of Pridať miesto.

**Prediction layer.** The pill turns it on and off. On: the spot pins and the cards give way to translucent soft blobs on a green-to-red scale, the user dot stays. The colour runs smoothly from `pred-easy` (usually free) through `pred-mid` to `pred-hard` (usually taken), and neighbouring blobs flow into each other. A blob fades out where there is less data, and a place without enough data has no colour. The layer covers all of Slovakia; zoomed out, neighbouring blobs join, so a town stays visible as one; when nothing in view has a colour, the map message under the pills says "V tejto oblasti zatiaľ nemáme pre tento čas dosť údajov." The layer lies under the street names. Pure `pred-easy` starts at 28 % taken and pure `pred-hard` at 72 %. Right of Predikcia are three more white controls, 6px apart, with a 1px `border`, `shadow-map` and `caption` text: a 38px round button "O hodinu skôr" (`ChevronLeft` 16, disabled at the first hour of today), a pill and a round button "O hodinu neskôr" (`ChevronRight` 16); the picture changes in place, without blinking. The pill shows the day and time the colours are for ("dnes 09:00") with `ChevronDown` 16 and opens the sheet "Čas predikcie": the day is chosen as on Rezervovať (the row of seven days, 12px under it "Vybrať iný dátum" with the calendar in a Picker window; no day is crossed out), then the time wheel with three rows and the primary "Použiť". While the calendar is open, the sheet grows upward so that the calendar fits under the button, and a tap on the scrim closes only the calendar. Until a time is picked there, the layer shows the start of the time in the filters, or now; applying a filter replaces the picked time. A legend sits at the bottom right under the locate button: a `surface` `radius-lg` chip with a 1px `border`, `p-3` and `shadow-map`, and the heading "Miesta v ParkPointe" in `caption` `ink`, three rows, each a 16px swatch (`radius-xs`, so a circle) with a `caption` `ink` label ("Väčšinou voľné", "Napoly obsadené", "Väčšinou obsadené"), and "Ukážkové dáta" in `caption` `ink-muted` while the model is trained on mock data. The words are about ParkPoint spots only, never about how easy it is to park: the model knows nothing about the street. Meaning is in the words, not only the colours; colour-blindness is out of scope for v1. While it loads for another time, the last colours stay; a failure uses the map message with "Skúsiť znova" under the pill.

## Screen patterns and states

**Shell.** 390px design width, content capped at 480px and centred on anything wider with `surface-muted` outside. Every screen except Mapa and Prihlásenie has a white header. A main screen (Rezervácie, Prehľad, Moje miesta, Profil) has a title row in `title-main` with the owner chip in owner mode (and the notification button on Profil only); on Rezervácie the Tabs are beneath it. A detail or form screen has a 56px header with `ChevronLeft` in a 44px target, the title in `title-lg`, and on some owner screens the owner chip at the right (Owner-mode chip). A design frame is at least 844px high including a 44px status bar; taller content keeps its height and a pinned bar stays at the bottom edge. In an installed app (standalone) every fixed element at the bottom adds the bottom safe-area inset (`safe-bottom`) and every floating element at the top sits below the top inset (`safe-top`), so nothing is covered by a system bar. A flow that ends in a commitment ends in a sticky bottom bar: `surface`, 1px `border` on top, `p-4`, one primary button. The booking screens and the wizard have `shadow-bar-up` instead of the line, Upraviť profil has neither. The map is full-bleed; every other screen scrolls on `surface-muted` with `p-4` around the content and `gap-6` between groups. Exceptions: História is on `surface`; Nastavenia has 22px between groups; Profil starts with a full-width white area and has `gap-4` between cards; Upraviť profil is `surface` all over; Prehľad starts with the full-width white income area; the booking screens continue the header as a full-width white top bar.

**Six patterns, not 38 screens.** Everything is a form, a list, a detail, a bottom sheet, a confirmation, or one of the states below. A screen that does not have a layout note in this document follows its pattern.

**Four states, on every screen.** *Loading:* skeleton blocks in `skeleton` at the final layout's heights with a 1.2s opacity pulse, static under reduced motion; the map shows tiles first and fades the spot pins in. *Error:* centred, `ErrorCircle` 32 in `border-strong` (on Mapa the error is the card in the recommended-spot row, see Recommended spot), one sentence in `heading` saying what failed and what is safe, and one text button "Skúsiť znova"; never a toast alone and never a code. A failed action inside a form or sheet uses the message block instead. *Empty:* centred in the content area, a 72px `surface-sunken` circle with a 32px icon in `ink-muted`, one `heading` line of why at most 260px wide, one `body-sm` `ink-muted` hint, and no illustration. An empty state carries an action only where the screen has none of its own ("Nájsť parkovanie" on Aktuálne); where a sticky button or a tab bar already offers the way out, it stays quiet. *Offline:* a banner under the header in `ink` with `on-ink` text and `WifiOff` 20.

**Status vocabulary.** *Reservation, customer:* "Prebieha" on the ticket, "Nadchádzajúce" as the header of the stack, no word for a completed visit in História, "Stornovaná · vrátené" for a cancelled one. *Reservation, owner:* "Prebieha", "Nadchádzajúca", "Dokončená" on the block and in the sheet. *Listing,* as pills on the photo: "Aktívne", "Pozastavené", "Čaká na doplnenie". Statuses of withdrawal, cases and Stripe have no screen yet; their look is decided with that screen. Instant booking means there is no "Čaká na potvrdenie" and no "Zamietnuté".

**What cancellation does to the UI.** Free cancellation runs until 60 minutes **before** the start; after that deadline a reservation cannot be cancelled and runs to its end. Two consequences for the design: "Stornovať rezerváciu" is present only before the deadline and is removed, not disabled, once it passes; an `Info` line takes its place; and "Odstúpiť od zmluvy" is a separate statutory right with its own 14-day clock, so it does not depend on storno and lives in Nastavenia a bezpečnosť. Because a cancellation always happens before the reservation begins, the full amount always comes back, which is why a cancelled visit reads "Stornovaná · vrátené". The entry code is not shown until 5 minutes before the start (at payment, if the reservation is paid after the free-cancellation deadline), so before that moment the reservation detail shows the code row with a short line that the code will appear 5 minutes before the start, and no code.

### Mapa

The home screen. No header: the map fills the screen between the status bar and the bottom navigation (the floating controls stay below the top safe-area inset), with the search row floating at the top. The Predikcia pill floats at the left under the header, the map type button at the top right beside Predikcia, the locate button at the bottom right above the card, about six spot pins mark spots for the chosen time, the user dot is on the map and the recommended-spot row (the 9 nearest spots, the nearest first, at the left edge) sits above the navigation, with the edges of the neighbouring cards visible. Filters open as a sheet and update the spot pins. Empty: the map message "Momentálne nie sú k dispozícii žiadne miesta." or, with a filter, "Filtru nezodpovedá žiadne miesto.", with no action. Error: the map with the error card in the place of the recommended-spot row.

### Rezervácie

Title in `title-main` (no notification button), the three Tabs **Aktuálne / História / Uložené** under it. Aktuálne leads with the Ticket for the reservation happening now, then a collapsible stack of Ticket stubs in chronological order; one stub alone has no chevron. História is the History timeline, newest first. Uložené shows the large Saved photo cards.

### Prehľad (owner)

The first screen after switching modes. A title row "Môj prehľad" with the "Majiteľ" chip at its right (no notification button). Directly under the header the income with its chart is a full-width `surface` area with a 1px `border` line under it, not a card: the `micro` label "PRÍJEM DNES", the amount in `num-ticket`, the chart of seven days and the week and month totals. Under it, on `surface-muted`, only "Moje miesta dnes" (`segment` at 700, `ink-soft`): one 84px White card per spot with its photo (92px), the name, a `success-on-dark` dot while a reservation is in progress, today's number of reservations and a chevron. The card opens the timeline of the spot.

### Časová os miesta (owner)

Mockups 4b to 4f. A white header with `shadow-bar`: back, the spot name (22/28/700) over its address, and the calendar in a 44px `surface-button` circle, which is `ink` while the shown date is not one of the seven days. Under it seven days, today first (46 x 62px, `radius-md`): the shown one `ink`, today `today-fill` (dark: the `shadow-today` ring), a day without an open window grey and crossed out (it can still be opened), a 6px `accent` dot on a day with a reservation. The calendar is a Picker window with the previous, the current and the next month, the same marks, past days selectable.

The axis shows only the open windows, "Nedostupné" between two of one day. An hour is 64px, or 96px when the windows of the day have 4 hours or less together. Free hours are white blocks (`radius-sm`, `shadow-hour`); the 10 minutes before and after a reservation are a `bg-hatched` strip. A reservation is a block: finished `booking-done`, in progress `ink` with a `success-on-dark` dot, upcoming `booking-next`, with its state, time, the customer ("Jana H.") with the plate and the income; a low block drops the third line, then the first. A window across midnight continues the axis to its end; on the next day a reservation that started before has a flat top and "od 16. 12." instead of the income. There is no line for the current time. A tap opens a bottom sheet: state, time (36 / 42 / 800), "Váš zárobok", the customer with SMS and call (until 30 days after the end), the car, and after the end a `surface-button` button "Nahlásiť prekročenie času". So that a pressed reservation has only the grey page around it, an hour it covers completely has no white block, and under each reservation lies a `surface-muted` plate 1px bigger on every side that does not scale.

### Moje miesta (owner)

Title ("Moje miesta") and the chip in the header (no notification button), listing cards stacked 14px apart, and above the bottom navigation a sticky `surface` bar with a 1px top `border` and `p-4` holding the primary "Pridať miesto". The empty state uses `Location` and carries no action of its own, because the sticky button is already on screen. The listings are Photo-first cards. A listing card does not open anything when tapped; its only action is the row menu ("Upraviť miesto", "Odstrániť miesto"). The line under the name is the address and city, text only, with no icon.

### Upraviť miesto (owner)

A Photo screen (see Upraviť miesto above) with the hint "Ťuknite na časť, ktorú chcete upraviť.", then on `surface-muted` two white blocks: the 60px rows Fotky, Kód a popis, Cena and Dostupnosť (`body-strong`, the value in `body-sm` `ink-secondary`, a caret), and under the note "Tieto údaje sa po zverejnení nedajú meniť." the locked rows, 52px (location, type, entry, height, capacity; `body-sm`, the value at 600 `ink-muted`) with a `LockClosed` 16 in `ink-placeholder`, no caret and no tap. The name is not editable. Every edit screen has a draft: the screen works on a copy, and "Uložiť" writes it, then **leaves the screen with no success message**; a failed save shows the message block and stays. *Fotky:* always three slots (cover first); an empty slot is a placeholder, a photo has a pencil to replace it and no remove button. *Cena:* the amount is a text field in `num-ticket` (decimal keyboard, comma or dot, tidied to two decimals and limited to 0,10 – 20,00 € when it loses focus) between the − and + buttons that step by 0,10 €. The field and the card under it are the same as on the wizard step 6e: white with `shadow-group` and no border, and under the field the suggested price card ("Odporúčame 2,80 €", "Použiť"), always shown; "Použiť" is disabled while the price is already the recommended one. "Použiť" only fills the field: nothing is saved before "Uložiť", and Back drops the change. The disabled button stays focusable (`aria-disabled`), so focus does not move after a press.

### Detail miesta

The expanded spot card (mockup 1d), not a separate screen: no header, the same handle, name, save button, photo and bottom bar as the card, over the map and the `scrim`. Its address is `/spots/:id`, also when opened by a link; the browser Back button returns to the card. A drag down returns to the card (from a link the card then appears, on `/map`), a tap on the `scrim` or Escape closes to the map. Under the photo, 16px below and at the sides, four tiles in two columns, 8px apart: `surface-muted`, `radius-md`, 60px, a 22px icon and the value in `button-sm`: type (`Home`), entry (`Dialpad`), height (`Ruler`, "Výška 2 m") and capacity (the drawn car from the front). Then, 20px below and at the sides, "Kedy je voľné" in `heading` with the time of the selected day at the right (`button-sm` at weight 700, `.tnum`), and seven days from today, 46 x 58px, `radius-md`: the short day name (`search-sub`) over the date (`button`). The selected day is `ink` with `on-ink`; a day without a window is `border-strong`, crossed out and disabled. Weekly and one-off windows count, a day with a cancelled window is unavailable, reservations of others are not subtracted (Rezervovať shows them). Last, after a 1px line, one small row without an icon: "Majiteľ" in `ink-secondary`, "Súkromná osoba" or "Firma" at weight 600 (`body-sm`). No street address and no entry code. Nothing scrolls: the sheet is as high as its content, and on a low screen it first takes the 32px strip of map that other sheets leave free, then the photo gets lower, down to 140px (the strip is given up only as far as still needed). Only if that is not enough (a screen lower than about 630px, or enlarged text) does the part under the photo scroll, so that nothing is hidden.

### Dostupnosť miesta (owner)

The customer sees availability on the spot detail (see Detail miesta).

Availability has two layers: a **weekly schedule** that repeats every week, and a **calendar** of concrete dates where the schedule is adjusted for one day. Editing either never changes a confirmed reservation.

**Entry point.** In Pridať miesto and Upraviť miesto availability is a single link, not fields. In the wizard (6e) it is a White card under the label "Kedy môžu zákazníci parkovať?" with one 60px row: "Dostupnosť" in `subhead`, at the right "Nenastavená" or "Nastavené" in `body-sm` `ink-soft` and a `ChevronRight` 20 `ink-muted`, without an icon. In Upraviť miesto it is one of the editable rows. It opens the weekly schedule.

**Weekly schedule** (screen "Dostupnosť"). Detail header with the owner chip, a `body-sm` `ink-muted` intro that says each day can have one time window, then a grouped card with one row per weekday, Pondelok to Nedeľa, `px-4 py-3`, a 1px `border` between rows. A row holds, left to right: the day name in `body` at 700 in a fixed 88px column, the time capsule ("17:00 – 22:00"), and the settings switch at the right. Off: the word "Nedostupné" in `body-sm` `ink-muted` takes the capsule's place in the same row. **A day has at most one time window**, so there is no add action next to it. A window whose end is earlier than its start continues into the next day ("17:00 – 02:00"). Tapping the capsule opens its window sheet. Switching a day **off** removes its window at once (in the draft); switching it **on** gives it a default window (09:00 – 17:00) at once and opens the window sheet to change it. The rows have one fixed height (64px, capsule 40px) so the rest of the screen does not move when a day is switched. Everything on this screen is a draft until "Uložiť rozvrh", which saves it and closes the screen. The draft is also shown in the calendar: opening "Kalendár a výnimky" and coming back keeps it, and the calendar draws the days as they will be after the save. Below the card (not in the wizard), a White card with one 64px row: `Calendar` 24 `ink-muted`, "Kalendár a výnimky" and the subtitle "Jednorazové okná a blokovania", opening the calendar; then the helper "Zmena rozvrhu neovplyvní potvrdené rezervácie."; a sticky bar holds the primary "Uložiť rozvrh". One-off windows never appear in the weekly schedule, because they belong to a date, not to a weekday.

**Availability calendar** (screen "Kalendár"). A card (White card, `p-4`) with the month in `heading` between `ChevronLeft` and `ChevronRight` 20 in 44px targets, the weekday initials in `caption` `ink-muted`, and a seven-column grid of 48px day cells starting on Monday. A day number is `segment` `ink` with `.tnum`. A 6px dot under the number marks the day: `accent` when the day has a confirmed reservation (also when it has no bookable window left), otherwise `ink` when it has at least one bookable window. A day with neither has no dot, and blocks and one-off windows are not marked in the grid. Today and the selected day look as in every calendar (see Date picker); on the selected day the dot is white, and today with a reservation shows both the mark of today and the orange dot. For a screen reader the day also says "dnes" and "rezervácia". The calendars in the filter sheet and in Rezervovať do not have the orange dot.

Under the card the selected day in `heading` ("Štvrtok 10. 12.") and a grouped list for that day, 64px rows, each with an icon 24 `ink-muted`, the time range in `body` with `.tnum`, a line in `body-sm` `ink-muted` and at most one text action at the right in `button-sm` `ink`:
- recurring window: `ArrowClockwise`, "Miesto nebude dostupné v tento deň.", action "Zablokovať" (blocks it for this date only);
- recurring window blocked for this date: the time in `ink-muted` and struck through, "Pravidelné, zablokované na tento deň", action "Aktivovať";
- one-off window: `Add`, "Jednorazové okno", action "Odstrániť";
- a window that contains a confirmed reservation: **no action**, "Čas je rezervovaný, nedá sa zablokovať.", and under it a reservation row: `CalendarCheckmark`, the reserved time ("17:30 – 19:30"), "Rezervácia, KE 412 BC". A booking anywhere inside the window locks the whole window.

A day without a window shows "V tento deň nie je žiadne okno." and the text button "Pridať jednorazové okno" with `Add` 20; a day that has a window has no add button. The calendar has no sticky bar: each action applies when its sheet or row action commits. A refused change shows the error message block under the list.

**Window sheets.** *Pravidelné okno*, from the time capsule in the weekly schedule: the title, the weekday in `body-sm` `ink-muted` ("Každý štvrtok"), Od and Do time fields side by side with a `Clock` 20, the primary "Uložiť okno" and the text button "Späť". *Jednorazové okno*, from the calendar: the same layout with the full date ("Štvrtok 10. 12. 2026") and the primary "Pridať okno". Above Od and Do both sheets have the row "Celý deň" in `body` with a settings switch at the right. When it is on, Od and Do stay in place but are disabled (`surface-muted` fill, 1px `border`, no shadow; the label, the time, the note and the `Clock` in `ink-subtle`; no tap and no focus), they keep showing their times, the sheet does not change its height, and the window covers the whole day (00:00 to 00:00), and wherever its times would be written it reads "Celý deň" ("voľné celý deň" on a nearest-spot card). Switching it off makes the same times (the ones entered before, or 09:00 – 17:00) editable again. Neither sheet has a helper text. Two changes ask a question first, with the confirm sheet (mockup 11j, 11k), right after the tap: removing the window of a weekday that has a confirmed reservation ("Odstrániť pravidelné okno?", "Nové rezervácie už nebudú možné. Rezervácie, ktoré sú už potvrdené, zostanú v platnosti.", button "Odstrániť"), and a recurring window that would overwrite one-off windows ("Nahradiť jednorazové okná?", "Jednorazové okná (17. 12.) sa nahradia pravidelným oknom.", button "Nahradiť"). A weekday without a reservation turns off without a question. The calendar marks a day that has a confirmed reservation with an `accent` dot (see Availability calendar). Editing an existing window opens the sheet with its times filled in.

**Choosing a window time.** Tapping Od or Do opens the Picker window with the time wheel. The sheet stays as it is and nothing is confirmed separately; "Uložiť okno" / "Pridať okno" still saves the window. Here the window opens below the field, over the buttons of the sheet; the three-row wheel fits there without the sheet growing.

### Rezervovať

Mockup 2a. `surface-muted` page with white top and bottom bars, no screen title. Directly above the large time on 2a stands the small heading "Vyberte čas" (`text-label`, `ink-secondary`, left-aligned with the time, no gap); the summary has none. **Booking header** (also on Súhrn and its payment states): white with no border, padding 8 / 10 / 12 / 16. It and the term under it are one full-width white top bar with a single `shadow-bar` at its lower edge (the header has its own only when there is no term). A 48px photo (`radius-thumb`), the spot name (17 / 22, 700) and "Staré Mesto · 600 m", and at the right a back caret in a 32px round `surface-button` circle with a 44px tap area. There is no X. The header stays in place while the body scrolls; on the summary the caret goes back to the form and is greyed out while the payment runs. The sticky bar is white with `shadow-bar-up` and no border.

The white top bar goes on under the header, full width, not as a card, and scrolls with the page. It holds, top to bottom:

- the **term** in `time`, "17:00 – 17:30", with one `ChevronDown` 18 `ink-secondary` after the end; the whole term is one button that opens the Timeline screen. On a screen narrower than about 390px the digits shrink (`text-time-fit`) so it fits;
- the day and length in `lead` `ink-secondary` ("Zajtra, 30 min"), 18px above the days;
- the same seven days as on Detail miesta (a day without a free start is crossed out);
- 12px under them a 44px `surface-button` button "Vybrať iný dátum" with a `Calendar` icon, as wide as the screen less 16px on each side (the days sit 12px from the edges). It opens the Date picker in a **Picker window** directly under the button, as wide as the button: no scrim, no "Potvrdiť". A tap on a day selects it and closes the window; a tap outside or Escape closes it without a change. While open the button has a 2px `border-selected` edge. When the selected date is not one of the seven days (mockup 2e), no day is selected and the button is `ink` with `on-ink` text and a `Checkmark` 20 instead of the `Calendar`, the same size and label, pressed `ink-muted`; its accessible name adds "vybraný štvrtok 31. 12.". A date among the seven, also one picked in the calendar, marks its day and leaves the button grey. The window stays under the button on a low screen and the page scrolls it into view.

24px under the white bar, on the grey page, the vehicle choice: "Vozidlo" in `heading` and a Card stack (Motion) of 84px cards with a 120px photo or gradient, the name (`subhead` at 700), the plate and the colour (`label-sm`). Taken times are not listed here: the Timeline shows them hatched.

Sticky bar: the final price (fee included, 26/800) with "vrátane poplatku" under it, and "Pokračovať". Súhrn breaks the price down and never raises it.

The times follow the clock: a past time is never offered and the default start is the next free 10 minutes (09:20 at 09:11). When the start passes while the customer is still on this screen, start and end move to the next free 10 minutes where the same length fits; a later start never moves by itself. The shortest booking is 30 minutes. 10 free minutes are kept between two reservations (11:30 to 12:00 blocks 11:20 to 12:10, not beyond the owner's window), and a free gap under 30 minutes counts as taken (`lib/timeRules.js`). If someone else books the term before payment, the screen shows "Tento termín si medzitým rezervoval niekto iný. Vyberte iný čas." in a `danger-surface` block under the white top bar. With no free day at all, the header stays and an empty state replaces the rest.

### Súhrn

Mockup 2b, 11f, 11g: the same page, header and white top bar, no caret at the time. The bar holds the term, the day line and "Adresa po zaplatení" with a lock and the plate. 16px under it a white card holds the price breakdown (the total in `num-summary`). Under it "Platba" with its own card, then the cancellation line directly on the grey page. The entry code is not mentioned.

**Clock change.** The price is for the real time (team decision, option A of the daylight-saving proposal): a booking across the night the clocks change lasts 60 minutes more (October) or less (March) than the clock times say. The day line, the chosen block on Výber času and the price row show that real length, and under "Vrátane DPH" in the price card one more line in the same style (`text-caption`, `ink-muted`) explains it: "V noci sa mení čas, rezervácia preto trvá 4 h. Platíte za skutočný čas." On any other day the line is not there.

**Free cancellation** ends 60 minutes before the start (one constant, `lib/freeCancel.js`). The line names the exact time: "Zadarmo zrušíte do 09:30", for another day the day comes before the time: "Zadarmo zrušíte do zajtra 16:00", "Zadarmo zrušíte do štv 31. 12. 08:30", with a green `ShieldCheckmark`. With less than 60 minutes left: a grey `Info` icon and "Túto rezerváciu už nezrušíte zadarmo".

**Confirmation** (mockup 2c): a bottom sheet over the dimmed Súhrn with a 64px green `CheckmarkCircle`, "Rezervácia je potvrdená" (`title` at 800), "Platba 3,20 € prebehla úspešne" and "Pokračovať", which opens the map. It cannot be dismissed.

### Súhrn: Platba (prototype addition, not in the mockup)

Under the price breakdown a "Platba" block (`subhead`) holds one row: a 56 x 36px `surface` tile (`radius-sm`) with a 1px `border` edge and the logo of the chosen way to pay (Visa, Mastercard or Google Pay), its name ("Visa ···· 4242" or "Google Pay") in `subhead`, and "Zmeniť" with a `ChevronRight` in `ink-muted`. The row is a `surface` card (White card). The default card is chosen first; with no saved card, Google Pay is chosen. A tap opens the sheet "Spôsob platby" (a drag handle, no X): one 64px row per saved card (logo tile, name, "Platná do MM/RR") and one for Google Pay, a 24px ring on the right that is a filled `CheckmarkCircle` on the chosen one; choosing closes the sheet. After a failed payment the text button "Zmeniť spôsob platby" opens the same sheet. The sheet has no "add a card": leaving the booking for Platobné karty would lose the chosen term and vehicle.

### Hľadanie adresy

Tapping the search field on Mapa opens a `surface` screen over the map; the bottom navigation stays. The field is a flat `surface-search` pill, 50px high like the pill on the map (so it does not jump), with the placeholder "Zadajte adresu" in one line of `search` (20px, weight 400), the placeholder in `ink-search-hint` and the typed address in `ink-search`; no edge and no shadow (the orange caret shows the focus), `ChevronLeft` replaces the magnifier (the same icon centre, and the text starts at the same x as on the map pill), there is no filter button (a `Dismiss` 20 clears the typed text), and under it are the recent searches: "Nedávne" (`label` in `ink-muted`) with the text button "Vymazať" at the right. A row is 64px with a 40px `surface-sunken` circle holding the clock icon 20 in `ink-muted` at the left, `gap` 14px, the title in `body-strong` over the subtitle in `body-sm` `ink-muted`, a divider under every row but the last, and at the right a 44px button with `ArrowUpLeft` 20 in `ink-muted` that puts the address into the field. While typing, from the third character, matching addresses with `Location` replace the history. No result and an empty history are empty states: "Adresu sme nenašli." with "Skontrolujte jej zápis.", and "Zatiaľ ste nič nehľadali." with "Vyhľadané adresy sa zobrazia tu.".

### Filtre

Tapping the filter button on Mapa opens a bottom sheet over the map (the Bottom sheet pattern, reaching the bottom of the screen over the bottom navigation, with the `scrim` over the map, `shadow-sheet`, no close `Dismiss` but the drag handle, title "Filter miest" in `title`, left-aligned, with the text button "Vymazať filtre" in the same row at the right (`button-sm` `ink`, 44px target); it closes by dragging down or by a tap on the `scrim`). The recommended-spot row is hidden while it is open. The title row with the handle is fixed at the top of the sheet on `surface` while the body scrolls under it. The primary "Použiť" (56px, full width) is the last element of the body, 16px under the last field, and moves with the content; it is not pinned. Nothing sits under "Použiť". "Vymazať filtre" resets the fields to their defaults, removes the applied filter (every spot is shown again) and closes the sheet. The sheet is at most as high as the screen minus a 32px strip, so a strip of `scrim` and map always stays visible above it, and no content may sit under the button. Body `gap-6`, 24px under the title. Sections are separated by `gap-6`; a field carries its own `label` above it and the sections have no `heading` of their own. In this order:

- **Termín:** "Dátum" as a full-width field ("Dnes", "Zajtra", otherwise "pia 27. 11."), then "Od" and "Do" side by side with `gap-3` ("09:30", "12:30"). Each field is an Input-height control (48px, `radius-md`, 1px `border-control`, `shadow-card`, `px-4`, value in `body` `ink`) with its `label` above. Defaults: today, Od the next 10 minutes (09:20 at 09:11), Do three hours later (12:20). Tapping a field opens the Picker window at that field (date picker or time wheel); the other fields stay visible. Time rules: with today as the date, an Od in the past moves to the next 10 minutes; when Od moves and Do is less than 30 minutes after it (or a same-day Do is no longer after it), Do moves so the duration stays; a Do earlier than Od means the next day (overnight); a Do chosen less than 30 minutes after Od (or equal to it) becomes Od + 30 minutes. An owner window is also at least 30 minutes: the save button of the window sheet is disabled below that. The rules are applied when the Picker window closes, not while the wheel turns. While Do means the next day, the Do field shows "+1 deň" at its right in `body-sm` `ink-muted`. A past time is never offered (the Od wheel of today starts at the next 10 minutes). When the chosen start passes while the sheet is open, start and end move on by 10 minutes and the length stays.
- **Cena za hodinu:** one field with the label "Cena za hodinu", empty by default with the placeholder "Bez limitu", and "€" at the right.
- **Typ miesta:** a segmented control "Všetky" (default) / "Vonkajšie" / "Kryté", full width, with no label of its own.

There is no vehicle height field.

Nothing is filtered until the first "Použiť". After that the applied filter controls both the spot pins and the recommended-spot row (type, the highest price, and the whole interval inside the spot's free time, with reservations and blocks, as on the cards); the row starts again at its first card when the list changes. When no spot matches, the map shows the map message "Filtru nezodpovedá žiadne miesto." and no cards. Date and time live here and not in the header. Opening the sheet filters nothing; an applied filter opens with its own values.

### Profil

Title ("Profil") and notification button in the header, plus the chip in owner mode. Under it one full-width `surface` area that continues the header, closed by a 1px `border` line: the 64px avatar with the name in `title-section` (`tracking-section`) over the e-mail in `body-sm` `ink-secondary` (this row is not a button and has no caret), the full-width "Upraviť profil" button (44px, `surface-button`, `segment`), and `gap-4` below it the mode switch. The area scrolls with the page; only the title row stays. Then, on `surface-muted`, the grouped lists, with `gap-4` between them and above the first. Row icons and carets are `ink` outline icons (Fluent Regular); the bell is the filled `ink` one, "Ochrana osobných údajov" uses `ShieldCheckmark` and "Odhlásiť sa" the Phosphor `SignOut`; only signing out and deleting the account are red, and the Google logo keeps its colours. A row shows its value on the right where there is one (the number of vehicles, the default card as "Visa 4242"). There are three groups: first the rows of the current mode (customer: Moje vozidlá, Platobné karty; owner: Platby a výplaty, Obchodné údaje, Vyhlásenie poskytovateľa, Daňové nastavenia), then the shared rows (Nastavenia a bezpečnosť, Zoznam prípadov, Pomoc a reklamácia, Podmienky používania, Ochrana osobných údajov, O aplikácii), last "Odhlásiť sa" alone.

**Initials avatar.** Without a photo a person is a circle with white initials ("DD"; one letter when only the first name is known). Its fill is one flat colour, with no gradient and no shadow. The backend decides the colour from the stable user ID and sends it as `avatar_color`, for the customer of a reservation and for the user's own profile; the client only uses it. Until the backend sends it, the app temporarily keeps the hash of the name: the full name is normalised (trimmed, single spaces, NFC, lower case), hashed with FNV-1a (32 bit, UTF-8), and the hash modulo 10 picks from this fixed order: #3730a3, #0f766e, #166534, #9f1239, #0369a1, #7e22ce, #475569, #92400e, #047857, #a21caf (the `card-*-from` tokens); where only the first name is known, that is what is hashed. For the customer on an owner's screen the server sends `first_name`, `last_initial` and `avatar_color` (a palette name such as `ocean`; mocked for now), never the whole surname: the owner sees the first name and the first letter of the surname ("Jana H.", initials "JH") (specification, open point 25). Nothing is stored. It is used in Profil, in the bottom navigation and for the customer of a reservation; a real photo wins.

### Upraviť profil

One continuous `surface` screen with no cards, no grey background and no line above the bottom bar. A detail screen (56px header, no bottom navigation, the owner chip in owner mode). A 96px avatar centred at the top with a "Zmeniť fotografiu" button on its lower right corner: a 36px `surface` circle with a 1px `border-control` edge, `shadow-card` and `Edit` 18, inside a 44px hit area. 20px below, with `gap-4`: "Meno" and "Priezvisko" side by side (`gap-3`), then "E-mail" and "Telefón", all ordinary inputs. The primary "Uložiť zmeny" is pinned at the bottom in a sticky bar while the body scrolls.

**Profile photo.** "Zmeniť fotografiu" in Upraviť profil opens a sheet titled "Profilová fotografia" with 64px list rows: `ImageMultiple` "Vybrať z galérie", `Camera` "Odfotiť" and, only when there is a photo, `Delete` "Odstrániť fotografiu" with its icon and label in `danger`. After a photo is picked or taken, the same sheet changes to the preview "Náhľad fotografie": the photo in a 240px circular crop centred (drag or arrow keys move it, pinch or the slider under it zoom from 1× to 4×, the photo always fills the circle and the saved image is the square around it), the primary "Uložiť fotografiu" and the text button "Vybrať inú", which returns to the options. The sheet closes by dragging down or a tap on the scrim; nothing is saved until "Uložiť fotografiu".

### Moje vozidlá a Platobné karty

Detail screens on `surface-muted` with the cards 14px apart (Photo-first card, Payment card) and a sticky bar with the primary "Pridať vozidlo" or "Pridať platobnú kartu". The row menu has "Upraviť vozidlo" (vehicles only), "Nastaviť ako predvolené" (not on the default one) and the deleting item, which opens the confirm sheet. Loading is two 208px skeletons.

*Vehicle form* ("Pridať vozidlo", "Upraviť vozidlo"): the photo at 180px with a white 36px pill "Zmeniť fotku" at its bottom right, or an empty dashed slot; under it a White card with Značka and Model side by side, EČV, then Farba and Rok výroby side by side. *Card form* ("Pridať platobnú kartu"): "Údaje o karte" in `heading`, a White card with the number (the logos of Visa and Mastercard at its right), Platnosť do and CVV side by side, and the name. An error shows only after the field was left (vehicle) or is complete (card).

### Notifikácie

A detail screen with a back arrow, no bottom navigation, and the owner chip in owner mode. Notification cards are grouped under `heading` lines "Dnes", "Včera", "Staršie" (`gap-2` to the cards, `gap-3` between cards, `gap-6` between groups). In the row of the first heading, at the right, the text button "Označiť všetko ako prečítané" with `Checkmark` 20 (`button-sm`, 44px target).

### Prihlásenie

No header, no back button, no bottom navigation; `surface` page, `gutter` at the sides, safe areas at the top and bottom. The block from the logo to the Google button is centred in the free space: the logo as a 96px square at `radius-lg`, 16px below it "ParkPoint" in `title-login`, 40px below it the fields "E-mail" and "Heslo" (14px apart; the password has an eye button, `Eye` / `EyeOff` 22 in a 44px target, "Zobraziť heslo" / "Skryť heslo"), the right-aligned text link "Zabudli ste heslo?" (`label`, 44px), the primary "Prihlásiť sa", the divider "alebo" (1px `border` lines, `body-sm` `ink-soft`, 12px above and below) and the Google button. Pinned to the bottom: "Nemáte účet?" and the underlined link "Vytvoriť účet". The screen scrolls when it is short or the keyboard is open. Field errors show under the field after a submit; a failed sign-in shows the message block above the button that was pressed. While one way of signing in waits, its button is busy and the other disabled.

### Nastavenia a bezpečnosť

A detail screen on `surface-muted`, groups 22px apart, section labels in `segment` `ink-soft` 8px above their card. Vzhľad (`DarkTheme`, value: the current choice, "Predvolený" until it is changed); "Prihlásenie": Heslo (`Key`, "Zmeniť"), Google (the logo at 20px, "Pripojené"); "Súkromie a zmluva": Povolenia aplikácie (`ShieldKeyhole`), Odstúpiť od zmluvy (`DocumentArrowLeft`, "do 24. 12. 2026", shown only for 14 days after registration); last, alone, Zrušiť účet (`Delete`, `danger`, no caret). No owner chip here or on Vzhľad, in either mode.

### Vzhľad

A detail screen with one card (White card, 18px top padding) and nothing else: three radio options side by side, "Svetlý", "Tmavý", "Predvolený". Each is a 100 x 128px drawing with `radius-preview` (they shrink on a narrow screen), 14px below it the label in `segment`, 8px below that a 20px radio. Not selected: a 1px `border` edge and a 2px `border-strong` ring. Selected: a 2px `accent` outline 2px away from the drawing, a 2px `accent` ring and a 10px `accent` dot. The drawings (tokens `preview-light-*` and `preview-dark-*`) show a small map, a card and the spot pin without its bottom shade; "Predvolený" is the light one with its right half dark. It is a native radio group with arrow keys. The choice applies at once and is stored on the device (Dark mode).

## Content style

Slovak, formal vykanie, calm and exact like a bank: short sentences, say what happened and what to do, address through verbs ("Vyberte čas"), never "Ty". No humour, no exclamation marks, no emoji, no slang. Every string lives in one Slovak dictionary file, never inline.

**Money.** `0,80 € / hod`: decimal comma, two decimals, a non-breaking space before `€` and around `/`. Units `/ hod`, `/ deň`, `/ mes.`; a total is `3,20 €`; free is `Zadarmo`. Never `€0.80`, `0.8€` or `EUR`. Prices always include VAT and a fee breakdown appears before payment.

**Licence plate.** Written with spaces and no hyphen: `KE 412 BC`.

**Distance and time.** Under 1 km in metres rounded to 10 m (`350 m`), from 1 km with a comma (`1,2 km`). On the map, distance is measured from the selected search address, or from the customer's device position when no address is selected. Walking times never appear, because the customer arrives by car. A clock is 24h with a leading zero (`08:00`), a range takes an en dash with spaces (`14:00 – 18:00`), remaining time and a duration read `1 h 49 min` (under an hour `49 min`, a whole hour `2 h`). Dates are `dnes`, `zajtra`, otherwise `pon 23. 11.`, and for a completed reservation with the year, `18. 11. 2026`. Timezone Europe/Bratislava including DST. Currency and dates never wrap mid-value.

**Labels.** A button is an infinitive verb, one or two words, sentence case, no period; `OK` and `Odoslať` are banned on their own; `Ďalej` is used only between the steps of the wizard. A destructive label names the thing ("Stornovať rezerváciu") and its counter-option is "Ponechať" ("Zrušiť" for "Nahradiť", where keeping has no clear object). An error says what happened and then what to do, in two sentences at most.

**Mock data is held to the same standard as copy.** A term, a remaining time and a progress bar on one screen describe the same moment; the figures on the income card add up; and an owner screen never shows a reservation at an address that owner does not list.

## UX principles

How the interface should *behave and feel*, as principles that the layout rules above serve. They add no screens and no product logic; where a principle needs a number or a decision that does not exist yet, it is logged in Open question 16 and settled when the code exists.

1. **The customer is a driver, often in the car and often in a hurry.** The path from the map to a paid reservation is as short as the product allows, one decision per step, and nothing on it asks for a decision that can wait until after payment. A screen that adds a step to that path needs a reason written next to it.
2. **Reach with one thumb.** The action that completes a task sits in the lower half of the screen: the sticky bottom bar, the sheet buttons, the bottom navigation. The top of the screen holds what is read or changed rarely (title, bell, search, filters). The locate button stays within the thumb's arc at the bottom right; the map type button sits at the top beside Predikcia.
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
5. **Resolved: Obľúbené.** Rezervácie has three Tabs, Aktuálne / História / Uložené; a favourite is a saved spot under Uložené. Resolved 20. 12. 2026.
6. **Odstúpené.** A withdrawn reservation stays in História (decided 25. 11. 2026), but the app does not draw it yet. Updated 30. 12. 2026.
7. **Owner-mode signal.** The black chip and the switch are the only markers. If testing shows people miss it, the fallback is a different bottom navigation in owner mode; for the switch itself, a plain `Zákazník | Majiteľ` segmented control is the fallback if the slide proves unclear.
8. **Resolved: wording of the payment button.** The button reads Zaplatiť. If Marek's review of the terms later demands the long label, it changes on this one button and nowhere else. Resolved 25. 11. 2026.
9. **Resolved: Suma vrátená.** The refund is always the whole amount, so the row in História says "Stornovaná · vrátené" and shows no figure. Resolved 25. 11. 2026.
10. **Logo.** The mark is `public/favicon.svg` (a white P with a car on orange); the app icons in `public/icons` are made from it, the maskable one with the mark at 84 % so a round mask does not cut it. It appears in the browser tab, as the app icon and on Prihlásenie, not in the app header. Splash and onboarding are still the team's call.
11. **White on orange below 19px.** The label of the selected segment and the label of the chosen mode on the mode switch are white at 15 to 16px/600, which is 3.33:1 against the 4.5:1 requirement. The team chose white knowingly, so that every selected control reads the same way; switching those labels to `ink` (5.39:1) is the entire fix if the choice is revisited.
12. **Where the owner-registration task lives.** An inline banner on Prehľad was decided on 25. 11. 2026 and later taken out of the mockup; the app has none. Reopened 30. 12. 2026.
13. **Resolved: Notifications screen.** Designed as a list of notification cards grouped by day (Notifikácie). Resolved 30. 11. 2026.
14. **The cancellation deadline and the entry code.** Resolved 15. 12. 2026: free cancellation is available until 60 minutes before the start. The entry code is shown 5 minutes before the start, or immediately after payment if the reservation is paid after the free-cancellation deadline. Cancellation terms must use the 60-minute deadline. The statutory right of withdrawal remains separate and unaffected.
15. **Partly resolved: Availability and blocking times.** Designed as a weekly schedule with at most one window per day, an availability calendar, two window sheets and a time wheel (Dostupnosť miesta). A window with a confirmed reservation offers no "Zablokovať". Resolved: one-off windows can be added only on dates without a recurring window; a blocked recurring window must first be reactivated. The mock backend now computes bookable time from weekly windows, one-off windows, date blocks and confirmed reservations, and rejects changes that conflict with confirmed bookings. Still open: (a) the specification allows one block from a date and time to a date and time across several days; the design blocks only one window on one date, so a multi-day absence means blocking day by day; (b) the schedule of a new spot before the owner opens it; (c) persistence in the database and migration; (d) whether an overnight window may overlap the next day's window; (f) the calendar row of a recurring window no longer says that it is the weekly one; (g) the wheel title does not say whether the start or the end is being chosen. Updated 19. 12. 2026.
16. **UX details to settle in code.** The principles in UX principles need figures and a few decisions that do not exist yet: the maximum number of steps from the map to a paid reservation (1); which map controls move down within thumb reach (2); the motion and haptic feedback after a successful payment (3); the exact wording and recovery path for each payment failure, including a successful charge without a confirmation (5); the last-known-content rules offline and how old content is marked (6); the largest system text size the layout supports (7); the first-launch location prompt and the first empty screens (8). Each is decided together with the screen it belongs to and then written into the relevant component or pattern.
17. **Parking labels from the base map.** The current map code draws a grey "P" at every public car park found in the OpenStreetMap data (zoom 16 and closer). Every other icon of the base map is removed, and a customer could take such a "P" for a ParkPoint spot. Decide: remove them, or allow them.
18. **Resolved: pin position.** The 100 m disc (earlier 75 m in code) was retired on 19. 12. 2026 in favour of the spot pin. The nearby API returns the exact stored position in `position`; the client does no shifting. Frontend mock fixtures use the same exact positions as the backend. Resolved 20. 12. 2026.
19. **Resolved: unavailable spot on the detail.** The detail shows seven days; without any free one it says "Žiadny voľný čas". Resolved 30. 12. 2026.
20. **Vehicle height in the filter.** The field is hidden (its value stays in `useFilters`) until the team decides whether it returns and what the map shows for a vehicle higher than every spot. Typ miesta has the value "Všetky". Updated 30. 12. 2026.
21. **Pure black in the bottom navigation.** The bottom navigation uses `ink-nav` #000000 at weight 800, while all other text is `ink` #171717 at weight 700 or less. In light mode, decide whether to unify on `ink` or keep the navigation as the one exception. In dark mode it is the same #f5f5f5 as `ink`. Updated 30. 12. 2026.
22. **Recommended spot row.** Decided 7. 12. 2026 and changed 11. 12. 2026: the cards run from the nearest at the left edge to the farthest at the right (they first alternated outwards from a centred nearest spot), a swipe moves exactly one card, and a dragged sheet closes past about 40% of its height or on a flick, otherwise it snaps back. Still open: whether a swipe highlights the matching pin, and what the row shows when only one spot is nearby. The row also replaces the "two fixed cards" rule. Updated 7. 12. 2026.
23. **Resolved: Locate glyph.** The locate button uses Fluent `MyLocation` on a 48px button. The uses of the filled variant are listed in Iconography.
24. **Resolved: the distance line of the nearest-spot card.** It is `ink-soft` at 500; weight 400 stays for the search pill only. Resolved 30. 12. 2026.
25. **Resolved: Entry code on the active card.** Superseded 19. 12. 2026 by the mockup: the Ticket shows the code once the server has released it, and the booking card on the map carries it in the code pill. `docs/specification.md` (Rezervácie) now says the same; the 5-minute and payment rules in question 14 are unchanged. Resolved 20. 12. 2026.
26. **Type below 12px.** `micro` (11/14) is used on the ticket, in the income area with its chart axis, and for the satellite credit. The rule "caption 12 is the smallest" is broken by the mockup. Either raise `micro` to 12 or accept it as the one exception. Opened 19. 12. 2026.
27. **Tap targets under 44px.** In the code the ⋮ button on photo cards and the stepper buttons in lists are 40px, the close and edit buttons on a photo slot 26px, the pin is 40 x 48px and the time capsule 40px high, all without an extended tap area. The avatar edit button, the chevrons and the save buttons are drawn smaller but take 44px or more. Extend the rest. Updated 30. 12. 2026.
28. **Resolved: pins versus discs.** The disc is retired and the pin is the only spot marker before payment. Resolved 19. 12. 2026; see Spot pin and Open question 18.
29. **Greys.** The mockup uses #737373 widely (inactive tabs, section labels, hints). It is now the token `ink-soft`, which breaks the earlier rule of two greys; confirm. #525252 is now the token `ink-secondary`; #767676 text in the mockup was normalised to `ink-soft`. Opened 19. 12. 2026.
30. **Orange selection in the wizard.** Decided 19. 12. 2026 by the owner of the design: selection in Pridať miesto is orange (type tile, radio), which breaks "selected never orange" used elsewhere (vehicle, way to pay). Revisit if the wizard looks inconsistent next to those screens. The 2 uses are the only orange selection in the wizard.

31. **Resolved: the pin.** A white teardrop with an orange disc, a shade and a soft shadow (Spot pin); the pin shadow and the disc shade are allowed exceptions. Resolved 30. 12. 2026.
32. **Row spacing from the mockup.** The row is padded 15px on both sides, sits 16px from the map bottom, and the controls above it are 8px away (earlier 12 / 12 / 12). Opened 19. 12. 2026.

33. **Confirm sheet buttons versus the stacked rule.** The Bottom sheet rule stacks two actions full width. The confirm sheet (11j, 11k) puts "Ponechať" and the `danger` confirm side by side at the right, as the owner of the design decided. Either extend the stacked rule with this exception (done in the text above) or move the confirm sheet to the stacked layout. Opened 20. 12. 2026.
34. **Resolved: orange dot.** The 6px `accent` dot of a day with a reservation is in the list under The orange rule.
35. **Resolved: the 40px time capsule** in 64px rows is covered by Open question 27. Resolved 30. 12. 2026.

36. **Platobné karty and Google Pay.** The prototype calls the screen "Platobné karty" and keeps only cards (Visa or Mastercard by the first digits; any other number gets Visa), while the mockup says "Platobné metódy" and draws a Google Pay tile in the add screen, which the app does not have. In the prototype Google Pay exists only as a choice in the checkout sheet "Spôsob platby", with no real Google Pay window. With Stripe, Google Pay is a button at checkout that returns a token which the app passes to Stripe; it is not a saved payment method. Decide how it is wired through Stripe, and whether the screen keeps the name "Platobné karty". The tokens for the card gradients are in Card gradients. Opened 20. 12. 2026.
37. **Small differences found in the code.** (a) The plate has letter-spacing .025em in the vehicle stack and on Súhrn, .04em elsewhere. (b) The prediction time controls and the controls of step Poloha have a border and `shadow-map`, the other floating controls no border and their own shadows. (c) The status pills "Pozastavené" and "Čaká na doplnenie" differ from "Aktívne" only by the dot colour and the word, without an icon. Described above as they are; decide which to unify. Opened 30. 12. 2026.
38. **Dark mode: built, not yet checked on a real screen.** (a) The prediction colours (made stronger for the dark map) and their legend over real tiles. (b) `surface-search`, `accent-tint`, `success-surface` and `danger-surface` are derived, not drawn. (c) The derived map colours (rock, sand, paved, ice, paths, buildings, hills) on real tiles. (d) The satellite map with the dark controls over it. (e) The screens without a dark drawing, among them Hľadanie adresy, the full spot detail over the map and the map type sheet, follow the rules only. Updated 30. 12. 2026.

## Before shipping a screen

A checklist, not a source of rules: where it and the sections above disagree, they win.

1. Every colour, size, radius and spacing comes from a token; no raw hex and no arbitrary value.
2. Shadows only as listed in Elevation and focus, never below a primary, text or destructive button; nothing is transparent outside the listed exceptions.
3. One orange thing that commits; orange only where The orange rule lists it.
4. Nothing on orange is under 14px or lighter than weight 600.
5. Text greys only from the list: `ink`, `ink-muted`, `ink-secondary`, `ink-soft`, `ink-placeholder` (and `ink-on-dark` on dark).
6. Every status has a word, never a colour alone.
7. Every tap target is at least 44px and every icon-only button has a Slovak `aria-label`.
8. Focus is `:focus-visible` with the `ink` outline, except text fields, which show only the 2px `border-selected` edge; no `ring`, no orange border.
9. The loading, error and empty states exist, not just the happy path, and the screen answers every action (UX principles).
10. Slovak is formal, money and times follow the content rules, and the mock data adds up.
11. A card with a row menu opens nothing by itself; a card without one opens its detail.
12. The map carries its attribution: visible on load, then reachable through the info button.
13. The screen is checked in both themes, and nothing in a component asks which one is on.
