<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { menu } from '../site/catalog';

const side = useTemplateRef<HTMLElement>('side');

/** Shows the current page in the menu, without moving the page itself. */
onMounted(() => {
    const link = side.value!.querySelector<HTMLElement>('[aria-current]');

    if (link && link.offsetTop > side.value!.clientHeight - 80) {
        side.value!.scrollTop = link.offsetTop - side.value!.clientHeight / 2;
    }
});
</script>

<!-- The side menu stays while the pages inside change, so it keeps its scroll position. "items-start" lets a page grow when its code is expanded. -->
<template>
    <div class="container-page flex items-start gap-10 xl:gap-14">
        <nav ref="side" aria-label="Docs" class="sticky top-0 hidden h-dvh w-55 shrink-0 flex-col gap-6.5 overflow-y-auto overscroll-contain py-9 [scrollbar-width:none] md:flex">
            <div v-for="group in menu" :key="group.title" class="flex flex-col gap-0.5">
                <p class="px-3 pb-1.5 text-[0.8125rem] font-semibold">{{ group.title }}</p>
                <RouterLink
                    v-for="page in group.pages"
                    :key="page.href"
                    :to="page.href"
                    :class="cn('flex min-h-8.5 items-center rounded-[0.625rem] px-3 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground', focusClass, 'focus-visible:-outline-offset-2')"
                >
                    {{ page.title }}
                </RouterLink>
            </div>
        </nav>
        <RouterView />
    </div>
</template>
