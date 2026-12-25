<script setup lang="ts">
import { getLocalTimeZone, today, type DateValue } from '@internationalized/date';
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type DateRange } from 'reka-ui';
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { focusClass, groupClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { currentTime, formatValue, isoDay, isoTime, toDay, toTime, type XDateMode, type XDateRange, type XDateValue, type XHourCycle } from './dates';
import { resolveDayPresets, resolvePresets, type XDatePresetOption, type XDayPresetOption } from './presets';
import XDateCalendar from './XDateCalendar.vue';
import XDateJumper from './XDateJumper.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

defineOptions({ inheritAttrs: false });

/** 2026-12-06, 2026-12-06T09:30, 09:30, or { start, end } for a range. Empty is null. */
const model = defineModel<XDateValue>({ default: null });

const props = withDefaults(
    defineProps<{
        mode?: XDateMode;
        /** First day that can be picked, such as 2026-12-06. */
        min?: string;
        /** Last day that can be picked. */
        max?: string;
        /** Days that can't be picked, such as weekends: return true for 2026-12-25 to block it, or a reason such as 'Christmas Day' to block it and say why in a tooltip. A range can cross them, but can't start or end on one. */
        disabledDates?: (day: string) => boolean | string;
        /** Quick choices. For a range they sit beside the calendar, and true shows Today, Last 7 days, Last 30 days, This month and Last month. For a date they sit above it, and true shows Today, Tomorrow, Next Friday, In 2 weeks and End of month. */
        presets?: boolean | XDatePresetOption[] | XDayPresetOption[];
        /** Months side by side. Phones always show one. */
        months?: 1 | 2;
        hourCycle?: XHourCycle;
        minuteStep?: number;
        clearable?: boolean;
        placeholder?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds hidden inputs for native form submission. A range adds name[start] and name[end]. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { mode: 'date', months: 1, hourCycle: '24', minuteStep: 1, ...xConfig.components.datePicker },
);

defineSlots<{
    /** Your own button in place of the field, such as a small chip. It gets the picked value as text, or the placeholder. */
    trigger?: (props: { display: string; placeholder: string; open: boolean }) => unknown;
}>();

const placeholders = { date: 'Pick a date', datetime: 'Pick a date and time', time: 'Pick a time', range: 'Pick a date range' };

const open = ref(false);
const month = shallowRef<DateValue>(today(getLocalTimeZone()));
/** A range being picked. It reaches the model once both ends are chosen. */
const draft = shallowRef<DateRange | null>(null);

const text = computed(() => (typeof model.value === 'string' ? model.value : ''));
const display = computed(() => formatValue(model.value, props.mode, props.hourCycle));
const minDay = computed(() => toDay(props.min));
const maxDay = computed(() => toDay(props.max));
const time = computed(() => toTime(text.value));

const todayBlocked = computed(() => {
    const day = today(getLocalTimeZone());

    return props.mode !== 'time' && (allowed(day).compare(day) !== 0 || Boolean(props.disabledDates?.(isoDay(day))));
});

/** Reka asks with its own date type; the prop takes the same text the model uses. */
const unavailable = computed(() => (props.disabledDates ? (day: DateValue) => Boolean(props.disabledDates!(isoDay(day))) : undefined));

/** The text disabledDates gave for a blocked day, if it gave one. */
function reason(day: DateValue): string | undefined {
    const answer = props.disabledDates?.(isoDay(day));

    return typeof answer === 'string' && answer ? answer : undefined;
}

/** Two months need room, so phones keep one. */
const wide = ref(false);
let media: MediaQueryList | undefined;
const readWidth = () => (wide.value = media?.matches ?? false);

onMounted(() => {
    media = window.matchMedia?.('(min-width: 40rem)');
    readWidth();
    media?.addEventListener('change', readWidth);
});

onBeforeUnmount(() => media?.removeEventListener('change', readWidth));

const shownMonths = computed(() => (props.months === 2 && wide.value ? 2 : 1));

/** Worked out when the calendar opens, so Today is always today. */
const presetList = shallowRef<{ label: string; range: XDateRange; outside: boolean }[]>([]);

/** The same for a single date: each preset is one day. */
const dayPresetList = shallowRef<{ label: string; date: string; outside: boolean }[]>([]);

function readPresets(): void {
    dayPresetList.value =
        props.mode === 'date'
            ? resolveDayPresets(props.presets as boolean | XDayPresetOption[] | undefined).map(({ label, date }) => ({
                label,
                date,
                outside: Boolean((props.min && date < props.min) || (props.max && date > props.max) || props.disabledDates?.(date)),
            }))
            : [];

    presetList.value =
        props.mode === 'range'
            ? resolvePresets(props.presets as boolean | XDatePresetOption[] | undefined).map(({ label, range }) => ({
                label,
                range,
                outside: Boolean((props.min && range.start < props.min) || (props.max && range.end > props.max)),
            }))
            : [];
}

const isPicked = (range: XDateRange) => typeof model.value === 'object' && model.value?.start === range.start && model.value?.end === range.end;

function pickDay(date: string): void {
    model.value = date;
    open.value = false;
}

function pickPreset(range: XDateRange): void {
    model.value = { ...range };
    open.value = false;
}

const hiddenInputs = computed((): [string, string][] => {
    if (!props.name) {
        return [];
    }

    return model.value && typeof model.value === 'object'
        ? [
            [`${props.name}[start]`, model.value.start],
            [`${props.name}[end]`, model.value.end],
        ]
        : [[props.name, text.value]];
});

function allowed(day: DateValue): DateValue {
    if (minDay.value && day.compare(minDay.value) < 0) {
        return minDay.value;
    }

    return maxDay.value && day.compare(maxDay.value) > 0 ? maxDay.value : day;
}

watch(open, (isOpen) => {
    if (!isOpen) {
        return;
    }

    readPresets();

    const range = model.value && typeof model.value === 'object' ? model.value : undefined;
    const start = toDay(range?.start);

    draft.value = start ? { start, end: toDay(range?.end) } : null;
    month.value = start ?? toDay(text.value) ?? allowed(today(getLocalTimeZone()));
});

function pick(value: DateValue | DateRange): void {
    if ('start' in value) {
        draft.value = value;

        if (value.start && value.end) {
            model.value = { start: isoDay(value.start), end: isoDay(value.end) };
            open.value = false;
        }
    } else if (props.mode === 'datetime') {
        model.value = `${isoDay(value)}T${time.value || currentTime(props.minuteStep)}`;
    } else {
        model.value = isoDay(value);
        open.value = false;
    }
}

function writeTime(next: string): void {
    model.value = props.mode === 'time' ? next : `${isoDay(toDay(text.value) ?? allowed(today(getLocalTimeZone())))}T${next}`;
}

function pickNow(): void {
    const day = isoDay(today(getLocalTimeZone()));

    if (props.mode === 'range') {
        model.value = { start: day, end: day };
    } else if (props.mode === 'date') {
        model.value = day;
    } else {
        model.value = props.mode === 'time' ? currentTime(props.minuteStep) : `${day}T${currentTime(props.minuteStep)}`;
    }

    open.value = false;
}

const hour24 = computed(() => Number(time.value.slice(0, 2)));
const minuteNumber = computed(() => Number(time.value.slice(3)));

const hour = computed({
    get: () => (time.value === '' ? '' : props.hourCycle === '24' ? hour24.value : hour24.value % 12 || 12),
    set: (value) => {
        const next = Number(value);

        writeTime(isoTime(props.hourCycle === '24' ? next : (next % 12) + (hour24.value >= 12 ? 12 : 0), minuteNumber.value));
    },
});

const minute = computed({
    get: () => (time.value === '' ? '' : minuteNumber.value),
    set: (value) => writeTime(isoTime(hour24.value, Number(value))),
});

const period = computed({
    get: () => (hour24.value < 12 ? 'AM' : 'PM'),
    set: (value) => writeTime(isoTime((hour24.value % 12) + (value === 'PM' ? 12 : 0), minuteNumber.value)),
});

const hourOptions = computed(() =>
    props.hourCycle === '24'
        ? Array.from({ length: 24 }, (_, value) => ({ value, label: String(value).padStart(2, '0') }))
        : Array.from({ length: 12 }, (_, index) => ({ value: index || 12, label: String(index || 12) })),
);

// A stored minute that is off the step still has to show.
const minuteOptions = computed(() =>
    Array.from({ length: 60 }, (_, value) => ({ value, label: String(value).padStart(2, '0') })).filter(
        ({ value }) => value % props.minuteStep === 0 || value === minute.value,
    ),
);
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required" :class="$slots.trigger && 'w-auto'">
        <PopoverRoot v-model:open="open">
            <PopoverTrigger v-if="$slots.trigger" as-child>
                <slot name="trigger" :display="display" :placeholder="placeholder || placeholders[mode]" :open="open" />
            </PopoverTrigger>
            <PopoverAnchor v-else as-child>
                <div :class="cn('x-date-picker', groupClass, props.class)">
                    <PopoverTrigger as-child>
                        <button
                            v-bind="$attrs"
                            :id="control.id"
                            type="button"
                            data-control
                            :disabled="disabled"
                            :aria-label="[label ?? $attrs['aria-label'], display || placeholder || placeholders[mode], required && 'required'].filter(Boolean).join(', ')"
                            :aria-describedby="control['aria-describedby']"
                            :aria-invalid="control['aria-invalid']"
                            class="flex min-w-0 flex-1 items-center gap-2.5 rounded-[inherit] px-control-x text-start outline-none disabled:cursor-not-allowed"
                        >
                            <XIcon :icon="mode === 'time' ? xIcons.time : xIcons.calendar" class="size-control-icon shrink-0 text-muted-foreground" />
                            <span :class="cn('truncate tabular-nums', !display && 'text-muted-foreground')">{{ display || placeholder || placeholders[mode] }}</span>
                        </button>
                    </PopoverTrigger>
                    <button
                        v-if="clearable && display && !disabled"
                        type="button"
                        :class="cn('mr-control-x inline-flex size-6 shrink-0 items-center justify-center self-center rounded-sm text-muted-foreground hover:text-foreground', focusClass)"
                        :aria-label="label ? `Clear ${label}` : 'Clear'"
                        @click="model = null"
                    >
                        <XIcon name="close" class="size-4" />
                    </button>
                </div>
            </PopoverAnchor>
            <PopoverPortal>
                <PopoverContent
                    align="start"
                    :side-offset="4"
                    prioritize-position
                    :collision-padding="8"
                    :aria-label="label ?? placeholders[mode]"
                    :class="cn(menuClass, 'max-h-[calc(100dvh-1rem)] overflow-y-auto p-3')"
                >
                    <div v-if="dayPresetList.length" role="group" aria-label="Quick dates" class="mb-2.5 flex flex-wrap gap-1.5">
                        <button
                            v-for="preset in dayPresetList"
                            :key="preset.label"
                            type="button"
                            :disabled="preset.outside"
                            :aria-pressed="model === preset.date"
                            :class="cn('h-7 rounded-md bg-muted px-2.5 text-xs whitespace-nowrap hover:bg-muted-foreground/15 disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-primary aria-pressed:text-primary-foreground', focusClass)"
                            @click="pickDay(preset.date)"
                        >
                            {{ preset.label }}
                        </button>
                    </div>
                    <div :class="cn(presetList.length && 'flex flex-col gap-3 sm:flex-row')">
                        <div v-if="presetList.length" role="group" aria-label="Quick ranges" class="flex flex-wrap gap-1 border-border max-sm:border-b max-sm:pb-3 sm:w-36 sm:flex-col sm:border-e sm:pe-3">
                            <button
                                v-for="preset in presetList"
                                :key="preset.label"
                                type="button"
                                :disabled="preset.outside"
                                :aria-pressed="isPicked(preset.range)"
                                :class="
                                    cn(
                                        'rounded-md px-2.5 py-1.5 text-start text-sm whitespace-nowrap hover:bg-muted disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-muted aria-pressed:font-medium',
                                        focusClass,
                                    )
                                "
                                @click="pickPreset(preset.range)"
                            >
                                {{ preset.label }}
                            </button>
                        </div>
                        <XDateCalendar
                            v-if="mode !== 'time'"
                            v-model:month="month"
                            :value="mode === 'range' ? draft : (toDay(text) ?? null)"
                            :range="mode === 'range'"
                            :min="minDay"
                            :max="maxDay"
                            :unavailable="unavailable"
                            :reason="reason"
                            :months="shownMonths"
                            @pick="pick"
                        />
                    </div>
                    <div
                        v-if="mode === 'time' || mode === 'datetime'"
                        :class="cn('flex items-center justify-center gap-1.5', mode === 'datetime' && 'mt-2 border-t border-border pt-3')"
                    >
                        <XDateJumper v-model="hour" label="Hour" :options="hourOptions" />
                        <span class="text-muted-foreground" aria-hidden="true">:</span>
                        <XDateJumper v-model="minute" label="Minute" :options="minuteOptions" />
                        <XDateJumper
                            v-if="hourCycle === '12'"
                            v-model="period"
                            label="AM or PM"
                            :options="[{ value: 'AM', label: 'AM' }, { value: 'PM', label: 'PM' }]"
                        />
                    </div>
                    <!-- Presets already offer Today. -->
                    <XButton v-if="!presetList.length && !dayPresetList.length" block size="sm" severity="neutral" scheme="ghost" class="mt-2" :disabled="todayBlocked" @click="pickNow">
                        {{ mode === 'time' || mode === 'datetime' ? 'Now' : 'Today' }}
                    </XButton>
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>
        <input v-for="[key, value] in hiddenInputs" :key="key" type="hidden" :name="key" :value="value" />
    </XField>
</template>
