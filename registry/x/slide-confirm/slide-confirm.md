# XSlideConfirm

A handle to slide across before something important, such as a payment, a delete or a delivery. It is hard to do by accident, which suits phones.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XSlideConfirm } from '@/components/x/slide-confirm';

const paying = ref(false);

function pay() {
    paying.value = true;
    setTimeout(() => (paying.value = false), 1500);
}
</script>

<template>
    <XSlideConfirm label="Slide to pay ₦48,500" :labels="{ loading: 'Paying', done: 'Paid' }" :loading="paying" @confirm="pay" />
</template>
```

Say what will happen in the `label`. `@confirm` runs when the handle is let go at the very end. Anywhere before that, it springs back to the start. Set `loading` while your app works, and it says Done afterwards.

## When it fails

Set `error` and the handle goes back, so people can try again. Clear it when they do.

```html
<XSlideConfirm label="Slide to pay ₦48,500" :labels="{ loading: 'Paying', done: 'Paid' }" :loading="paying" :error="error" @confirm="pay" />
```

`v-model` is true while the handle is at the end. Set it to `false` to start again yourself.

## Colors

`danger` is for things that can't be undone, and `success` for finishing or accepting something.

```html
<XSlideConfirm severity="danger" label="Slide to delete" />
<XSlideConfirm severity="success" label="Slide to accept the order" />
```

## Sizes

`sm` is 44 pixels high, `md` is 52 and `lg` is 60. It is as wide as the space it is in.

```html
<XSlideConfirm size="sm" label="Slide to unlock" />
<XSlideConfirm size="lg" label="Slide to start the ride" />
```

For a question that needs more words or a reason, use [Confirm](/components/confirm).

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `label` | What will happen | `Slide to confirm` |
| `severity` | `primary`, `success` or `danger` | `primary` |
| `size` | `sm`, `md` or `lg` | `md` |
| `loading` | Waits at the end | `false` |
| `error` | Sends the handle back, and shows this under it | |
| `disabled` | | `false` |
| `labels` | `{ again, loading, done, retry }` | |
| `v-model` | The handle is at the end | `false` |
| `@confirm` | It was confirmed | |

Set the defaults for the whole app with `slideConfirm` in your [project settings](/docs/settings).

## Accessibility

Sliding is not the only way. Press Enter, Space or tap the handle, and it asks “Press again to confirm”. The second press confirms. It forgets the first one after five seconds, on Escape, or when the keyboard moves on, and a double click is too quick to count. Screen readers hear the question, the wait and the result.
