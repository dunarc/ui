<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XButton } from '@/components/x/button';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import { XDrawer } from '@/components/x/drawer';
import { useMediaQuery } from '@/components/x/lib/media';
import { XSelect } from '@/components/x/select';
import type { xMediaLabels } from './labels';
import { filterCount } from './media';
import type { XMediaKind, XMediaQuery } from './types';
import XMediaChips from './XMediaChips.vue';

const open = defineModel<boolean>('open', { default: false });
const query = defineModel<XMediaQuery>('query', { required: true });

const props = defineProps<{
    labels: typeof xMediaLabels;
    /** The kinds of file to offer. */
    kinds: XMediaKind[];
    /** Names for "Uploaded by". */
    people: string[];
    /** How many files the filters would show, when that can be known before applying them. */
    count?: (query: XMediaQuery) => number | null;
}>();

defineSlots<{
    /** Your own filters. Write to `query.extra`. */
    default?: (props: { query: XMediaQuery }) => unknown;
}>();

const phone = useMediaQuery('(max-width: 639px)');

/** Changes wait here until "Show" applies them. */
const copy = (value: XMediaQuery): XMediaQuery => ({ ...value, kinds: [...value.kinds], extra: { ...value.extra } });
const draft = ref<XMediaQuery>(copy(query.value));

watch(open, (isOpen) => {
    if (isOpen) {
        draft.value = copy(query.value);
    }
});

const kindOptions = computed(() => props.kinds.map((kind) => ({ value: kind, label: props.labels.kindsPlural[kind] })));
const peopleOptions = computed(() => props.people.map((name) => ({ value: name, label: name })));
const sortOptions = computed(() => (Object.keys(props.labels.sorts) as XMediaQuery['sort'][]).map((value) => ({ value, label: props.labels.sorts[value] })));
const dates = computed<XDateValue>({
    get: () => (draft.value.from && draft.value.to ? { start: draft.value.from, end: draft.value.to } : null),
    set: (value) => {
        const range = value && typeof value === 'object' ? value : null;

        draft.value = { ...draft.value, from: range?.start ?? null, to: range?.end ?? null };
    },
});
const shown = computed(() => props.count?.(draft.value) ?? null);

function reset(): void {
    draft.value = { ...draft.value, kinds: [], from: null, to: null, uploadedBy: null, sort: 'newest', extra: {} };
}

function apply(): void {
    query.value = { ...draft.value, page: 1 };
    open.value = false;
}
</script>

<template>
    <component
        :is="phone ? XBottomSheet : XDrawer"
        v-model:open="open"
        :title="labels.filters"
        :description="labels.filtersOn(filterCount(draft)) || undefined"
        size="sm"
    >
        <form class="flex flex-col gap-6" @submit.prevent="apply">
            <XMediaChips v-model="draft.kinds" :options="kindOptions" :label="labels.type" />
            <XDatePicker v-model="dates" mode="range" presets clearable :label="labels.uploadedWhen" :placeholder="labels.anyTime" />
            <XSelect
                v-if="people.length"
                :model-value="draft.uploadedBy"
                :options="peopleOptions"
                clearable
                :filter="people.length > 10"
                :label="labels.uploadedBy"
                :placeholder="labels.anyone"
                @update:model-value="draft = { ...draft, uploadedBy: ($event as string | null) ?? null }"
            />
            <XSelect :model-value="draft.sort" :options="sortOptions" :label="labels.sort" @update:model-value="draft = { ...draft, sort: ($event as XMediaQuery['sort']) ?? 'newest' }" />
            <slot :query="draft" />
        </form>
        <template #footer>
            <div class="grid w-full grid-cols-2 gap-3">
                <XButton severity="secondary" @click="reset">{{ labels.reset }}</XButton>
                <XButton @click="apply">{{ labels.show(shown) }}</XButton>
            </div>
        </template>
    </component>
</template>
