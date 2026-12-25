# Patterns

Components are easy to use one at a time. These pages show how a few of them fit together, and what goes wrong when they do.

## Text over a background

A background such as `XDotGrid` is a texture. On its own it is quiet, but text laid over it is harder to read than it looks. The dots show through between the letters, and a button with no fill lets them show through too. Three things keep it readable.

First, turn on `scrim`. It clears a soft area in the middle of the background, in the page's own colour, so the content sits on clean ground while the pattern still shows all around it:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="relative isolate flex min-h-96 items-center justify-center overflow-hidden px-2 py-12">
        <XDotGrid :gap="22" fade="center" scrim class="-z-1" />
        <XEmptyState title="Start your first project" description="Give it a name, a status and a due date.">
            <template #action>
                <div class="flex flex-wrap justify-center gap-2">
                    <XButton>New project</XButton>
                    <XButton severity="secondary" scheme="outline" class="bg-card">Import from CSV</XButton>
                </div>
            </template>
        </XEmptyState>
    </div>
</template>
```

The parent has `relative` and `isolate`, so the background stays behind the content and not behind the page. It also has `overflow-hidden`, so the pattern stops at the edge.

Second, give every button over a texture a fill. An outline button has none, so add `bg-card`, as in the example. A solid or secondary button needs nothing.

Third, keep `fade="center"` for patterns that should be strongest in the middle, and leave `scrim` on, or the strongest part of the pattern ends up right behind the text. Use `fade="top"` or `fade="bottom"` when the content sits at one end and the pattern belongs at the other.

The scrim is centred, so it suits content that is centred in its section, such as an empty state, a hero or a sign-up panel. For content pushed to one side, use `fade` to keep the pattern away from it.

## Check it by looking

Text over a background can't be checked from the code. The classes are correct, and the page can still be hard to read. Open the page, take a screenshot in light and in dark, and look at the smallest text over the pattern, such as the paragraph under a heading. If any dots touch the letters, the area behind the text is not clear enough.
