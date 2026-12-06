<script setup lang="ts">
import type { DateValue } from '@internationalized/date';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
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
import { monthNames } from './dates';
import XDateJumper from './XDateJumper.vue';

/** The day that decides which month is showing. */
const month = defineModel<DateValue>('month', { required: true });

const props = defineProps<{
    /** null, not undefined, when empty: Reka stops following the value otherwise. */
    value: DateValue | DateRange | null;
    range?: boolean;
    min?: DateValue;
    max?: DateValue;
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

const monthOptions = monthNames.map((label, index) => ({ value: index + 1, label }));

const yearOptions = computed(() => {
    const thisYear = new Date().getFullYear();
    const first = Math.min(props.min?.year ?? thisYear - 100, month.value.year);
    const last = Math.max(props.max?.year ?? thisYear + 20, month.value.year);

    return Array.from({ length: last - first + 1 }, (_, index) => ({ value: first + index, label: String(first + index) }));
});

const stepClass = cn(
    'inline-flex size-9 items-center justify-center rounded-md hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
    focusClass,
);
</script>

<template>
    <component
        :is="parts.Root"
        v-slot="{ grid, weekDays }"
        :model-value="value"
        :placeholder="month"
        :min-value="min"
        :max-value="max"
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
            <component :is="parts.Prev" :class="stepClass" aria-label="Previous month"><ChevronLeft class="size-4" :stroke-width="1.5" /></component>
            <div class="flex gap-1.5">
                <XDateJumper :model-value="month.month" label="Month" :options="monthOptions" @update:model-value="month = month.set({ month: Number($event) })" />
                <XDateJumper :model-value="month.year" label="Year" :options="yearOptions" @update:model-value="month = month.set({ year: Number($event) })" />
            </div>
            <component :is="parts.Next" :class="stepClass" aria-label="Next month"><ChevronRight class="size-4" :stroke-width="1.5" /></component>
        </div>
        <component :is="parts.Grid" v-for="page in grid" :key="page.value.toString()" class="border-separate border-spacing-y-0.5">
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
                        <component
                            :is="parts.Day"
                            :day="day"
                            :month="page.value"
                            :class="
                                cn(
                                    'flex size-9 cursor-pointer items-center justify-center rounded-md text-sm tabular-nums hover:bg-muted data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-muted data-outside-view:text-muted-foreground data-today:font-semibold data-today:underline data-today:underline-offset-4',
                                    range
                                        ? 'data-selected:bg-muted data-selection-end:bg-primary data-selection-end:text-primary-foreground data-selection-start:bg-primary data-selection-start:text-primary-foreground'
                                        : 'data-selected:bg-primary data-selected:text-primary-foreground',
                                    focusClass,
                                )
                            "
                        />
                    </component>
                </component>
            </component>
        </component>
    </component>
</template>
