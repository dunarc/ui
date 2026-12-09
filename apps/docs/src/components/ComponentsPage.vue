<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { focusClass } from '@/components/x/lib/control';
import { categories, components, sections } from '../site/catalog';
import { usePageHead } from '../site/head';
import { lazyPart } from '../site/lazy';
import { SITE } from '../site/links';

// The pictures are only to look at, so each group wakes up when the visitor gets there.
const pictures = {
    overlays: lazyPart('overlays', () => import('./tiles/TilesOverlays.vue')),
    'form-fields': lazyPart('form-fields', () => import('./tiles/TilesForms.vue')),
    navigation: lazyPart('navigation', () => import('./tiles/TilesNavigation.vue')),
    'data-display': lazyPart('data-display', () => import('./tiles/TilesData.vue')),
    'feedback-and-status': lazyPart('feedback-and-status', () => import('./tiles/TilesFeedback.vue')),
    ai: lazyPart('ai', () => import('./tiles/TilesAI.vue')),
    'ai-elements': lazyPart('ai-elements', () => import('./tiles/TilesChat.vue')),
    'layout-and-type': lazyPart('layout-and-type', () => import('./tiles/TilesLayout.vue')),
} as Record<string, ReturnType<typeof lazyPart>>;

const route = useRoute();
const group = ref('');
const filters = [{ id: '', title: 'All', count: components.length }, ...categories];

// A link to a group, such as the ones in the menu, needs every group on the page.
watch(() => route.fullPath, () => (group.value = ''), { flush: 'sync' });

usePageHead({
    title: 'Vue components',
    description: `All ${components.length} DunarcUI components: form fields, tables, charts, overlays, navigation and more. Free, and the code is yours.`,
    path: '/components',
    trail: [],
    schema: [{ '@type': 'ItemList', name: 'DunarcUI components', itemListElement: components.map((component, index) => ({ '@type': 'ListItem', position: index + 1, name: component.title, url: `${SITE}${component.href}` })) }],
});
</script>

<template>
    <div class="container-page flex flex-col gap-11 pt-16 pb-24">
        <div class="flex flex-col gap-3.5">
            <h1 class="text-[3.25rem] leading-[1.15] font-semibold tracking-[-0.045em]">Components</h1>
            <p class="text-lg text-muted-foreground">{{ components.length }} pieces for dashboards, forms and client sites.</p>
        </div>

        <div role="group" aria-label="Show" class="flex flex-wrap gap-2">
            <button
                v-for="filter in filters"
                :key="filter.id"
                type="button"
                :aria-pressed="group === filter.id"
                :class="['min-h-11 rounded-pill border border-border px-4.5 text-sm font-medium transition-colors hover:border-border-strong aria-pressed:bg-foreground aria-pressed:text-background', focusClass]"
                @click="group = filter.id"
            >
                {{ filter.title }} {{ filter.count }}
            </button>
        </div>

        <section v-for="section in sections" v-show="!group || group === section.id" :id="section.id" :key="section.id" :aria-labelledby="`${section.id}-title`" class="flex scroll-mt-6 flex-col gap-4.5">
            <h2 :id="`${section.id}-title`" class="text-[1.375rem] font-semibold tracking-tight">{{ section.title }}</h2>
            <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16.875rem),1fr))] gap-3.5">
                <li v-for="component in section.components" :key="component.name" class="flex">
                    <RouterLink :to="component.href" :class="['flex min-w-0 flex-1 flex-col overflow-hidden rounded-[1.375rem] border border-border bg-card transition-colors hover:border-border-strong', focusClass]">
                        <span class="flex h-41 items-center justify-center overflow-hidden bg-background/60 text-sm select-none" inert><component :is="pictures[section.id]" :name="component.name" /></span>
                        <span class="border-t border-border px-4.5 py-3.75 text-[0.9375rem] font-medium">{{ component.title }}</span>
                    </RouterLink>
                </li>
            </ul>
        </section>
    </div>
</template>
