# XFlag

A country flag, plus the country list the country and phone inputs share.

```vue
<script setup lang="ts">
import { countryName, XFlag } from '@/components/x/countries';
</script>

<template>
    <span class="flex items-center gap-2"><XFlag code="NG" />{{ countryName('NG') }}</span>
</template>
```

| Prop | Purpose |
| --- | --- |
| `code` | Two-letter country code |
| `class` | Default size is 24 by 16 pixels |

Screen readers skip the flag, so always write the country name next to it.

`countryOptions` is ready for XSelect. `region.country` in `config.ts` comes first in the list.
