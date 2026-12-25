# XSelect

Pick one or several options from a list.

```vue
<script setup lang="ts">
import { XSelect } from '@/components/x/select';

const statuses = [
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
];
</script>

<template>
    <XSelect v-model="status" label="Status" :options="statuses" clearable />
    <XSelect v-model="skills" label="Skills" :options="skillOptions" multiple filter display="chips" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Value, or an array with `multiple`. Empty is `null`, or `[]` with `multiple` |
| `options` | `{ value, label, description?, group?, disabled?, keywords? }[]` |
| `filter` | Search box. Use it for more than about ten options |
| `multiple`, `display` | `text` shows "Lagos +2", `chips` shows each one |
| `clearable` | Adds a clear button |
| `placeholder`, `searchPlaceholder`, `emptyText` | Text |
| `name` | Adds hidden inputs for native forms |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

Slots: `value` (`{ option }`, single select only), `chip` (`{ option }`, the inside of each chip with `display="chips"`), `option` (`{ option, selected }`) and `label-aside`.

## "All" option

`null` means nothing is selected. To offer "All" as a real choice in a filter, give it an empty string:

```ts
const statuses = [
    { value: '', label: 'All' },
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
];
```

## Other ways to choose

With only a few short options, XSelectButton or XRadioGroup shows them all without a click. There are also ready-made selects for people (XUserSelect) and countries (XCountrySelect).
