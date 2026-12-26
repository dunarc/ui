#!/bin/bash
# Packs the CLI as npm would and prints the path to run it from, so the tests use the files people get:
# npm leaves some files out of a package, such as .gitignore. Build the CLI first.
# Usage: cli=$(tests/packed-cli.sh folder)
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
folder="$1/cli"
mkdir -p "$folder"

# The packages it needs come from this repo. They sit beside the CLI, where the new app cannot see them.
npm pack "$root/packages/cli" --ignore-scripts --pack-destination "$folder" --silent >/dev/null
tar -xzf "$folder"/dunarc-*.tgz -C "$folder"
ln -s "$root/node_modules" "$folder/node_modules"
[ ! -d "$root/packages/cli/node_modules" ] || ln -s "$root/packages/cli/node_modules" "$folder/package/node_modules"

echo "$folder/package/dist/index.js"
