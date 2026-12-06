# XUserSelect

Searchable list of people with avatars.

```vue
<script setup lang="ts">
import { XUserSelect } from '@/components/x/user-select';
</script>

<template>
    <XUserSelect v-model="form.manager_id" label="Manager" :options="people" clearable />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | The person's id, or an array with `multiple` |
| `options` | `{ value: id, label: name, description?: role or email, image?: photo }[]` |
| Everything else | Same as XSelect |
