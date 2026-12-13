<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { highlightClass, useXHighlight } from '@/components/x/lib/highlight';
import { cn } from '@/components/x/lib/utils';
import { revealTheme, type XThemeReveal } from './reveal';
import { useTheme, type XThemePreference } from './useTheme';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        /** Three choices side by side, or one button that switches between light and dark. */
        variant?: 'segmented' | 'button';
        /** How the new colours arrive: spreading from the button, sliding in from the left, fading, or at once. Follows the motion setting. */
        reveal?: XThemeReveal;
        /** Full width, with equal segments. */
        block?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'segmented', reveal: 'circle', ...xConfig.components.themeToggle },
);

const modes = [
    { value: 'light', label: 'Light mode', icon: xIcons.light },
    { value: 'dark', label: 'Dark mode', icon: xIcons.dark },
    { value: 'system', label: 'Match my device', icon: xIcons.system },
] as const;

const { preference, setPreference } = useTheme();

const group = ref();
const highlight = useXHighlight(group, '[aria-pressed="true"]');

/** Whether the page is dark now, which for "system" depends on the device. */
const dark = ref(false);
const readDark = () => (dark.value = document.documentElement.classList.contains('dark'));
// Another toggle, or the device in "system" mode, can change it too.
let classes: MutationObserver | undefined;

onMounted(() => {
    readDark();
    classes = new MutationObserver(readDark);
    classes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
});
onBeforeUnmount(() => classes?.disconnect());

function choose(next: XThemePreference, event: MouseEvent): void {
    if (next === preference.value) {
        return;
    }

    revealTheme(
        () => {
            setPreference(next);
        },
        event.currentTarget as Element,
        props.reveal,
    );
}

const nextLabel = computed(() => (dark.value ? 'Use light mode' : 'Use dark mode'));
</script>

<template>
    <button
        v-if="variant === 'button'"
        type="button"
        :aria-label="nextLabel"
        :class="cn('x-theme-toggle x-press relative inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground', focusClass, props.class)"
        @click="choose(dark ? 'light' : 'dark', $event)"
    >
        <!-- Both icons stay, so one turns away as the other turns in. -->
        <XIcon :icon="xIcons.light" :class="cn('x-theme-toggle-icon absolute size-5', dark && 'x-theme-toggle-icon--away')" />
        <XIcon :icon="xIcons.dark" :class="cn('x-theme-toggle-icon absolute size-5', !dark && 'x-theme-toggle-icon--away')" />
    </button>
    <div
        v-else
        ref="group"
        role="group"
        aria-label="Theme"
        :data-highlight="highlight.ready.value ? '' : undefined"
        :class="cn('x-theme-toggle relative isolate h-10 gap-1 rounded-lg border border-border bg-card p-1', block ? 'flex w-full' : 'inline-flex', props.class)"
    >
        <span aria-hidden="true" :class="cn(highlightClass, 'rounded-[calc(var(--radius)-0.25rem)] bg-foreground')" :style="highlight.style.value" />
        <button
            v-for="mode in modes"
            :key="mode.value"
            type="button"
            :aria-label="mode.label"
            :aria-pressed="preference === mode.value"
            :class="
                cn(
                    'x-press relative z-1 inline-flex h-full items-center justify-center rounded-[calc(var(--radius)-0.25rem)] text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background [[data-highlight]>&]:aria-pressed:bg-transparent',
                    focusClass,
                    block ? 'flex-1' : 'w-8',
                )
            "
            @click="choose(mode.value, $event)"
        >
            <XIcon :icon="mode.icon" class="size-4" />
        </button>
    </div>
</template>

<style>
.x-theme-toggle-icon {
    transition:
        rotate var(--x-motion-spring-duration) var(--x-motion-spring),
        scale var(--x-motion-spring-duration) var(--x-motion-spring),
        opacity var(--x-motion-fade) ease-out;
}

.x-theme-toggle-icon--away {
    rotate: -90deg;
    scale: 0.5;
    opacity: 0;
}

/* The circle and the slide are drawn by a script, so the browser's own cross-fade is turned off. */
html:is([data-theme-reveal='circle'], [data-theme-reveal='slide'])::view-transition-old(root),
html:is([data-theme-reveal='circle'], [data-theme-reveal='slide'])::view-transition-new(root) {
    animation: none;
    mix-blend-mode: normal;
}

html[data-theme-reveal='fade']::view-transition-old(root),
html[data-theme-reveal='fade']::view-transition-new(root) {
    animation-duration: var(--x-motion-duration-slow);
}
</style>
