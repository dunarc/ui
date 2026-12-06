# XHeading, XSubHeading, XText

Headings and text in the system's sizes.

```vue
<script setup lang="ts">
import { XHeading, XSubHeading, XText } from '@/components/x/typography';
</script>

<template>
    <XHeading size="h1">Invoices</XHeading>
    <XSubHeading>Overdue</XSubHeading>
    <XText tone="muted">Sent more than 30 days ago.</XText>
</template>
```

| Prop | Purpose |
| --- | --- |
| `size` | `display`, `h1`, `h2`, `h3`, `subheading`, `body`, `body-sm`, `label` or `caption` |
| `tone` | `default` (inherits), `muted`, `primary` or `destructive` |
| `weight` | `regular`, `medium`, `semibold` or `bold` |
| `as` | The HTML element. XHeading picks one from the size, XSubHeading is an `h3`, XText is a `p` |

Use one `h1` per page. To keep the look but change the level, pass `as`: `<XHeading size="h3" as="h2">`.
