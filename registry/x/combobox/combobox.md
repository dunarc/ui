# XCombobox

The option list behind XSelect and XPhoneInput. Use it only for a custom trigger; for a form field, use XSelect.

```vue
<script setup lang="ts">
import { PopoverTrigger } from 'reka-ui';
import { XButton } from '@/components/x/button';
import { XCombobox } from '@/components/x/combobox';
</script>

<template>
    <XCombobox v-model="team" :options="teams" filter list-label="Teams">
        <template #trigger="{ trigger, selected }">
            <PopoverTrigger as-child>
                <XButton v-bind="trigger" severity="secondary" aria-label="Team">{{ selected[0]?.label ?? 'All teams' }}</XButton>
            </PopoverTrigger>
        </template>
    </XCombobox>
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Value, or an array with `multiple`. Empty is `null` |
| `v-model:open` | Optional |
| `options` | `{ value, label, description?, group?, disabled?, keywords? }[]` |
| `filter` | Show a search box |
| `listLabel` | Accessible name of the list |
| `class` | Applied to the floating panel |

Always bind `trigger` to the button, and give the button an `aria-label`. The `option` slot (`{ option, selected }`) replaces the inside of a row.
