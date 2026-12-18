<script setup lang="ts">
import { PopoverAnchor, PopoverTrigger } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XCombobox, type XOption, type XOptionValue } from '@/components/x/combobox';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { focusClass, groupClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<XOptionValue | XOptionValue[] | null>({ default: null });

const props = withDefaults(
    defineProps<{
        options: XOption[];
        multiple?: boolean;
        /** Show a search box. Use it for more than about ten options. */
        filter?: boolean;
        /** How several choices look: "Lagos +2", or a chip each. */
        display?: 'text' | 'chips';
        clearable?: boolean;
        placeholder?: string;
        searchPlaceholder?: string;
        emptyText?: string;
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
    { display: 'text', placeholder: 'Select…', ...xConfig.components.select },
);

defineSlots<{
    'label-aside'?: () => unknown;
    /** The chosen option, for a single select. */
    value?: (props: { option: XOption }) => unknown;
    option?: (props: { option: XOption; selected: boolean }) => unknown;
    /** The inside of each chip, with `display="chips"`. */
    chip?: (props: { option: XOption }) => unknown;
}>();

const values = computed(() => (Array.isArray(model.value) ? model.value : model.value === null ? [] : [model.value]));

function summary(selected: XOption[]): string {
    return selected.length > 1 ? `${selected[0]!.label} +${selected.length - 1}` : (selected[0]?.label ?? props.placeholder);
}

function remove(value: XOptionValue): void {
    model.value = values.value.filter((current) => current !== value);
}

const iconButtonClass = cn(
    'pointer-events-auto relative inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground',
    focusClass,
);
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <template v-if="$slots['label-aside']" #label-aside><slot name="label-aside" /></template>
        <template #default="{ control }">
            <XCombobox
                v-model="model"
                :options="options"
                :multiple="multiple"
                :filter="filter"
                :list-label="label"
                :search-placeholder="searchPlaceholder"
                :empty-text="emptyText"
            >
                <template #trigger="{ trigger, selected }">
                    <PopoverAnchor as-child>
                        <div :class="cn('x-select', groupClass, props.class)">
                            <!-- The button covers the control. Chips and clear sit above it, because buttons cannot be nested. -->
                            <PopoverTrigger as-child>
                                <button
                                    v-bind="{ ...control, ...$attrs, ...trigger }"
                                    type="button"
                                    data-control
                                    :disabled="disabled"
                                    class="absolute -inset-px rounded-[inherit] outline-none disabled:cursor-not-allowed"
                                >
                                    <span class="sr-only">{{ selected.map((option) => option.label).join(', ') || placeholder }}</span>
                                </button>
                            </PopoverTrigger>
                            <div class="pointer-events-none flex min-w-0 flex-1 items-center gap-2 px-control-x">
                                <div v-if="multiple && display === 'chips' && selected.length" class="flex min-w-0 flex-1 flex-wrap gap-1.5 py-1.5">
                                    <span
                                        v-for="option in selected"
                                        :key="option.value"
                                        :class="['inline-flex h-6 max-w-full items-center rounded-full bg-muted pl-2.5 text-xs', disabled && 'pr-2.5']"
                                    >
                                        <span class="flex min-w-0 items-center gap-1.5 truncate" aria-hidden="true"><slot name="chip" :option="option">{{ option.label }}</slot></span>
                                        <button
                                            v-if="!disabled"
                                            type="button"
                                            :class="cn(iconButtonClass, 'size-6 rounded-full focus-visible:-outline-offset-2')"
                                            :aria-label="`Remove ${option.label}`"
                                            @click="remove(option.value)"
                                        >
                                            <XIcon name="close" class="size-3.5" />
                                        </button>
                                    </span>
                                </div>
                                <div v-else-if="!multiple && selected[0] && $slots.value" class="min-w-0 flex-1" aria-hidden="true">
                                    <slot name="value" :option="selected[0]" />
                                </div>
                                <span v-else :class="cn('min-w-0 flex-1 truncate', !selected.length && 'text-muted-foreground')" aria-hidden="true">
                                    {{ summary(selected) }}
                                </span>
                                <button
                                    v-if="clearable && selected.length && !disabled"
                                    type="button"
                                    :class="cn(iconButtonClass, 'size-6')"
                                    :aria-label="label ? `Clear ${label}` : 'Clear'"
                                    @click="model = multiple ? [] : null"
                                >
                                    <XIcon name="close" class="size-4" />
                                </button>
                                <XIcon name="chevronDown" class="size-4 shrink-0 text-muted-foreground" />
                            </div>
                        </div>
                    </PopoverAnchor>
                </template>
                <template v-if="$slots.option" #option="slotProps"><slot name="option" v-bind="slotProps" /></template>
            </XCombobox>
            <template v-if="name">
                <input v-for="value in values" :key="value" type="hidden" :name="multiple ? `${name}[]` : name" :value="value" />
            </template>
        </template>
    </XField>
</template>
