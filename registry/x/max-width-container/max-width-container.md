# XMaxWidthContainer

Keeps content from getting too wide, such as a form or an article.

```vue
<script setup lang="ts">
import { XMaxWidthContainer } from '@/components/x/max-width-container';
</script>

<template>
    <XMaxWidthContainer max-width="480px"><LoginForm /></XMaxWidthContainer>
</template>
```

| Prop | Purpose |
| --- | --- |
| `max-width` | Any CSS length. Default `100%`. Up to 500px wide, the content always fills the screen |
| `alignment` | `left`, `center` (default) or `right` |
