# XAssetGallery

Files as tiles, with a full-screen viewer for images and PDFs.

```vue
<script setup lang="ts">
import { XAssetGallery } from '@/components/x/asset-gallery';
</script>

<template>
    <XAssetGallery :items="[{ id: 1, name: 'Contract.pdf', url: '/files/1', size: '240 KB', downloadUrl: '/files/1/download', removable: true }]" @remove="remove" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `items` | `{ id, name, url, kind?, size?, downloadUrl?, badge?, removable? }` |
| `size` | `sm`, `md` or `lg` tiles |

`kind` is `image`, `pdf` or `file`, worked out from the name when missing. PDFs on another domain, such as S3, need CORS headers that allow your app. For the viewer alone use `<XAssetViewer v-model:open v-model:index :items />`. To upload use XFilePicker or XMediaPicker.
