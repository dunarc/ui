<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { focusClass, scrollFocusClass } from '@/components/x/lib/control';
import { decodePreset, encodePreset, type Design } from '../../../../packages/cli/src/preset';
import { brand } from '../site/brand';
import { usePageHead } from '../site/head';
import SiteGlow from '../site/SiteGlow.vue';
import CreateDialog from './CreateDialog.vue';
import { startDesign } from './design';
import DesignPanel from './DesignPanel.vue';
import { loadFont } from './fonts';
import PreviewBusiness from './PreviewBusiness.vue';
import PreviewProduct from './PreviewProduct.vue';
import { scopedTheme } from './scope';

const design = shallowRef<Design>(startDesign);
const code = computed(() => encodePreset(design.value));

const previews = [PreviewBusiness, PreviewProduct];
const preview = ref(0);
const creating = ref(false);

/** Codes of the designs so far. `at` is the one on screen. */
const past = ref([code.value]);
const at = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

function remember(): void {
    if (code.value !== past.value[at.value]) {
        past.value = [...past.value.slice(0, at.value + 1), code.value];
        at.value = past.value.length - 1;
    }

    // The address always opens the design on screen. Vue Router keeps its own data in the state.
    history.replaceState({ ...history.state, current: `/create?preset=${code.value}` }, '', `/create?preset=${code.value}`);
}

function move(step: number): void {
    clearTimeout(timer);
    remember();

    const next = past.value[at.value + step];

    if (next) {
        at.value += step;
        design.value = decodePreset(next)!;
    }
}

onMounted(() => {
    const opened = decodePreset(new URLSearchParams(location.search).get('preset') ?? '');

    if (opened || brand.value) {
        design.value = opened ?? { ...startDesign, primary: brand.value, chart: undefined };
        past.value = [code.value];
    }

    watch(design, ({ font, headingFont }) => {
        loadFont(font);
        loadFont(headingFont);
    }, { immediate: true });

    // Dragging a slider is one step to undo, not fifty.
    watch(code, () => {
        clearTimeout(timer);
        timer = setTimeout(remember, 350);
    });
});

onBeforeUnmount(() => clearTimeout(timer));

useHead({ style: [{ key: 'design', innerHTML: () => scopedTheme({ preset: 'neutral', ...design.value }) }] });
usePageHead({ title: 'Create', description: 'Design your own Vue component library. Choose the style, colors, fonts and corners, see them on real components, then start a Laravel, Vite, Nuxt or Astro project with one command.', path: '/create', trail: [] });
</script>

<template>
    <div class="flex h-full min-h-0 flex-col-reverse gap-2.5 px-2.5 pb-2.5 md:flex-row md:gap-4 md:px-4 md:pb-4">
        <!-- The red bands of the home page, around the panel only. -->
        <SiteGlow class="inset-y-0 start-0 w-full opacity-60 mask-r-from-45% md:w-155 dark:opacity-100" :blur="64" :bands="[{ left: -22, width: 52, opacity: 0.17 }, { left: 22, width: 46, opacity: 0.14 }, { left: 56, width: 40, opacity: 0.09 }]" />

        <DesignPanel v-model="design" :code="code" :can-undo="at > 0 || code !== past[at]" :can-redo="at < past.length - 1 && code === past[at]" @undo="move(-1)" @redo="move(1)" @create="creating = true" />

        <section aria-label="Preview" :class="['relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-3xl border border-border md:rounded-[1.75rem]', scrollFocusClass]">
            <div :data-motion="design.motion" class="theme-scope h-full scrollbar-none overflow-auto overscroll-contain bg-muted font-sans text-foreground outline-none dark:bg-background" tabindex="0" data-scroll role="group" aria-label="Example cards">
                <component :is="previews[preview]" :loader="design.loader" :icon-style="design.iconStyle" :nav-indicator="design.navIndicator" :theme-reveal="design.themeReveal" />
            </div>
            <div role="group" aria-label="Choose a preview" class="absolute end-3 bottom-3 flex gap-0.5 rounded-lg border border-border bg-card p-1 shadow-menu md:end-5 md:bottom-5">
                <button v-for="(_, index) in previews" :key="index" type="button" :aria-label="`Preview 0${index + 1}`" :aria-pressed="preview === index" :class="['h-9 min-w-11 rounded-md px-3 text-[0.8125rem] font-medium text-muted-foreground tabular-nums transition-colors hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground', focusClass]" @click="preview = index">0{{ index + 1 }}</button>
            </div>
        </section>

        <CreateDialog v-model:open="creating" :design="design" />
    </div>
</template>
