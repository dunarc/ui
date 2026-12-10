<script setup lang="ts">
import { Close, Search, SearchX, Sliders } from '@dunarc/icons';
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { focusClass } from '@/components/x/lib/control';
import { XSelectButton } from '@/components/x/select-button';
import { XSlider } from '@/components/x/slider';
import { usePageHead } from '../site/head';
import { GITHUB, SITE } from '../site/links';
import NotFoundPage from '../site/NotFoundPage.vue';
import { formatCount, groups, iconHref, icons, look, matches, type IconInfo } from './data';
import IconGlyph from './IconGlyph.vue';
import IconSheet from './IconSheet.vue';
import IconSwatches from './IconSwatches.vue';
import { sizes, strokeRange, styles } from './options';

const route = useRoute();
const router = useRouter();

const group = computed(() => groups.find((item) => item.slug === route.params.group));
const missing = computed(() => Boolean(route.params.group) && !group.value);

const query = ref(typeof route.query.q === 'string' ? route.query.q : '');

// The search is part of the address, so a search can be shared and Back returns to it.
watch(query, (value) => router.replace({ query: value.trim() ? { q: value } : {} }));
watch(
    () => route.query.q,
    (value) => {
        if (typeof value === 'string' ? value !== query.value : query.value) {
            query.value = typeof value === 'string' ? value : '';
        }
    },
);

const found = computed(() => icons.filter((item) => matches(item, query.value)));
const visible = computed(() => found.value.filter((item) => !group.value || item.group === group.value.title));
const searching = computed(() => query.value.trim() !== '');

/** Every group with a heading, or one plain list for a search or a group. */
const sections = computed(() =>
    searching.value || group.value ? (visible.value.length ? [{ title: '', items: visible.value }] : []) : groups.map((item) => ({ title: item.title, items: item.icons })),
);

const menu = computed(() => [
    { label: 'All icons', href: '/icons/all', count: found.value.length, icon: icons.find((item) => item.name === 'LayoutGrid')!, current: !group.value },
    ...groups.map((item) => ({ label: item.label, href: item.href, count: found.value.filter((icon) => icon.group === item.title).length, icon: item.icon, current: group.value === item })),
]);

const summary = computed(() => (visible.value.length === icons.length ? `${formatCount(icons.length)} icons in ${groups.length} categories` : `${formatCount(visible.value.length)} of ${formatCount(icons.length)} icons`));
const filtered = computed(() => look.size !== 24 || look.stroke !== 1.5 || look.color !== '');

// Shallow, so the chosen icon stays the same object as the one in the list.
const selected = shallowRef<IconInfo>(icons[0]!);
const sheetOpen = ref(false);
const filtersOpen = ref(false);

function pick(item: IconInfo): void {
    selected.value = item;
    sheetOpen.value = true;
}

function step(by: number): void {
    const list = visible.value.length ? visible.value : icons;
    const index = list.indexOf(selected.value);

    selected.value = list[(index + by + list.length) % list.length]!;
}

const search = useTemplateRef<InstanceType<typeof XInput>>('search');

/** The slash key jumps to the search, unless someone is already typing. */
function onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;

    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !target.closest('input, textarea, select, [contenteditable="true"]')) {
        event.preventDefault();
        search.value?.focus();
    }
}

onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));

const linkTo = (href: string) => ({ path: href, query: route.query.q ? { q: route.query.q } : {} });

usePageHead({
    title: group.value ? `${group.value.title} icons` : 'All icons',
    description: group.value
        ? `${group.value.icons.length} free ${group.value.title.toLowerCase()} icons for Vue, in line and duotone. Search them, change the stroke and colour, then copy the import or the SVG.`
        : `All ${formatCount(icons.length)} free icons in @dunarc/icons, in line and duotone. Search them, change the stroke and colour, then copy the import or the SVG.`,
    path: route.path,
    trail: [{ title: 'Icons', href: '/icons' }, ...(group.value ? [{ title: 'All icons', href: '/icons/all' }] : [])],
    schema: [{ '@type': 'ItemList', name: group.value ? `${group.value.title} icons` : 'All icons', itemListElement: visible.value.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, url: `${SITE}${iconHref(item)}` })) }],
});
</script>

<template>
    <NotFoundPage v-if="missing" />
    <div v-else class="container-page pb-24">
        <div class="flex flex-col gap-2.5 pt-9 pb-7 max-md:pt-5 max-md:pb-5">
            <XBreadcrumb :items="[{ title: 'Icons', href: '/icons' }, ...(group ? [{ title: 'All icons', href: '/icons/all' }, { title: group.title }] : [{ title: 'All icons' }])]" />
            <div class="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <h1 class="text-[2.75rem] leading-[1.1] font-semibold tracking-[-0.04em] max-md:text-[2.125rem]">{{ group ? group.title : 'All icons' }}</h1>
                <p class="text-[1.0625rem] text-muted-foreground max-md:text-[0.9375rem]" aria-live="polite">{{ summary }}</p>
            </div>
        </div>

        <!-- Stays at the top while the icons scroll under it. -->
        <div class="sticky top-0 z-20 -mx-1.5 mb-3 flex flex-wrap items-end gap-x-5 gap-y-2.5 border-b border-border bg-background px-1.5 pt-3 pb-4">
            <div class="min-w-0 flex-[1_1_17rem] lg:max-w-110">
                <XInput ref="search" v-model="query" type="search" aria-label="Search icons" :placeholder="`Search ${formatCount(icons.length)} icons`" clearable class="[&::-webkit-search-cancel-button]:hidden">
                    <template #leading><Search class="size-4.5" /></template>
                    <template v-if="!query" #trailing><XKbd class="max-lg:hidden" aria-hidden="true">/</XKbd></template>
                </XInput>
            </div>
            <div><XSelectButton v-model="look.duotone" aria-label="Style" :options="styles" /></div>
            <div class="max-lg:hidden"><XSelectButton v-model="look.size" aria-label="Size" :options="sizes" /></div>
            <div class="w-48 max-lg:hidden"><XSlider v-model="look.stroke" label="Stroke" v-bind="strokeRange" /></div>
            <IconSwatches v-model="look.color" class="max-lg:hidden" />
            <XButton severity="secondary" scheme="outline" class="ms-auto lg:hidden" @click="filtersOpen = true">
                <template #leading><Sliders class="size-4" /></template>Filters<span v-if="filtered || group" class="size-1.5 rounded-full bg-foreground" aria-label="(on)" />
            </XButton>
        </div>

        <div class="flex items-start gap-10">
            <aside class="sticky top-24 w-58 shrink-0 max-lg:hidden">
                <nav aria-label="Categories" class="flex flex-col gap-0.5">
                    <RouterLink
                        v-for="item in menu"
                        :key="item.href"
                        :to="linkTo(item.href)"
                        :aria-current="item.current ? 'page' : undefined"
                        :class="['flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground aria-[current=page]:bg-foreground/8 aria-[current=page]:font-medium aria-[current=page]:text-foreground', focusClass]"
                    >
                        <IconGlyph :icon="item.icon" class="size-4.5 shrink-0" />
                        <span class="flex-1">{{ item.label }}</span>
                        <span class="font-mono text-xs tabular-nums">{{ formatCount(item.count) }}</span>
                    </RouterLink>
                </nav>
                <div class="mt-3 flex flex-col gap-1.5 border-t border-border px-3 pt-4">
                    <span class="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">Licence</span>
                    <p class="text-[0.8125rem] text-muted-foreground">Free under MIT, for personal and commercial work.</p>
                </div>
            </aside>

            <div class="flex min-w-0 flex-1 flex-col gap-9" :style="{ color: look.color || undefined }">
                <!-- Each group is laid out and drawn only when it scrolls near. -->
                <section v-for="section in sections" :key="section.title" class="flex flex-col gap-3.5 [contain-intrinsic-size:auto_40rem] [content-visibility:auto]">
                    <h2 v-if="section.title" class="flex items-baseline gap-2 text-base font-semibold text-foreground">{{ section.title }}<span class="text-sm font-normal text-muted-foreground">{{ section.items.length }}</span></h2>
                    <ul class="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1.5 max-md:grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] max-md:gap-1">
                        <li v-for="item in section.items" :key="item.name">
                            <button
                                type="button"
                                :aria-pressed="sheetOpen && selected === item"
                                :class="['group flex h-26 w-full flex-col items-center justify-center gap-3.5 rounded-xl border border-transparent transition-colors hover:border-border hover:bg-card aria-pressed:border-border-strong aria-pressed:bg-card max-md:h-22', focusClass]"
                                @click="pick(item)"
                            >
                                <IconGlyph :icon="item" :duotone="look.duotone" :stroke="look.stroke" :color="look.color" :style="{ width: `${look.size}px`, height: `${look.size}px` }" />
                                <span class="w-full truncate px-1.5 text-[0.6875rem] text-muted-foreground group-hover:text-foreground">{{ item.name }}</span>
                            </button>
                        </li>
                    </ul>
                </section>

                <div v-if="!sections.length" class="flex flex-col items-center gap-2.5 rounded-card border border-border bg-card px-6 py-14 text-center text-foreground">
                    <SearchX class="size-9" duotone />
                    <p class="mt-1.5 text-[1.0625rem] font-semibold">No icons match “{{ query }}”</p>
                    <p class="max-w-95 text-sm text-muted-foreground">
                        Try another word, such as delete in place of trash. If an icon you need is missing,
                        <a :href="`${GITHUB}/issues/new`" target="_blank" rel="noopener" :class="['underline underline-offset-3', focusClass]">ask for it on GitHub</a>.
                    </p>
                    <XButton severity="secondary" scheme="outline" size="sm" class="mt-2" @click="query = ''"><template #leading><Close class="size-4" /></template>Clear the search</XButton>
                </div>
            </div>
        </div>

        <IconSheet v-model:open="sheetOpen" :icon="selected" @step="step" />

        <XBottomSheet v-model:open="filtersOpen" title="Filters">
            <div class="flex flex-col gap-6">
                <XSelectButton v-model="look.size" label="Size" :options="sizes" block />
                <XSlider v-model="look.stroke" label="Stroke width" v-bind="strokeRange" />
                <div class="flex flex-col gap-2"><span class="text-sm font-medium">Colour</span><IconSwatches v-model="look.color" /></div>
                <nav aria-label="Categories" class="flex flex-col gap-0.5">
                    <span class="pb-1.5 text-sm font-medium">Category</span>
                    <RouterLink
                        v-for="item in menu"
                        :key="item.href"
                        :to="linkTo(item.href)"
                        :aria-current="item.current ? 'page' : undefined"
                        :class="['flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground aria-[current=page]:bg-foreground/8 aria-[current=page]:font-medium aria-[current=page]:text-foreground', focusClass]"
                        @click="filtersOpen = false"
                    >
                        <IconGlyph :icon="item.icon" class="size-4.5 shrink-0" />
                        <span class="flex-1">{{ item.label }}</span>
                        <span class="font-mono text-xs tabular-nums">{{ formatCount(item.count) }}</span>
                    </RouterLink>
                </nav>
            </div>
            <template #footer><XButton @click="filtersOpen = false">Show {{ formatCount(visible.length) }} icons</XButton></template>
        </XBottomSheet>
    </div>
</template>
