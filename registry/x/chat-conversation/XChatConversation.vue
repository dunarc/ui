<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { scrollFocusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        /** Names the conversation for screen readers. */
        label?: string;
        /** An answer is still arriving. Screen readers wait for it to finish before reading it. */
        busy?: boolean;
        class?: HTMLAttributes['class'];
        /** Classes for the column of messages inside the scrolling part. */
        contentClass?: HTMLAttributes['class'];
    }>(),
    { label: 'Conversation' },
);

defineSlots<{ default: () => unknown }>();

const scroller = useTemplateRef<HTMLElement>('scroller');
const content = useTemplateRef<HTMLElement>('content');
const atBottom = ref(true);
let observer: ResizeObserver | undefined;

function scrollToBottom(smooth = false): void {
    const element = scroller.value;

    if (element && smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
    } else if (element) {
        element.scrollTop = element.scrollHeight;
    }
}

function onScroll(): void {
    const element = scroller.value!;

    atBottom.value = element.scrollHeight - element.scrollTop - element.clientHeight < 40;
}

onMounted(() => {
    scrollToBottom();
    // New words keep the latest message in view, unless the person scrolled up to read.
    observer = new ResizeObserver(() => atBottom.value && scrollToBottom());
    observer.observe(content.value!);
});

onBeforeUnmount(() => observer?.disconnect());

defineExpose({ scrollToBottom });
</script>

<template>
    <div :class="cn('x-chat-conversation relative flex min-h-0 flex-col rounded-[inherit]', scrollFocusClass, props.class)">
        <div
            ref="scroller"
            data-scroll
            role="log"
            tabindex="0"
            :aria-label="label"
            :aria-busy="busy || undefined"
            class="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] outline-none"
            @scroll.passive="onScroll"
        >
            <div ref="content" :class="cn('flex flex-col gap-6', contentClass)">
                <slot />
            </div>
        </div>
        <Transition enter-from-class="opacity-0 translate-y-1" leave-to-class="opacity-0 translate-y-1" enter-active-class="transition" leave-active-class="transition">
            <XButton
                v-if="!atBottom"
                icon
                size="sm"
                shape="pill"
                severity="secondary"
                aria-label="Go to the latest message"
                class="absolute bottom-3 left-1/2 -translate-x-1/2 shadow-menu"
                @click="scrollToBottom(true)"
            >
                <XIcon name="arrowDown" class="size-4" />
            </XButton>
        </Transition>
    </div>
</template>
