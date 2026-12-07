# XAppLogo

The project's logo, in its light or dark version. Set the files once in `config.ts`:

```ts
app: {
    name: 'Acme',
    logo: { lightMode: '/images/logo.svg', darkMode: '/images/logo-white.svg' },
},
```

```vue
<script setup lang="ts">
import { XAppLogo } from '@/components/x/app-logo';
</script>

<template>
    <XAppLogo href="/" :height="28" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `height` | Pixels. Default 32 |
| `href` | Makes it a link |
| `surface` | `auto` follows the mode. Use `dark` on a surface that is always dark |

Until there is a file, it writes the name.
