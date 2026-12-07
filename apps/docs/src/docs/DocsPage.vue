<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { XLink } from '@/components/x/link';
import { menu } from '../site/catalog';

const props = defineProps<{ title: string; trail: { title: string; href: string }[]; /** Headings to list, by their id. */ contents: { text: string; id: string }[] }>();

const pages = menu.flatMap((group) => group.pages);
// The page's own address, read once, so it does not change while the next page is opening.
const index = pages.findIndex((page) => page.href === useRoute().path.replace(/(.)\/$/, '$1'));
const previous = pages[index - 1];
const next = computed(() => (index < 0 ? undefined : pages[index + 1]));
const active = ref(props.contents[0]?.id);

/** The last heading that has reached the top part of the window. */
function follow(): void {
    const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const passed = props.contents.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < (atEnd ? window.innerHeight : 160));

    active.value = (passed.at(-1) ?? props.contents[0])?.id;
}

onMounted(() => {
    follow();
    window.addEventListener('scroll', follow, { passive: true });
});

onBeforeUnmount(() => window.removeEventListener('scroll', follow));
</script>

<!-- Title, content and "On this page", in the layout every docs page shares. -->
<template>
    <div class="flex min-w-0 flex-1 items-start gap-14">
        <article class="flex min-w-0 flex-1 flex-col gap-5 pt-10 pb-22">
            <nav aria-label="Breadcrumb" class="flex gap-1.5 text-sm text-muted-foreground">
                <template v-for="(page, position) in trail" :key="page.href"><span v-if="position" aria-hidden="true">/</span><XLink :href="page.href" :class="['rounded-sm transition-colors hover:text-foreground', focusClass]">{{ page.title }}</XLink></template>
            </nav>
            <h1 class="text-[2.75rem] leading-[1.15] font-semibold tracking-[-0.04em]">{{ title }}</h1>
            <p class="text-lg leading-[1.55] text-pretty text-muted-foreground"><slot name="intro" /></p>
            <slot />
            <nav aria-label="More pages" class="mt-6 flex justify-between gap-3">
                <XButton v-if="previous" as-child severity="secondary"><RouterLink rel="prev" :to="previous.href">{{ previous.title }}</RouterLink></XButton>
                <XButton v-if="next" as-child severity="secondary" class="ms-auto"><RouterLink rel="next" :to="next.href">{{ next.title }}</RouterLink></XButton>
            </nav>
        </article>
        <nav aria-label="On this page" class="sticky top-0 hidden max-h-dvh w-45 shrink-0 flex-col gap-3 overflow-y-auto py-10 text-sm xl:flex">
            <p class="font-semibold">On this page</p>
            <a v-for="item in contents" :key="item.id" :href="`#${item.id}`" :aria-current="active === item.id ? 'location' : undefined" :class="['rounded-sm text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground', focusClass]">{{ item.text }}</a>
        </nav>
    </div>
</template>
