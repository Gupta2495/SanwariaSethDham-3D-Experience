# Testing

## Automated (run before every merge)

`npm test` runs in about 3 s with Node 22+ and nothing installed:

| Suite | Checks |
|---|---|
| `tests/assets.mjs` | Every file referenced by the site exists in flat `web/` and the Worker can serve it. `artwork/model` layers and GLB match `web/`. |
| `tests/worker.mjs` | Worker routes (`/`, `/sanwaliya-seth`, `?drawing`), content types, cache headers, 304 revalidation, MP4 ranges, 404/405 handling. |
| `tests/map.mjs` | 75 map search and destination checks. |
| `tests/scene.mjs` | Loads the real GLB with mocked browser APIs. Checks metal and palette colours, 82 mural panels, the annex barriers, and that auto walk from every start reaches darshan. |

`tests/browser/` drives real WebGL with Playwright (see its README).

## Manual checklist (real GPU, phone and desktop)

Mark each item against the deployed URL or the local server.

1. Landing page (`/`) links to the temple and the film. Temple page loads; "Preparing your visit…" disappears.
2. The model is complete: gate, corridors, mandap, three shikharas, gardens, town and roads.
3. Day/Night toggles; the night wash, bulbs and spotlights appear and disappear.
4. Orbit, zoom limits, and the camera never goes below the ground (drag down hard, zoom out fully).
5. Walk joystick moves in all eight directions and the knob recentres on release.
6. On a phone, one thumb on the joystick and another finger dragging the view work together.
7. Walk, Run, Sit and Stand animations.
8. Free roam: walking into walls, pillars and rails stops you without passing through.
9. Auto walk from Entrance reaches darshan and stops.
10. Corridors are walkable all the way round, including the corner turns.
11. Parikrama path around the Garbhagriha.
12. Map: search ("parking", "mandap"), select a result, Go.
13. Segway: Ride appears only at the E-rides stand; riding stays on roads and paths; Dismount parks beside you.
14. Murals sit on the corridor walls and the railings line up.
15. Sanctum gold and silver finishes.
16. Darshan view (`#darshan`): the deity image is centred and sharp.
17. The entrance step heights look right and the visitor never floats or sinks.
18. Roads connect to both parking areas.
19. `flight.html`: the video plays and seeks.
20. `?drawing=0`: plan and elevations render; Box, Pen and Note marks; Save PNG; Save and Load marks.

## Results, 20 December 2026 (branch `cleanup/consolidation-2026-12`)

Real GPU (Apple M4, Chrome, 1470×779 at DPR 2, production = `main`):
items 3, 5, 6, 7, 9, 13, 16 and 19 passed by script. The joystick moved about 1.1 m in each of the 8 directions at 45° steps; with the joystick held, finger look still moved the visitor 0.94 m. Auto walk covered 12.7 m in 8 s, and the Segway rode 10.3 m and parked. Range requests return 206.

Software WebGL (Playwright, 6 viewports: MacBook 1440×900, desktop 1920×1080, iPhone 390×844 and 844×390, Android 412×915, tablet 820×1180): no console errors, no failed requests, 36 requests, ready in 6–13 s from localhost. Items 3, 4, 5, 7, 8 (keyboard corridor walk), 9, 12, 16 and 20 passed. A/B renders of `main` vs this branch differ by at most a few pixels (murals: max 2/255).

Not automated: 2, 10, 11, 14, 15, 17 and 18 are visual judgements. Screenshots were reviewed, but check them by eye after any model change.
