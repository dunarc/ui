<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { computed } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XSlider } from '@/components/x/slider';
import type { Design } from '../../../../packages/cli/src/preset';
import { fontFamily, styles, type Style } from '../../../../packages/cli/src/theme';
import { choices, hardToRead, limits, shown, titles, withChoice, type Setting } from './design';
import DesignVisual from './DesignVisual.vue';

/** What one row of the panel opens. */
const design = defineModel<Design>({ required: true });
const props = defineProps<{ setting: Setting }>();

const value = computed({
    get: () => design.value[props.setting] ?? '',
    set: (chosen) => (design.value = withChoice(design.value, props.setting, chosen)),
});
const isColor = computed(() => props.setting === 'primary' || props.setting === 'chart');
const isFont = computed(() => props.setting === 'font' || props.setting === 'headingFont');
const slider = computed(() => (props.setting === 'radius' || props.setting === 'height' ? limits[props.setting] : undefined));
const needsBrand = computed(() => props.setting === 'primaryText' && !design.value.primary);
const note = computed(() => (needsBrand.value ? 'Choose a brand color first. Neutral sets its own text.' : props.setting === 'primaryText' ? hardToRead(design.value) : undefined));
const own = computed({ get: () => String(value.value), set: (color) => (value.value = color ?? '') });
</script>

<template>
    <div class="flex min-h-0 flex-1 flex-col">
        <div class="flex shrink-0 items-center justify-between gap-4 px-2.5 py-2 text-xs text-muted-foreground"><span>{{ titles[setting] }}</span><span class="truncate">{{ shown(design, setting) }}</span></div>

        <RadioGroupRoot v-if="isColor" v-model="value" :aria-label="titles[setting]" class="grid grid-cols-6 gap-1 px-1 pb-2">
            <RadioGroupItem v-for="choice in choices[setting]" :key="choice.label" :value="choice.value" :aria-label="choice.label" :title="choice.label" :class="['flex aspect-square items-center justify-center rounded-pill border-2 border-transparent data-[state=checked]:border-foreground', focusClass]">
                <span class="size-6.5 rounded-pill bg-foreground ring-1 ring-foreground/10 ring-inset max-md:size-8" :style="choice.value ? { background: String(choice.value) } : {}" />
            </RadioGroupItem>
        </RadioGroupRoot>

        <RadioGroupRoot v-else v-model="value" :disabled="needsBrand" :aria-label="titles[setting]" class="flex min-h-0 flex-col overflow-y-auto overscroll-contain">
            <RadioGroupItem v-for="choice in choices[setting]" :key="choice.label" v-slot="{ checked }" :value="choice.value" :class="cn('flex min-h-10 shrink-0 items-center gap-3 rounded-[0.875rem] px-2.5 py-1 text-start text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:bg-muted max-md:min-h-11', focusClass, 'focus-visible:-outline-offset-2')">
                <DesignVisual v-if="!isFont" :setting="setting" :value="choice.value" :brand="design.primary" :radius="setting === 'style' ? styles[choice.value as Style].radius : undefined" :large="setting === 'navIndicator'" />
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="font-medium" :style="isFont && choice.value ? { fontFamily: fontFamily(String(choice.value)), fontSize: '0.9375rem' } : {}">{{ choice.label }}</span>
                    <span v-if="choice.text" class="text-xs text-muted-foreground">{{ choice.text }}</span>
                </span>
                <Check v-if="checked" class="size-4 shrink-0" :stroke-width="1.5" aria-hidden="true" />
            </RadioGroupItem>
        </RadioGroupRoot>

        <p v-if="note" role="status" class="mt-1.5 shrink-0 border-t border-border px-2.5 pt-2.5 pb-1.5 text-xs leading-relaxed text-muted-foreground">{{ note }}</p>
        <div v-if="isColor" class="px-1 pb-1">
            <XColorPicker v-model="own" label="Your own color" placeholder="#0a5cff" :swatches="[]" />
        </div>
        <div v-if="slider" class="mt-1.5 shrink-0 border-t border-border px-2.5 pt-3 pb-2">
            <XSlider :model-value="Number(value)" label="Exact size" :min="slider[0]" :max="slider[1]" :format="(size: number) => `${size}px`" @update:model-value="value = Number($event)" />
        </div>
    </div>
</template>
