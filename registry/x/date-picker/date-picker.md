# XDatePicker

Date, date and time, time, or a date range.

```vue
<script setup lang="ts">
import { XDatePicker } from '@/components/x/date-picker';
</script>

<template>
    <XDatePicker v-model="form.due_on" label="Due date" min="2026-01-01" clearable />
    <XDatePicker v-model="form.starts_at" label="Starts" mode="datetime" hour-cycle="12" :minute-step="15" />
    <XDatePicker v-model="period" label="Period" mode="range" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | `2026-12-06`, `2026-12-06T09:30`, `09:30`, or `{ start, end }` for a range. Empty is `null` |
| `mode` | `date`, `datetime`, `time` or `range` |
| `min`, `max` | First and last day allowed. They do not limit the time |
| `hourCycle` | `24` or `12`. Only changes what is shown |
| `minuteStep` | Default 1 |
| `clearable` | Adds a clear button |
| `name` | Adds hidden inputs for native forms |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- Values are local, with no time zone. Convert on the server if you store UTC.
- A range reaches `v-model` only when both ends are chosen.
