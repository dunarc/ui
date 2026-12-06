# XKpiPeriodTile

A headline number whose title is a menu: "Sales today", "Sales this month".

```vue
<script setup lang="ts">
import { XKpiPeriodTile } from '@/components/x/kpi-period-tile';

const periods = [{ value: 'today', label: 'Sales today' }, { value: 'month', label: 'Sales this month' }];
</script>

<template>
    <XKpiPeriodTile v-model:period="period" :periods="periods" :value="sales" :loading="loading" href="/sales" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model:period`, `periods` | The choice. Load the new number when it changes |
| `value` | A money payload, text or a number |
| `href`, `link-label` | Makes the whole tile a link |
| `hint`, `trend`, `icon`, `variant`, `loading` | The same as XKpiTile |
