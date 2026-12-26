#!/bin/bash
# Makes an app from the SaaS starter kit with the real CLI, then runs the app's own checks and build.
# Each payment provider runs with and without teams, and the demo data loads with each.
# Usage: npm run test:kit off | teams-stripe | stripe-demo | teams-paddle-social-admin | paddle-demo |
#        stripe-centered | webhooks | admin | admin-stripe | teams-admin | teams-floating
set -euo pipefail

variant=${1:?Name a variant: off, teams-stripe, stripe-demo, teams-paddle-social-admin, paddle-demo, stripe-centered, webhooks, admin, admin-stripe, teams-admin or teams-floating}
root="$(cd "$(dirname "$0")/.." && pwd)"

case $variant in
    # What the site gives when nothing is picked.
    off) flags=(--with none --no-demo) ;;
    teams-stripe) flags=(--with teams --billing stripe --demo) ;;
    stripe-demo) flags=(--billing stripe --demo) ;;
    teams-paddle-social-admin) flags=(--with teams,social,admin --billing paddle --dashboard-layout floating --no-demo) ;;
    paddle-demo) flags=(--billing paddle --dashboard-layout floating --demo) ;;
    # Also the other indentation and UUIDs, which change the files the kit writes.
    stripe-centered) flags=(--billing stripe --auth-layout centered --indent 2 --ids uuid --no-demo) ;;
    # Webhooks from other services, in an app that takes no payments.
    webhooks) flags=(--with webhooks --no-demo) ;;
    # The owner admin leaves out Teams and Payments with the features behind them.
    admin) flags=(--with admin --dashboard-layout floating --no-demo) ;;
    admin-stripe) flags=(--with admin --billing stripe --ids uuid --demo) ;;
    teams-admin) flags=(--with teams,admin --no-demo) ;;
    teams-floating) flags=(--with teams --dashboard-layout floating --demo) ;;
    *) echo "There is no variant called $variant." && exit 1 ;;
esac

folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT
cli=$("$root/tests/packed-cli.sh" "$folder")

cd "$folder"
node "$cli" create demo --kit saas "${flags[@]}" </dev/null
cd demo

# Every marker goes when the app is made.
if grep -rnE '@kit\b|^\s*(//|#|<!--|\{\{--|/\*)\s*@(end|else)\b' . --exclude-dir=vendor --exclude-dir=node_modules --exclude-dir=build; then
    echo "::error::These markers were left in the $variant app."
    exit 1
fi

# Without it, .env with its secrets could end up in Git.
grep -qx '.env' .gitignore || { echo "::error::The app has no .gitignore, or it does not cover .env."; exit 1; }

# The routes of the features that were picked are there, and no others.
php artisan route:list --json > "$folder/routes.json"
node "$root/tests/kit-routes.mjs" "$root/kits/saas/kit.json" "$folder/routes.json" "${flags[@]}"

# --demo loads the sample account and, with billing, puts whoever pays on the demo's Pro plan.
if [[ " ${flags[*]} " == *" --demo "* ]]; then
    people=$(php artisan tinker --execute 'echo App\Models\User::query()->where("email", "amara@halcyon.studio")->count();' | tail -1)
    [ "$people" = 1 ] || { echo "::error::The demo data was not loaded."; exit 1; }

    if [[ " ${flags[*]} " == *" --billing "* ]]; then
        payer='$user'
        [[ " ${flags[*]} " == *" --with "*teams* ]] && payer='$user->currentTeamOrFail()'
        plan=$(php artisan tinker --execute "\$user = App\\Models\\User::query()->where('email', 'amara@halcyon.studio')->sole(); echo $payer->plan()->key;" | tail -1)
        [ "$plan" = pro ] || { echo "::error::The demo account is on $plan, not the demo's Pro plan."; exit 1; }
    fi
fi

composer ci:check
npm run build
