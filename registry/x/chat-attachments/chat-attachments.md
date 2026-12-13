# XChatAttachments

Files in a message or waiting to be sent. Pictures show a small preview.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatAttachments, type XChatFile } from '@/components/x/chat-attachments';

const files = ref<XChatFile[]>([
    { filename: 'contract.pdf', mediaType: 'application/pdf', size: 1_200_000 },
    { filename: 'prices.xlsx', mediaType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 84_000 },
]);
</script>

<template>
    <XChatAttachments :files="files" removable @remove="(index) => files.splice(index, 1)" />
</template>
```

It takes files the person picked, and files that are already uploaded, such as the `file` parts of a message: `{ filename, mediaType, url, size }`. XChatPrompt shows the files waiting to be sent, and XChatMessage shows the files in a message.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `files` | Files, or `{ filename, mediaType, url, size }` for each | |
| `removable` | A remove button on each file | `false` |
| `openable` | Pictures become buttons that send `@open` | `false` |
| `open-label` | Read before a picture's name on its button | `Open` |
| `marked` | Files that were marked up, which say so | |
| `zoom` | Pictures that open zoom in a little on hover. A number sets how far | `false` |
| `@remove` | Receives the index of the file to remove | |
| `@open` | Receives the index of the picture | |

## Motion

With `zoom`, pictures that open zoom in a little under the pointer, with XImageZoom. Pictures stay still without it. The zoom follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.

## Accessibility

The files are a list named “Attached files”, and each remove button says which file it removes.
