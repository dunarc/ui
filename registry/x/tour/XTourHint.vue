<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { XButton } from '@/components/x/button';
import { XPopover } from '@/components/x/popover';
import { xTourLabels } from './labels';
import { waitForTarget } from './place';
import { dismissHint, isHintHidden } from './state';
import type { XTourHintPosition, XTourLabels, XTourTarget } from './types';

const props = withDefaults(
    defineProps<{
        /** The element the dot sits on. */
        target: XTourTarget;
        title: string;
        text?: string;
        /** The corner of the element. */
        position?: XTourHintPosition;
        /** Names the hint, so `once` can remember it. */
        id?: string;
        /** After "Got it", the hint stays hidden on this browser. Needs an id. */
        once?: boolean;
        /** useXTour().hints(group, false) hides every hint in the group at once. */
        group?: string;
        labels?: XTourLabels;
    }>(),
    { text: undefined, position: 'top-right', id: undefined, once: false, group: undefined, labels: undefined },
);

const emit = defineEmits<{ dismiss: [] }>();

const words = computed(() => ({ ...xTourLabels, ...props.labels }));
const element = shallowRef<Element | null>(null);
const spot = ref<{ left: number; top: number }>();
const open = ref(false);
const dismissed = ref(false);
const hidden = computed(() => dismissed.value || isHintHidden(props.id, props.group));
let frame = 0;
let resizer: ResizeObserver | undefined;
let stopped = false;

/** The dot's middle sits just inside the corner, in page coordinates, so it scrolls with the page by itself. */
function measure(): void {
    const rect = element.value?.getBoundingClientRect();

    if (!rect || (!rect.width && !rect.height)) {
        spot.value = undefined;

        return;
    }

    const right = props.position.endsWith('right');
    const bottom = props.position.startsWith('bottom');

    spot.value = { left: (right ? rect.right - 2 : rect.left + 2) + scrollX, top: (bottom ? rect.bottom - 2 : rect.top + 2) + scrollY };
}

function schedule(): void {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
}

function gotIt(): void {
    open.value = false;
    dismissed.value = true;

    if (props.id) {
        dismissHint(props.id, props.once);
    }

    emit('dismiss');
}

onMounted(async () => {
    element.value = await waitForTarget(props.target, 3000, () => stopped);

    if (stopped || !element.value) {
        return;
    }

    measure();
    addEventListener('resize', schedule);
    addEventListener('scroll', schedule, { capture: true, passive: true });
    resizer = new ResizeObserver(schedule);
    resizer.observe(element.value);
});

onBeforeUnmount(() => {
    stopped = true;
    cancelAnimationFrame(frame);
    removeEventListener('resize', schedule);
    removeEventListener('scroll', schedule, { capture: true });
    resizer?.disconnect();
});
</script>

<template>
    <Teleport v-if="element" to="body">
        <div v-if="spot && !hidden" class="x-tour-hint absolute z-40 size-6 -translate-1/2" :style="{ left: `${spot.left}px`, top: `${spot.top}px` }">
            <XPopover v-model:open="open" :label="title" side="bottom" align="center" class="w-64">
                <template #trigger>
                    <button
                        type="button"
                        :aria-label="words.hint(title)"
                        class="group flex size-6 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-ring"
                    >
                        <span class="relative block size-2.5 rounded-full bg-primary-ink">
                            <span
                                v-if="!open"
                                class="absolute -inset-1 animate-ping rounded-full border-2 border-primary-ink opacity-60 motion-reduce:hidden in-data-[motion=none]:hidden"
                            />
                            <span v-else class="absolute -inset-1 rounded-full border-2 border-primary-ink/30" />
                        </span>
                    </button>
                </template>
                <p class="font-semibold">{{ title }}</p>
                <p v-if="text" class="mt-1 text-muted-foreground">{{ text }}</p>
                <div class="mt-3 flex justify-end">
                    <XButton size="xs" @click="gotIt">{{ words.gotIt }}</XButton>
                </div>
            </XPopover>
        </div>
    </Teleport>
</template>
