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
| `options` | `{ value, label, icon?, iconOnly?, count?, disabled? }[]` |
| `multiple` | Choose several |
| `clearable` | Allow nothing to be chosen |
| `size` | `sm` or `md` |
| `block` | Full width, equal segments |
| `name` | Adds hidden inputs for native forms |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

## Counts

Give an option a `count` to show how many items it holds, such as the kinds of line in a project's history:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XSelectButton } from '@/components/x/select-button';

const kind = ref('all');
const kinds = [
    { value: 'all', label: 'All', count: 18 },
    { value: 'comments', label: 'Comments', count: 6 },
    { value: 'changes', label: 'Changes', count: 9 },
    { value: 'files', label: 'Files', count: 3 },
];
</script>

<template>
    <XSelectButton v-model="kind" aria-label="Show" :options="kinds" />
</template>
```

## Motion

The background glides to the chosen option, and options spring a little when pressed. With `multiple`, each chosen option keeps its own background instead. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one group still, put it inside an element with `data-motion="none"`.

## Accessibility

Use `label` for a visible name, or `aria-label` if there's no room for one:

```html
<XSelectButton v-model="period" aria-label="Period" :options="periods" />
```

It's meant for choosing a value. To switch between panels, use XTabs.
