<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuRadio } from '@/components/x/dropdown-menu';
import { cn } from '@/components/x/lib/utils';
import { pageList } from './pages';
import XIcon from '@/components/x/lib/XIcon.vue';

const page = defineModel<number>('page', { default: 1 });
const perPage = defineModel<number>('perPage', { default: 10 });

const props = withDefaults(
    defineProps<{
        /** Number of items in the whole list. Not needed for next and previous only. */
        total?: number;
        /** Sizes people can choose from, such as [10, 25, 50]. Adds a "Rows per page" menu. */
        perPageOptions?: number[];
        /** Hide the page numbers. */
        simple?: boolean;
        /** Hide "Showing 1–10 of 50". */
        hideSummary?: boolean;
        /** The cursor for the page before, such as Laravel's prev_cursor. Passing it or next shows only Previous and Next. */
        previous?: string | null;
        /** The cursor for the page after, such as Laravel's next_cursor. Null on the last page. */
        next?: string | null;
        disabled?: boolean;
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { total: 0, label: 'Pagination' },
);

const emit = defineEmits<{
    /** The page or the page size changed, with both values, for one request to the server. */
    change: [value: { page: number; perPage: number }];
    /** Previous or Next was pressed in next and previous only. Gets that side's cursor. */
    cursor: [cursor: string];
}>();

/** Next and previous only, for cursor pagination, which has no page numbers or total. */
const cursorMode = computed(() => props.previous !== undefined || props.next !== undefined);
const last = computed(() => Math.max(1, Math.ceil(props.total / perPage.value)));
const from = computed(() => (page.value - 1) * perPage.value + 1);

/** The menu shows when there is a choice to make: more rows than the smallest size, or no total to compare. */
const sizes = computed(() => {
    const options = props.perPageOptions ?? [];
    const worth = cursorMode.value || props.total > Math.min(...options);

    return options.length > 1 && worth ? options.map((value) => ({ value: String(value), label: String(value) })) : [];
});

function goTo(next: number): void {
    page.value = next;
    emit('change', { page: next, perPage: perPage.value });
}

/** Keeps the first row on screen: 21–30 at 10 a page becomes 1–25 at 25 a page. */
function resize(value: string | undefined): void {
    const size = Number(value);

    if (!size) {
        return;
    }

    const first = (page.value - 1) * perPage.value;

    perPage.value = size;
    page.value = Math.floor(first / size) + 1;
    emit('change', { page: page.value, perPage: size });
}
</script>

<template>
    <nav :aria-label="label" :class="cn('x-pagination flex flex-wrap items-center justify-between gap-3 text-sm', props.class)">
        <p v-if="!hideSummary && !cursorMode" class="text-muted-foreground tabular-nums" aria-live="polite">
            {{ total === 0 ? 'No results' : `Showing ${from.toLocaleString('en')}–${Math.min(total, from + perPage - 1).toLocaleString('en')} of ${total.toLocaleString('en')}` }}
        </p>
        <div v-if="sizes.length || (cursorMode ? previous || next : last > 1)" class="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            <div v-if="sizes.length" class="flex items-center gap-2">
                <span class="hidden text-muted-foreground sm:inline" aria-hidden="true">Rows per page</span>
                <XDropdownMenu align="start">
                    <template #trigger>
                        <XButton size="sm" severity="secondary" :disabled="disabled" :aria-label="`Rows per page, ${perPage}`" class="gap-1.5 px-2.5 tabular-nums">
                            {{ perPage }}
                            <XIcon name="chevronDown" class="size-3.5 text-muted-foreground" />
                        </XButton>
                    </template>
                    <XDropdownMenuRadio :model-value="String(perPage)" label="Rows per page" :options="sizes" @update:model-value="resize" />
                </XDropdownMenu>
            </div>

            <div v-if="cursorMode" v-show="previous || next" class="flex items-center gap-1">
                <XButton size="sm" severity="secondary" :disabled="disabled || !previous" @click="previous && emit('cursor', previous)">
                    <XIcon name="chevronLeft" class="size-4" />
                    Previous
                </XButton>
                <XButton size="sm" severity="secondary" :disabled="disabled || !next" @click="next && emit('cursor', next)">
                    Next
                    <XIcon name="chevronRight" class="size-4" />
                </XButton>
            </div>

            <div v-else-if="last > 1" class="flex items-center gap-1">
                <XButton icon size="sm" severity="secondary" aria-label="Previous page" :disabled="disabled || page <= 1" @click="goTo(page - 1)"><XIcon name="chevronLeft" class="size-4" /></XButton>
                <span :class="cn('px-2 text-muted-foreground tabular-nums', !simple && 'sm:hidden')">{{ page }} / {{ last }}</span>
                <template v-if="!simple">
                    <template v-for="(item, index) in pageList(page, last)" :key="index">
                        <span v-if="item === null" class="hidden w-control-sm text-center text-muted-foreground sm:inline" aria-hidden="true">…</span>
                        <XButton
                            v-else
                            size="sm"
                            :severity="item === page ? 'primary' : 'neutral'"
                            :scheme="item === page ? 'solid' : 'ghost'"
                            class="hidden min-w-control-sm px-2 tabular-nums sm:inline-flex"
                            :aria-label="`Page ${item}`"
                            :aria-current="item === page ? 'page' : undefined"
                            :disabled="disabled"
                            @click="goTo(item)"
                        >
                            {{ item }}
                        </XButton>
                    </template>
                </template>
                <XButton icon size="sm" severity="secondary" aria-label="Next page" :disabled="disabled || page >= last" @click="goTo(page + 1)"><XIcon name="chevronRight" class="size-4" /></XButton>
            </div>
        </div>
    </nav>
</template>
