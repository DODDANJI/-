# Figma ↔ code sync (About onward)

The site's screens from About onward are mirrored in Figma so they can be edited
there and applied back to the code.

- File key: `FQ3S3WMBfR0ZxHtlG3kzAm` (page "아고라", id `2574:1790`)
- Section: "VESPER 웹 · About 이후 (코드 동기화용)" — `2788:810`

| Frame | Node | Size | Code |
| --- | --- | --- | --- |
| 02 About | `2796:810` | 1440 × 900 (film frame at 0:09 behind a 60% veil) | `Experience.tsx` scene 2, `director.ts` case 0 |
| 03 Brand | `2848:810` | 1440 × 14012 (brand book, white) | scene 3, `BrandPage.tsx` — text editable; diagrams, photos and swatches are 2× renders of the site |
| Brand pages | section `2867:810` | 20 frames, 1440 × 900 each | the brand book as the site shows it, one page per frame (01 = cover with the "자세히 보기" pictogram); 01–13 are editable layers cloned from 03 Brand, 14–20 are renders of the code-built pages (`BrandTail.tsx`) |
| 03 Post-Apocalypse | `2790:810` | 1440 × 4952 (free canvas) | scene 3, `POST_CANVAS` |
| 04 Cyberpunk | `2790:831` | 1440 × 3834 (composition + vertical reel) | scene 4, `CYBER_REEL` |
| Chapter 03 (Frame 6) | `2803:1051` | 1440 × 2402 (free canvas) | scene 5, `C3_CANVAS` (v47, v48) |
| 05 Archive | `2791:810` | 1440 × 4449 (grid mode) | scene 6, `scatter()` / `sheet()` |
| 06 Outro | `2790:852` | 1440 × 900 | scene 7 |

How the frames were made: the running site was measured at 1440 × 900 (every
text box, image, rule and the logotype), and each frame was rebuilt from those
measurements as editable layers.

- Images are rectangles named `img/<media id>` (e.g. `img/v22`); the id maps to
  `public/media/<id>-lg.jpg` and to `MEDIA` in `src/lib/media.ts`.
- Archive tiles are auto-layout frames `Tile / <id>` (image + caption row).
- Text uses Inter / IBM Plex Mono as on the site; Korean is set in Noto Sans KR
  in Figma (the site uses Pretendard, which the Figma file does not have).
- The header is the scene menu (`Nav / <scene>` layers); the current scene is at full
  opacity, the others at 45%. About's keyframes are `key/kNN` (public/film/keys).
- The archive frame shows grid mode only; editorial mode is generated in code.
- Campaign frames show the whole reel unrolled; on the site it scrolls inside
  one viewport under a fixed header.

To apply edits: read the frames (`get_metadata` / `get_design_context`), compare
positions, sizes, text and image ids with the values above, and change the
matching code (grid spans and `ReelStyle` widths/sides/gaps for campaigns,
`About` markup and `--band` for About, type classes in `globals.css`).
