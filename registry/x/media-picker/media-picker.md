# XMediaPicker

Shows images chosen from your own media library. You open the library and keep the list.

```vue
<script setup lang="ts">
import { XMediaPicker } from '@/components/x/media-picker';
</script>

<template>
    <XMediaPicker label="Photos" :items="photos" variant="featured" @pick="libraryOpen = true" @primary="setMain" @remove="removePhoto" />
    <XMediaPicker label="Logo" :items="logo" variant="logo" @pick="libraryOpen = true" @clear="logo = []" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ id, name, url, isPrimary? }[]` |
| `variant` | `gallery`, `featured` (large main image) or `logo` |
| `max` | Most images, default 8 |
| `pickLabel` | Text on the add button |
| `@pick`, `@primary`, `@remove`, `@clear` | You update `items` |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

To upload files straight from the computer, use XFilePicker.
