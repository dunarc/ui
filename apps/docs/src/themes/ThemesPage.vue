<script setup lang="ts">
import { Check, Plus } from '@lucide/vue';
import { useHead } from '@unhead/vue';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { XColorPicker } from '@/components/x/color-picker';
import { focusClass } from '@/components/x/lib/control';
import { XSelectButton } from '@/components/x/select-button';
import { XSlider } from '@/components/x/slider';
import { brandColours, brand } from '../site/brand';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import { limits, fonts, initCommand, startTheme, themeFromQuery, themeQuery } from './settings';
import { scopedTheme } from './scope';
import ThemePreview from './ThemePreview.vue';

const theme = reactive({ ...startTheme });

/** The preset's own colour comes first, then the same ones as on the home page. */
const presetColours = { neutral: '', gold: '#9e8252', red: '#981b1e' };
const colours = computed(() => [{ name: theme.preset === 'neutral' ? 'Black and white' : 'The colour of this look', value: undefined, shown: presetColours[theme.preset] }, ...brandColours.slice(1).map((colour) => ({ ...colour, shown: colour.value }))]);
const isCustom = computed(() => theme.primary !== undefined && !colours.value.some((colour) => colour.value === theme.primary));
const custom = computed({ get: () => theme.primary ?? '', set: (colour) => (theme.primary = colour || undefined) });

const choices = (values: readonly string[]) => values.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));
const sliders = [
    { key: 'radius', label: 'Corners' },
    { key: 'height', label: 'Input height' },
] as const;

const command = computed(() => initCommand(theme));
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// A new look starts with its own colour.
function choosePreset(preset: unknown): void {
    Object.assign(theme, { preset, primary: undefined });
}

async function copyLink(event: MouseEvent): Promise<void> {
    copied.value = await copyToClipboard(`${location.origin}/themes?${themeQuery(theme)}`, event.currentTarget as HTMLElement);
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
}

/** The site wears the colour while the editor is open, then gets its own back. */
let before = '';

onMounted(() => {
    before = brand.value;
    Object.assign(theme, themeFromQuery(location.search) ?? (before ? { primary: before } : {}));
    watch(() => theme.primary ?? presetColours[theme.preset], (colour) => (brand.value = colour), { immediate: true });
    watch(() => theme.font, (font) => {
        if (font === 'inter') {
            void import('@fontsource-variable/inter');
        } else if (font === 'roboto') {
            void import('@fontsource-variable/roboto');
        }
    }, { immediate: true });
});

onBeforeUnmount(() => {
    clearTimeout(timer);
    brand.value = before;
});

useHead({ style: [{ key: 'theme', innerHTML: () => scopedTheme(theme) }] });
usePageHead({ title: 'Theme editor', description: 'Choose a colour, font, corners and input height for your Vue project, see them on real components, then copy one command.', path: '/themes', trail: [] });
</script>

<template>
    <div class="container-page flex flex-col gap-9 pt-14 pb-22">
        <div class="flex flex-col gap-3">
            <h1 class="text-[3.25rem] leading-[1.15] font-semibold tracking-[-0.045em]">Theme editor</h1>
            <p class="text-lg text-muted-foreground">Set the brand, then copy one command into your project.</p>
        </div>

        <div class="flex flex-wrap items-start gap-6">
            <div class="flex max-w-full flex-[1_1_20rem] flex-col gap-7 rounded-[1.75rem] border border-border bg-card p-6">
                <XSelectButton block label="Start from" :model-value="theme.preset" :options="choices(['neutral', 'gold', 'red'])" @update:model-value="choosePreset" />

                <div role="group" aria-labelledby="colour-label" class="flex flex-col gap-2.75">
                    <p id="colour-label" class="text-sm font-medium">Colour</p>
                    <div class="flex flex-wrap gap-3">
                        <button
                            v-for="colour in colours"
                            :key="colour.name"
                            type="button"
                            :aria-label="colour.name"
                            :aria-pressed="theme.primary === colour.value"
                            :class="['size-10 rounded-pill border-3 border-card ring-2 ring-transparent aria-pressed:ring-(--swatch)', focusClass]"
                            :style="{ '--swatch': colour.shown || 'var(--foreground)', background: 'var(--swatch)' }"
                            @click="theme.primary = colour.value"
                        />
                        <XColorPicker v-model="custom" label="Your own colour" :swatches="[]">
                            <template #trigger>
                                <button
                                    type="button"
                                    aria-label="Your own colour"
                                    :class="['flex size-10 items-center justify-center rounded-pill border-3 border-card bg-muted ring-2', isCustom ? 'ring-(--swatch)' : 'ring-transparent', focusClass]"
                                    :style="isCustom ? { '--swatch': theme.primary, background: theme.primary } : {}"
                                >
                                    <Plus v-if="!isCustom" class="size-4" :stroke-width="1.5" aria-hidden="true" />
                                </button>
                            </template>
                        </XColorPicker>
                    </div>
                </div>

                <XSlider v-for="slider in sliders" :key="slider.key" v-model="theme[slider.key]" :label="slider.label" :min="limits[slider.key][0]" :max="limits[slider.key][1]" :format="(value) => `${value}px`" />

                <XSelectButton v-model="theme.font" block label="Font" :options="choices(fonts)" />
                <XSelectButton v-model="theme.density" block label="Spacing" :options="choices(['comfortable', 'compact'])" />

                <div class="flex flex-col gap-3 border-t border-border pt-5.5">
                    <CommandLine :command="command" />
                    <XButton severity="secondary" @click="copyLink"><template v-if="copied" #leading><Check class="size-4 text-success-ink" :stroke-width="1.5" /></template>{{ copied ? 'Link copied' : 'Copy link to this theme' }}</XButton>
                </div>
            </div>

            <!-- The look's own background shows around the cards. -->
            <ThemePreview class="-m-4 min-w-0 flex-[999_1_35rem] rounded-[2.5rem] p-4" />
        </div>
    </div>
</template>
