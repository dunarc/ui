# XFilePicker

Choose or drop files. It does not upload them: send `v-model` with your form.

```vue
<script setup lang="ts">
import { XFilePicker } from '@/components/x/file-picker';
</script>

<template>
    <XFilePicker v-model="form.documents" label="Documents" accept=".pdf,image/*" :max-size="5" description="PDF or photo, up to 5 MB" :error="errors.documents" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | `File[]`, also when `multiple` is off |
| `accept` | As in HTML. Checked for dropped files too |
| `maxSize` | In megabytes |
| `multiple` | Default true |
| `existing` | Saved files to list: `{ id, name }[]` |
| `progress` | `{ [filePickerKey(file)]: 0 to 100 }` |
| `title`, `description` | Text in the drop zone |
| `@reject` | Files refused, with the reason. A message is shown for you |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- Always validate type and size on the server too.
- In Laravel, `documents.0` style errors need joining into one `error` string.
- A profile photo goes in XAvatarField.
