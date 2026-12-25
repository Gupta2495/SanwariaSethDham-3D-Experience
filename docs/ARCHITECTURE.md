# Architecture

The site is a static, build-free Three.js app in `web/`. A Cloudflare Worker serves those files straight from the public GitHub `main` branch. Blender, Sculta and Python authoring tools in `artwork/` produce the model and layer data; the browser then adds runtime changes on top of that base model.

```
artwork/model (Blender, Sculta, Python)  ──export──▶  temple.glb + 5 JSON layers  ──copy──▶  web/
                                                                                              │
GitHub main/web/*  ◀── raw.githubusercontent.com ◀── cloudflare/worker.js ◀── spaces.nivantdigitech.com
```

## Pages and routes (cloudflare/worker.js)

| URL | File |
|---|---|
| `spaces.nivantdigitech.com/` | `spaces.html` (Nivant Spaces landing page) |
| `/sanwaliya-seth`, workers.dev `/`, any `/?drawing=N` | `index.html` (3D visit) |
| `/flight.html` | 36 s portrait film page playing `darshan.mp4` (range requests passed through) |
| `/<name>.(html,js,json,glb,jpg,png,txt)` | that file from `web/` |

The Worker only serves flat names in `web/`. Subfolders would 404, so **`web/` must stay flat** unless the Worker is changed and redeployed. It rewrites `index.html`, `visit.js`, `walk.js` and `app.js` to `?r34` and `flight.html` to `?r35` when fetching from GitHub, caches at the edge for 300 s, and (from this branch on) answers `If-None-Match` with 304.

## Runtime modules (web/)

| Module | Role |
|---|---|
| `index.html` | UI shell, CSS, fallback message. Loads `visit.js?r34`. |
| `visit.js` | Sets up the map first (works without WebGL), then imports `app.js`. |
| `map.js`, `destinations.js` | Map dialog (SVG from `town.json`), search, viewpoints (`views`) and walk starts (`start`). |
| `app.js` | Renderer, camera limits, lighting, day/night, loads `temple.glb` and the five JSON layers, merges GLB meshes by material, applies the runtime fixes, and the `?drawing=` review tool. |
| `paths.js` | Walkable surface heights (`elevation`), path mode (`accessible`), auto-walk route to darshan (`routeHome`), runtime slabs, the recessed sanctum portal and Segway sign. |
| `collision.js` | 12 m grid of oriented boxes; `freeStep` for free roam. `galleryLayout` is shared with `gallery.js` so walls and barriers always agree. |
| `gallery.js` | Corridor bays, piers, rails and the painted mural panels (`krishna.jpg`). Instanced. |
| `walk.js` | Walk mode: joystick, keyboard, finger look, run, sit, auto walk, ride, follow camera. Own rAF loop while walking. |
| `visitor.js` | Procedural visitor figure and its walk, run, sit and ride poses. |
| `fleet.js` | Three Segways at the E-rides stand: mount, ride on roads and paths, park. |
| `toran.js` | Toran Dwar (double-arch carved gate) on the road from Bhakt Meera Bai Circle; plinths are collision boxes. |
| `surfaces.js` | R28 procedural materials: concrete slabs, house facades, plaster, stone, marble, soil, grass, leaves. One 256 px noise texture made in the browser. |
| `measure.js` | R30 measured corrections to the loaded model: upper storey heights and the gate's real position. |
| `roads.js` | R29 road network from `roads.json`; `SHIFT` places the town round the temple; `onRoad()` for the e-rides. |
| `land.js` | R28 ground cover from `land.png` and trees from `trees.json`. |
| `inner.js` | R28 inside parikrama, silver sanctum front, gold mandap arches, shikhar taper, attached spires and crowns. |
| `buildings.js` | R28 Yashoda Vihar, Nand Niketan and New Dharamshala as rows in the `town.json` layout, plus name boards. |
| `festival.js` | Night shader wash (one injected pass), spot lights and bulb strings. |
| Vendored | `three.module.min.js`, `GLTFLoader.js`, `OrbitControls.js`, `BufferGeometryUtils.js` (Three.js, see `LICENSE`). |

Import suffixes (`?r30`, `?r34`) are part of module identity. Two different suffixes for the same file load it twice with separate state, so keep each file's suffix the same everywhere it is imported.

## Coordinates

Temple-local metres: `x` runs along the main axis (sanctum near 0–10, main gate near 190, E-rides stand near 226), `y` is lateral, height is `z`. Three.js world is Y-up and the site is rotated −4° (`.997564`/`.069756` = cos/sin 4°): `world = (0.9976x + 0.0698y, z, 0.0698x − 0.9976y)`. JSON layer rows are `[x, y, z, w, d, h, angle, hexColour]` in the same local frame.

## How the base model and runtime changes fit together

`app.js` does not show `temple.glb` as exported. On load it:

1. skips superseded meshes by numeric id (old wall piers, duplicated gates, earlier sanctum parts),
2. reassigns some materials by id (cream drums, inner gold/silver/brass, finials, entry gate),
3. lifts groups of ids onto the raised plinths (0.42–1.5 m),
4. recesses the shrine 2.93 m as a unit to give 2.4 m clearance,
5. merges everything into one mesh per material (about 50 draw calls for the temple).

`paths.js`, `gallery.js` and `festival.js` then add the open mandap, parikrama surfaces, corridor bays, murals, portal and lighting. **Regenerating the GLB renumbers meshes and breaks these id lists**, so small changes belong in the runtime modules. Re-export only for real model revisions and then re-check every id range.

## Rendering

- One render per OrbitControls change while orbiting (no idle loop); a continuous rAF loop only while walking.
- Shadows: one 2048² directional map, `autoUpdate=false`, refreshed when layers load or walk mode changes.
- `logarithmicDepthBuffer` is on to avoid z-fighting across a 3 km scene. It turns off early depth rejection, which matters at night (see STATUS.md).
- Pixel ratio is capped at 1.75.
