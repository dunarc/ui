#!/bin/bash
# Creates a real project with every component, then runs its own checks and build.
# Usage: npm run test:template nuxt
set -euo pipefail

template=${1:?Name a template: laravel, vite, nuxt or astro}
root="$(cd "$(dirname "$0")/.." && pwd)"
folder=$(mktemp -d)
trap 'rm -rf "$folder"' EXIT
cli=$("$root/tests/packed-cli.sh" "$folder")

cd "$folder"
node "$cli" create demo "--$template" --all </dev/null
cd demo

# Coding agents can be set up, and the MCP server starts and offers its tools.
node "$cli" mcp init --client claude cursor vscode codex </dev/null
(printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"template","version":"1"}}}' '{"jsonrpc":"2.0","method":"notifications/initialized"}' '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'; sleep 3) | node "$cli" mcp | grep search_components >/dev/null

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
