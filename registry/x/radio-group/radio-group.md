# XRadioGroup

Pick one from a few visible options.

```vue
<script setup lang="ts">
import { XRadioGroup } from '@/components/x/radio-group';

const plans = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly', description: 'Two months free' },
];
</script>

<template>
    <XRadioGroup v-model="plan" label="Plan" :options="plans" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | The chosen `value`, or `null` |
| `options` | `{ value, label, description?, disabled? }[]` |
| `inline` | Lay out in a row |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

## Radio group, cards or select?

Radio buttons work well for up to about six options. For a longer list, use XSelect. If each option needs some explanation, XRadioCards gives you more room.
