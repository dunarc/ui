# Lucide icons

Puts Lucide icons inside every component, in place of DunarcUI's own icons. It adds a map with one Lucide icon for each meaning the components use, and installs `@lucide/vue`.

```bash
npx dunarc add icons-lucide
```

Then point the project's icons at it in `config.ts`:

```ts
import { lucide } from '@/components/x/icons-lucide';

export const xConfig = defineXConfig({
    icons: {
        set: lucide,
        strokeWidth: 2,
    },
});
```

The map is yours to edit. Change a line in `icons-lucide/lucide.ts` to draw another Lucide icon for that meaning, or replace a single meaning in `config.ts`, which wins over the set:

```ts
import { X } from '@lucide/vue';

icons: {
    set: lucide,
    close: X,
},
```

Lucide icons have no duotone style, so `style: 'duotone'` changes nothing while this set is in use.
