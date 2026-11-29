# VESPER — Interactive Brand Website (AGORA 2026)

A scene-based editorial site played inside one persistent viewport (no document scrolling):

00 Prologue → 01 Hero → 02 About → 03 Post-Apocalypse → 04 Cyberpunk → 05 Archive → 06 Outro

## Run

```powershell
npm install
npm run dev        # http://localhost:3000
npm run build; npm start
```

## Structure

- `src/components/Experience.tsx` – static markup for all seven scenes, header, index overlay,
  the persistent logotype, the shared-element "flyer" and the glitch layer.
- `src/lib/director.ts` – scene state + every transition (GSAP, Flip, Observer, CustomEase).
  - Each step `i → i+1` is one timeline built only from explicit `fromTo` states, so the same
    timeline plays forward or reversed. Index jumps chain the steps at higher speed.
  - 02 → 03: the About product image flies into the Post-Apocalypse composition.
  - 03 / 04: each campaign is a composition followed by a horizontal image reel; wheel, swipe and
    arrow keys move the reel, and the scene changes only from a reel end (fresh gesture).
  - 03 ↔ 04: signature glitch (horizontal slices, brief RGB split, displacement, settle; ~0.9s).
    Forward-only timeline built for the direction of travel; reduced motion = short crossfade.
  - 04 → 05: the last image of the Cyberpunk reel flies into its archive tile.
  - Archive: world filter × type filter × layout mode (Grid masonry / Editorial 12-column modules),
    all animated with GSAP Flip on the same tile elements. The focus view keeps all three.
- `src/lib/media.ts` – image catalogue (title, type, world, description), archive order,
  campaign image choices (`CAMPAIGN`), scene list.
- `src/lib/logo.ts` – path data copied verbatim from `타이포.svg` (geometry untouched).
- `public/media` – resized JPEG copies of the supplied PNGs (originals untouched in the parent folder).

## Assets still to supply

- **Campaign models (references 32 / 33)**: not in the folder yet. The campaigns use stand-ins from the
  supplied set. Replace the ids in `CAMPAIGN` in `src/lib/media.ts` (add the new files to `MEDIA` first).
- **Opening film**: `public/film/prologue.mp4` (1920×1080, 12 s, copied from the supplied mp4),
  set in `PROLOGUE_FILM` in `src/lib/media.ts`. Set it to `null` to fall back to the placeholder stills.
- **PP Neue Montreal**: not bundled (licensed). Inter is the fallback. Add the woff2 files to
  `public/fonts/` and uncomment the `@font-face` block in `src/app/globals.css`.

## Controls

Wheel / trackpad, touch swipe, ↑ ↓ PageUp PageDown Space, Home / End, number keys 0–6,
← → between the two campaigns or through the focus view, Esc to close focus / index.
The archive scrolls internally; scene changes happen from its top or bottom edge.
`prefers-reduced-motion` shortens all transitions and swaps the glitch for a short crossfade.
