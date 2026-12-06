<script setup lang="ts" generic="T extends object">
import { computed } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XSelect } from '@/components/x/select';
import { datePresets, defaultPresets, presetRange } from './dates';
import { isDateValue } from './filters';
import type { XTableDatePreset, XTableFilter, XTableFilterValue } from './types';

const model = defineModel<XTableFilterValue>({ default: null });

const props = defineProps<{ filter: XTableFilter<T> }>();

const chosen = computed(() => (Array.isArray(model.value) ? model.value : []));
const date = computed(() => (isDateValue(model.value) ? model.value : null));
const options = computed(() => (props.filter.type === 'date' ? [] : props.filter.options));
const selectOptions = computed(() => options.value.map((option) => ({ ...option, description: option.count === undefined ? undefined : String(option.count) })));
const presetOptions = computed(() => (props.filter.type === 'date' ? (props.filter.presets ?? defaultPresets) : []).map((value) => ({ value, label: datePresets[value] })));

function toggle(value: string | number): void {
    model.value = chosen.value.includes(value) ? chosen.value.filter((other) => other !== value) : [...chosen.value, value];
}

function setPreset(value: unknown): void {
    model.value = value ? presetRange(value as XTableDatePreset) : null;
}

function setRange(value: XDateValue): void {
    model.value = value && typeof value === 'object' ? { preset: 'custom', ...value } : null;
}
</script>

<template>
    <div v-if="filter.type === 'date'" class="flex flex-col gap-3">
        <XSelect :model-value="date?.preset ?? null" :label="filter.label" placeholder="Any time" clearable :options="presetOptions" @update:model-value="setPreset" />
        <XDatePicker v-if="date?.preset === 'custom'" mode="range" aria-label="Custom dates" :model-value="{ start: date.start, end: date.end }" @update:model-value="setRange" />
    </div>
    <XSelect
        v-else-if="filter.type === 'select' || filter.type === 'multiselect'"
        :model-value="filter.type === 'select' ? ((model as string | number | null) ?? null) : chosen"
        :label="filter.label"
        placeholder="Any"
        clearable
        display="chips"
        :multiple="filter.type === 'multiselect'"
        :filter="options.length > 10"
        :options="selectOptions"
        @update:model-value="model = $event"
    />
    <XField v-else v-slot="{ control }" group :label="filter.label">
        <div role="group" :aria-labelledby="control['aria-labelledby']" :class="cn('flex', filter.type === 'checkbox' ? 'flex-col gap-3 pt-1' : 'flex-wrap gap-2')">
            <template v-for="option in options" :key="option.value">
                <XCheckbox v-if="filter.type === 'checkbox'" :model-value="chosen.includes(option.value)" @update:model-value="toggle(option.value)">
                    {{ option.label }}<span v-if="option.count !== undefined" class="ml-1.5 text-muted-foreground tabular-nums">{{ option.count }}</span>
                </XCheckbox>
                <button
                    v-else-if="filter.type === 'swatch'"
                    type="button"
                    :aria-label="option.label"
                    :aria-pressed="chosen.includes(option.value)"
                    :title="option.label"
                    :class="cn('size-9 rounded-full border border-border-strong outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-foreground', focusClass, 'focus-visible:outline-3')"
                    :style="{ backgroundColor: String(option.value) }"
                    @click="toggle(option.value)"
                />
                <XButton
                    v-else
                    size="sm"
                    shape="pill"
                    class="font-normal"
                    :severity="model === option.value ? 'primary' : 'secondary'"
                    :aria-pressed="model === option.value"
                    @click="model = model === option.value ? null : option.value"
                >
                    {{ option.label }}<span v-if="option.count !== undefined" class="ml-1.5 tabular-nums opacity-70">{{ option.count }}</span>
                </XButton>
            </template>
        </div>
    </XField>
</template>
