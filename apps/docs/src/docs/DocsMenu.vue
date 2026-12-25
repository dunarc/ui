<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { highlightClass, useXHighlight } from '@/components/x/lib/highlight';
import { cn } from '@/components/x/lib/utils';
import { menu, type MenuGroup } from '../site/catalog';

withDefaults(defineProps<{ groups?: MenuGroup[] }>(), { groups: () => menu });

const list = useTemplateRef<HTMLElement>('list');
const bar = useXHighlight(list, '[aria-current=page]');

/** A short bar on the group's line, beside the current page. It glides there when another page opens. */
const barStyle = computed(() => ({
    ...bar.style.value,
    width: '3px',
    height: `${Math.max(0, (bar.rect.value?.height ?? 0) - 14)}px`,
    translate: `11px ${(bar.rect.value?.y ?? 0) + 7}px`,
}));
</script>

<!-- The docs pages in their groups. Each group has its icon, and its pages hang off one line. -->
<template>
    <div ref="list" class="relative isolate flex flex-col gap-6">
        <span aria-hidden="true" :class="cn(highlightClass, 'z-1 rounded-full bg-foreground')" :style="barStyle" />
        <div v-for="group in groups" :key="group.title" class="flex flex-col gap-2">
            <p class="flex items-center gap-2.5 text-[0.8125rem] font-medium text-muted-foreground">
                <span class="flex size-6 shrink-0 items-center justify-center rounded-[0.4375rem] bg-muted"><component :is="group.icon" class="size-3.5" :stroke-width="1.5" aria-hidden="true" /></span>
                {{ group.title }}
            </p>
            <div class="ms-3 flex flex-col border-s border-border ps-3">
                <RouterLink
                    v-for="page in group.pages"
                    :key="page.href"
                    :to="page.href"
                    :class="cn('flex min-h-8 items-center rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground', focusClass, 'focus-visible:-outline-offset-2')"
                >
                    {{ page.title }}
                </RouterLink>
            </div>
        </div>
    </div>
</template>
