<script setup lang="ts" generic="T extends object">
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XDrawer } from '@/components/x/drawer';
import { activeFilters } from './filters';
import type { XTableFilterValues } from './types';
import type { XTableState } from './useXTable';
import XTableFilterField from './XTableFilterField.vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    table: XTableState<T>;
    /** Client mode: how many rows the choices would leave. */
    count: (values: XTableFilterValues) => number;
    /** Plural noun for the button: "Show 12 customers". */
    itemLabel: string;
}>();

// Choices wait here until they are applied, so closing the panel changes nothing.
const draft = ref<XTableFilterValues>({});
const remoteCount = ref<number>();
const matches = computed(() => (props.table.server ? remoteCount.value : props.count(draft.value)));

let timer: ReturnType<typeof setTimeout> | undefined;
let request = 0;

function countRemote(): void {
    const current = ++request;

    clearTimeout(timer);
    remoteCount.value = undefined;

    if (open.value && props.table.options.countFilters) {
        timer = setTimeout(async () => {
            const { page: _, per_page: __, ...query } = props.table.query(draft.value);
            const total = await props.table.options.countFilters!(query).catch(() => undefined);

            if (current === request) {
                remoteCount.value = total;
            }
        }, 250);
    }
}

function apply(): void {
    props.table.setFilters({ ...draft.value });
    open.value = false;
}

watch(open, (isOpen) => {
    if (isOpen) {
        draft.value = { ...props.table.filterValues };
    }
});
watch([draft, open], countRemote, { deep: true });
</script>

<template>
    <XDrawer v-model:open="open" title="Filters">
        <form class="flex flex-col gap-6" @submit.prevent="apply">
            <XTableFilterField v-for="filter in table.filters" :key="filter.key" v-model="draft[filter.key]" :filter="filter" />
        </form>
        <template #footer>
            <XButton severity="secondary" :disabled="activeFilters(table.filters, draft).length === 0" @click="draft = {}">Reset</XButton>
            <XButton class="px-3" @click="apply">Show {{ matches === undefined ? 'results' : `${matches.toLocaleString('en')} ${itemLabel}` }}</XButton>
        </template>
    </XDrawer>
</template>
