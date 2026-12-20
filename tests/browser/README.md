# Browser tests

Real WebGL checks with Playwright. Run from this folder:

```sh
npm i --no-save playwright && npx playwright install chromium   # once
(cd ../.. && npm start) &                                         # serves web/ on :8080
node load.mjs  http://127.0.0.1:8080/index.html local             # 6 viewports: ready time, requests, MB, heap, errors, screenshots
node func.mjs  http://127.0.0.1:8080/index.html local             # day/night, views, joystick 8 ways, sit/run, walk, auto walk, Segway, map search
node func.mjs  http://127.0.0.1:8080/index.html local mobile      # same at 360x640 with touch, including joystick plus finger look
node draw.mjs  http://127.0.0.1:8080/index.html local             # ?drawing= review tool: render, mark, PNG export
node ab.mjs                                                        # needs main on :8081, compares renders pixel by pixel
```

Output goes to `out/` (git-ignored). Waits are counted in rendered frames, so the scripts also work with software WebGL, which runs at about 1 fps for this scene. Use a real GPU for FPS figures (see TESTING.md).
