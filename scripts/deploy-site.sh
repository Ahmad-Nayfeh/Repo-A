#!/usr/bin/env bash
# Publish the built game to the site repository Ahmad-Nayfeh/ahmadnayfeh.com, folder public/apps/grid-shift/app/
# (served at https://ahmadnayfeh.com/apps/grid-shift/app/). The site rebuilds itself on every push to its main.
#
# Usage:
#   scripts/deploy-site.sh /path/to/ahmadnayfeh.com-checkout            build, copy, commit, push to main
#   scripts/deploy-site.sh /path/to/ahmadnayfeh.com-checkout --no-push  the same, but stop before the push
#   ... --hotfix   run the gates without the Python cross-check (urgent fixes only)
#
# What it does: builds the game, updates the site checkout (git pull --rebase on main), empties and refills
# ONLY public/apps/grid-shift/app/, commits only that folder, pulls again and pushes to main.
# The old about/ page is not published any more: its text lives in the site repository
# (content/apps/details/grid-shift.ts) and the game links to it with ../#video. Details: docs/site-move.md
set -euo pipefail
site="${1:?path to a checkout of Ahmad-Nayfeh/ahmadnayfeh.com}"
push=1; hotfix=""
for a in "${@:2}"; do
  case "$a" in --no-push) push=0 ;; --hotfix) hotfix="--hotfix" ;; esac
done
here="$(cd "$(dirname "$0")/.." && pwd)"
rel="public/apps/grid-shift/app"

site="$(cd "$site" && pwd)"
git -C "$site" rev-parse --is-inside-work-tree >/dev/null
origin="$(git -C "$site" remote get-url origin)"
case "$origin" in
  *[Aa]hmadnayfeh.com|*[Aa]hmadnayfeh.com.git|*[Aa]hmadnayfeh.com/) ;;
  *) echo "Refusing: $site is not a checkout of ahmadnayfeh.com (origin: $origin)" >&2; exit 1 ;;
esac
if [ "$(git -C "$site" rev-parse --abbrev-ref HEAD)" != "main" ]; then
  echo "Refusing: the site checkout is not on main" >&2; exit 1
fi
if [ -n "$(git -C "$site" status --porcelain)" ]; then
  echo "Refusing: the site checkout has uncommitted changes" >&2; exit 1
fi

# Release gates (PLAN §9): tests, pinned baseline, Python cross-check (skipped with --hotfix), budgets. Builds dist/.
(cd "$here" && node scripts/gates.mjs $hotfix) || { echo "Refusing: a release gate failed (see above)" >&2; exit 1; }
if grep -rIlE --exclude-dir=docs 'ahmad-nayfeh\.github\.io|ahmadnayfeh\.vercel\.app|about/#video' "$here/dist" >/dev/null; then  # docs/ = historical records
  echo "Refusing: the build still contains an old address" >&2; exit 1
fi

git -C "$site" pull --rebase origin main
dest="$site/$rel"
rm -rf "$dest"
mkdir -p "$dest"
cp -r "$here/dist/." "$dest/"
paths=("$rel")

# Android app (D-031): when the release key is available, build the signed APK and publish it beside the
# info page as public/apps/grid-shift/tayyar.apk, with latest.json (the site's APK convention; the page reads
# version and size from it, and installed apps read it to offer an update). Without the key, the APK is left as it is.
if [ -n "${TAYYAR_KEYSTORE_PROPS:-}" ] && [ -f "$TAYYAR_KEYSTORE_PROPS" ]; then
  apk="$("$here/scripts/build-apk.sh" | tail -1)"
  cp "$apk" "$site/public/apps/grid-shift/tayyar.apk"
  ver="$(node -p "require('$here/package.json').version")"
  node -e '
    const [v, f, out] = process.argv.slice(1); const fs = require("fs"); const b = fs.readFileSync(f);
    const [a, m, p] = v.split(".").map(Number);
    fs.writeFileSync(out, JSON.stringify({ versionCode: a * 10000 + m * 100 + p, versionName: v,
      url: "https://ahmadnayfeh.com/apps/grid-shift/tayyar.apk", size: b.length,
      sha256: require("crypto").createHash("sha256").update(b).digest("hex") }, null, 2) + "\n");
  ' "$ver" "$site/public/apps/grid-shift/tayyar.apk" "$site/public/apps/grid-shift/latest.json"
  paths+=("public/apps/grid-shift/tayyar.apk" "public/apps/grid-shift/latest.json")
else
  echo "Note: TAYYAR_KEYSTORE_PROPS not set; the Android app (tayyar.apk) is not rebuilt."
fi

git -C "$site" add -A -- "${paths[@]}"
if git -C "$site" diff --cached --quiet -- "${paths[@]}"; then
  echo "Nothing to publish: $rel is already up to date."; exit 0
fi
rev="$(git -C "$here" rev-parse --short HEAD)"
git -C "$site" commit -m "Tayyar (Grid Shift): publish build from Repo-A@$rev" -- "${paths[@]}"
if [ "$push" = 0 ]; then
  echo "Committed in $site (not pushed: --no-push)."; exit 0
fi
git -C "$site" pull --rebase origin main
git -C "$site" push origin HEAD:main
echo "Published to https://ahmadnayfeh.com/apps/grid-shift/app/ (live after the site's deploy workflow finishes)."
