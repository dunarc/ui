# XSlider

Lets people pick a number or a range by dragging. It works best when a rough value is good enough. For an exact number use XNumberField, and for money XMoneyInput.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XSlider } from '@/components/x/slider';

const volume = ref(60);
</script>

<template>
    <XSlider v-model="volume" label="Volume" />
</template>
```

## Range

Pass an array to `v-model` to get one handle per number. Use `min-gap` to keep the handles a set distance apart.

```html
<XSlider v-model="guests" label="Guests" :step="5" :min-gap="10" />
```

## Multiple handles

An array can hold more than two numbers.

```html
<XSlider v-model="levels" label="Bronze, silver and gold" />
```

## Format

Show the value as a price, a percentage or anything else. `format` accepts `Intl.NumberFormat` options or a function that returns the text.

```html
<div class="flex w-full max-w-sm flex-col gap-6">
    <XSlider
        v-model="price"
        label="Price"
        :max="1000"
        :step="10"
        :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
    />
    <XSlider
        v-model="discount"
        label="Discount"
        :max="1"
        :step="0.05"
        :format="{ style: 'percent' }"
    />
    <XSlider
        v-model="radius"
        label="Corners"
        :max="28"
        :format="(value) => `${value}px`"
    />
</div>
```

## Vertical

Vertical sliders are 10rem tall. Use `class` to change the height.

```html
<div class="flex gap-10">
    <XSlider
        v-model="bass"
        orientation="vertical"
        :show-value="false"
        aria-label="Bass"
    />
    <XSlider
        v-model="middle"
        orientation="vertical"
        :show-value="false"
        aria-label="Middle"
    />
    <XSlider
        v-model="treble"
        orientation="vertical"
        :show-value="false"
        aria-label="Treble"
    />
</div>
```

## Commit event

`v-model` updates on every move, which is too often for a request to the server. Listen to `@commit` instead. It fires once, when the handle is released or a key is pressed.

```html
<div class="flex w-full max-w-sm flex-col gap-3">
    <XSlider
        v-model="distance"
        label="Distance"
        :format="(value) => `${value} km`"
        @commit="searched = $event"
    />
    <p role="status" class="text-sm text-muted-foreground">
        Shops within {{ searched }} km
    </p>
</div>
```

## Disabled

The value stays readable, but can't be changed.

```html
<XSlider
    disabled
    label="Storage"
    :model-value="40"
    hint="Upgrade to change this"
/>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | A number, or an array with one number for each handle | Required |
| `min`, `max` | Where it starts and ends | `0`, `100` |
| `step` | The size of each move | `1` |
| `min-gap` | Smallest distance between two handles | `0` |
| `orientation` | `horizontal` or `vertical` | `horizontal` |
| `show-value` | Writes the value opposite the label | `true` |
| `format` | `Intl.NumberFormat` options, or a function that returns the text | |
| `@commit` | The handle was let go. Receives the value | |
| `name` | Adds hidden inputs for native forms | |
| `label`, `hint`, `error`, `disabled`, `id` | As on XInput. `error` replaces `hint` | |

## Keyboard

| Key | What it does |
| --- | --- |
| `Tab` | Moves to the next handle |
| `Right`, `Up` | One step up |
| `Left`, `Down` | One step down |
| `Page Up`, `Page Down` | Ten steps. `Shift` with an arrow does the same |
| `Home`, `End` | First and last value |

## Accessibility

Every slider needs a name. Use `label` when there is room for one, and `aria-label` when there isn't:

```html
<XSlider v-model="volume" label="Volume" />
<XSlider v-model="volume" aria-label="Volume" :show-value="false" />
```

Screen readers announce the value the way you format it, so "$250" is read as a price and not as a plain number.
