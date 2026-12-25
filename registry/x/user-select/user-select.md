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
| `multiple` | Choose several people, each shown as a chip with their picture |
| `options` | `{ value: id, label: name, description?: role or email, image?: photo }[]` |
| Everything else | Same as XSelect |

## Several people

`multiple` lets people pick more than one person, such as the members of a project. Each one shows as a chip with their picture and a button to take them off.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XUserSelect } from '@/components/x/user-select';

const members = ref(['zainab', 'kofi']);
const people = [
    { value: 'zainab', label: 'Zainab Musa', description: 'Designer' },
    { value: 'kofi', label: 'Kofi Mensah', description: 'Engineer' },
    { value: 'ifeoma', label: 'Ifeoma Obi', description: 'Researcher' },
    { value: 'tunde', label: 'Tunde Bakare', description: 'Writer' },
];
</script>

<template>
    <XUserSelect v-model="members" label="Members" :options="people" multiple placeholder="Add people" />
</template>
```
