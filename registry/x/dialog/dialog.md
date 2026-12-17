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
| `variant` | `default`, or `compose` for making something |

Slots: default, `footer`, `trigger` for one button that opens it, and `context` before the title of a `compose` dialog.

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

## Compose

For making something, such as a project or an issue, `variant="compose"` keeps the title small and lets the fields be the page. Plain fields read as text, and the footer is a bar that also has room for a switch on the left. `context` goes before the title, such as the workspace the new thing goes in. The description is still read by screen readers, but not shown.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { XSwitch } from '@/components/x/switch';
import { XTextarea } from '@/components/x/textarea';

const open = ref(false);
const name = ref('');
const notes = ref('');
const another = ref(false);

function create(): void {
    name.value = '';
    notes.value = '';
    open.value = another.value;
}
</script>

<template>
    <XButton @click="open = true">New project</XButton>
    <XDialog v-model:open="open" variant="compose" title="New project" description="Name the project, then create it." size="lg">
        <template #context><span class="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">Halcyon Studio</span></template>
        <XInput v-model="name" plain aria-label="Project name" placeholder="Project name" class="text-2xl font-semibold" />
        <XTextarea v-model="notes" plain aria-label="Description" placeholder="Add a short description…" :rows="2" class="mt-1" />
        <template #footer>
            <XSwitch v-model="another" label="Create another" />
            <XButton severity="secondary" scheme="ghost" class="ml-auto" @click="open = false">Cancel</XButton>
            <XButton :disabled="!name" @click="create">Create project</XButton>
        </template>
    </XDialog>
</template>
```

## Motion

It grows in from slightly smaller, with a spring when motion is `full`. With `motion: 'none'` it only fades. Panels open over the page, so they follow the page's setting. See [Project settings](/docs/settings#motion).
