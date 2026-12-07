<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { controlClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        rows?: number;
        /** Grow with the text instead of scrolling. */
        autosize?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { rows: 4, ...xConfig.components.textarea },
);
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <textarea
            v-bind="{ ...control, ...$attrs }"
            v-model="model"
            :rows="rows"
            :style="{ '--rows': `calc(${rows}lh + 1.5rem * var(--density) + 2px)` }"
            :disabled="disabled"
            :class="
                cn(
                    'x-textarea min-h-control w-full min-w-0 rounded-lg px-control-x py-[calc(0.75rem*var(--density))] text-base placeholder:text-muted-foreground md:text-sm',
                    controlClass,
                    autosize && 'field-sizing-content min-h-(--rows) resize-none',
                    props.class,
                )
            "
        />
    </XField>
</template>
