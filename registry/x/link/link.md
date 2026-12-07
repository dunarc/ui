# XLink

A link that uses the project's router. Pages of this app go through Inertia or Vue Router. Other sites, `mailto:`, `tel:` and `#anchors` are ordinary links.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
</script>

<template>
    <p>Read the <XLink underline href="/terms">terms</XLink> first.</p>
    <XButton as-child><XLink href="/invoices/create">New invoice</XLink></XButton>
    <XLink external href="https://example.com">Their website</XLink>
</template>
```

| Prop | Purpose |
| --- | --- |
| `href` | A path, a full address or an anchor |
| `underline` | For links inside a sentence. Without it the link has no style |
| `external` | Opens a new tab |
| `as` | The element to render when there is no `href`. Default `span` |

Other attributes go to the router's own link, such as Inertia's `method`, `prefetch` and `preserve-scroll`. The router is `app.linkComponent` in `config.ts`. For a file download, use a plain `<a download>`.
