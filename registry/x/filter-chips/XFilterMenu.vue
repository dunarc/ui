<script setup lang="ts">
import type { DateValue } from '@internationalized/date';
import { ListboxContent, ListboxFilter, ListboxItem, ListboxRoot, type AcceptableValue, type DateRange } from 'reka-ui';
import { computed, nextTick, ref, shallowRef, useTemplateRef } from 'vue';
import { isoDay, toDay } from '@/components/x/date-picker/dates';
import XDateCalendar from '@/components/x/date-picker/XDateCalendar.vue';
import { cn } from '@/components/x/lib/utils';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XFilter, XFilterOption, XFilterValue } from './types';
import { datePresetNames, defaultDatePresets, isDateValue, isMultiple, presetValue } from './values';

/** What opens from a chip's value: its options to tick, or date ranges and a calendar. */
const props = defineProps<{
    filter: XFilter;
    value: XFilterValue | undefined;
    /** A search box shows once there are this many options. */
    searchFrom: number;
}>();

const emit = defineEmits<{
    change: [value: XFilterValue];
    /** A single choice was made, so the menu can close. */
    done: [];
}>();

const multiple = computed(() => isMultiple(props.filter));
const query = ref('');

const options = computed<XFilterOption[]>(() =>
    props.filter.type === 'date' ? (props.filter.presets ?? defaultDatePresets).map((preset) => ({ value: preset, label: datePresetNames[preset] })) : props.filter.options,
);
const searchable = computed(() => props.filter.type !== 'date' && options.value.length >= props.searchFrom);
const shown = computed(() => {
    const needle = query.value.trim().toLowerCase();

    return needle ? options.value.filter((option) => option.label.toLowerCase().includes(needle)) : options.value;
});

const date = computed(() => (isDateValue(props.value) ? props.value : null));
/** "Custom dates" was chosen here, and the calendar is open. */
const custom = ref(date.value?.preset === 'custom');
const draft = shallowRef<DateRange | null>(date.value?.preset === 'custom' ? { start: toDay(date.value.start), end: toDay(date.value.end) } : null);
const month = shallowRef<DateValue>(toDay(date.value?.start ?? presetValue('custom').start)!);
const calendar = useTemplateRef<HTMLElement>('calendar');

const selected = computed(() => {
    if (props.filter.type === 'date') return custom.value ? 'custom' : date.value?.preset;
    if (multiple.value) return Array.isArray(props.value) ? props.value : [];

    return props.value ?? undefined;
});

function choose(next: AcceptableValue | AcceptableValue[] | undefined) {
    if (props.filter.type === 'date') {
        if (next === 'custom') {
            custom.value = true;
            nextTick(() => calendar.value?.querySelector<HTMLElement>('[data-value][tabindex="0"]')?.focus());

            return;
        }
        custom.value = false;
        if (typeof next === 'string') emit('change', presetValue(next as never));
        emit('done');

        return;
    }

    emit('change', (next ?? null) as XFilterValue);
    if (!multiple.value) emit('done');
}

function pick(range: DateValue | DateRange) {
    if (!('start' in range)) return;
    draft.value = range;

    if (range.start && range.end) {
        emit('change', { preset: 'custom', start: isoDay(range.start), end: isoDay(range.end) });
        emit('done');
    }
}

const itemClass =
    'group relative z-1 flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[calc(var(--radius)-0.25rem)] px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-muted [[data-highlight]_&]:data-highlighted:bg-transparent';
</script>

<template>
    <ListboxRoot
        :model-value="selected as AcceptableValue"
        :multiple="multiple"
        :selection-behavior="multiple ? 'toggle' : 'replace'"
        highlight-on-hover
        class="flex flex-col"
        @update:model-value="choose"
    >
        <div v-if="searchable" class="flex items-center gap-2 border-b border-border px-3">
            <XIcon name="search" class="size-4 shrink-0 text-muted-foreground" />
            <ListboxFilter v-model="query" auto-focus :aria-label="`Search ${filter.label.toLowerCase()}`" :placeholder="`${filter.label}…`" class="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </div>
        <ListboxContent :aria-label="filter.label" class="relative isolate max-h-72 overflow-y-auto overscroll-contain p-1 outline-none">
            <XHighlight selector="[data-highlighted]" class="rounded-[calc(var(--radius)-0.25rem)]" />
            <ListboxItem v-for="option in shown" :key="option.value" :value="option.value" :class="itemClass">
                <span
                    v-if="multiple"
                    class="grid size-4 shrink-0 place-items-center rounded-[0.3rem] border border-border-strong text-primary-foreground group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary"
                    aria-hidden="true"
                >
                    <XIcon name="check" :stroke-extra="0.5" class="size-3 opacity-0 group-data-[state=checked]:opacity-100" />
                </span>
                <span v-if="filter.type === 'swatch'" class="size-4 shrink-0 rounded-full border border-border-strong" :style="{ backgroundColor: String(option.value) }" aria-hidden="true" />
                <span v-else-if="option.color" class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: option.color }" aria-hidden="true" />
                <span class="min-w-0 flex-1 truncate">{{ option.label }}</span>
                <span v-if="option.count !== undefined" class="text-xs text-muted-foreground tabular-nums">{{ option.count }}</span>
                <XIcon v-if="!multiple" :name="option.value === 'custom' && filter.type === 'date' ? 'chevronRight' : 'check'" :class="cn('size-4 shrink-0', option.value === 'custom' && filter.type === 'date' ? 'text-muted-foreground' : 'opacity-0 group-data-[state=checked]:opacity-100')" />
            </ListboxItem>
        </ListboxContent>
        <p v-if="shown.length === 0" role="status" class="px-3 pt-2 pb-4 text-center text-sm text-muted-foreground">No matches</p>
        <div v-if="custom" ref="calendar" class="border-t border-border p-2">
            <XDateCalendar v-model:month="month" :value="draft" range @pick="pick" />
        </div>
    </ListboxRoot>
</template>
