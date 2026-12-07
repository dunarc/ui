# XCountrySelect

Searchable country list with flags.

```vue
<script setup lang="ts">
import { XCountrySelect } from '@/components/x/country-select';
</script>

<template>
    <XCountrySelect v-model="country" label="Country" :error="errors.country" required />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Two-letter code such as `NG`, or an array with `multiple` |
| `only` | Limit the list to these codes |
| Everything else | Same as XSelect |

Change `region.country` in `config.ts` to choose which country is listed first.
