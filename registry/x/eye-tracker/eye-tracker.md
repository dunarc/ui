# XEyeTracker

A small character whose eyes follow the pointer. On a sign-in page it reads along as people type, and shuts its eyes for the password.

```vue
<script setup lang="ts">
import { XEyeTracker } from '@/components/x/eye-tracker';
</script>

<template>
    <XEyeTracker />
</template>
```

It finds the fields by itself. Put one or more anywhere on the page, such as above the form. In a text field the eyes follow the words, in a password they shut, and when someone presses Show one eye opens. Turn that off with `:fields="false"`, and the pointer with `:follow="false"`.

Its size comes from `class`, such as `w-16`.

## Moods

Set `mood` yourself for the moments only your app knows about, such as `happy` after a sign-in and `sad` when the password is wrong. Clear it, and the eyes look after themselves again:

```html
<XEyeTracker :mood="mood" />
```

## Shapes and colors

It takes the main color of your theme, or any other:

```html
<XEyeTracker class="w-18" />
<XEyeTracker shape="circle" color="#6b2a6e" eye-color="#fff" class="w-18" />
<XEyeTracker shape="flower" color="#f2b53a" eye-color="#0d0d0d" class="w-18" />
<XEyeTracker shape="arch" color="#2f6fd6" eye-color="#fff" class="w-18" />
<XEyeTracker shape="drop" color="#157f3c" eye-color="#fff" class="w-18" />
```

For a body of your own, pass an SVG path in a box of 100 by 100 as `path`.

## Only the eyes

With `shape="none"` there is no body, and the eyes take the color of the text around them:

```html
<XButton size="lg" shape="pill">
    <XEyeTracker shape="none" class="w-10" />
    Say hello
</XButton>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `shape` | `square`, `circle`, `flower`, `arch`, `drop` or `none` | `square` |
| `path` | Your own body, as an SVG path | |
| `color` | The body | The main color of your theme |
| `eye-color` | The eyes | |
| `mood` | `open`, `shut`, `peek`, `happy` or `sad` | It decides by itself |
| `follow` | The eyes follow the pointer | `true` |
| `fields` | It watches the fields on the page | `true` |
| `label` | Describes it for screen readers | |

Set the defaults for the whole app with `eyeTracker` in your [project settings](/docs/settings).

## Accessibility

It is decoration, so screen readers skip it unless you give it a `label`. It never reads what is typed, only where the typing has got to, and nothing leaves the page.

## Motion

With `motion: 'none'`, or when the visitor asks for reduced motion, it doesn't follow the pointer, blink, hop or shake. Its eyes still shut for a password.
