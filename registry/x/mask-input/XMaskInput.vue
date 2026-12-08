<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { bareInputClass, groupClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { applyMask, parseMask, type Masked } from './mask';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        /** `9` a digit, `a` a letter, `A` a capital letter, `*` either. After `?` is optional. */
        mask: string;
        /** `v-model` gets only what was typed, without the fixed characters. */
        unmask?: boolean;
        /** Stands for each character still to type. */
        slotChar?: string;
        /** Replaces the underscores, such as dd/mm/yyyy. Make it as long as the mask. */
        placeholder?: string;
        /** Empties the field on leaving it half filled. */
        clearIncomplete?: boolean;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds a hidden input with the value, for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { slotChar: '_', ...xConfig.components.maskInput },
);

const emit = defineEmits<{ /** Every required character is in. */ complete: [value: string] }>();

const mask = computed(() => parseMask(props.mask));
const text = ref('');
const guide = computed(() => props.placeholder ?? mask.value.parts.map((part) => (typeof part === 'string' ? part : props.slotChar)).join(''));
/** What is left to type, shown after the text. */
const rest = computed(() => (text.value && guide.value.length === mask.value.parts.length ? guide.value.slice(text.value.length) : ''));
const inputmode = computed(() => (mask.value.parts.every((part) => typeof part === 'string' || part.accepts.source === '\\d') ? 'numeric' : 'text'));

/** Fixed characters alone, such as +234, are not a value. */
const valueOf = ({ raw, text }: Masked) => (props.unmask || !raw ? raw : text);

watch(
    [model, mask, () => props.unmask],
    () => {
        if ((model.value ?? '') !== valueOf(applyMask(text.value, mask.value))) {
            text.value = applyMask(model.value ?? '', mask.value, props.unmask).text;
        }
    },
    { immediate: true },
);

function onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const caret = input.selectionStart ?? input.value.length;
    const action = (event as InputEvent).inputType ?? '';
    const before = applyMask(text.value, mask.value);
    const next = applyMask(input.value, mask.value);
    // The caret follows the same typed character, so Backspace and Delete step over a fixed one.
    const typed = applyMask(input.value.slice(0, caret), mask.value).raw.length;
    let position = next.ends[typed - 1] ?? 0;

    if (action === 'deleteContentForward') {
        position = (next.ends[typed] ?? next.text.length + 1) - 1;
    } else if (caret === input.value.length && !action.startsWith('delete')) {
        position = next.text.length;
    }

    if (input.value !== next.text) {
        input.value = next.text;
        input.setSelectionRange(position, position);
    }

    text.value = next.text;
    model.value = valueOf(next);

    if (next.complete && !before.complete) {
        emit('complete', valueOf(next));
    }
}

function onBlur(): void {
    const { raw, complete } = applyMask(text.value, mask.value);

    if (text.value && (!raw || (props.clearIncomplete && !complete))) {
        text.value = '';
        model.value = '';
    }
}
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <div :class="cn('x-mask-input tabular-nums', groupClass, props.class)">
            <span class="pointer-events-none absolute inset-0 flex items-center overflow-hidden px-control-x whitespace-pre" aria-hidden="true">
                <span class="invisible">{{ text }}</span><span class="text-muted-foreground">{{ rest }}</span>
            </span>
            <input
                type="text"
                :inputmode="inputmode"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                v-bind="{ ...control, ...$attrs }"
                data-control
                :value="text"
                :placeholder="guide"
                :disabled="disabled"
                :class="cn(bareInputClass, 'relative')"
                @input="onInput"
                @blur="onBlur"
            />
        </div>
        <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />
    </XField>
</template>
