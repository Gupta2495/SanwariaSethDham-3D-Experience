# Sanwaria Seth Dham 3D Experience

Explore Sanwaliya Seth Temple in Mandphiya, Rajasthan. [Original hosted version](https://sanwaliya-explorer.ng241.chatgpt.site/)

## Run locally

Open this folder in Claude Code or a terminal. Run `python3 -m http.server 8080 --bind 127.0.0.1 --directory web` and open http://127.0.0.1:8080 in a WebGL 2 browser. No build or npm installation is needed. The map loads independently of 3D. Use the Map search to choose a viewpoint or walking start. Move with arrow keys or WASD, drag to look, and use Shift for faster steps.

## Project layout

- `web/` contains the exact static deployment from revision 84c8c0cf, including Three.js, the GLB, map, textures and runtime additions.
- `artwork/model/arrival.blend` is the assembled Blender study. The earlier review scene, OBJ/MTL, component GLBs, Sculta models, materials and authoring scripts are alongside it. Browser code adds later gallery and ground changes.
- `artwork/reference/context/` contains mapping inputs. Camera data and the darshan texture are in artwork/cameras and artwork/renders.
- `docs/model-history.md` records earlier design stages. Some scripts expect intermediate builds or installed authoring tools. They are not required to serve the current scene.
- `npm test` uses Node 22+ with no installed dependencies. It checks the map and simulates visitor routes using the actual GLB with mocked browser APIs. Test graphics separately on a WebGL device.

## Production deployment

[Open the Cloudflare site](https://sanwariasethdham-3d-experience.gupta-nikhilesh24.workers.dev/)

The Cloudflare Worker serves files from the public GitHub main branch under web/. Push site updates to main. Cloudflare caches files for five minutes and GitHub can add propagation time. There is no Pages build. Keep the repository public. To change the Worker itself, deploy cloudflare/worker.js separately to sanwariasethdham-3d-experience.

## Optional migration to Cloudflare Pages

Use Gupta2495/SanwariaSethDham-3D-Experience as the source. To publish an extracted ZIP from a Mac with the GitHub CLI authenticated, run `bash scripts/publish.sh`. Existing clones can use ordinary Git pushes.

In Cloudflare Workers & Pages create a Pages project with Git integration. Authorize only this repository, select main, framework None, leave the build command empty, set the output directory to web and leave the root at the repository root. Suggested project name is sanwariasethdham-3d-experience. Set build watch paths to web/* to skip artwork-only changes. Use branch previews for review. Test the assigned pages.dev URL in a signed-out browser, including /#rear-gallery, Darshan, day/night, map search and walking. Keep the original hosting until the new deployment is verified.

## Credits

Three.js and its bundled utilities are covered by web/LICENSE. See web/materials.txt for Poly Haven CC0 materials. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. This is an artistic reconstruction with approximate routes, not a navigation guide. No blanket reuse license is granted for other artwork or devotional imagery.
