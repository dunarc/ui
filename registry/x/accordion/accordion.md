# XAccordion

Questions or sections that open one at a time.

```vue
<script setup lang="ts">
import { XAccordion } from '@/components/x/accordion';

const faqs = [
    { value: 'refund', title: 'Can I get a refund?', content: 'Yes, within 14 days.' },
    { value: 'team', title: 'Can I add my team?', content: 'Every plan includes three people.' },
];
</script>

<template>
    <XAccordion :items="faqs" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ value, title, content?, disabled? }` |
| `v-model` | The open item, or a list with `multiple` |
| `multiple` | Let several stay open |
| `variant` | `lines` or `boxes` |
| `title-as` | Heading level: `h2`, `h3` or `h4` |

Slots: `title` and `content`, each with `item`.
