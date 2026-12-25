<script setup lang="ts">
import { Filter as FilterIcon, Search } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XInput } from '@/components/x/input';
import BrandLogo from '../site/BrandLogo.vue';
import type { Brand } from '../site/brandLogos';
import { usePageHead } from '../site/head';
import { SITE } from '../site/links';
import SiteGlow from '../site/SiteGlow.vue';
import KitCard from './KitCard.vue';
import { filterGroups, filterOptions, fits, kits, noFilters, type Filter } from './kits';

const query = ref('');
const filters = ref(noFilters());
const filtersOpen = ref(false);

const shown = computed(() => kits.filter((kit) => fits(kit, query.value, filters.value)));
const groups = computed(() => filterGroups.map((group) => ({ ...group, options: filterOptions(kits, group.key, query.value, filters.value) })));
const picked = computed(() => Object.values(filters.value).flat().length);
const logos: Record<string, Brand> = { Laravel: 'laravel', Vue: 'vue' };

function toggle(key: Filter, value: string, on: boolean): void {
    filters.value[key] = on ? [...filters.value[key], value] : filters.value[key].filter((item) => item !== value);
}

function clear(): void {
    query.value = '';
    filters.value = noFilters();
}

usePageHead({
    title: 'Starter kits',
    description: 'Whole apps in Laravel and Vue, with sign-in, teams, payments and more. Pick one, choose what it needs, and run one command. All the code is yours.',
    path: '/starter-kits',
    schema: [{ '@type': 'ItemList', name: 'Starter kits', itemListElement: kits.filter((kit) => kit.href).map((kit, index) => ({ '@type': 'ListItem', position: index + 1, name: kit.title, url: `${SITE}${kit.href}` })) }],
});
</script>

<template>
    <div>
        <SiteGlow
            class="inset-x-0 top-0 h-190 opacity-90 mask-[linear-gradient(to_bottom,#000_25%,rgb(0_0_0/.5)_55%,transparent)]"
            :bands="[{ left: -6, width: 26, opacity: 0.15 }, { left: 32, width: 18, opacity: 0.1 }, { left: 62, width: 30, opacity: 0.2 }]"
        />
        <div class="container-page pt-19 pb-32 max-md:pt-10">
            <h1 class="text-[3.75rem] leading-[1.1] font-semibold tracking-[-0.045em] max-md:text-[2.625rem]">Starter kits</h1>
            <p class="mt-4.5 max-w-150 text-lg leading-[1.55] text-muted-foreground max-md:text-[1.0625rem]">Whole apps in Laravel and Vue. Pick one, choose what it needs, and run one command. All the code is yours.</p>

            <div class="mt-14 grid items-start gap-x-14 gap-y-8 xl:grid-cols-[minmax(0,1fr)_17.5rem]">
                <aside aria-label="Filter starter kits" class="flex flex-col gap-4 xl:sticky xl:top-8 xl:order-last xl:gap-7">
                    <div class="flex gap-2.5">
                        <XInput v-model="query" type="search" aria-label="Search starter kits" placeholder="Search starter kits" clearable class="[&::-webkit-search-cancel-button]:hidden">
                            <template #leading><Search class="size-4" /></template>
                        </XInput>
                        <XButton severity="secondary" scheme="outline" class="xl:hidden" aria-controls="kit-filters" :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen">
                            <template #leading><FilterIcon class="size-4" /></template>Filter<span v-if="picked" class="font-mono text-xs">{{ picked }}<span class="sr-only"> on</span></span>
                        </XButton>
                    </div>
                    <div id="kit-filters" :class="['gap-x-10 gap-y-7 sm:max-xl:grid-cols-3 xl:flex xl:flex-col', filtersOpen ? 'grid' : 'hidden']">
                        <fieldset v-for="group in groups" :key="group.key">
                            <legend class="mb-1.5 text-sm font-semibold">{{ group.title }}</legend>
                            <div v-for="option in group.options" :key="option.value" class="relative flex min-h-10 items-center justify-between gap-3">
                                <!-- The label covers the row, so all of it can be pressed. -->
                                <XCheckbox :model-value="filters[group.key].includes(option.value)" class="[&_label]:after:absolute [&_label]:after:inset-0 [&_label]:after:cursor-pointer [&_button]:relative [&_button]:z-1" @update:model-value="toggle(group.key, option.value, $event === true)">
                                    <span class="inline-flex items-center gap-2.5"><BrandLogo v-if="logos[option.value]" :name="logos[option.value]!" class="size-4" />{{ option.value }}</span>
                                </XCheckbox>
                                <span class="text-[0.8125rem] text-muted-foreground tabular-nums">{{ option.count }}</span>
                            </div>
                        </fieldset>
                        <XButton v-if="picked || query.trim()" severity="secondary" scheme="outline" class="sm:max-xl:col-span-3 sm:max-xl:justify-self-start" @click="clear">Clear filters</XButton>
                    </div>
                </aside>

                <section aria-label="Starter kits" class="flex min-w-0 flex-col gap-4.5">
                    <p class="text-sm text-muted-foreground" aria-live="polite">{{ shown.length }} starter {{ shown.length === 1 ? 'kit' : 'kits' }}</p>
                    <ul v-if="shown.length" class="grid gap-6 md:grid-cols-2">
                        <li v-for="kit in shown" :key="kit.name"><KitCard :kit="kit" /></li>
                    </ul>
                    <div v-else class="flex flex-col items-center gap-2 rounded-[1.375rem] border border-dashed border-border px-6 py-18 text-center">
                        <p class="text-xl font-semibold tracking-tight">No starter kit fits those filters</p>
                        <p class="text-sm text-muted-foreground">Take one off, or clear them all.</p>
                        <XButton severity="secondary" scheme="outline" class="mt-3" @click="clear">Clear filters</XButton>
                    </div>
                </section>
            </div>
        </div>
    </div>
</template>
