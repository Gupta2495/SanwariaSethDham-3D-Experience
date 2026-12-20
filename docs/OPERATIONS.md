# Operations

## Local setup

Requirements: Git, Python 3 and Node 22+. Nothing needs installing for the site or the core tests.

```sh
git clone https://github.com/Gupta2495/SanwariaSethDham-3D-Experience.git
cd SanwariaSethDham-3D-Experience
npm test          # asset paths, Worker routing, map search, collision and auto-walk simulation
npm start         # serves web/ at http://127.0.0.1:8080
```

Open http://127.0.0.1:8080/index.html (3D visit), `/spaces.html` (landing page), `/flight.html` (film) or `/index.html?drawing=0` (site review drawings). The local server doesn't apply the Worker's `/sanwaliya-seth` route, so use the file names. Browser tests are in `tests/browser/` (see TESTING.md).

The local master copy on the Mac is `~/Documents/NivantDigitech/3DSpaces/SanwariaSethDham-3D-Experience`.

## Deployment

**Merging to `main` is deploying.** The Worker reads `web/` from `raw.githubusercontent.com/.../main/web/`, so a push to `main` is live within about 5 minutes (edge cache 300 s plus GitHub's raw cache). Work on branches, run `npm test`, and merge only when the change is approved. Keep the repository public, or the Worker cannot read it.

Rolling back means reverting the commit on `main`.

### Worker

`cloudflare/worker.js` is deployed separately to the Worker `sanwariasethdham-3d-experience` (workers.dev subdomain gupta-nikhilesh24; it also serves `spaces.nivantdigitech.com`). Pushing to GitHub does **not** update it, and there is no wrangler config in the repository. To deploy after approval, paste the file into Workers & Pages → sanwariasethdham-3d-experience → Edit code → Deploy. The dashboard keeps the existing domain settings. The code deployed on 20 Dec 2026 is identical to `main`'s `cloudflare/worker.js` at befda9f. Then check `curl -sI https://spaces.nivantdigitech.com/temple.glb` and a second request with `If-None-Match` set to the returned ETag (it should answer `304`).

### Recommended zone setting: compress the model

Cloudflare compresses JS and JSON automatically but not `model/gltf-binary`. A Compression Rule for `temple.glb` cuts the first download from 14.8 MB to about 9.5 MB (gzip measurement) with no change to the file: Rules → Compression Rules → Create, *URI path ends with* `.glb`, compression *Custom: Zstandard, Brotli, Gzip, Auto*. This is a zone setting, not part of the repository.

## Regenerating the model

See `docs/model-history.md` for each revision's order. The current scene is Revision 21: on the R19 base in `artwork/model/arrival.blend`, run `town.py`, `plants.py`, `approach.py`, `corridor20.py`, then `finish21.py` (Blender 4.3.2, Python 3, Sculta 0.4.7 for `.sculta` sources). Generators write `temple.glb` and the JSON layers into `artwork/model/`. Copy changed files into `web/`; `npm test` fails until the two copies match.

Before re-exporting the GLB, read "How the base model and runtime changes fit together" in ARCHITECTURE.md: mesh ids drive the runtime fixes in `app.js`.

## Rendering films

- **GPU recorder (recommended):** `production/cine/` drives the live or local site camera along `path.json` in headless Chrome on the Mac's GPU. See its README.
- **Ray-traced flight (original 36 s film):** `production/flight/` (Linux, Embree 4, FFmpeg). `build.sh` replaces `web/darshan.mp4`. The original 720×1280 master is split into `production/flight/master/master.part0[0-2]`; join it with `cat` (see ARCHIVE.md) and check SHA-256 `a42796…d0558`.

## Optional: Cloudflare Pages

The repository also works as a Pages project with no build: framework None, empty build command, output directory `web`, watch paths `web/*`. Pages would not apply the Worker's routes (`/` → landing page, `/sanwaliya-seth`), so add `_redirects` or keep the Worker in front before switching.
