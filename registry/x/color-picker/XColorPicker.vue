<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { focusClass, groupClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { checks, defaultSwatches, paint, readColor, textOn, writeColor, type XColorSwatch } from './colors';
import XColorPanel from './XColorPanel.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

/** Hex, such as #0f766e, or #0f766e80 with `alpha`. Empty is ''. */
const model = defineModel<string | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        /** Adds an opacity slider. */
        alpha?: boolean;
        /** Quick choices under the picker. An empty list hides them. */
        swatches?: XColorSwatch[];
        clearable?: boolean;
        /** Shows the picker on the page, without the field and popover. */
        inline?: boolean;
        placeholder?: string;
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
    { swatches: () => xConfig.components.colorPicker?.swatches ?? defaultSwatches, placeholder: xConfig.components.colorPicker?.placeholder ?? 'Pick a color' },
);

defineSlots<{ /** Your own button, in place of the field. */ trigger?: () => unknown }>();

const open = ref(false);
/** What Cancel goes back to. */
let before: string | null = '';

const chosen = computed(() => readColor(model.value, props.alpha));
const shown = computed(() => (chosen.value ? writeColor(chosen.value) : model.value));
const title = computed(() => props.label ?? props.placeholder);

watch(open, (isOpen) => {
    if (isOpen) {
        before = model.value;
    }
});

function cancel(): void {
    model.value = before;
    open.value = false;
}

function use(color: string): void {
    model.value = color;
    open.value = false;
}
</script>

<template>
    <XField v-if="inline" v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required" :class="cn('w-72 max-w-full', props.class)">
        <div
            role="group"
            :id="control.id"
            :aria-label="label ? undefined : title"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            v-bind="$attrs"
            :inert="disabled"
            :class="cn('x-color-picker rounded-card border border-border bg-card p-3.5', error && 'border-destructive', disabled && 'opacity-50')"
        >
            <XColorPanel v-model="model" :title="title" :alpha="alpha" :swatches="swatches" :clearable="clearable" @done="model = $event" />
        </div>
        <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />
    </XField>
    <PopoverRoot v-else v-model:open="open">
        <PopoverTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></PopoverTrigger>
        <XField v-else v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
            <PopoverAnchor as-child>
                <div :class="cn('x-color-picker items-center', groupClass, props.class)">
                    <PopoverTrigger as-child>
                        <button
                            v-bind="$attrs"
                            :id="control.id"
                            type="button"
                            data-control
                            :disabled="disabled"
                            :aria-label="[label ?? $attrs['aria-label'], shown || placeholder, required && 'required'].filter(Boolean).join(', ')"
                            :aria-describedby="control['aria-describedby']"
                            :aria-invalid="control['aria-invalid']"
                            class="flex min-w-0 flex-1 items-center gap-2.5 self-stretch rounded-[inherit] pr-control-x pl-[calc((var(--control-height)-1.75rem)/2)] text-start outline-none disabled:cursor-not-allowed"
                        >
                            <span class="size-7 shrink-0 rounded-md border border-foreground/15" :style="{ background: chosen ? paint(chosen) : checks }" />
                            <span :class="cn('truncate', shown ? 'font-mono uppercase' : 'text-muted-foreground')">{{ shown || placeholder }}</span>
                        </button>
                    </PopoverTrigger>
                    <button v-if="clearable && model && !disabled" type="button" :class="cn('mr-control-x inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground', focusClass)" :aria-label="label ? `Clear ${label}` : 'Clear'" @click="model = ''">
                        <XIcon name="close" class="size-4" />
                    </button>
                </div>
            </PopoverAnchor>
        </XField>
        <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />

        <PopoverPortal>
            <PopoverContent
                align="start"
                :side-offset="6"
                prioritize-position
                :collision-padding="8"
                :aria-label="title"
                :class="cn('x-color-panel', menuClass, 'max-h-[calc(100dvh-1rem)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto p-3.5')"
                @escape-key-down="cancel"
            >
                <XColorPanel v-model="model" :title="title" :alpha="alpha" :swatches="swatches" @done="use">
                    <template #footer="{ color, solid }">
                        <div class="grid grid-cols-2 gap-2.5">
                            <XButton size="sm" severity="secondary" @click="cancel">Cancel</XButton>
                            <!-- Wears the color, so you can judge how it reads. -->
                            <XButton size="sm" class="border border-foreground/15 hover:opacity-90" :style="{ background: solid, color: textOn(color) }" @click="use(writeColor(color))">Use color</XButton>
                        </div>
                    </template>
                </XColorPanel>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
