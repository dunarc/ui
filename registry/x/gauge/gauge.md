# XGauge

A half-circle dial for a score or a share of a limit.

```vue
<script setup lang="ts">
import { XGauge } from '@/components/x/gauge';
</script>

<template>
    <XGauge :value="72" label="Storage used" :bands="[{ until: 70, tone: 'success' }, { until: 90, tone: 'warning' }, { until: 100, tone: 'danger' }]" />
    <XGauge :value="640" :min="300" :max="850" label="Credit score" value-text="640, fair"><span class="text-3xl font-semibold">640</span></XGauge>
</template>
```

| Prop | Purpose |
| --- | --- |
| `value`, `min`, `max` | Default range is 0 to 100 |
| `label`, `value-text` | For screen readers. `label` is required |
| `tone` | `primary`, `success`, `warning`, `danger`, `info` or `neutral` |
| `bands` | Picks the tone from the value |

The slot replaces the percentage in the middle and receives `tone`.

## Motion

The arc sweeps in when it first shows and when the value changes, and the number rolls to its new value. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one gauge still, put it inside an element with `data-motion="none"`.
