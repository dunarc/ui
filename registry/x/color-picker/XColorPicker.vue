<script setup lang="ts">
import { Check, ChevronDown, Pipette, X } from '@lucide/vue';
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb, convertToHsb, PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type Color } from 'reka-ui';
import { computed, ref, shallowRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { bareInputClass, focusClass, groupClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { checks, defaultSwatches, paint, readColor, textOn, writeColor, type XColorFormat, type XColorSwatch, type XHsb } from './colors';
import XColorSlider from './XColorSlider.vue';
import XColorText from './XColorText.vue';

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
const format = ref<XColorFormat>('hex');
const canPickFromScreen = ref(false);
/** What Cancel goes back to. */
let before: string | null = '';

const chosen = computed(() => readColor(model.value, props.alpha));
/** Where the handles are. An empty field starts on blue, and stays empty until something is picked. */
const color = shallowRef<XHsb>(chosen.value ?? { space: 'hsb', h: 217, s: 75, b: 92, alpha: 1 });
const pure = computed(() => `hsl(${color.value.h} 100% 50%)`);
const solid = computed(() => writeColor({ ...color.value, alpha: 1 }));
const shown = computed(() => (chosen.value ? writeColor(chosen.value) : model.value));
const title = computed(() => props.label ?? props.placeholder);
const choices = computed(() => props.swatches.map((swatch) => (typeof swatch === 'string' ? { value: swatch, label: swatch } : swatch)));

// Greys have no hue of their own, so the slider keeps its place.
watch(chosen, (next) => {
    if (next && writeColor(next) !== writeColor(color.value)) {
        color.value = next.s === 0 || next.b === 0 ? { ...next, h: color.value.h } : next;
    }
});

watch(open, (isOpen) => {
    if (isOpen) {
        before = model.value;
        canPickFromScreen.value = 'EyeDropper' in window;
    }
});

function set(part: Partial<XHsb>): void {
    color.value = { ...color.value, ...part };
    model.value = writeColor(color.value);
}

function moveArea(next: Color): void {
    const { s, b } = convertToHsb(next) as XHsb;

    set({ s, b });
}

function write(text: string, done: boolean): void {
    const next = readColor(text, props.alpha);

    if (next) {
        model.value = writeColor(next);
    } else if (done && text.trim() === '') {
        model.value = '';
    }
}

async function pickFromScreen(): Promise<void> {
    const EyeDropper = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    // Escape leaves the eyedropper without a color.
    const picked = await new EyeDropper().open().catch(() => undefined);

    if (picked) {
        write(picked.sRGBHex, true);
    }
}

function cancel(): void {
    model.value = before;
    open.value = false;
}

function use(): void {
    model.value = writeColor(color.value);
    open.value = false;
}
</script>

<template>
    <PopoverRoot v-model:open="open">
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
                        <X class="size-4" :stroke-width="1.5" />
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
                :class="cn(menuClass, 'flex max-h-[calc(100dvh-1rem)] w-72 max-w-[calc(100vw-1rem)] flex-col gap-3.5 overflow-y-auto p-3.5 text-sm')"
                @escape-key-down="cancel"
            >
                <!-- The area ignores the hue of a pure grey, so it never gets one. -->
                <ColorAreaRoot :model-value="{ ...color, s: Math.max(color.s, 0.01) }" color-space="hsb" x-channel="saturation" y-channel="brightness" :aria-label="title" @update:color="moveArea">
                    <ColorAreaArea dir="ltr" aria-label="Color area" class="relative block h-40 w-full cursor-crosshair rounded-md" :style="{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${pure}` }">
                        <ColorAreaThumb :class="cn('block size-5 rounded-pill border-3 border-white ring-1 ring-black/25', focusClass)" :style="{ background: solid }" />
                    </ColorAreaArea>
                </ColorAreaRoot>

                <div class="flex items-center gap-3">
                    <XButton v-if="canPickFromScreen" icon size="sm" severity="secondary" aria-label="Pick a color from the screen" @click="pickFromScreen"><Pipette class="size-4" :stroke-width="1.5" /></XButton>
                    <div class="flex min-w-0 flex-1 flex-col gap-2">
                        <XColorSlider label="Hue" :max="360" unit="°" track="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" :thumb="pure" :model-value="color.h" @update:model-value="set({ h: $event })" />
                        <XColorSlider v-if="alpha" label="Opacity" :max="100" unit="%" :track="`linear-gradient(to right, transparent, ${solid}), ${checks}`" :thumb="paint(color)" :model-value="color.alpha * 100" @update:model-value="set({ alpha: $event / 100 })" />
                    </div>
                </div>

                <div :class="cn(groupClass, 'min-h-9 rounded-md')">
                    <span class="relative inline-flex shrink-0 border-r border-border">
                        <select v-model="format" aria-label="Format" :class="cn('cursor-pointer appearance-none rounded-l-md bg-transparent pr-7 pl-3 text-base font-medium md:text-xs', focusClass, 'focus-visible:-outline-offset-2')">
                            <option value="hex">HEX</option>
                            <option value="rgb">RGB</option>
                            <option value="hsl">HSL</option>
                        </select>
                        <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" :stroke-width="1.5" />
                    </span>
                    <XColorText data-control :value="writeColor(color, format)" aria-label="Color value" :class="cn(bareInputClass, 'px-3 font-mono md:text-[0.8125rem]', format === 'hex' && 'uppercase')" @write="write" @keydown.enter.prevent="use" />
                </div>

                <div v-if="choices.length" role="group" aria-label="Quick colors" class="grid grid-cols-8 justify-items-center gap-y-2">
                    <button v-for="choice in choices" :key="choice.value" type="button" :title="choice.label" :aria-label="choice.label" :aria-pressed="!!chosen && writeColor(chosen) === writeColor(readColor(choice.value, alpha) ?? color)" :class="cn('group flex size-7 items-center justify-center rounded-pill border border-foreground/15', focusClass)" :style="{ background: choice.value, color: textOn(readColor(choice.value) ?? color) }" @click="write(choice.value, true)">
                        <Check class="hidden size-3.5 group-aria-pressed:block" :stroke-width="2.5" />
                    </button>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                    <XButton size="sm" severity="secondary" @click="cancel">Cancel</XButton>
                    <!-- Wears the color, so you can judge how it reads. -->
                    <XButton size="sm" class="border border-foreground/15 hover:opacity-90" :style="{ background: solid, color: textOn(color) }" @click="use">Use color</XButton>
                </div>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
