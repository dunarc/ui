# XButton

Every clickable action. Use a link for navigation, styled with `as-child`.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <XButton type="submit" :loading="saving">Save changes</XButton>
    <XButton severity="neutral" scheme="ghost">Cancel</XButton>
    <XButton severity="danger" scheme="outline">Delete</XButton>
    <XButton as-child><Link href="/reviews">View reviews</Link></XButton>
    <XButton icon scheme="ghost" severity="neutral" aria-label="Search"><Search class="size-5" :stroke-width="1.5" /></XButton>
</template>
```

Other attributes, such as `form`, `name` and `aria-label`, go to the `<button>`, and so do listeners.

## Styles

Two props set the look. `severity` says what kind of action it is: `primary` for the main one, `secondary` for supporting actions, `danger` for something that destroys data and `neutral` for quiet ones like Cancel. `scheme` sets how loud it is: `solid`, `outline`, `ghost` or `link`.

```html
<XButton>Save</XButton>
<XButton scheme="outline">Save</XButton>
<XButton scheme="ghost">Save</XButton>
<XButton scheme="link">Save</XButton>
```

The other severities take the same four schemes, as the table shows: `<XButton severity="danger" scheme="outline">` is a red outline.

Stick to one solid `primary` button per page or dialog, so the main action stands out. A row of actions usually reads best as one solid button with the others in `outline` or `ghost`.

```html
<XButton severity="neutral" scheme="ghost">Cancel</XButton>
<XButton>Save changes</XButton>
```

## States

Hover, keyboard focus and pressed come for free. Focus draws a crisp outline around the button, which shows on every colour, and a pressed button shrinks a little. `disabled` fades the button and takes it out of the Tab order. `loading` swaps the text for a loader and ignores clicks, but the button stays the same width and keeps its name for screen readers.

```html
<XButton disabled>Save</XButton>
<XButton loading>Save</XButton>
```

Prefer `loading` to `disabled` while a request runs, so it's clear something is happening. If a button is disabled because something is missing, say what near the button, because a disabled button can't explain itself.

## Sizes

`size` is `xs`, `sm`, `md` or `lg`. They follow the control height in your [theme](/docs/themes), so a button lines up with an input of the same size. Use `sm` and `xs` inside tables, toolbars and cards, and `lg` for the one big action on a sign-in or checkout page.

```html
<XButton size="xs">Save</XButton>
<XButton size="sm">Save</XButton>
<XButton>Save</XButton>
<XButton size="lg">Save</XButton>
```

## Loaders

The loader comes from your project settings, so every button in the app spins the same way. `loader` changes it for one button.

```html
<XButton loading loader="ring">Save</XButton>
<XButton loading loader="dots">Save</XButton>
<XButton loading loader="bars">Save</XButton>
<XButton loading loader="spokes">Save</XButton>
<XButton loading loader="pulse">Save</XButton>
<XButton loading loader="bounce">Save</XButton>
```

To change it everywhere, set `components.loader.variant` in `components/x/config.ts`, as the [Loaders](/components/loaders) page shows.

## With icons

Put an icon in the `leading` or `trailing` slot and the gap between it and the text follows the size. A leading icon helps people spot an action, such as a plus for New invoice. A trailing chevron says the button opens a menu.

```html
<XButton>
    <template #leading><Plus class="size-4" :stroke-width="1.5" /></template>
    New invoice
</XButton>
<XButton scheme="outline" severity="secondary">
    Export
    <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
</XButton>
```

## Icon buttons and pills

`icon` makes the button square for a single icon. It has no text, so give it an `aria-label`, or screen readers will only say "button". `shape="pill"` rounds the ends, which suits a follow button or a floating add button.

```html
<XButton icon scheme="outline" severity="secondary" aria-label="Edit"><Pencil class="size-5" :stroke-width="1.5" /></XButton>
<XButton icon scheme="ghost" severity="neutral" aria-label="Delete"><Trash class="size-5" :stroke-width="1.5" /></XButton>
<XButton icon shape="pill" aria-label="Add"><Plus class="size-5" :stroke-width="1.5" /></XButton>
<XButton shape="pill">Follow</XButton>
```

## Success state

`success` turns the button green with a tick for a moment after the action worked, so people don't need a separate message. The text is "Saved" unless you set `success-text`, and screen readers hear it too. The button keeps its width, so nothing around it moves.

```html
<XButton :loading="form.processing" :success="form.recentlySuccessful" @click="save">Save changes</XButton>
```

With Inertia, `form.recentlySuccessful` is true for two seconds after a successful save, which is the right length. Without it, set your own flag and clear it with a timer. Use the success state for quick actions that stay on the page. After a form that moves somewhere else, the new page is the confirmation.

## In a form

Buttons have `type="button"` by default, so they never submit a form by accident. Set `type="submit"` on the one that should, and Enter in any field of the form presses it.

```html
<XButton type="submit" :loading="form.processing">Save changes</XButton>
```

There's no need to change the text to "Loading…". The loader takes its place, and the button keeps its width.

## Full width and links

`block` stretches the button across its container, which suits phones and narrow cards. For navigation, use a link styled as a button with `as-child`. The element inside takes on the look. Pass exactly one element, and put any icon inside it, because the loader and the `leading` and `trailing` slots aren't available here.

```html
<XButton block>Continue</XButton>
<XButton as-child block scheme="outline" severity="secondary">
    <a href="/pricing">View pricing <ArrowUpRight class="size-4" :stroke-width="1.5" /></a>
</XButton>
```

With Inertia, put its `Link` inside instead of the `<a>`. A disabled link gets `aria-disabled` and leaves the Tab order, because links have no `disabled` attribute.

## Text and icon at opposite ends

Make the button full width and let the text take up the free space:

```html
<XButton block severity="secondary">
    <span class="min-w-0 flex-1 truncate text-left">Choose a customer</span>
    <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
</XButton>
```

## Props

| Prop | Values | Default |
| --- | --- | --- |
| `severity` | `primary` main action, `secondary` supporting, `danger` destructive, `neutral` cancel or quiet | `primary` |
| `scheme` | `solid`, `outline`, `ghost`, `link` | `solid` |
| `size` | `xs`, `sm`, `md`, `lg`. All follow the theme's control height | `md` |
| `shape` | `default`, `pill` | `default` |
| `icon` | Square, for one icon. Needs `aria-label` | `false` |
| `block` | Full width | `false` |
| `loading` | Shows the loader and blocks clicks | `false` |
| `loader` | `dots`, `ring`, `spokes`, `bars`, `pulse`, `bounce` | project setting |
| `success` | Green with a tick, to confirm the action worked | |
| `success-text` | What the button says while `success` is on | `Saved` |
| `disabled` | Faded and out of the Tab order | `false` |
| `type` | `button`, `submit`, `reset` | `button` |
| `as-child` | Styles the one element inside, such as a link | `false` |
| `class` | Added to the button, and wins over the built-in classes | |

## Slots

| Slot | What goes in it |
| --- | --- |
| default | The text |
| `leading` | An icon before the text |
| `trailing` | An icon after the text |

## Motion

Pressing a button makes it a little smaller, and it springs back when you let go. Link buttons stay still. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one button still, put it inside an element with `data-motion="none"`.

```html
<div data-motion="none">
    <XButton>Save</XButton>
</div>
```

## Accessibility

It's a real `<button>`, so Enter and Space press it and it works in forms without extra code. Focus shows as an outline that keeps its contrast on every colour. While loading, the button is marked busy and keeps its name, so a screen reader still says "Save changes, busy". The success text is announced through a status message, and the pressed shrink is turned off for people who ask for less motion. An icon button needs an `aria-label`, because the icon has no name of its own.
