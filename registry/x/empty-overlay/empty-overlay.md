# XEmptyOverlay

An empty card that shows a faint sketch of what will be there, with a message on top.

```vue
<script setup lang="ts">
import { TrendingUp } from '@dunarc/icons';
import { XCard } from '@/components/x/card';
import { XEmptyOverlay } from '@/components/x/empty-overlay';
import { XSkeleton } from '@/components/x/skeleton';
</script>

<template>
    <XCard title="Sales">
        <XEmptyOverlay :icon="TrendingUp" title="No sales yet" description="Each sale is added here as it happens.">
            <div class="grid gap-3"><XSkeleton v-for="row in 5" :key="row" shape="block" class="h-10" /></div>
        </XEmptyOverlay>
    </XCard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `title`, `description`, `icon` | The message |

Put XSkeleton shapes in the default slot, in the layout of the real content. Screen readers and the keyboard skip them. There is also an `action` slot. Place it on a card, because the fade uses the card colour.
