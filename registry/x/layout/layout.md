# Layout

Grid, page width, spacing, and content that depends on the screen size.

```vue
<script setup lang="ts">
import { XGridContainer, XMaxWidthContainer, XMediaQuery, XSpacer } from '@/components/x/layout';
</script>

<template>
    <XMaxWidthContainer max-width="64rem">
        <XGridContainer :columns="4"><XKpiTile v-for="tile in tiles" :key="tile.label" v-bind="tile" /></XGridContainer>
        <XSpacer height="2rem" mobile="1.25rem" />
        <XMediaQuery min="1024px"><SalesMap /></XMediaQuery>
    </XMaxWidthContainer>
</template>
```

| Component | Props |
| --- | --- |
| `XGridContainer` | `columns` (2), `tablet` (2), `mobile` (1), `gap` |
| `XMaxWidthContainer` | `max-width` (80rem), `align` |
| `XSpacer` | `height` (3rem), `tablet`, `mobile` |
| `XMediaQuery` | `min`, `max`, `orientation` |

XMediaQuery leaves the content out of the page, and out of server-rendered HTML, so keep it for heavy or duplicate content. To only hide something, use Tailwind: `hidden lg:block`. Between items in a list or form, prefer `gap` to XSpacer.
