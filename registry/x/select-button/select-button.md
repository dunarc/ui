# XSelectButton

Segmented buttons for two to five short choices, such as a view or a period.

```vue
<script setup lang="ts">
import { XSelectButton } from '@/components/x/select-button';

const periods = [
    { value: 7, label: '7 days' },
    { value: 30, label: '30 days' },
];
</script>

<template>
    <XSelectButton v-model="period" aria-label="Period" :options="periods" size="sm" />
    <XSelectButton v-model="days" label="Days" :options="weekdays" multiple clearable />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | The chosen value, or an array with `multiple`. Values can be strings, numbers or booleans |
| `options` | `{ value, label, icon?, iconOnly?, disabled? }[]` |
| `multiple` | Choose several |
| `clearable` | Allow nothing to be chosen |
| `size` | `sm` or `md` |
| `block` | Full width, equal segments |
| `name` | Adds hidden inputs for native forms |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- Give it a `label` or an `aria-label`.
- It is not for moving between pages or panels.
