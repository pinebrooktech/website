#!/usr/bin/env bash
set -euo pipefail

SRC="${1:-https://github.com/pinebrooktech/Accounts}"
REF="${2:-main}"
PREFIX=".migration/accounts/"
ROOT="$(git rev-parse --show-toplevel)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

[ -z "$(git -C "$ROOT" status --porcelain)" ] || { echo "Working tree is not clean" >&2; exit 1; }
[ ! -e "$ROOT/$PREFIX" ] || { echo "$PREFIX already exists: history was imported before" >&2; exit 1; }

git clone --quiet --no-local --branch "$REF" --single-branch "$SRC" "$WORK/accounts"
cd "$WORK/accounts"
COUNT="$(git rev-list --count HEAD)"
TIP_OLD="$(git rev-parse HEAD)"
echo "Accounts $REF: $COUNT commits, tip $TIP_OLD"

export FILTER_BRANCH_SQUELCH_WARNING=1
export PB_NAME="${PB_NAME:-pinebrooktech}" PB_EMAIL="${PB_EMAIL:-cloud@pinebrooktechnologies.com}"
git filter-branch --env-filter '
  if [ "$GIT_AUTHOR_NAME" = "Claude" ] || [ "$GIT_AUTHOR_EMAIL" = "noreply@anthropic.com" ]; then
    GIT_AUTHOR_NAME="$PB_NAME"; GIT_AUTHOR_EMAIL="$PB_EMAIL"
  fi
  if [ "$GIT_COMMITTER_NAME" = "Claude" ] || [ "$GIT_COMMITTER_EMAIL" = "noreply@anthropic.com" ]; then
    GIT_COMMITTER_NAME="$PB_NAME"; GIT_COMMITTER_EMAIL="$PB_EMAIL"
  fi
  export GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL
' --msg-filter '
  grep -viE "^co-authored-by: *claude" || true
' --index-filter '
  git ls-files -s | sed "s#\t\"*#&'"$PREFIX"'#" |
    GIT_INDEX_FILE=$GIT_INDEX_FILE.new git update-index --index-info &&
  mv "$GIT_INDEX_FILE.new" "$GIT_INDEX_FILE"
' -- "$REF" >/dev/null 2>&1

[ "$(git rev-list --count HEAD)" = "$COUNT" ] || { echo "Commit count changed during rewrite" >&2; exit 1; }
[ "$(git ls-tree --name-only HEAD)" = ".migration" ] || { echo "Rewrite left paths outside $PREFIX" >&2; exit 1; }
! git log --format="%an%n%cn%n%B" HEAD | grep -qiE "^claude$|^co-authored-by: *claude" || { echo "Claude attribution left after rewrite" >&2; exit 1; }

paste -d' ' <(git rev-list --reverse "refs/original/refs/heads/$REF") <(git rev-list --reverse HEAD) > "$WORK/map.txt"
TIP_NEW="$(git rev-parse HEAD)"

cd "$ROOT"
export GIT_AUTHOR_NAME="$PB_NAME" GIT_AUTHOR_EMAIL="$PB_EMAIL" GIT_COMMITTER_NAME="$PB_NAME" GIT_COMMITTER_EMAIL="$PB_EMAIL"
git fetch --quiet "$WORK/accounts" "$REF"
git merge --quiet --no-ff --allow-unrelated-histories --no-edit FETCH_HEAD \
  -m "Merge the PineBrook Accounts history ($COUNT commits) into the website" \
  -m "Every Accounts commit is kept, with its paths under $PREFIX. Accounts $REF was $TIP_OLD; rewritten tip $TIP_NEW. Old to new SHAs: migration/accounts-sha-map.tsv."

{ echo "# Accounts $REF, old SHA -> SHA in this repository (oldest first)"; cat "$WORK/map.txt"; } > migration/accounts-sha-map.tsv
git add migration/accounts-sha-map.tsv
git commit --quiet -m "Record the Accounts commit map after the history import"

echo "Done: $COUNT Accounts commits + 1 merge are now in this branch's history, plus the map commit."
