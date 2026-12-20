Follow AGENTS.md (repository rules shared with Codex). Key points:

- `main` deploys to https://spaces.nivantdigitech.com within minutes. Branch, test, and wait for the owner's approval before merging or deploying the Worker.
- Start with docs/STATUS.md and web/. Read only the relevant JS modules. Avoid loading binary assets, generated JSON or Sculta files into context.
- Keep web/ flat and import suffixes consistent. Update gallery.js and collision.js together. Preserve sanctum materials and the fixed image; don't regenerate the model for small runtime changes.
- Run `npm test` before publishing. Never commit credentials. Commits are authored by Nikhilesh Gupta only.
