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
| `zoom` | Pictures zoom in a little on hover. A number sets how far, such as `1.5`. Off by default |

`kind` is `image`, `pdf` or `file`, worked out from the name when missing. PDFs on another domain, such as S3, need CORS headers that allow your app. For the viewer alone use `<XAssetViewer v-model:open v-model:index :items />`. To upload use XFilePicker or XMediaPicker.

## Zoom

Pictures stay still unless you ask for a zoom. With `zoom`, each picture zooms in a little where the pointer is, using XImageZoom. Hover a tile to try it:

```html
<XAssetGallery class="w-full" :items="photos" zoom />
```

`:zoom="1.5"` zooms further. PDFs and other files never zoom.

## Motion

The zoom follows the `motion` setting in `config.ts`, and stays still with `motion: 'none'` or when the visitor asks for reduced motion.
