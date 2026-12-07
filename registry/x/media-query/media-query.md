# XMediaQuery

Shows its content only on some screen sizes.

```vue
<script setup lang="ts">
import { XMediaQuery } from '@/components/x/media-query';
</script>

<template>
    <XMediaQuery min="1024px"><SalesMap /></XMediaQuery>
    <XMediaQuery max="1023px"><SalesList /></XMediaQuery>
</template>
```

| Prop | Purpose |
| --- | --- |
| `min`, `max` | Smallest and largest width |
| `exact` | One exact width |
| `orientation` | `landscape` or `portrait` |

The content is left out of the page, and out of server-rendered HTML, so keep this for heavy or duplicate content. To only hide something, use Tailwind: `hidden lg:block`.
