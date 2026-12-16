# XSaveBar

A bar that floats under a form while it has unsaved changes, with Discard and Save. ⌘S saves, and the browser asks before the page closes.

```vue
<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';
import { XDatePicker } from '@/components/x/date-picker';
import { XInput } from '@/components/x/input';
import { XSaveBar } from '@/components/x/save-bar';

const props = defineProps<{ project: { id: number; name: string; due: string } }>();
const form = useForm({ name: props.project.name, due: props.project.due });

const save = () => form.put(`/projects/${props.project.id}`);
</script>

<template>
    <form class="flex flex-col gap-5 pb-24" @submit.prevent="save">
        <XInput v-model="form.name" label="Name" :error="form.errors.name" />
        <XDatePicker v-model="form.due" label="Due date" :error="form.errors.due" />

        <XSaveBar :dirty="form.isDirty" :saving="form.processing" @save="save" @discard="form.reset()" />
    </form>
</template>
```

| Prop | Purpose | Default |
| --- | --- | --- |
| `dirty` | There are changes to save. The bar shows while it is true, such as Inertia's `form.isDirty` | |
| `saving` | The save is running. Save shows a loader and Discard waits | `false` |
| `disabled` | Save cannot run yet, such as while a field has an error | `false` |
| `title` | The first words on the bar | `Unsaved changes` |
| `description` | What changed, or what stops the save. The `description` slot takes links too | |
| `save-text`, `discard-text` | The two buttons | `Save changes`, `Discard` |
| `saved-text` | Shown for a moment after a save. Empty to close at once | `Changes saved` |
| `position` | `sticky` floats at the bottom of the form it ends. `fixed` floats at the bottom of the window. `inline` is a plain row | `sticky` |
| `shortcut` | ⌘S or Ctrl+S saves while there are changes | `true` |
| `guard` | The browser asks before the page closes or reloads while there are changes | `true` |

`save` fires on Save and on ⌘S, and `discard` on Discard. The bar does not keep the changes: send them on `save` and put the old values back on `discard`. When the changes go while a save is running, the bar says "Changes saved" for a moment before it leaves. A reset just closes it.

Put the bar last in the form. It sits at the bottom of the window while the form goes on below, and stops at the form's end, so leave some room there, such as `pb-24`. Set `position`, `shortcut` and `guard` for every save bar with `saveBar` in `config.ts`.

[useXForm](/components/form) has `isDirty` without Inertia too. The `actions` slot adds buttons before Discard, such as Preview.

## Errors stop the save

Pass `disabled` while a field is wrong, and say why in `description`. ⌘S then shakes the bar instead of saving.

```vue
<script setup lang="ts">
import { computed } from 'vue';
import { z } from 'zod';
import { XDatePicker } from '@/components/x/date-picker';
import { useXForm } from '@/components/x/form';
import { XSaveBar } from '@/components/x/save-bar';

const schema = z.object({ start: z.string(), due: z.string() });
const form = useXForm(schema, { start: '2027-01-05', due: '2027-02-12' });
const late = computed(() => form.due < form.start);

const save = () => form.submit(() => new Promise((resolve) => setTimeout(resolve, 800)));
</script>

<template>
    <form class="grid w-full max-w-md gap-5 sm:grid-cols-2" @submit.prevent="save">
        <XDatePicker v-model="form.start" label="Start date" />
        <XDatePicker v-model="form.due" label="Due date" :error="late ? 'The due date must be after the start date.' : undefined" />

        <XSaveBar
            :dirty="form.isDirty"
            :saving="form.processing"
            :disabled="late"
            :description="late ? 'Fix 1 error to save.' : 'The dates changed.'"
            class="mt-32 sm:col-span-2"
            @save="save"
            @discard="form.reset()"
        />
    </form>
</template>
```

## Leaving with changes

`guard` covers closing the tab and reloading. A link inside the app is up to you, because the bar does not know your router. With Inertia, stop the visit and call `nudge()`, which shakes the bar and lights its dot:

```vue
<script setup lang="ts">
import { router, useForm } from '@inertiajs/vue3';
import { onBeforeUnmount, useTemplateRef } from 'vue';
import { XSaveBar } from '@/components/x/save-bar';

const form = useForm({ name: 'Brand refresh' });
const bar = useTemplateRef('bar');

// Only page visits: saving is a visit too, and prefetching should go on quietly.
const stop = router.on('before', (event) => {
    const { method, prefetch } = event.detail.visit;
    if (!form.isDirty || method !== 'get' || prefetch) return;

    bar.value?.nudge();
    return false;
});

onBeforeUnmount(stop);
</script>

<template>
    <XSaveBar ref="bar" :dirty="form.isDirty" :saving="form.processing" @save="form.put('/projects/1')" @discard="form.reset()" />
</template>
```

To let people leave anyway, ask with [useXConfirm](/components/confirm) in place of `nudge()`, and call `router.visit(event.detail.visit.url)` with `form.reset()` when they agree.

## In a footer

`inline` drops the floating bar for a plain row, for a footer that is already there, such as a card's or a dialog's. The `idle` slot fills the row while there is nothing to save.

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XCheckbox } from '@/components/x/checkbox';
import { XSaveBar } from '@/components/x/save-bar';

const saved = ref({ comments: true, mentions: true, summary: false });
const emails = reactive({ ...saved.value });
const saving = ref(false);

const dirty = () => JSON.stringify(emails) !== JSON.stringify(saved.value);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    saved.value = { ...emails };
    saving.value = false;
}
</script>

<template>
    <XCard title="Emails" description="What we send you, apart from security notices." class="w-full max-w-md">
        <div class="flex flex-col gap-3">
            <XCheckbox v-model="emails.comments" label="Comments on my projects" />
            <XCheckbox v-model="emails.mentions" label="When someone mentions me" />
            <XCheckbox v-model="emails.summary" label="A summary every morning" />
        </div>
        <template #footer>
            <XSaveBar position="inline" :dirty="dirty()" :saving="saving" :shortcut="false" save-text="Save" @save="save" @discard="Object.assign(emails, saved)">
                <template #idle>Saved to your account</template>
            </XSaveBar>
        </template>
    </XCard>
</template>
```

## Accessibility

The bar is a region named by `title`, so screen reader users can jump to it. When it appears they hear "Unsaved changes", and "Changes saved" after a save. Focus is never moved there. If Save had focus when the bar goes, focus goes back to the field that was last changed. Save is a real disabled button while `disabled`, so the reason belongs in `description`.

## Motion

The bar rises into place with the first change and sinks away after a save. `nudge()` shakes it and lights its dot. With the `motion` setting at `none`, or when the visitor asks for reduced motion, it appears and goes at once, and `nudge()` only lights the dot. See [Project settings](/docs/settings#motion).
