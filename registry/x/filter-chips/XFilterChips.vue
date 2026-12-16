<script setup lang="ts">
import { ListboxContent, ListboxItem, ListboxRoot, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { focusClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xFilterChipsAdd } from './classes';
import type { XFilter, XFilterValue, XFilterValues } from './types';
import { isSet } from './values';
import XFilterChip from './XFilterChip.vue';

/** The chosen values by filter key. A filter that is not on is left out. */
const model = defineModel<XFilterValues>({ default: () => ({}) });

const props = withDefaults(
    defineProps<{
        filters: XFilter[];
        /** Names the group for screen readers. */
        label?: string;
        addText?: string;
        /** Shown once two or more filters are on. Empty to leave it out. */
        clearText?: string;
        /** A search box shows in a filter's menu once it has this many options. */
        searchFrom?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Filters', addText: 'Filter', clearText: 'Clear', searchFrom: 8, ...xConfig.components.filterChips },
);

const root = useTemplateRef<HTMLElement>('root');

/** Keys in the order they were added, so a new chip lands at the end. */
const order = ref<string[]>([]);
/** A chip that was just added and has nothing chosen yet. It goes if its menu closes empty. */
const pending = ref<string | null>(null);
/** The chip whose menu is open. */
const openKey = ref<string | null>(null);
const adding = ref(false);
/** The filter picked from the Filter menu, to open once that menu has closed. */
let next: string | null = null;

const active = computed(() => {
    const on = (key: string) => isSet(model.value[key]) || key === pending.value;
    const keys = [...order.value.filter(on), ...props.filters.map((filter) => filter.key).filter((key) => on(key) && !order.value.includes(key))];

    return keys.map((key) => props.filters.find((filter) => filter.key === key)).filter((filter): filter is XFilter => Boolean(filter));
});
const unused = computed(() => props.filters.filter((filter) => !active.value.includes(filter)));
const setCount = computed(() => active.value.filter((filter) => isSet(model.value[filter.key])).length);

function change(key: string, value: XFilterValue) {
    model.value = { ...model.value, [key]: value };
}

function without(key: string): XFilterValues {
    const { [key]: _, ...rest } = model.value;

    return rest;
}

/** Focus moves to the chip after, or else the Filter button, since the one it was on is gone. */
function focusAfter(index: number) {
    nextTick(() => {
        const chips = root.value?.querySelectorAll<HTMLElement>('.x-filter-chip [aria-haspopup]');
        const target = chips?.[Math.min(index, chips.length - 1)] ?? root.value?.querySelector<HTMLElement>('[data-filter-add]') ?? root.value?.querySelector<HTMLElement>('[data-filter-clear]');
        target?.focus();
    });
}

function remove(key: string) {
    const index = active.value.findIndex((filter) => filter.key === key);
    order.value = order.value.filter((other) => other !== key);
    if (pending.value === key) pending.value = null;
    model.value = without(key);
    focusAfter(index);
}

function clear() {
    order.value = [];
    pending.value = null;
    model.value = {};
    focusAfter(0);
}

function pick(key: unknown) {
    if (typeof key !== 'string') return;
    next = key;
    adding.value = false;
}

/** The Filter menu closed. A filter picked there opens its own menu now, so focus goes into it. */
function afterAdding(event: Event) {
    if (!next) return;
    event.preventDefault();
    const key = next;
    next = null;
    order.value = [...active.value.map((filter) => filter.key).filter((other) => other !== key), key];
    pending.value = key;
    nextTick(() => (openKey.value = key));
}

function setOpen(key: string, open: boolean) {
    if (open) openKey.value = key;
    else if (openKey.value === key) openKey.value = null;
}

/** A chip's menu closed. One that was just added and left empty goes away again. */
function closed(key: string, event: Event) {
    if (pending.value !== key) return;
    pending.value = null;

    if (!isSet(model.value[key])) {
        event.preventDefault();
        const index = active.value.findIndex((filter) => filter.key === key);
        order.value = order.value.filter((other) => other !== key);
        if (key in model.value) model.value = without(key);
        focusAfter(index);
    }
}
</script>

<template>
    <div ref="root" role="group" :aria-label="label" :class="cn('x-filter-chips flex max-w-full min-w-0 flex-wrap items-center gap-2', props.class)">
        <XFilterChip
            v-for="filter in active"
            :key="filter.key"
            :filter="filter"
            :value="model[filter.key]"
            :search-from="searchFrom"
            :open="openKey === filter.key"
            @update:open="setOpen(filter.key, $event)"
            @change="change(filter.key, $event)"
            @remove="remove(filter.key)"
            @closed="closed(filter.key, $event)"
        />

        <PopoverRoot v-if="unused.length" v-model:open="adding">
            <PopoverTrigger as-child>
                <button type="button" data-filter-add :class="cn(xFilterChipsAdd, focusClass)">
                    <XIcon name="filter" class="size-4" />
                    {{ addText }}
                </button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent align="start" :side-offset="6" :collision-padding="8" :aria-label="addText" :class="cn('x-filter-menu', menuClass, 'w-56')" @close-auto-focus="afterAdding">
                    <ListboxRoot highlight-on-hover @update:model-value="pick">
                        <ListboxContent :aria-label="addText" class="relative isolate max-h-72 overflow-y-auto overscroll-contain p-1 outline-none">
                            <XHighlight selector="[data-highlighted]" class="rounded-[calc(var(--radius)-0.25rem)]" />
                            <ListboxItem
                                v-for="filter in unused"
                                :key="filter.key"
                                :value="filter.key"
                                class="relative z-1 flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[calc(var(--radius)-0.25rem)] px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-muted [[data-highlight]_&]:data-highlighted:bg-transparent"
                            >
                                <XIcon v-if="filter.icon" :icon="filter.icon" class="size-4 shrink-0 text-muted-foreground" />
                                <span class="min-w-0 flex-1 truncate">{{ filter.label }}</span>
                                <XIcon name="chevronRight" class="size-4 shrink-0 text-muted-foreground" />
                            </ListboxItem>
                        </ListboxContent>
                    </ListboxRoot>
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>

        <XButton v-if="clearText && setCount > 1" data-filter-clear size="sm" scheme="ghost" severity="neutral" @click="clear">{{ clearText }}</XButton>

        <span class="sr-only" role="status">{{ setCount === 0 ? '' : `${setCount} ${setCount === 1 ? 'filter' : 'filters'} on` }}</span>
    </div>
</template>
