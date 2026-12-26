<script setup lang="ts">
import { AlignLeft, ArrowLeft, ArrowRight } from '@dunarc/icons';
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { useRoute } from 'vue-router';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { highlightClass, useXHighlight } from '@/components/x/lib/highlight';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { menu, type MenuGroup } from '../site/catalog';
import PageActions from './PageActions.vue';

const props = withDefaults(
    defineProps<{
        title: string;
        trail?: { title: string; href: string }[];
        /** Headings to list, by their id. Level 3 sits one step in. */
        contents: { text: string; id: string; level?: 3 }[];
        /** The menu this page is in, for the previous and next page. */
        groups?: MenuGroup[];
    }>(),
    { groups: () => menu },
);

const pages = props.groups.flatMap((group) => group.pages);
// The page's own address, read once, so it does not change while the next page is opening.
const path = useRoute().path.replace(/(.)\/$/, '$1');
const index = pages.findIndex((page) => page.href === path);
const previous = pages[index - 1];
const next = computed(() => (index < 0 ? undefined : pages[index + 1]));
const active = ref(props.contents[0]?.id);
const article = useTemplateRef<HTMLElement>('article');
const list = useTemplateRef<HTMLElement>('list');
const bar = useXHighlight(list, '[aria-current]');

/** A short bar on the line, beside the heading being read. It glides there as the page scrolls. */
const barStyle = computed(() => ({
    ...bar.style.value,
    width: '3px',
    height: `${Math.max(0, (bar.rect.value?.height ?? 0) - 14)}px`,
    translate: `-2px ${(bar.rect.value?.y ?? 0) + 7}px`,
}));

/** What the page scrolls in: the sheet it is in, or the window. */
let sheet: HTMLElement | null = null;

/** The last heading that has reached the top part of the window, or of the sheet. */
function follow(): void {
    const { scrollTop, clientHeight, scrollHeight } = sheet ?? document.documentElement;
    const atEnd = scrollTop > 0 && clientHeight + scrollTop >= scrollHeight - 2;
    const line = (sheet?.getBoundingClientRect().top ?? 0) + (atEnd ? clientHeight : 160);
    const passed = props.contents.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);

    active.value = (passed.at(-1) ?? props.contents[0])?.id;
}

onMounted(() => {
    sheet = article.value!.closest('[data-page-scroll]');
    follow();
    (sheet ?? window).addEventListener('scroll', follow, { passive: true });
});

onBeforeUnmount(() => (sheet ?? window).removeEventListener('scroll', follow));
</script>

<!-- Title, content and "On this page", in the layout every docs page shares. -->
<template>
    <div class="flex min-w-0 flex-1 items-start gap-14">
        <article ref="article" class="flex min-w-0 flex-1 flex-col gap-5 pt-10 pb-22">
            <nav v-if="trail" aria-label="Breadcrumb" class="flex gap-1.5 text-sm text-muted-foreground">
                <template v-for="(page, position) in trail" :key="page.href"><span v-if="position" aria-hidden="true">/</span><XLink :href="page.href" :class="['rounded-sm transition-colors hover:text-foreground', focusClass]">{{ page.title }}</XLink></template>
            </nav>
            <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                <h1 class="text-[2.75rem] leading-[1.15] font-semibold tracking-[-0.04em]">{{ title }}</h1>
                <PageActions :path="path" :previous="previous" :next="next" />
            </div>
            <p class="text-lg leading-[1.55] text-pretty text-muted-foreground"><slot name="intro" /></p>
            <slot name="below-intro" />
            <slot />
            <nav aria-label="More pages" class="mt-6 flex flex-wrap justify-between gap-3">
                <XButton v-if="previous" as-child size="sm" severity="secondary"><RouterLink rel="prev" :to="previous.href"><ArrowLeft class="size-4" :stroke-width="1.5" /><span class="sr-only">Previous page: </span>{{ previous.title }}</RouterLink></XButton>
                <XButton v-if="next" as-child size="sm" severity="secondary" class="ms-auto"><RouterLink rel="next" :to="next.href"><span class="sr-only">Next page: </span>{{ next.title }}<ArrowRight class="size-4" :stroke-width="1.5" /></RouterLink></XButton>
            </nav>
        </article>
        <nav aria-label="On this page" class="sticky top-0 hidden max-h-(--page-height,100dvh) w-52 shrink-0 flex-col gap-2 overflow-y-auto py-10 text-sm [scrollbar-width:none] xl:flex">
            <p class="flex items-center gap-2.5 text-[0.8125rem] font-medium text-muted-foreground">
                <span class="flex size-6 shrink-0 items-center justify-center rounded-[0.4375rem] bg-muted"><AlignLeft class="size-3.5" :stroke-width="1.5" aria-hidden="true" /></span>
                On this page
            </p>
            <div ref="list" class="relative isolate ms-3 flex flex-col border-s border-border ps-3">
                <span aria-hidden="true" :class="cn(highlightClass, 'z-1 rounded-full bg-foreground')" :style="barStyle" />
                <a
                    v-for="item in contents"
                    :key="item.id"
                    :href="`#${item.id}`"
                    :aria-current="active === item.id ? 'location' : undefined"
                    :class="cn('flex min-h-7.5 items-center rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground aria-[current]:font-medium aria-[current]:text-foreground', item.level === 3 && 'ps-5', focusClass, 'focus-visible:-outline-offset-2')"
                >
                    {{ item.text }}
                </a>
            </div>
        </nav>
    </div>
</template>
