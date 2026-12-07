<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '@lucide/vue';
import { onMounted, ref } from 'vue';
import { XLoader } from '@/components/x/loaders';
import { cn } from '@/components/x/lib/utils';
import { toasts, useXToast, type XToast } from './state';

withDefaults(defineProps<{ position?: 'top-center' | 'top-right' | 'bottom-center' | 'bottom-right' }>(), { position: 'bottom-center' });

const { dismiss } = useXToast();

// The page the toasts are moved into only exists in the browser.
const mounted = ref(false);

onMounted(() => (mounted.value = true));

const icons = { success: CircleCheck, error: CircleAlert, info: Info, warning: TriangleAlert };
/** Always at the top on phones, where the bottom has a panel's buttons. */
const positionClass = {
    'top-center': 'top-0 items-center',
    'top-right': 'top-0 items-center sm:items-end',
    'bottom-center': 'top-0 items-center sm:top-auto sm:bottom-0',
    'bottom-right': 'top-0 items-center sm:top-auto sm:bottom-0 sm:items-end',
};

function runAction(toast: XToast): void {
    toast.action?.onClick();
    dismiss(toast.id);
}
</script>

<template>
    <Teleport v-if="mounted" to="body">
        <TransitionGroup
            tag="div"
            name="x-toast"
            role="region"
            aria-label="Notifications"
            aria-live="polite"
            :class="cn('x-toaster pointer-events-none fixed inset-x-0 z-60 flex flex-col gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]', positionClass[position])"
        >
            <!-- Light on dark in light mode, and the reverse. Flat, so the contrast does the work of a shadow. -->
            <div v-for="toast in toasts" :key="toast.id" :role="toast.type === 'error' ? 'alert' : undefined" class="x-toast pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-lg bg-foreground p-4 text-sm text-background">
                <!-- This fill is also the timer, so pausing it on hover pauses the toast. -->
                <span v-if="toast.duration > 0" :key="`${toast.type}-${toast.title}`" class="x-toast__timer absolute inset-0 origin-left bg-background/10" :style="{ animationDuration: `${toast.duration}ms` }" aria-hidden="true" @animationend="dismiss(toast.id)" />
                <span v-else-if="toast.progress !== undefined" class="absolute inset-0 origin-left bg-background/15 transition-transform motion-reduce:transition-none" :style="{ transform: `scaleX(${toast.progress / 100})` }" aria-hidden="true" />

                <XLoader v-if="toast.type === 'wait'" variant="ring" size="sm" class="relative mt-0.5" aria-hidden="true" />
                <component :is="icons[toast.type]" v-else class="relative mt-0.5 size-4 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                <div class="relative min-w-0 flex-1 break-words">
                    <p class="font-medium">{{ toast.title }}</p>
                    <p v-if="toast.description" class="mt-0.5 opacity-80">{{ toast.description }}</p>
                </div>
                <span v-if="toast.progress !== undefined" class="relative tabular-nums" aria-hidden="true">{{ Math.round(toast.progress) }}%</span>
                <button v-if="toast.action" type="button" class="relative rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background" @click="runAction(toast)">{{ toast.action.label }}</button>
                <button type="button" aria-label="Dismiss" class="relative -m-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md opacity-70 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-background" @click="dismiss(toast.id)"><X class="size-4" :stroke-width="1.5" /></button>
            </div>
        </TransitionGroup>
    </Teleport>
</template>

<style scoped>
.x-toast__timer {
    animation: x-toast-timer linear both;
}

.x-toast:hover .x-toast__timer,
.x-toast:focus-within .x-toast__timer {
    animation-play-state: paused;
}

@keyframes x-toast-timer {
    from {
        transform: scaleX(0);
    }
}

.x-toast-enter-active,
.x-toast-leave-active {
    transition:
        opacity 180ms ease,
        translate 180ms ease;
}

.x-toast-enter-from,
.x-toast-leave-to {
    opacity: 0;
    translate: 0 0.5rem;
}

@media (prefers-reduced-motion: reduce) {
    .x-toast__timer {
        opacity: 0;
    }

    .x-toast-enter-active,
    .x-toast-leave-active {
        transition: none;
    }
}
</style>
