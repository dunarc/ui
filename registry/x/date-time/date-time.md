# XDateTime

A date and time, always written the same way: 6 Dec, 2026 at 9:30 AM.

```vue
<script setup lang="ts">
import { XDateTime } from '@/components/x/date-time';
</script>

<template>
    <XDateTime :value="invoice.sent_at" scheme="stack" />
    <XDateTime value="2026-12-06" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `value` | `{ date, time, formatted, iso }` from the backend, or an ISO string |
| `scheme` | `inline`, `split` (with a dot), `stack` (time underneath, good in tables), `date` or `time` |
| `empty` | Shown for `null`. Default `—` |

A full timestamp such as `2026-12-06T08:30:00Z` is shown in the viewer's timezone. Use the backend payload when everyone should see the same time, and on server-rendered pages.

## Laravel

```php
use App\Support\DateTimeDisplay;

'sent_at' => DateTimeDisplay::from($this->sent_at, $request->user()->timezone),
```

The timezone is optional, and defaults to the app's.
