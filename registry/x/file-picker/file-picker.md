# XFilePicker

A drop zone with a file list and upload progress. It doesn't send anything itself, so you can submit the files with a form or upload them your own way. For profile photos, use XAvatarField.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XFilePicker } from '@/components/x/file-picker';

const files = ref<File[]>([]);
</script>

<template>
    <XFilePicker
        v-model="files"
        label="Documents"
        accept=".pdf,image/*"
        :max-size="5"
        description="PDF or photo, up to 5 MB"
    />
</template>
```

## Upload states

Pass `progress` to show how far each file is, from 0 to 100. Use `processing` when the upload is done but the server is still busy. Files listed in `failed` show the reason and a button to try again.

```html
<XFilePicker
    v-model="files"
    label="Documents"
    :progress="progress"
    :failed="failed"
    class="w-full max-w-md"
    @retry="retry"
/>
```

## Automatic upload

Start uploading as soon as a file is picked. This demo doesn't send your files anywhere, so feel free to try it.

```html
<XFilePicker
    v-model="files"
    label="Photos"
    :progress="progress"
    class="w-full max-w-md"
    @update:model-value="upload"
    @remove="cancel"
/>
```

Here is how you would do it for real with axios:

```ts
const progress = ref<Record<string, number>>({});
const failed = ref<Record<string, string>>({});
const uploads = new Map<string, AbortController>();

function upload(picked: File[]) {
    picked.filter((file) => !(filePickerKey(file) in progress.value)).forEach(send);
}

// Also for @retry
async function send(file: File) {
    const key = filePickerKey(file);
    const controller = new AbortController();

    uploads.set(key, controller);
    delete failed.value[key];
    progress.value[key] = 0;

    try {
        await axios.postForm('/uploads', { file }, {
            signal: controller.signal,
            // 100 means saved, so stop at 99 until the server answers.
            onUploadProgress: (event) => (progress.value[key] = Math.min(99, (event.progress ?? 0) * 100)),
        });
        progress.value[key] = 100;
    } catch (error) {
        if (!axios.isCancel(error)) failed.value[key] = 'Could not upload';
    }
}

function cancel(file: File) {
    const key = filePickerKey(file);

    uploads.get(key)?.abort();
    delete progress.value[key];
    delete failed.value[key];
}
```

## Inertia forms

Inertia sends all files in one request, so there is one percentage for the whole form. Pass it straight to `progress`. Once it reaches 100, the files show "Processing" until the server responds.

```html
<XFilePicker
    v-model="form.documents"
    label="Documents"
    :progress="form.progress?.percentage"
    :error="form.errors.documents"
/>
```

## Existing files

When editing a record, list the files it already has in `existing`. Add a `thumbnail` to show a preview.

```html
<XFilePicker
    v-model="files"
    label="Documents"
    :existing="[
        { id: 1, name: 'contract.pdf', size: 2400000 },
        { id: 2, name: 'logo.svg', thumbnail: '/favicon.svg' },
    ]"
    class="w-full max-w-md"
/>
```

## Single file

Turn off `multiple` to accept one file. Picking another one replaces it.

```html
<XFilePicker
    v-model="files"
    label="Price list"
    title="Drop your price list here"
    accept=".csv,.xlsx"
    description="CSV or Excel"
    :multiple="false"
    class="w-full max-w-md"
/>
```

## Validation

`accept` and `max-size` catch mistakes early, but anyone can get around them. Check the files on the server too. In Laravel:

```php
'documents' => ['required', 'array', 'max:5'],
'documents.*' => ['file', 'mimes:pdf,jpg,png', 'max:5120'],
```

Laravel reports a problem with the first file as `documents.0`. To show every message under the field, join them:

```ts
const documentErrors = computed(() =>
    Object.entries(form.errors)
        .filter(([key]) => key === 'documents' || key.startsWith('documents.'))
        .map(([, message]) => message)
        .join(' '),
);
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | `File[]`, also when `multiple` is off | `[]` |
| `accept` | As in HTML. Checked for dropped files too | |
| `max-size` | Largest file, in megabytes | |
| `multiple` | Allows more than one file | `true` |
| `progress` | One number for all files, or `{ [filePickerKey(file)]: 0 to 100 }`. A file can also be `processing` | |
| `failed` | Why an upload failed: `{ [filePickerKey(file)]: 'Reason' }` | |
| `existing` | Saved files to list: `{ id, name, size?, thumbnail? }[]` | `[]` |
| `title`, `description` | Text in the drop zone | `Drop files here` |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |

## Events

| Event | When |
| --- | --- |
| `@remove` | A file was taken off the list. Stop its upload, or delete it from the server |
| `@retry` | "Try again" was pressed on a failed file |
| `@reject` | Files were refused, with the reason. A message is shown for you |

## Accessibility

Screen readers announce when a file has uploaded or failed. They don't read out every percentage along the way.
