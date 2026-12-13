<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui';
import { computed, ref, useId, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XErrorTip, XFieldHint } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<boolean | 'indeterminate' | null>({ default: false });

const props = defineProps<{
    id?: string;
    label?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    class?: HTMLAttributes['class'];
}>();

const fallbackId = useId();
const controlId = computed(() => props.id ?? fallbackId);
const messageId = computed(() => `${controlId.value}-message`);

// The tick draws itself when it changes, not when the page loads.
const changed = ref(false);

watch(model, () => (changed.value = true));
</script>

<template>
    <div :class="cn('x-checkbox flex items-start gap-3', disabled && 'opacity-50', props.class)">
        <CheckboxRoot
            v-bind="$attrs"
            :id="controlId"
            v-model="model"
            :disabled="disabled"
            :aria-describedby="error || hint ? messageId : undefined"
            :aria-invalid="error ? true : undefined"
            :aria-required="required || undefined"
            :class="
                cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-[min(var(--radius),0.375rem)] border border-border-strong bg-card transition-colors disabled:cursor-not-allowed aria-invalid:border-destructive data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground',
                    focusClass,
                )
            "
        >
            <CheckboxIndicator>
                <XIcon name="minus" v-if="model === 'indeterminate'" class="size-3.5" :stroke-extra="1" />
                <XIcon name="check" v-else :class="cn('size-3.5', changed && '[&_path]:animate-draw')" :stroke-extra="1" />
            </CheckboxIndicator>
        </CheckboxRoot>
        <div v-if="label || $slots.default || hint || error" class="flex min-w-0 flex-col gap-1">
            <label v-if="label || $slots.default" :for="controlId" class="text-sm leading-5">
                <slot>{{ label }}</slot><span v-if="required" class="ml-1 text-destructive-ink" aria-hidden="true">*</span>
            </label>
            <XErrorTip v-if="error" :id="messageId">{{ error }}</XErrorTip>
            <XFieldHint v-else-if="hint" :id="messageId">{{ hint }}</XFieldHint>
        </div>
    </div>
</template>
