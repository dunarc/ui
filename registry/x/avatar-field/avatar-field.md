# XAvatarField

Upload, crop or remove a profile photo.

```vue
<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
</script>

<template>
    <XAvatarField :name="user.name" :src="user.photo_url" :loading="form.processing" :error="form.errors.photo" @upload="upload" @remove="remove" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `name`, `src` | The person and their current photo |
| `maxSize` | In megabytes, default 5 |
| `loading` | An upload or removal is running |
| `@upload` | The cropped square `File`, at most 1024px wide. WebP, or PNG in Safari |
| `@remove` | The person confirmed removal |
| `label`, `hint`, `error`, `disabled`, `id` | As on XInput |

With Inertia:

```ts
const form = useForm<{ photo: File | null }>({ photo: null });

function upload(file: File): void {
    form.photo = file;
    form.post('/profile/photo', { preserveScroll: true });
}
```

Validate on the server with `['required', 'image', 'mimes:webp,png,jpg', 'max:5120']`.
