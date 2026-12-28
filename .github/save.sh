#!/usr/bin/env bash
# Saves a redraw. The drawings go to their own branch, which only ever holds the latest set, so the repo stays small.
# The README goes to main, and only when its text changed. GitHub switches off schedules in a repo that has been quiet for
# 60 days, so if main hasn't moved in 45, an empty commit keeps the redraws going.
set -euo pipefail

export GIT_AUTHOR_NAME='github-actions[bot]' GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com'
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

# drawings first, so the README never points at a picture that isn't there yet
if [ -d drawings ]; then
  index="$(mktemp -d)/index"
  GIT_INDEX_FILE="$index" git --work-tree=drawings add --all .
  tree="$(GIT_INDEX_FILE="$index" git write-tree)"
  live="$(git fetch --quiet --depth=1 origin drawings 2>/dev/null && git rev-parse 'FETCH_HEAD^{tree}' || true)"
  if [ "$tree" = "$live" ]; then echo 'drawings: no change'
  else git push --quiet --force origin "$(git commit-tree "$tree" -m 'redraw'):refs/heads/drawings"; echo 'drawings: updated'; fi
fi

quiet=$(( ($(date +%s) - $(git log -1 --format=%ct)) / 86400 ))
if ! git diff --quiet -- README.md; then git commit --quiet -m 'recount' -- README.md; echo 'README: updated'
elif [ "$quiet" -ge 45 ]; then git commit --quiet --allow-empty -m 'still sailing'; echo "README: no change, main was quiet for $quiet days"
else echo 'README: no change'; exit 0; fi
git pull --quiet --rebase origin main
git push --quiet origin HEAD:main
