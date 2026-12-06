# XRadioCards

Pick one from a few options that need a description or icon.

```vue
<script setup lang="ts">
import { Building2, User } from '@lucide/vue';
import { XRadioCards } from '@/components/x/radio-cards';

const types = [
    { value: 'personal', label: 'Personal', description: 'Just me', icon: User },
    { value: 'business', label: 'Business', description: 'For a team', icon: Building2 },
];
</script>

<template>
    <XRadioCards v-model="type" label="Account type" :options="types" :columns="2" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | The chosen `value`, or `null` |
| `options` | `{ value, label, description?, icon?, disabled? }[]`. `icon` is a Lucide component |
| `columns` | 1 to 4 on larger screens. Phones show one |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

The `option` slot (`{ option, selected }`) replaces the inside of a card. Keep it to text and images: a card is already a button.
