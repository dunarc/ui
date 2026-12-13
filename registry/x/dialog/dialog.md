# XDialog

A modal for a short task or question.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
</script>

<template>
    <XDialog v-model:open="open" title="Invite a teammate" description="They will get an email.">
        <XInput v-model="email" label="Email" type="email" />
        <template #footer>
            <XButton severity="neutral" scheme="outline" @click="open = false">Cancel</XButton>
            <XButton :loading="saving" @click="invite">Send invite</XButton>
        </template>
    </XDialog>
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model:open` | Boolean |
| `title` | Required |
| `description` | One sentence under the title |
| `size` | `sm`, `md`, `lg`, `xl` or `full` |
| `persistent` | Only your own buttons can close it. Use while saving |

Slots: default, `footer`, and `trigger` for one button that opens it.

When it closes, focus goes back to the button that opened it. If that button is gone, such as a Remove button after the thing was removed, call `preventDefault()` in `@close-auto-focus` and focus something else:

```html
<XDialog v-model:open="removing" title="Remove this photo?" @close-auto-focus="($event) => { $event.preventDefault(); uploadButton?.focus(); }">
```

## Footer

Put the main action last, and set `persistent` while it's saving so the dialog can't be closed halfway:

```html
<XDialog v-model:open="open" title="Invite a teammate" :persistent="saving">
    <XInput v-model="email" label="Email" type="email" />
    <template #footer>
        <XButton severity="neutral" scheme="outline" :disabled="saving" @click="open = false">Cancel</XButton>
        <XButton :loading="saving" @click="invite">Send invite</XButton>
    </template>
</XDialog>
```

## Motion

It grows in from slightly smaller, with a spring when motion is `full`. With `motion: 'none'` it only fades. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
