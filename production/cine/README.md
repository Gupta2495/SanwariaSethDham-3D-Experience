# GPU camera-path recorder

`cine.mjs` drives the site's own Three.js camera along the keyframes in `path.json` and saves one JPEG per frame. It renders on the Mac's GPU in headless Chrome, so it is much faster than the ray tracer in `../flight/`. It was used for the Pandora Box of Stories episode *Sanwaliya 3D Darshan* (20 Dec 2026, 1,230 frames at 1080×1920, 30 fps, about 60 s on an M4).

```sh
npm i puppeteer-core                      # once, anywhere on the Mac
cd production/cine
node cine.mjs 1080 1920 30 0 41 frames    # width height fps start-second end-second output-folder
SITE=http://127.0.0.1:8080 node cine.mjs 1080 1920 30 0 41 frames   # record the local web/ (run npm start first)
ffmpeg -framerate 30 -i frames/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p flight.mp4
```

Existing frames are skipped, so an interrupted run resumes. Keyframes: `t` seconds, `p` camera position and `tg` look-at target in Three.js world metres, `fov` vertical degrees. Position is interpolated with a centripetal Catmull–Rom curve and time with a monotone cubic, so the camera does not overshoot between keys.

**Coupling:** the recorder appends `window.__cine={c,o,r,s,T,render,view,views,current}` to app.js. Renaming those top-level variables in `web/app.js` breaks it; `tests/` does not cover this.

The episode overlays (HUD, end card, captions, Dadi and Gopu, voice) live in the episode folder `~/Documents/PandoraBoxOfStories/episodes/Ep_Sanwaliya3D/` and the pandora-box skill, not in this repository. The rendered `frames/` folder there (535 MB) can be regenerated with this script.
