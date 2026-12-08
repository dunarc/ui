<script setup lang="ts">
import { Check, ChevronDown, Pipette, X } from '@lucide/vue';
import { ColorAreaArea, ColorAreaRoot, ColorAreaThumb, convertToHsb, type Color } from 'reka-ui';
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { bareInputClass, focusClass, groupClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { checks, paint, readColor, textOn, writeColor, type XColorFormat, type XColorSwatch, type XHsb } from './colors';
import XColorSlider from './XColorSlider.vue';
import XColorText from './XColorText.vue';

/** The picker itself. XColorPicker shows it in a popover, or on the page. */
const model = defineModel<string | null>({ required: true });

const props = defineProps<{ /** Names the color area. */ title: string; alpha?: boolean; swatches: XColorSwatch[]; /** Adds a button that empties it. */ clearable?: boolean }>();

const emit = defineEmits<{ /** Enter in the text field. */ done: [color: string] }>();

defineSlots<{ /** Under the picker. */ footer?: (props: { color: XHsb; solid: string }) => unknown }>();

const format = ref<XColorFormat>('hex');
const canPickFromScreen = ref(false);

onMounted(() => (canPickFromScreen.value = 'EyeDropper' in window));

const chosen = computed(() => readColor(model.value, props.alpha));
/** Where the handles are. An empty field starts on blue, and stays empty until something is picked. */
const color = shallowRef<XHsb>(chosen.value ?? { space: 'hsb', h: 217, s: 75, b: 92, alpha: 1 });
const pure = computed(() => `hsl(${color.value.h} 100% 50%)`);
const solid = computed(() => writeColor({ ...color.value, alpha: 1 }));
const choices = computed(() => props.swatches.map((swatch) => (typeof swatch === 'string' ? { value: swatch, label: swatch } : swatch)));

// Greys have no hue of their own, so the slider keeps its place.
watch(chosen, (next) => {
    if (next && writeColor(next) !== writeColor(color.value)) {
        color.value = next.s === 0 || next.b === 0 ? { ...next, h: color.value.h } : next;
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
</script>

<template>
    <div class="flex flex-col gap-3.5 text-sm">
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
            <XColorText data-control :value="chosen || $slots.footer ? writeColor(color, format) : ''" placeholder="None" aria-label="Color value" :class="cn(bareInputClass, 'px-3 font-mono md:text-[0.8125rem]', format === 'hex' && 'uppercase')" @write="write" @keydown.enter.prevent="emit('done', writeColor(color))" />
            <button v-if="clearable && model" type="button" :class="cn('me-2 inline-flex size-6 shrink-0 items-center justify-center self-center rounded-sm text-muted-foreground hover:text-foreground', focusClass)" aria-label="Clear" @click="model = ''"><X class="size-4" :stroke-width="1.5" /></button>
        </div>

        <div v-if="choices.length" role="group" aria-label="Quick colors" class="grid grid-cols-8 justify-items-center gap-y-2">
            <button v-for="choice in choices" :key="choice.value" type="button" :title="choice.label" :aria-label="choice.label" :aria-pressed="!!chosen && writeColor(chosen) === writeColor(readColor(choice.value, alpha) ?? color)" :class="cn('group flex size-7 items-center justify-center rounded-pill border border-foreground/15', focusClass)" :style="{ background: choice.value, color: textOn(readColor(choice.value) ?? color) }" @click="write(choice.value, true)">
                <Check class="hidden size-3.5 group-aria-pressed:block" :stroke-width="2.5" />
            </button>
        </div>

        <slot name="footer" :color="color" :solid="solid" />
    </div>
</template>
