<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { XLoader } from '@/components/x/loaders';
import { toasts, useXToast, type XToast } from './state';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{ id: number; closeButton: boolean }>();

const emit = defineEmits<{ /** New text made the card taller or shorter. */ resize: [height: number] }>();

const { dismiss } = useXToast();

/** Keeps the last text while the card leaves. */
const toast = computed<XToast | undefined>((last) => toasts.value.find((item) => item.id === props.id) ?? last);

const icons = { success: xIcons.success, error: xIcons.error, info: xIcons.info, warning: xIcons.warning };
/** The card is dark in both modes, so these stay light. */
const iconClass = { success: 'text-emerald-400', error: 'text-red-400', info: 'text-sky-400', warning: 'text-amber-400' };

const content = useTemplateRef<HTMLElement>('content');
let height = 0;

onMounted(() => (height = content.value?.offsetHeight ?? 0));

watch(
    () => [toast.value?.title, toast.value?.description, toast.value?.action],
    () => {
        const next = content.value?.offsetHeight ?? height;

        if (next !== height) {
            height = next;
            emit('resize', next);
        }
    },
    { flush: 'post' },
);

/** Seconds left, read from the timer's own animation, so it stops while the toasts are hovered. */
const timer = useTemplateRef<HTMLElement>('timer');
const secondsLeft = ref(0);
const started = performance.now();
let frame = 0;

function tick(): void {
    const current = toast.value;

    if (!current?.countdown || current.duration <= 0) {
        return;
    }

    const animation = timer.value?.getAnimations?.()[0];
    const elapsed = typeof animation?.currentTime === 'number' ? animation.currentTime : performance.now() - started;

    secondsLeft.value = Math.max(0, Math.ceil((current.duration - elapsed) / 1000));
    frame = requestAnimationFrame(tick);
}

onMounted(tick);
onBeforeUnmount(() => cancelAnimationFrame(frame));

function runAction(): void {
    toast.value?.action?.onClick();
    dismiss(props.id);
}
</script>

<template>
    <div v-if="toast" :role="toast.type === 'error' ? 'alert' : undefined" class="x-toast relative h-full overflow-hidden rounded-lg bg-foreground text-sm text-background shadow-menu ring-1 ring-white/20 ring-inset dark:bg-popover dark:text-popover-foreground">
        <!-- This fill is also the timer, so pausing it on hover pauses the toast. -->
        <span v-if="toast.duration > 0" ref="timer" :key="`${toast.type}-${toast.title}`" class="x-toast__timer absolute inset-0 origin-left bg-white/8" :style="{ animationDuration: `${toast.duration}ms` }" aria-hidden="true" @animationend="dismiss(id)" />
        <span v-else-if="toast.progress !== undefined" class="absolute inset-0 origin-left bg-white/12 transition-transform motion-reduce:transition-none" :style="{ transform: `scaleX(${toast.progress / 100})` }" aria-hidden="true" />

        <div ref="content" class="relative flex items-center gap-3 px-4 py-3.5">
            <XLoader v-if="toast.type === 'wait'" variant="ring" size="sm" class="mx-0.5" aria-hidden="true" />
            <XIcon tone :icon="icons[toast.type]" v-else :class="['size-5 shrink-0', iconClass[toast.type]]" aria-hidden="true" />
            <div class="min-w-0 flex-1 break-words">
                <p class="font-medium">{{ toast.title }}</p>
                <p v-if="toast.description" class="mt-0.5 text-xs opacity-75">{{ toast.description }}</p>
            </div>
            <span v-if="toast.progress !== undefined" class="text-xs tabular-nums opacity-75" aria-hidden="true">{{ Math.round(toast.progress) }}%</span>
            <button v-if="toast.action" type="button" class="h-8 shrink-0 rounded-md bg-background px-3 text-xs font-medium text-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:bg-foreground dark:text-background" @click="runAction">{{ toast.action.label }}</button>
            <span v-if="toast.countdown && toast.duration > 0 && secondsLeft > 0" class="-ml-1 w-6 font-mono text-xs tabular-nums opacity-60" aria-hidden="true">{{ secondsLeft }}s</span>
            <button v-if="closeButton || toast.duration === 0" type="button" aria-label="Dismiss" class="-my-1.5 -mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current" @click="dismiss(id)"><XIcon name="close" class="size-4" /></button>
        </div>
    </div>
</template>

<style>
.x-toast__timer {
    animation: x-toast-timer linear both;
}

.x-toaster:hover .x-toast__timer,
.x-toaster:focus-within .x-toast__timer {
    animation-play-state: paused;
}

/* Only the edges of the cards at the back show while they are stacked. */
.x-toast > * {
    transition: opacity 200ms;
}

[data-sonner-toast][data-expanded='false'][data-front='false'] .x-toast > * {
    opacity: 0;
}

@keyframes x-toast-timer {
    from {
        transform: scaleX(0);
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-toast__timer {
        opacity: 0;
    }
}
</style>
