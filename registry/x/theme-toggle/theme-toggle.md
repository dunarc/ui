# XThemeToggle

Light, dark, or the same as the device. The new colours spread across the page from the button.

```vue
<script setup lang="ts">
import { XThemeToggle } from '@/components/x/theme-toggle';
</script>

<template>
    <XThemeToggle />
</template>
```

Without a starter kit, add this to the page `<head>` so dark mode does not flash white:

```html
<script>
    const mode = localStorage.getItem('appearance');
    document.documentElement.classList.toggle('dark', mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
</script>
```

## One button

`variant="button"` is a single icon button for a header. It switches between light and dark, and the sun turns into the moon.

```html
<XThemeToggle variant="button" />
```

## Reveal

How the new colours arrive:

| Reveal | What it does |
| --- | --- |
| `circle` | Spreads in a circle from the button. The default |
| `slide` | Slides across from the left edge to the right |
| `fade` | Fades over the old colours |
| `none` | Switches at once |

```html
<XThemeToggle variant="button" reveal="slide" />
```

To use one reveal everywhere, set it in `config.ts`:

```ts
components: {
    themeToggle: { reveal: 'slide' },
},
```

It uses the browser's View Transitions. Browsers without them switch at once.

## Your own control

`useTheme()` gives `preference` and `setPreference('dark')`. The choice is saved as `appearance`, the name Laravel's starter kits use. To give your own control the same reveal, wrap the change in `revealTheme`:

```ts
import { revealTheme, useTheme } from '@/components/x/theme-toggle';

const { setPreference } = useTheme();

function useDark(event: MouseEvent): void {
    revealTheme(() => setPreference('dark'), event.currentTarget as Element, 'circle');
}
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `variant` | `segmented` for light, dark and device side by side, or `button` | `segmented` |
| `reveal` | `circle`, `slide`, `fade` or `none` | `circle` |
| `block` | Full width, with equal segments. Only for `segmented` | `false` |
| `class` | Classes for the toggle | |

## Accessibility

Each segment is a button with a name, such as "Dark mode", and `aria-pressed` on the one that is chosen. The single button is named after what it does next, such as "Use dark mode".

## Motion

The highlight glides to the chosen segment, and the reveal plays, with the timings of the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the colours switch at once. To keep one toggle still, put it inside an element with `data-motion="none"`.
