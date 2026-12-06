# XThemeToggle

Light, dark, or the same as the device.

```vue
<script setup lang="ts">
import { XThemeToggle } from '@/components/x/theme-toggle';
</script>

<template>
    <XThemeToggle />
</template>
```

| Prop | Purpose |
| --- | --- |
| `block` | Full width |

`useTheme()` gives `preference` and `setPreference('dark')` for your own control. The choice is saved as `appearance`, the name Laravel's starter kits use. Without a starter kit, add this to the page `<head>` so dark mode does not flash white:

```html
<script>
    const mode = localStorage.getItem('appearance');
    document.documentElement.classList.toggle('dark', mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
</script>
```
