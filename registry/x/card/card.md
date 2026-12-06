# XCard

A flat panel that groups related content.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
</script>

<template>
    <XCard title="Team" description="People who can sign in.">
        <template #actions><XButton size="sm" severity="secondary">Invite</XButton></template>
        <TeamList />
        <template #footer>4 of 10 seats used</template>
    </XCard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description` | The heading |
| `title-as` | `h2`, `h3` or `h4` |
| `flush` | No padding, for a table or an image |

Slots: `default`, `actions` (beside the title) and `footer`. Cards have no shadow. Do not put a card inside a card; use XSeparator.
