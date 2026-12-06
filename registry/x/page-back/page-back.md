# XPageBack

A back button for the top of a detail page.

```vue
<script setup lang="ts">
import { XPageBack } from '@/components/x/page-back';
</script>

<template>
    <XPageBack href="/customers" label="Back to customers" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `label` | Required. Read by screen readers |
| `href` | The parent page. Without it, handle `@click` |
