#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
repo=Gupta2495/SanwariaSethDham-3D-Experience
url=https://github.com/$repo.git
test "$(gh api user --jq .login)" = Gupta2495 || { echo "Sign in with gh auth login as Gupta2495"; exit 1; }
npm test
if [ ! -d .git ]; then
  git init -b main
  git add .gitignore README.md CLAUDE.md artwork web docs package.json tests scripts
  git commit -m 'Import Sanwaria Seth Dham 3D Experience'
fi
test "$(git branch --show-current)" = main
if ! git remote get-url origin >/dev/null 2>&1; then git remote add origin "$url"; fi
test "$(git remote get-url origin)" = "$url"
gh repo view "$repo" >/dev/null 2>&1 || gh repo create "$repo" --public
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -u origin main
