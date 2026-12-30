#!/usr/bin/env bash
# tools/publish.sh <key> <folder with the finished files> "what changed"
set -euo pipefail
key=${1:?key}; from=$(cd "${2:?folder}" && pwd); note=${3:?what changed}; cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "STOPPED: this clone has unsaved changes"; exit 1; }
git pull --rebase origin main
node tools/build.mjs "$key" "$from" site
node tools/check.js home "$(node -p "require('./tools/games.json')['$key'].slug")"
git add -A
if git diff --cached --quiet; then echo "Nothing changed, nothing to publish"; exit 0; fi
git commit -q -m "$key: $note"
for i in 1 2 3; do git push origin HEAD:main && exit 0; sleep $((i * 3)); git pull --rebase origin main; done; echo "STOPPED: push refused"; exit 1
