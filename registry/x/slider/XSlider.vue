<script setup lang="ts" generic="T extends number | number[]">
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

/** A number, or an array with one number for each handle. */
const model = defineModel<T>({ required: true });

const props = withDefaults(
    defineProps<{
        min?: number;
        max?: number;
        step?: number;
        /** Smallest distance between two handles. */
        minGap?: number;
        orientation?: 'horizontal' | 'vertical';
        /** Writes the value opposite the label. */
        showValue?: boolean;
        /** How the value is written and read aloud: `Intl.NumberFormat` options, or a function. */
        format?: Intl.NumberFormatOptions | ((value: number) => string);
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        disabled?: boolean;
        /** Adds hidden inputs for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { min: 0, max: 100, step: 1, minGap: 0, orientation: 'horizontal', showValue: true, ...xConfig.components.slider },
);

const emit = defineEmits<{ /** Let go of the handle, or pressed a key. Use it to search or save. */ commit: [value: T] }>();

const isRange = computed(() => Array.isArray(model.value));
const values = computed(() => [model.value].flat() as number[]);
const vertical = computed(() => props.orientation === 'vertical');

const toModel = (next: number[]) => (isRange.value ? next : next[0]) as T;
const write = (value: number) => (typeof props.format === 'function' ? props.format(value) : new Intl.NumberFormat('en', props.format).format(value));
</script>

<template>
    <XField group :id="id" :label="label" :hint="hint" :error="error">
        <template v-if="showValue" #label-aside><span class="text-sm text-muted-foreground tabular-nums" aria-hidden="true">{{ values.map(write).join(' – ') }}</span></template>
        <template #default="{ control }">
            <!-- One handle carries the name itself. With more, the name belongs to the group and each handle says which it is. -->
            <SliderRoot
                :id="control.id"
                v-bind="isRange ? { role: 'group', 'aria-labelledby': control['aria-labelledby'], 'aria-describedby': control['aria-describedby'], ...$attrs } : {}"
                :model-value="values"
                :min="min"
                :max="max"
                :step="step"
                :min-steps-between-thumbs="minGap / step"
                :orientation="orientation"
                :disabled="disabled"
                :class="cn('x-slider relative flex touch-none items-center select-none data-disabled:opacity-50', vertical ? 'h-40 w-6 flex-col' : 'h-6 w-full', !disabled && 'cursor-pointer', props.class)"
                @update:model-value="model = toModel($event ?? values)"
                @value-commit="emit('commit', toModel($event))"
            >
                <SliderTrack :class="cn('relative grow overflow-hidden rounded-pill bg-border', vertical ? 'w-1.5' : 'h-1.5')">
                    <SliderRange :class="cn('absolute bg-primary-ink', vertical ? 'w-full' : 'h-full')" />
                </SliderTrack>
                <SliderThumb
                    v-for="(value, index) in values"
                    :key="index"
                    v-bind="isRange ? {} : { 'aria-labelledby': control['aria-labelledby'], 'aria-describedby': control['aria-describedby'], ...$attrs }"
                    :aria-invalid="control['aria-invalid']"
                    :aria-valuetext="format ? write(value) : undefined"
                    :class="cn('block size-5 rounded-pill border-2 border-primary-ink bg-background after:absolute after:-inset-3 aria-invalid:border-destructive-ink', !disabled && 'cursor-grab active:cursor-grabbing', focusClass)"
                />
            </SliderRoot>
            <template v-if="name">
                <input v-for="(value, index) in values" :key="index" type="hidden" :name="isRange ? `${name}[]` : name" :value="value" />
            </template>
        </template>
    </XField>
</template>
