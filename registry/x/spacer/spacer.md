# XSpacer

Empty vertical space between two parts of a page.

```vue
<script setup lang="ts">
import { XSpacer } from '@/components/x/spacer';
</script>

<template>
    <XHeading size="h1">Log in</XHeading>
    <XSpacer height="16px" />
    <XText tone="muted">Use the email and password for your account.</XText>
    <XSpacer height="32px" mobile-portrait="20px" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `height` | Any CSS length. Default `50px` |
| `tablet-landscape`, `tablet-portrait` | From 768px to 1024px wide. Default is `height` |
| `mobile-landscape`, `mobile-portrait` | Below 768px wide. Default is `height` |

Inside a flex or grid parent that already has a `gap`, use the gap instead, or the space doubles.
