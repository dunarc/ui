# XPersonPreview

A person's photo and name, with their contact details on hover.

```vue
<script setup lang="ts">
import { XPersonPreview } from '@/components/x/person-preview';
</script>

<template>
    <XPersonPreview :person="{ name: 'Ada Lovelace', role: 'Engineer', email: 'ada@example.com', presence: 'online' }" href="/team/1" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `person` | `{ name, src?, role?, department?, email?, phone?, presence? }`. `phone` is text or `{ formatted, e164 }`. `presence` is `online`, `away`, `busy` or `offline` |
| `href` | Their page |
| `avatar-only` | Hides the name, but screen readers still read it |
| `plain` | No card on hover |
| `size` | `xs`, `sm` or `md` |

Phones cannot hover, so give it an `href` when the details matter.
