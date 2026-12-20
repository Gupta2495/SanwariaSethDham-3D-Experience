# Sanwaria Seth Dham 3D Experience

A walkable 3D reconstruction of Shri Sanwaliya Seth Temple, Mandphiya (Rajasthan), part of **Nivant Spaces** by Nivant Digitech.

- Landing page: https://spaces.nivantdigitech.com
- 3D visit: https://spaces.nivantdigitech.com/sanwaliya-seth
- 36 s film: https://spaces.nivantdigitech.com/flight.html

Orbit the temple by day or night, jump to viewpoints from the map, or walk the grounds with a joystick or keyboard: free roam with collisions, run, sit, auto walk to darshan, and ride a Segway from the E-rides stand. `?drawing=0` opens orthographic site drawings for review markup.

## Quick start

```sh
npm test     # Node 22+, nothing to install
npm start    # http://127.0.0.1:8080/index.html
```

No build step. Plain ES modules and Three.js are vendored in `web/`.

## Deploying

**Merging to `main` publishes the site within about 5 minutes.** The Cloudflare Worker serves `web/` straight from this public repository. Work on a branch, run `npm test` (CI runs it too), and merge only approved changes. The Worker code in `cloudflare/` is deployed separately. See [docs/OPERATIONS.md](docs/OPERATIONS.md).

## Layout

| Path | Contents |
|---|---|
| `web/` | The deployed site. **Must stay flat** (the Worker serves only top-level names). |
| `cloudflare/worker.js` | Routing, caching and range requests for spaces.nivantdigitech.com |
| `artwork/model/` | Blender scenes (`arrival.blend` is current), Sculta sources, Python generators, exported GLBs and layers |
| `artwork/renders/`, `artwork/reference/`, `artwork/cameras/` | Development renders, owner and map references, camera data |
| `production/cine/` | GPU camera-path recorder for films (used for the Pandora Box episode) |
| `production/flight/` | Ray-traced 36 s flight and the original portrait master |
| `tests/` | `npm test` suites; `tests/browser/` Playwright checks |
| `tools/review/` | Historical review scripts (see docs/ARCHIVE.md) |
| `docs/` | Architecture, operations, testing, status, assets, model history, review PDFs |

## Documentation

- [docs/STATUS.md](docs/STATUS.md): current state, review findings, decisions, roadmap. **Start here.**
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): modules, coordinates, how the Blender model and runtime changes combine.
- [docs/OPERATIONS.md](docs/OPERATIONS.md): setup, deployment, Worker, model regeneration, rendering.
- [docs/TESTING.md](docs/TESTING.md): automated tests and the 20-point manual checklist.
- [docs/ASSETS.md](docs/ASSETS.md): what every asset is and which copy is authoritative.
- [docs/model-history.md](docs/model-history.md), [docs/ARCHIVE.md](docs/ARCHIVE.md): design revisions and archived material.

## Credits

Three.js and its bundled utilities are covered by `web/LICENSE`. See `web/materials.txt` for Poly Haven CC0 materials. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. This is an artistic reconstruction with approximate routes, not a navigation guide. No blanket reuse licence is granted for other artwork or devotional imagery.
