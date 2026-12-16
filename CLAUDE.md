Start in web/. Read only the relevant JS modules. Avoid loading binary assets, generated JSON or Sculta files into context.
- Entry and destinations are visit.js, destinations.js and map.js. app.js builds the Three.js scene.
- Update gallery.js and collision.js together. galleryLayout controls both geometry and barriers. Keep import version suffixes consistent for shared state.
- Check paths.js for height and routing, walk.js for controls, visitor.js for animation, fleet.js for scooters and festival.js for lighting.
- Preserve sanctum materials and the fixed image. Do not regenerate the model for small runtime changes.
- Run npm test before publishing. Serve only web/. Never commit credentials.
