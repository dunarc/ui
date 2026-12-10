<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XSelectButtonOption, XSelectButtonValue } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<XSelectButtonValue | XSelectButtonValue[] | null>({ default: null });

const props = withDefaults(
    defineProps<{
        options: XSelectButtonOption[];
        multiple?: boolean;
        /** Let the last choice be switched off. */
        clearable?: boolean;
        size?: 'sm' | 'md';
        /** Full width, with equal segments. */
        block?: boolean;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds hidden inputs for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md' },
);

const values = computed(() => (Array.isArray(model.value) ? model.value : model.value === null ? [] : [model.value]));

// Reka compares plain strings, so positions stand in for values. That also allows booleans.
const positions = computed(() =>
    props.options.flatMap((option, index) => (values.value.includes(option.value) ? [String(index)] : [])),
);

function update(next: unknown): void {
    const chosen = [next ?? []].flat().map((position) => props.options[Number(position)]!.value);

    if (chosen.length === 0 && !props.clearable) {
        return;
    }

    model.value = props.multiple ? chosen : (chosen[0] ?? null);
}
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <ToggleGroupRoot
            :id="control.id"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            :data-invalid="error ? '' : undefined"
            v-bind="$attrs"
            :type="multiple ? 'multiple' : 'single'"
            :model-value="multiple ? positions : (positions[0] ?? '')"
            :disabled="disabled"
            :class="
                cn(
                    'x-select-button max-w-full gap-1 overflow-x-auto rounded-lg border border-transparent bg-muted p-1',
                    size === 'sm' ? 'h-control-sm' : 'h-control',
                    block ? 'flex w-full' : 'inline-flex w-fit',
                    error && 'border-destructive',
                    disabled && 'opacity-50',
                    props.class,
                )
            "
            @update:model-value="update"
        >
            <ToggleGroupItem
                v-for="(option, index) in options"
                :key="index"
                :value="String(index)"
                :disabled="option.disabled"
                :aria-label="option.iconOnly ? option.label : undefined"
                :class="
                    cn(
                        'inline-flex h-full items-center justify-center gap-2 rounded-[calc(var(--radius)-0.25rem)] px-control-x text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none data-disabled:opacity-50 data-[state=on]:bg-card data-[state=on]:text-foreground',
                        focusClass,
                        'focus-visible:-outline-offset-2',
                        size === 'sm' && 'px-3 text-xs',
                        block && 'min-w-0 flex-1 px-2',
                    )
                "
            >
                <XIcon :icon="option.icon" v-if="option.icon" class="size-4 shrink-0" />
                <span v-if="!option.iconOnly" class="truncate">{{ option.label }}</span>
            </ToggleGroupItem>
        </ToggleGroupRoot>
        <template v-if="name">
            <input v-for="value in values" :key="String(value)" type="hidden" :name="multiple ? `${name}[]` : name" :value="value" />
        </template>
    </XField>
</template>
