# Asset inventory

Sizes as of 20 Dec 2026. "Authoritative" says which copy to edit when two exist.

## Deployed site (`web/`, 26 MB)

| File | Size | Notes |
|---|---:|---|
| `temple.glb` | 14.8 MB | Full scene: 940 meshes, 49 materials, 12 embedded images (about 8.5 MB, including the 4.1 MB deity PNG `murti`). Byte-identical to `artwork/model/temple.glb` (Git stores it once). Generated; edit in Blender. |
| `darshan.mp4` | 8.9 MB | 36 s, 720×1280 web encode of the flight film (`flight.html`). Master: `production/flight/master/`. |
| `krishna.jpg` | 1.3 MB | Four gallery mural paintings in a 2×2 sheet, JPEG q90 4:4:4. Original PNG: `artwork/reference/krishna-murals-original.png`. |
| `corridor.json`, `town.json`, `plants.json`, `crowns.json`, `details.json` | 1.7 MB | Instanced layers (`[x,y,z,w,d,h,angle,colour]` rows). Identical copies in `artwork/model/`, written by the generators. |
| `shrine.jpg` | 0.5 MB | Fallback still when WebGL fails. Same file as `artwork/renders/shrine.jpg`. |
| `temple-cover.jpg` | 0.4 MB | Landing page image and og:image. |
| `three.module.min.js`, `GLTFLoader.js`, `OrbitControls.js`, `BufferGeometryUtils.js` | 0.9 MB | Vendored Three.js (MIT, `LICENSE`). |
| `*.js`, `*.html`, `materials.txt` | 0.1 MB | Site code (see ARCHITECTURE.md). |

## Source and editable models (`artwork/model/`, 179 MB)

| File | Notes |
|---|---|
| `arrival.blend` (25 MB) | **Current assembled Blender scene (R21).** Authoritative editable model. |
| `review.blend` (82 MB) | Earlier review scene (README: "the earlier review scene"). Historical but unique. |
| `temple.obj` / `.mtl` (40 MB) | OBJ/MTL export of an earlier full model for other tools (uses adjacent PNGs). |
| `*.sculta` | Sculta 0.4.7 sources for the temple, courtyard, landscape, sanctum, towers and entrance. |
| `sanctum.glb`, `towers.glb`, `entrance.glb` | Component exports (entrance overlaps the full scene). |
| `*.py` | Generators and Blender scripts; order per revision in `model-history.md`. |
| `murti.png`, `stonegrain.png`, `lawn.png`, `pbr/` | Deity image (preserve at full quality), seeded noise textures, Poly Haven CC0 PBR maps. |
| `*.json` (`palette`, `spans`, `elevation`, layers) | Generator inputs and outputs. |
| `coverage.txt`, `joints.txt` | Outputs of `coverage.py` and `check.py`, kept as a record. |

## Renders and references

- `artwork/renders/` (28 MB, 64 files): development stills per revision (`*18`, `*19`, `*20` suffixes = revision). `darshan.png` (4 MB) is the full-resolution darshan render.
- `artwork/reference/`: owner and revision references (R3–R8, gate v4/v5, proportions), `context/` OSM roads, GeoJSON and DXF (© OpenStreetMap contributors, ODbL).
- `artwork/cameras/views.json`: Blender review cameras.
- Not in the repository: the three owner reference images on the Mac Desktop (dharmshala, cottage, canopy road), kept in the master copy's git-ignored `local-references/` because they look like map screenshots and the repository is public.

## Production

- `production/flight/`: track, exporter, Embree ray tracer, music generator and build scripts for the 36 s flight; `master/` holds the original 720×1280 24 fps MP4 in three parts (SHA-256 `a427960656…`). `experimental/` is unfinished high-resolution work.
- `production/cine/`: GPU recorder and the camera path used for the Pandora Box *Sanwaliya 3D Darshan* episode. The episode's frames (535 MB), overlays and finished videos stay in `~/Documents/PandoraBoxOfStories/episodes/Ep_Sanwaliya3D/`.

## Review documents (`docs/`)

PDF review boards per stage (Connections, Covered entrance, Garden and towers, Gate access, Interiors, Temple review), and `docs/review/`: campus drawing PDF, `Drawings.zip` (8 PNG sheets), `Drawing-desk.html` (offline annotation tool with the sheets embedded), `Map-comparison.html`, `Flight-board.jpg`.
