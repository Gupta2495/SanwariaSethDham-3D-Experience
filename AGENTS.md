# Agent instructions (Claude Code, Codex and others)

Read `docs/STATUS.md` first, then only the files the task needs.

## Hard rules
- **`main` is production.** The Cloudflare Worker serves `web/` from GitHub `main` within about 5 minutes. Work on a branch and never push or merge to `main` without the owner's explicit approval.
- Never deploy `cloudflare/worker.js` or change Cloudflare settings without explicit approval.
- Keep `web/` flat: the Worker serves only top-level file names with the extensions html, js, json, glb, jpg, png, txt (plus `darshan.mp4`).
- Commits are authored by Nikhilesh Gupta only. No co-author or session trailers.
- Never commit credentials, `.env` files or the git-ignored `local-references/`. The repository is public.
- Do not rewrite Git history or delete unique assets without the owner's confirmation.

## Working on the site
- Entry: `index.html` → `visit.js` → `map.js`/`destinations.js`, then `app.js` builds the scene. Module roles are in `docs/ARCHITECTURE.md`.
- Keep each module's import suffix (`?r30`, `?r34`) identical everywhere it is imported: different suffixes load separate copies with separate state.
- Update `gallery.js` and `collision.js` together; `galleryLayout` drives both geometry and barriers.
- `paths.js`: heights and routing. `walk.js`: controls. `visitor.js`: animation. `fleet.js`: Segways. `festival.js`: night lighting.
- Preserve sanctum materials and the fixed deity image. Do not regenerate the GLB for small changes: `app.js` edits meshes by numeric id.
- Avoid reading binary assets, generated JSON, `.sculta`, `.blend`, `.obj` or the large HTML/PDF files in `docs/` into context.

## Before handing back
- `npm test` must pass (asset paths, Worker, map, scene simulation).
- For visual changes, run `tests/browser/` and compare renders with `main` (`ab.mjs`).
- Update `docs/STATUS.md` (and the other docs if behaviour changed).
