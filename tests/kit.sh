#!/bin/bash
# Makes an app from the SaaS starter kit with the real CLI, then runs the app's own checks and build.
# Usage: npm run test:kit off | teams-stripe | teams-paddle-social-admin | lemon-centered
set -euo pipefail

variant=${1:?Name a variant: off, teams-stripe, teams-paddle-social-admin or lemon-centered}
root="$(cd "$(dirname "$0")/.." && pwd)"
cli="$root/packages/cli/dist/index.js"

case $variant in
    off) flags=(--no-demo) ;;
    teams-stripe) flags=(--with teams --billing stripe --demo) ;;
    teams-paddle-social-admin) flags=(--with teams,social,admin --billing paddle --no-demo) ;;
    # Also the other indentation and UUIDs, which change the files the kit writes.
    lemon-centered) flags=(--billing lemon --auth-layout centered --indent 2 --ids uuid --no-demo) ;;
    *) echo "There is no variant called $variant." && exit 1 ;;
esac

folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT

cd "$folder"
node "$cli" create demo --kit saas "${flags[@]}" </dev/null
cd demo

# Every marker goes when the app is made.
if grep -rnE '@kit\b|^\s*(//|#|<!--|\{\{--|/\*)\s*@(end|else)\b' . --exclude-dir=vendor --exclude-dir=node_modules --exclude-dir=build; then
    echo "::error::These markers were left in the $variant app."
    exit 1
fi

# The routes of the features that were picked are there, and no others.
php artisan route:list --json > "$folder/routes.json"
node "$root/tests/kit-routes.mjs" "$root/kits/saas/kit.json" "$folder/routes.json" "${flags[@]}"

# --demo loads the sample people.
if [ "$variant" = teams-stripe ]; then
    people=$(php artisan tinker --execute 'echo App\Models\User::query()->where("email", "amara@halcyon.studio")->count();' | tail -1)
    [ "$people" = 1 ] || { echo "::error::The demo data was not loaded."; exit 1; }
fi

composer ci:check
npm run build
