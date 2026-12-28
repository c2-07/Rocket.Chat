#!/usr/bin/env bash
# Run from a Rocket.Chat checkout. See README.md for setup.
set -euo pipefail

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

base=689be010c1b48ee619b48c0ffc466905ad17959d
case "${1:-}" in
  gridfs)
    pr=44906
    patch=210f69fa5cf6c16adfb4392b2d1fd0999ff69fe1
    ;;
  notifications)
    pr=44907
    patch=c5e7bc0291ab043c7edbbdb5593e7f93db05a0bb
    ;;
  *) fail "Usage: bash review.sh gridfs  OR  bash review.sh notifications" ;;
esac

here=$(cd "$(dirname "$0")" && pwd)
script="$here/bench-$1.mjs"
[[ -f "$script" ]] || fail "Keep the benchmark scripts beside review.sh. See the guide for the clone command."
root=$(git rev-parse --show-toplevel 2>/dev/null) || fail "Start inside a prepared Rocket.Chat checkout."
[[ -f "$root/apps/meteor/tests/setup/deferTracingSdk.cjs" ]] || fail "Run from the Rocket.Chat source checkout, not the benchmark folder."
cd "$root/apps/meteor"
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); process.exit(major===26 && minor>=15 ? 0 : 1)' || fail "Use Node 26.15 or newer in the 26.x series."
command -v hyperfine >/dev/null || fail "Hyperfine 2 is required."
node -e 'for (const name of ["tsx", "@rocket.chat/tracing", "@rocket.chat/logger", "@rocket.chat/models/testing", "@rocket.chat/mongo-adapter"]) require.resolve(name)' || fail "Install and build the workspace dependencies first. See README.md."
node --version
hyperfine --version
echo "PR #$pr ($1) · ${base:0:8} -> ${patch:0:8}"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
repo=$root
# Shallow clones and new checkouts may lack one of the two commits.
if ! git cat-file -e "$base^{commit}" 2>/dev/null || ! git cat-file -e "$patch^{commit}" 2>/dev/null; then
  echo "Fetching the PR and its parent into a temporary repository..."
  repo="$tmp/source.git"
  git init --bare --quiet "$repo"
  git -C "$repo" fetch --no-tags --depth=2 https://github.com/RocketChat/Rocket.Chat.git "refs/pull/$pr/head"
fi

# Use the exact sources behind the screenshots and the same dependencies for both.
for rev in "$base" "$patch"; do
  git -C "$repo" cat-file -e "$rev^{commit}" 2>/dev/null || fail "Missing benchmark commit $rev. The PR may have changed."
  mkdir "$tmp/$rev"
  git -C "$repo" archive "$rev" apps/meteor/server apps/meteor/lib apps/meteor/package.json | tar -xf - -C "$tmp/$rev"
  ln -s "$root/node_modules" "$tmp/$rev/node_modules"
  ln -s "$root/apps/meteor/node_modules" "$tmp/$rev/apps/meteor/node_modules"
done

cmd=(node --experimental-test-module-mocks --require tsx --require ./tests/setup/deferTracingSdk.cjs "$script")
printf -v before '%q ' "${cmd[@]}" "$tmp/$base"
printf -v after '%q ' "${cmd[@]}" "$tmp/$patch"
hyperfine --warmup 1 --runs 6 \
  --command-name "Before (${base:0:8})" "$before" \
  --command-name "After (${patch:0:8})" "$after"
