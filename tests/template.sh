#!/bin/bash
# Creates a real project with every component, then runs its own checks and build.
# Usage: npm run test:template nuxt
set -euo pipefail

template=${1:?Name a template: laravel, vite, nuxt or astro}
cli="$(cd "$(dirname "$0")/.." && pwd)/packages/cli/dist/index.js"
folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT

cd "$folder"
node "$cli" create demo "--$template" --all </dev/null
cd demo

# A page only includes the components it uses, so this one uses them all.
use_all() {
    echo "const all = import.meta.glob('$1/components/x/*/index.ts', { eager: true }); if (Object.keys(all).length < 50) throw new Error('Components are missing.');"
}

case $template in
    laravel)
        # PHPStan reports a trait that nothing uses.
        cat > app/Enums/InvoiceStatus.php <<'PHP'
<?php

namespace App\Enums;

use App\Enums\Concerns\DisplaysStatus;

enum InvoiceStatus: string
{
    use DisplaysStatus;

    case Paid = 'paid';

    public function label(): string
    {
        return 'Paid';
    }

    public function colour(): StatusColour
    {
        return StatusColour::Success;
    }
}
PHP
        npm run build
        composer ci:check
        use_all . >> resources/js/app.ts
        npm run build:ssr
        ;;
    vite)
        use_all . >> src/main.ts
        npm run build
        ;;
    nuxt)
        mkdir -p app/plugins
        echo "export default defineNuxtPlugin(() => { $(use_all ..) });" > app/plugins/all.ts
        npm run generate
        npx --yes -p vue-tsc@3 -p typescript@5.9 vue-tsc -b --noEmit
        ;;
    astro)
        echo "<script lang=\"ts\">$(use_all ..)</script>" >> src/components/Welcome.vue
        npm run build
        npx --yes -p vue-tsc@3 -p typescript@5.9 vue-tsc --noEmit
        ;;
esac
