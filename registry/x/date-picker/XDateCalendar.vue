<script setup lang="ts">
import type { DateValue } from '@internationalized/date';
import {
    CalendarCell,
    CalendarCellTrigger,
    CalendarGrid,
    CalendarGridBody,
    CalendarGridHead,
    CalendarGridRow,
    CalendarHeadCell,
    CalendarNext,
    CalendarPrev,
    CalendarRoot,
    RangeCalendarCell,
    RangeCalendarCellTrigger,
    RangeCalendarGrid,
    RangeCalendarGridBody,
    RangeCalendarGridHead,
    RangeCalendarGridRow,
    RangeCalendarHeadCell,
    RangeCalendarNext,
    RangeCalendarPrev,
    RangeCalendarRoot,
    type DateRange,
} from 'reka-ui';
import { computed } from 'vue';
import type { Component } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { vTooltip } from '@/components/x/tooltip';
import { longMonthNames, monthNames } from './dates';
import XDateJumper from './XDateJumper.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

/** The day that decides which month is showing. */
const month = defineModel<DateValue>('month', { required: true });

const props = defineProps<{
    /** null, not undefined, when empty: Reka stops following the value otherwise. */
    value: DateValue | DateRange | null;
    range?: boolean;
    min?: DateValue;
    max?: DateValue;
    /** Days that can't be picked. They can still be reached with the arrow keys, and a range can cross them. */
    unavailable?: (day: DateValue) => boolean;
    /** Why a blocked day can't be picked. Shown in a tooltip on hover and keyboard focus. */
    reason?: (day: DateValue) => string | undefined;
    /** Months shown side by side. */
    months?: number;
}>();

const emit = defineEmits<{ pick: [value: DateValue | DateRange] }>();

// Both calendars share one layout. `range` does not change while the calendar is open.
const parts: Record<string, Component> = props.range
    ? {
        Root: RangeCalendarRoot,
        Prev: RangeCalendarPrev,
        Next: RangeCalendarNext,
        Grid: RangeCalendarGrid,
        Head: RangeCalendarGridHead,
        HeadCell: RangeCalendarHeadCell,
        Body: RangeCalendarGridBody,
        Row: RangeCalendarGridRow,
        Cell: RangeCalendarCell,
        Day: RangeCalendarCellTrigger,
    }
    : {
        Root: CalendarRoot,
        Prev: CalendarPrev,
        Next: CalendarNext,
        Grid: CalendarGrid,
        Head: CalendarGridHead,
        HeadCell: CalendarHeadCell,
        Body: CalendarGridBody,
        Row: CalendarGridRow,
        Cell: CalendarCell,
        Day: CalendarCellTrigger,
    };

/** Both ends are picked. The end can be in a month that isn't showing, so this is read from the value, not the page. */
const complete = computed(() => Boolean(props.range && (props.value as DateRange | null)?.start && (props.value as DateRange | null)?.end));

const monthOptions = monthNames.map((label, index) => ({ value: index + 1, label }));

const yearOptions = computed(() => {
    const thisYear = new Date().getFullYear();
    const first = Math.min(props.min?.year ?? thisYear - 100, month.value.year);
    const last = Math.max(props.max?.year ?? thisYear + 20, month.value.year);

    return Array.from({ length: last - first + 1 }, (_, index) => ({ value: first + index, label: String(first + index) }));
});

const dayClass = cn(
    'flex size-9 cursor-pointer items-center justify-center rounded-md text-sm tabular-nums hover:bg-muted data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-muted data-outside-view:text-muted-foreground data-today:font-semibold data-today:underline data-today:underline-offset-4',
    // Blocked days stay in reach of the keyboard, so they are struck through rather than hidden.
    'data-unavailable:cursor-not-allowed data-unavailable:text-muted-foreground data-unavailable:line-through data-unavailable:opacity-60 data-unavailable:hover:bg-transparent',
    props.range
        ? 'data-selected:bg-muted data-selection-end:bg-primary data-selection-end:text-primary-foreground data-selection-start:bg-primary data-selection-start:text-primary-foreground'
        : 'data-selected:bg-primary data-selected:text-primary-foreground',
    focusClass,
);

const stepClass = cn(
    'inline-flex size-9 items-center justify-center rounded-md hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
    focusClass,
);
</script>

<template>
    <component
        :is="parts.Root"
        v-slot="{ grid, weekDays }"
        :class="range && 'x-date-range'"
        :data-complete="complete || undefined"
        :model-value="value"
        :placeholder="month"
        :min-value="min"
        :max-value="max"
        :is-date-unavailable="unavailable"
        :number-of-months="months ?? 1"
        :disable-days-outside-current-view="(months ?? 1) > 1"
        v-bind="range ? { allowNonContiguousRanges: true } : {}"
        :week-starts-on="1"
        weekday-format="short"
        locale="en"
        fixed-weeks
        initial-focus
        prevent-deselect
        @update:model-value="emit('pick', $event)"
        @update:placeholder="month = $event"
    >
        <div class="flex items-center justify-between gap-1 pb-2">
            <component :is="parts.Prev" :class="stepClass" aria-label="Previous month"><XIcon name="chevronLeft" class="size-4" /></component>
            <div class="flex gap-1.5">
                <XDateJumper :model-value="month.month" label="Month" :options="monthOptions" @update:model-value="month = month.set({ month: Number($event) })" />
                <XDateJumper :model-value="month.year" label="Year" :options="yearOptions" @update:model-value="month = month.set({ year: Number($event) })" />
            </div>
            <component :is="parts.Next" :class="stepClass" aria-label="Next month"><XIcon name="chevronRight" class="size-4" /></component>
        </div>
        <div class="flex gap-4">
            <div v-for="page in grid" :key="page.value.toString()" class="flex flex-col gap-1">
                <p v-if="grid.length > 1" class="pt-1 text-center text-sm font-medium" aria-hidden="true">{{ longMonthNames[page.value.month - 1] }} {{ page.value.year }}</p>
                <component :is="parts.Grid" class="border-separate border-spacing-y-0.5">
                    <component :is="parts.Head">
                        <component :is="parts.Row">
                            <component :is="parts.HeadCell" v-for="day in weekDays" :key="day" class="h-8 w-9 text-xs font-medium text-muted-foreground">
                                {{ day.slice(0, 2) }}
                            </component>
                        </component>
                    </component>
                    <component :is="parts.Body">
                        <component :is="parts.Row" v-for="(week, index) in page.rows" :key="index">
                            <component :is="parts.Cell" v-for="day in week" :key="day.toString()" :date="day" class="p-0">
                                <!-- Beside a second month, the days that spill over from the next one are left out, so no day shows twice. -->
                                <component :is="parts.Day" :day="day" :month="page.value" :class="cn(dayClass, grid.length > 1 && 'data-outside-view:invisible')" v-tooltip="reason?.(day)" />
                            </component>
                        </component>
                    </component>
                </component>
            </div>
        </div>
    </component>
</template>

<style scoped>
/* A range reads as one band: round where it starts and ends, square in between. The highlight while picking the second day follows the same shape. */
.x-date-range[data-complete] [data-selected]:not([data-selection-start], [data-selection-end]),
.x-date-range [data-highlighted]:not([data-highlighted-start], [data-highlighted-end]) {
    border-radius: 0;
}

.x-date-range[data-complete] [data-selection-start]:not([data-selection-end]),
.x-date-range [data-highlighted-start]:not([data-highlighted-end]) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
}

.x-date-range[data-complete] [data-selection-end]:not([data-selection-start]),
.x-date-range [data-highlighted-end]:not([data-highlighted-start]) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
}
</style>
