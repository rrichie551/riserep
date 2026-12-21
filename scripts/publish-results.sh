#!/usr/bin/env bash
# Pushes test screenshots to an orphan branch so they can be viewed in the repo.
# Usage: scripts/publish-results.sh <branch> <dir>...
set -euo pipefail
BRANCH=$1; shift
TMP=$(mktemp -d)
for d in "$@"; do [ -e "$d" ] && cp -R "$d" "$TMP/"; done
rm -rf "$TMP"/*/maestro-debug
cd "$TMP"
git init -q -b "$BRANCH"
git config user.name "riserep-ci"
git config user.email "ci@users.noreply.github.com"
git add -A
git commit -qm "Results from run ${GITHUB_RUN_ID:-local}" || exit 0
git push -qf "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "$BRANCH"
