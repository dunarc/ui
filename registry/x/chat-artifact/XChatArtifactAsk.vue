<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XChatArtifactLabels } from './types';

const props = defineProps<{ words: XChatArtifactLabels; /** Picking words then does nothing, such as while the text is being written. */ disabled?: boolean }>();

const emit = defineEmits<{ ask: [text: string, selection: string] }>();

const root = useTemplateRef<HTMLElement>('root');
const content = useTemplateRef<HTMLElement>('content');
const box = useTemplateRef<HTMLElement>('box');
const text = ref('');
const picked = ref<{ words: string; marks: { left: string; top: string; width: string; height: string }[]; left: string; top: string }>();

function close(): void {
    picked.value = undefined;
    text.value = '';
}

/** Shows the box under the words that were picked. The browser drops its own marks once the field has the focus, so they are drawn here. */
async function look(event: Event): Promise<void> {
    if (props.disabled || box.value?.contains(event.target as Node)) {
        return;
    }

    // The browser clears an old selection only after the pointer is let go.
    await new Promise((resolve) => setTimeout(resolve));

    const selection = window.getSelection();
    const words = selection?.toString().trim();

    if (!selection?.rangeCount || !words || !content.value?.contains(selection.anchorNode) || !content.value.contains(selection.focusNode)) {
        close();

        return;
    }

    const frame = root.value!.getBoundingClientRect();
    const rects = [...selection.getRangeAt(0).getClientRects()].filter((rect) => rect.width > 1 && rect.height < 80);
    const last = rects.at(-1);

    if (!last) {
        return;
    }

    const width = Math.min(352, frame.width - 24);

    picked.value = {
        words,
        marks: rects.map((rect) => ({ left: `${rect.left - frame.left}px`, top: `${rect.top - frame.top}px`, width: `${rect.width}px`, height: `${rect.height}px` })),
        left: `${Math.min(Math.max(12, last.left - frame.left), frame.width - width - 12)}px`,
        top: `${last.bottom - frame.top + 8}px`,
    };
    await nextTick();
    box.value?.scrollIntoView({ block: 'nearest' });
}

function send(): void {
    const wish = text.value.trim();

    if (wish && picked.value) {
        emit('ask', wish, picked.value.words);
        window.getSelection()?.removeAllRanges();
        close();
    }
}

/** Letting go of the pointer outside the text still ends a selection that began in it. */
function start(): void {
    window.addEventListener('pointerup', look, { once: true });
}

onBeforeUnmount(() => window.removeEventListener('pointerup', look));
</script>

<template>
    <div ref="root" class="relative">
        <span v-for="(mark, index) in picked?.marks" :key="index" aria-hidden="true" class="pointer-events-none absolute bg-info-ink/20" :style="mark" />
        <div ref="content" @pointerdown="start" @keyup.shift="look"><slot /></div>
        <form
            v-if="picked"
            ref="box"
            class="absolute z-10 flex w-[min(22rem,calc(100%-1.5rem))] items-center gap-1 rounded-2xl border border-border bg-popover p-1.5 ps-3.5 text-popover-foreground shadow-menu focus-within:border-ring"
            :style="{ left: picked.left, top: picked.top }"
            @submit.prevent="send"
            @keydown.esc.stop="close"
        >
            <input v-model="text" :aria-label="words.ask" :placeholder="words.ask" enterkeyhint="send" class="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm" />
            <XButton icon type="submit" size="sm" shape="pill" :aria-label="words.send" :class="cn('shrink-0', !text.trim() && 'opacity-45')"><XIcon name="send" class="size-4" /></XButton>
        </form>
    </div>
</template>
