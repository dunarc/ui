<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { XButton } from '@/components/x/button';
import { useXTour, XTour } from '@/components/x/tour';
import DocsMenu from './DocsMenu.vue';
import { docsTour } from './tour';

const side = useTemplateRef<HTMLElement>('side');
const router = useRouter();
const { start } = useXTour();

/** Shows the current page in the menu, without moving the page itself. */
onMounted(() => {
    const link = side.value!.querySelector<HTMLElement>('[aria-current]');
    const top = link ? link.getBoundingClientRect().top - side.value!.getBoundingClientRect().top : 0;

    if (top > side.value!.clientHeight - 80) {
        side.value!.scrollTop = top - side.value!.clientHeight / 2;
    }
});
</script>

<!-- The side menu stays while the pages inside change, so it keeps its scroll position. "items-start" lets a page grow when its code is expanded. -->
<template>
    <div class="container-page flex items-start gap-10 xl:gap-14">
        <nav
            ref="side"
            aria-label="Docs"
            class="sticky top-0 hidden h-dvh w-56 shrink-0 overflow-y-auto overscroll-contain py-9 [scrollbar-width:none] mask-[linear-gradient(to_bottom,transparent,#000_1.75rem,#000_calc(100%-3.5rem),transparent)] md:block"
        >
            <DocsMenu />
        </nav>
        <RouterView />
        <!-- Here, so the tour on the Tour page carries on to the Popover page and back. -->
        <XTour id="docs" :steps="docsTour" :navigate="router.push">
            <template #step-goodbye="{ step }">
                <h2 class="pe-8 text-[0.9375rem]/snug font-semibold">{{ step.title }}</h2>
                <p class="mt-1 text-muted-foreground">{{ step.text }}</p>
                <XButton size="xs" severity="secondary" class="mt-3" @click="start('docs')">Replay</XButton>
            </template>
        </XTour>
    </div>
</template>
