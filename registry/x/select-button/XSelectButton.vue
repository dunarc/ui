<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui';
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { highlightClass, useXHighlight } from '@/components/x/lib/highlight';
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

// With several choices on, each keeps its own background, so the highlight only glides for one.
const root = ref();
const highlight = useXHighlight(root, () => (props.multiple ? null : '[data-state="on"]'));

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
            ref="root"
            :id="control.id"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            :data-invalid="error ? '' : undefined"
            :data-highlight="highlight.ready.value ? '' : undefined"
            v-bind="$attrs"
            :type="multiple ? 'multiple' : 'single'"
            :model-value="multiple ? positions : (positions[0] ?? '')"
            :disabled="disabled"
            :class="
                cn(
                    'x-select-button relative isolate max-w-full gap-1 overflow-x-auto rounded-lg border border-transparent bg-muted p-1',
                    size === 'sm' ? 'h-control-sm' : 'h-control',
                    block ? 'flex w-full' : 'inline-flex w-fit',
                    error && 'border-destructive',
                    disabled && 'opacity-50',
                    props.class,
                )
            "
            @update:model-value="update"
        >
            <span aria-hidden="true" :class="cn(highlightClass, 'rounded-[calc(var(--radius)-0.25rem)] bg-card')" :style="highlight.style.value" />
            <ToggleGroupItem
                v-for="(option, index) in options"
                :key="index"
                :value="String(index)"
                :disabled="option.disabled"
                :aria-label="option.iconOnly ? option.label : undefined"
                :class="
                    cn(
                        'x-press relative z-1 inline-flex h-full items-center justify-center gap-2 rounded-[calc(var(--radius)-0.25rem)] px-control-x text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground disabled:pointer-events-none data-disabled:opacity-50 data-[state=on]:bg-card data-[state=on]:text-foreground [[data-highlight]>&]:data-[state=on]:bg-transparent',
                        focusClass,
                        'focus-visible:-outline-offset-2',
                        size === 'sm' && 'px-3 text-xs',
                        block && 'min-w-0 flex-1 px-2',
                    )
                "
            >
                <XIcon :icon="option.icon" v-if="option.icon" class="size-4 shrink-0" />
                <span v-if="!option.iconOnly" class="truncate">{{ option.label }}</span>
                <span v-if="option.count !== undefined && !option.iconOnly" class="font-mono text-xs font-normal text-muted-foreground tabular-nums">{{ option.count }}</span>
            </ToggleGroupItem>
        </ToggleGroupRoot>
        <template v-if="name">
            <input v-for="value in values" :key="String(value)" type="hidden" :name="multiple ? `${name}[]` : name" :value="value" />
        </template>
    </XField>
</template>
