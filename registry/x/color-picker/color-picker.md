# XColorPicker

Lets people choose a color, from a popover or directly on the page.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const brand = ref('#0f766e');
</script>

<template>
    <XColorPicker v-model="brand" label="Brand color" />
</template>
```

## Inline

Add `inline` to show the picker on the page instead of in a popover. Changes apply immediately, so there are no Cancel and Use buttons.

```html
<XColorPicker v-model="brand" inline label="Brand color" />
```

## Live preview

`v-model` updates while you drag, so you can preview the color anywhere on the page. This works in the popover too, and pressing Cancel or Escape brings the old color back.

```html
<div class="flex flex-wrap items-center justify-center gap-6">
    <XColorPicker
        v-model="accent"
        inline
        aria-label="Accent color"
        :swatches="[]"
    />
    <div class="w-44 overflow-hidden rounded-card border">
        <div class="h-24" :style="{ background: accent }" />
        <p class="p-3 text-sm">Your booking page</p>
    </div>
</div>
```

## Opacity

Set `alpha` to add an opacity slider. The value then has two extra digits, such as `#2563eb80`. This one is also `clearable`.

```html
<div class="w-64">
    <XColorPicker v-model="overlay" label="Photo overlay" alpha clearable />
</div>
```

## Swatches

Replace the default swatches with your own. Plain hex values work, but a `label` tells screen reader users what each color is. Pass an empty array to hide them.

```html
<XColorPicker
    v-model="label"
    inline
    label="Label color"
    :swatches="[
        { value: '#b91c1c', label: 'Urgent' },
        { value: '#b45309', label: 'Waiting' },
        { value: '#15803d', label: 'Done' },
    ]"
/>
```

## Custom trigger

Use the `trigger` slot to open the picker from your own button.

```html
<XColorPicker v-model="brand" label="Brand color">
    <template #trigger>
        <XButton severity="secondary">
            <span class="size-4 rounded-full" :style="{ background: brand }" />
            Change color
        </XButton>
    </template>
</XColorPicker>
```

## Color formats

People can type or paste a color as hex, `rgb()` or `hsl()`. Whatever they enter, `v-model` always gives you lowercase hex:

```ts
// Typed: rgb(15, 118, 110)
brand.value; // '#0f766e'
```

## Validation

Check the value with Zod in the browser:

```ts
const schema = z.object({
    brand_color: z.string().regex(/^#[\da-f]{6}$/, 'Pick a color.'),
});
```

And again on the server. Laravel has a rule for it:

```php
'brand_color' => ['required', 'hex_color'],
```

## Eyedropper

In Chrome and Edge there is also an eyedropper, which picks a color from anywhere on the screen. Safari and Firefox don't support it yet, so the button is hidden there.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | Lowercase hex, such as `#0f766e`, or `#0f766e80` when see-through. Empty is `''` | `''` |
| `inline` | Shows the picker on the page | `false` |
| `alpha` | Adds an opacity slider | `false` |
| `swatches` | Quick choices. `[]` hides them | 8 colors |
| `clearable` | Adds a clear button | `false` |
| `placeholder` | Text while empty | `Pick a color` |
| `name` | Adds a hidden input for native forms | |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |

## Slots

| Slot | Purpose |
| --- | --- |
| `trigger` | Your own button in place of the field |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves between the color area, the sliders, the text field and the quick colors |
| Arrow keys | Move in the color area, or along a slider |
| `Enter` in the text field | Uses the color you typed |
| `Escape` | Closes the popover and puts the old color back |
