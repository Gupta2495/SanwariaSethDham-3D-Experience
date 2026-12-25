# Project status

Compact state for a new Claude Code or Codex session. Update it whenever something here changes.

## R30 (25 Dec 2026)

- `web/measure.js` corrects the loaded model: the temple's upper storey gets its real height, and the gate moves 13 m out. Positions in `paths.js` and `collision.js` stay in modelled coordinates and are converted there (`out`, `back`).

## R29 (25 Dec 2026)

- Corrections from the owner's section-by-section review (8 sections), plus the temple's position and new roads. The owner asked for it to be published directly after self review.
- The temple stays the scene origin. The town moves by `SHIFT` = (3, -11.5) m (`web/roads.js`, `artwork/model/town28.py`), so the temple now stands where the satellite view shows it.
- Roads are `web/roads.json`, drawn by `web/roads.js`; generator `artwork/model/roads29.py` (runs inside `town28.py`). Do not add road boxes to `town.json`.
- Details and what is estimated: the R29 section in `model-history.md`.

## R28 (25 Dec 2026)

- Branch `r28-real-materials`, on top of R27. The owner approved publishing it in chat on 25 Dec 2026.
- The parikrama is inside the temple, round the Garbhagriha. The old path on the outside plinth is gone. `tests/scene.mjs` walks the full loop.
- Yashoda Vihar, Nand Niketan and the New Dharamshala follow photographs. Concrete, plaster, stone, soil and leaves have procedural textures.
- Walk mode lowers the drawing resolution in steps (1.75 down to 0.8) while frames average over 24 ms, and restores it on leaving (performance option 2 below).
- Details and what is estimated: the R28 section in `model-history.md`.

## Before R28 (20 Dec 2026)

- Live: https://spaces.nivantdigitech.com (landing) and `/sanwaliya-seth` (3D visit), served by Worker `sanwariasethdham-3d-experience` from GitHub `main/web/`.
- `main` = befda9f (ChatGPT archive commit). Production files and the deployed Worker were byte-identical to it on 20 Dec 2026.
- Branch `cleanup/consolidation-2026-12` holds the review fixes, tests and docs. It is not merged and not deployed.
- No local clone existed on the owner's Mac before this review. The master copy is now `~/Documents/NivantDigitech/3DSpaces/SanwariaSethDham-3D-Experience`.
- Related material outside the repo: the Pandora Box episode *Sanwaliya 3D Darshan* in `~/Documents/PandoraBoxOfStories/episodes/Ep_Sanwaliya3D/` (rendered from the live site with `production/cine/`), and three owner reference images on the Mac Desktop (copied into the master copy's git-ignored `local-references/`, not published because they appear to be map screenshots).

## Code review findings

| # | Severity | Finding | State |
|---|---|---|---|
| H1 | High | `npm test` failed on `main` since 2677e61 (joystick): the scene test mock lacked `document.addEventListener` and pad layout methods, so the last 4 commits shipped untested. | Fixed (9bbbadb) |
| H2 | High | Returning visitors re-download the 15 MB model: browser cache 60 s and the Worker ignored `If-None-Match` (verified: conditional request → 200). | Fixed in `cloudflare/worker.js` and tested; **needs Worker deploy** |
| H3 | High | First visit downloads 30 MB in 36 requests. `temple.glb` is 14.8 MB uncompressed (it took 54 s on the owner's connection); the mural sheet was a 4.4 MB PNG. | Mural sheet now 1.3 MB JPEG (visually identical). GLB compression rule recommended (OPERATIONS.md). |
| H4 | High | Walk mode runs at 29 fps by day and 15 fps at night on an Apple M4 (Chrome, 2572×1363 canvas, about 150 draw calls and 950k triangles per frame). The cost is fill rate: 9 forward-lit lights per pixel by day and 17 at night, and a logarithmic depth buffer that disables early-z. Phones will be slower. | Not changed: every fix alters the look slightly. Options below. |
| M1 | Medium | Merging to `main` deploys instantly, and nothing checks it. | Added GitHub Actions `npm test` on pushes and PRs. Branch protection recommended. |
| M2 | Medium | `app.js` hides, lifts and recolours GLB meshes by numeric id. A re-export renumbers ids and silently breaks the scene. | Documented (ARCHITECTURE.md). |
| M3 | Medium | Any resize (phone rotation, mobile URL bar) resets the camera to the current viewpoint, discarding the user's orbit. | Not changed (affects approved behaviour). |
| M4 | Medium | `production/cine/cine.mjs` reaches into `app.js` variables (`c,o,r,s,T,render,view,views,current`). | Documented in its README. |
| M5 | Medium | Collision boxes, surface heights and routes are hand-placed coordinates spread over `collision.js`, `paths.js`, `gallery.js` and `fleet.js`. | Accepted. `galleryLayout` keeps gallery walls and barriers in one place; tests cover routes. |
| L1 | Low | `map.js` requested `town.json` without `?r21`, a separate cache entry from the scene's copy. | Fixed (same URL; both first-load fetches still start together) |
| L2 | Low | The visitor figure built 60 geometries and 60 materials for 15 shapes and 8 colours. | Fixed (shared) |
| L3 | Low | On short landscape phones the zoom tools touched the Watch tour pill. | Fixed |
| L4 | Low | `scripts/publish.sh` was a first-import script that pushes straight to `main` (a deploy) with an outdated file list. | Removed |
| L5 | Low | GLB source geometries are not disposed after merging (transient JS memory, roughly 80–200 MB heap measured). | Open |
| L6 | Low | Accessibility: the canvas has no text alternative, and walk mode needs a joystick or keys (no screen-reader path). The map dialog and buttons are labelled. | Open: a "Describe this view" text panel would help. |
| L7 | Low | Per-frame trivia: `render()` parses the query string each frame and the walk loop writes `ride.disabled` each frame. | Open (negligible) |

Security: no credentials in the repository or history. The Worker allows GET/HEAD only and flat file names (no traversal), and sets `nosniff` and `no-referrer`. The repo must stay public for the Worker; artwork in it is not licensed for reuse (see README credits).

## Performance options awaiting approval

1. **Cloudflare Compression Rule for `.glb`**: −5.3 MB per first visit (gzip measured), no visual change. Zone setting, 2 minutes.
2. **Adaptive resolution in walk mode**: drop the pixel ratio from 1.75 toward 1.0 only while measured FPS stays under ~40. Sharpness falls slightly on slow devices only.
3. **Night lights**: bake the four accent point lights into the existing festival shader wash (it already does most of the colour). Expected to roughly double night FPS; needs a visual sign-off.
4. **Meshopt geometry compression**: about −40 % of geometry bytes. `app.js` relies on mesh names and float positions, so use `gltf-transform meshopt` without quantization and re-run every check. Needs care.
5. **KTX2 for the GLB's eight JPEG PBR textures** (about 4 MB): lower GPU memory, small transfer saving. The deity PNG stays as it is.

## Decision history

- 16 Dec: imported the Savriyaji Dham 3D Experience from its original ChatGPT-hosted version (sanwaliya-explorer.ng241.chatgpt.site, revision 84c8c0cf); GitHub repo `Gupta2495/SanwariaSethDham-3D-Experience`.
- 17 Dec: Worker serves GitHub `main/web/`; no Pages build.
- 20 Dec: R21 open mandap and parikrama, recessed Garbhagriha (2.4 m clearance), Segway parking, orthographic site review, portrait darshan flight, analog joystick, Nivant Spaces landing page, archive of drawings and render sources (befda9f).
- 21 Dec: R22 township from the owner's annotated map: parking and shops facing the parking, walls and gates, Toran Dwar with pillared wall, approach pillars between the two campus gates, traced streets, houses on built-up land (model-history.md).
- 21 Dec: R24 owner's highlighted spots re-measured at zoom 20-21: Toran road median pillars and planters, measured streets and walls near the temple, Yashoda entrance facing the exit gate.
- 21 Dec: R23 alignment from close satellite views: approach on the real canopies and corridor, parking and market rows on the real axis, Toran and pillared wall on the real road, E-rides stand moved clear of the corridor.
- 20 Dec (this review): keep `web/` flat because of the Worker; keep the byte-identical `artwork/model` copies because the generators read them (Git stores them once); no history rewrite (every stored blob is still current, so nothing would be saved); move the original mural PNG to `artwork/reference/`; add the GPU recorder to `production/cine/`.

## Roadmap

1. Approve and merge this branch; deploy the Worker; add the `.glb` compression rule.
2. Decide on performance options 2–5 above with before/after FPS on a mid-range Android phone.
3. Text description panel per viewpoint (accessibility, SEO).
4. Keep the camera on resize (M3) and dispose loader geometry (L5).
5. If more temples join Nivant Spaces: move per-temple data (views, starts, routes, collision) out of the modules into JSON, and serve each temple from its own folder (requires a Worker change).
