<script setup lang="ts">
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { bareInputClass, groupClass } from '@/components/x/lib/control';
import { motionOf, motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import { XNumberTicker } from '@/components/x/number-ticker';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<number | null>({ default: null });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        min?: number;
        max?: number;
        step?: number;
        /** For example { style: 'percent' } or { maximumFractionDigits: 2 }. */
        format?: Intl.NumberFormatOptions;
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { step: 1 },
);

// While the buttons change the value, its digits roll over the input. Typing shows the input at once.
const box = ref<HTMLElement>();
const stepping = ref(false);
const shownValue = computed(() => (model.value === null ? '' : new Intl.NumberFormat('en', props.format).format(model.value)));
let timer: ReturnType<typeof setTimeout> | undefined;

function rollDigits(): void {
    if (motionOf(box.value) === 'none') {
        return;
    }

    stepping.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (stepping.value = false), motionTime(box.value, 'spring-duration') + 150);
}

function stopStepping(): void {
    clearTimeout(timer);
    stepping.value = false;
}

// Holding a button keeps stepping, so each new value keeps the digits up a little longer.
watch(model, () => stepping.value && rollDigits());
onBeforeUnmount(() => clearTimeout(timer));

const stepClass =
    'flex w-control shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40';
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <NumberFieldRoot
            :id="control.id"
            :model-value="model"
            :min="min"
            :max="max"
            :step="step"
            :step-snapping="false"
            :disabled="disabled"
            :format-options="format"
            :name="name"
            locale="en"
            disable-wheel-change
            :class="cn('x-number-field', groupClass, props.class)"
            @update:model-value="model = $event ?? null"
        >
            <NumberFieldDecrement :class="stepClass" aria-label="Decrease" @pointerdown="rollDigits"><XIcon name="minus" class="size-control-icon" /></NumberFieldDecrement>
            <span ref="box" class="relative flex min-w-0 flex-1">
                <NumberFieldInput
                    v-bind="{ ...control, ...$attrs }"
                    data-control
                    :class="cn(bareInputClass, 'px-0 text-center tabular-nums', stepping && 'text-transparent')"
                    @keydown="stopStepping"
                />
                <!-- Always there, so it can roll from the old value. Shown only while the buttons are used. -->
                <span aria-hidden="true" :class="cn('pointer-events-none absolute inset-0 flex items-center justify-center', !stepping && 'invisible')">
                    <XNumberTicker :value="shownValue" />
                </span>
            </span>
            <NumberFieldIncrement :class="stepClass" aria-label="Increase" @pointerdown="rollDigits"><XIcon name="plus" class="size-control-icon" /></NumberFieldIncrement>
        </NumberFieldRoot>
    </XField>
</template>
