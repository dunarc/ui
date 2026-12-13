<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import DocsMenu from './DocsMenu.vue';

const side = useTemplateRef<HTMLElement>('side');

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
    </div>
</template>
