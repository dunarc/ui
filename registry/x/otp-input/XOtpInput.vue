<script setup lang="ts">
import { PinInputInput, PinInputRoot } from 'reka-ui';
import { ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { inputClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: '' });

const props = withDefaults(
    defineProps<{
        length?: number;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds a hidden input for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { length: 6 },
);

const emit = defineEmits<{ complete: [code: string] }>();

type Digits = (number | undefined)[];

const toDigits = (code: string): Digits => [...code.replace(/\D/g, '')].map(Number);
const toCode = (digits: Digits): string => digits.map((digit) => digit ?? '').join('');

// Kept apart from the model, because a cleared box leaves a gap that a string cannot hold.
const digits = ref<Digits>(toDigits(model.value));

watch(model, (code) => {
    if (code !== toCode(digits.value)) {
        digits.value = toDigits(code);
    }
});

function update(next: Digits): void {
    digits.value = next;
    model.value = toCode(next);
}
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <PinInputRoot
            :id="control.id"
            role="group"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            v-bind="$attrs"
            type="number"
            otp
            :model-value="digits"
            :disabled="disabled"
            :class="cn('x-otp-input flex gap-2', props.class)"
            @update:model-value="update"
            @complete="emit('complete', toCode($event))"
        >
            <PinInputInput
                v-for="position in length"
                :key="position"
                :index="position - 1"
                :aria-label="`Digit ${position} of ${length}`"
                :aria-invalid="error ? true : undefined"
                :class="cn(inputClass, 'max-w-control flex-1 px-0 text-center font-medium tabular-nums')"
            />
        </PinInputRoot>
        <input v-if="name" type="hidden" :name="name" :value="model" />
    </XField>
</template>
