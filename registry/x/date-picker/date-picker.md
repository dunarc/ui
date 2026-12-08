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

## Date range

In range mode, `v-model` only changes once both dates are picked, so you never have to handle half a range:

```html
<XDatePicker v-model="period" label="Period" mode="range" />
```

```ts
const period = ref({ start: '2026-12-01', end: '2026-12-31' });
```

## Time zones

You get the date and time exactly as they were picked, without a time zone. If you store times in UTC, convert them on the server. In Laravel:

```php
$startsAt = Carbon::parse($request->starts_at, $user->timezone)->utc();
```
