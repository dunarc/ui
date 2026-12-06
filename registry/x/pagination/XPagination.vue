<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import { pageList } from './pages';

const page = defineModel<number>('page', { default: 1 });

const props = withDefaults(
    defineProps<{
        total: number;
        perPage?: number;
        /** Hide the page numbers. */
        simple?: boolean;
        /** Hide "Showing 1–10 of 50". */
        hideSummary?: boolean;
        disabled?: boolean;
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { perPage: 10, label: 'Pagination' },
);

const last = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)));
const from = computed(() => (page.value - 1) * props.perPage + 1);
</script>

<template>
    <nav :aria-label="label" :class="cn('x-pagination flex flex-wrap items-center justify-between gap-3 text-sm', props.class)">
        <p v-if="!hideSummary" class="text-muted-foreground tabular-nums" aria-live="polite">
            {{ total === 0 ? 'No results' : `Showing ${from.toLocaleString('en')}–${Math.min(total, from + perPage - 1).toLocaleString('en')} of ${total.toLocaleString('en')}` }}
        </p>
        <div v-if="last > 1" class="flex items-center gap-1">
            <XButton icon size="sm" severity="secondary" aria-label="Previous page" :disabled="disabled || page <= 1" @click="page--"><ChevronLeft class="size-4" :stroke-width="1.5" /></XButton>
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
                        @click="page = item"
                    >
                        {{ item }}
                    </XButton>
                </template>
            </template>
            <XButton icon size="sm" severity="secondary" aria-label="Next page" :disabled="disabled || page >= last" @click="page++"><ChevronRight class="size-4" :stroke-width="1.5" /></XButton>
        </div>
    </nav>
</template>
