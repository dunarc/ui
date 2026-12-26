<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XVideoLabels } from './types';

type Page = 'speed' | 'quality' | 'captions';

interface Choice {
    value: string | number;
    label: string;
}

/** Speed, quality and captions. It stays inside the player, so it also shows in full screen. */
const props = defineProps<{
    speeds: number[];
    /** Empty when there is only one. */
    qualities: Choice[];
    /** What Auto picked. */
    playingQuality: string;
    captions: Choice[];
    labels: XVideoLabels;
}>();

const speed = defineModel<number>('speed', { required: true });
const quality = defineModel<string | number>('quality', { required: true });
const caption = defineModel<string>('caption', { required: true });

const emit = defineEmits<{ close: [] }>();

const panel = useTemplateRef<HTMLElement>('panel');
const page = ref<Page>();

const speedName = (value: number) => (value === 1 ? props.labels.normal : `${value}×`);

const pages = computed(() => {
    const all: Record<Page, { title: string; choices: Choice[]; value: string | number; shown: string }> = {
        speed: {
            title: props.labels.speed,
            choices: props.speeds.map((value) => ({ value, label: speedName(value) })),
            value: speed.value,
            shown: speedName(speed.value),
        },
        quality: {
            title: props.labels.quality,
            choices: props.qualities,
            value: quality.value,
            shown: quality.value === 'auto' ? [props.labels.auto, props.playingQuality].filter(Boolean).join(', ') : props.playingQuality,
        },
        captions: {
            title: props.labels.captions,
            choices: props.captions.length ? [{ value: '', label: props.labels.off }, ...props.captions] : [],
            value: caption.value,
            shown: props.captions.find((choice) => choice.value === caption.value)?.label ?? props.labels.off,
        },
    };

    return all;
});
const rows = computed(() => (Object.keys(pages.value) as Page[]).filter((name) => pages.value[name].choices.length > 1));

/** Opens a page of the menu, or the first one, with the keyboard in it. */
async function open(next?: Page): Promise<void> {
    const from = page.value;

    page.value = next;
    await nextTick();
    panel.value?.querySelector<HTMLElement>(next ? '[aria-pressed=true]' : `[data-page=${from}]`)?.focus();
}

function choose(value: string | number): void {
    if (page.value === 'speed') {
        speed.value = Number(value);
    } else if (page.value === 'quality') {
        quality.value = value;
    } else {
        caption.value = String(value);
    }

    emit('close');
}

function move(event: KeyboardEvent, by: number): void {
    const buttons = [...(panel.value?.querySelectorAll('button') ?? [])];
    const at = buttons.indexOf(event.target as HTMLButtonElement);

    buttons[(at + by + buttons.length) % buttons.length]?.focus();
}

const row = 'flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-start text-sm outline-none hover:bg-muted focus-visible:bg-muted';
</script>

<template>
    <div
        ref="panel"
        role="group"
        :aria-label="page ? pages[page].title : labels.settings"
        class="absolute right-3 bottom-14.5 max-h-[calc(100%-4.5rem)] w-56 max-w-[calc(100%-1.5rem)] @max-md:bottom-2 @max-md:max-h-[calc(100%-1rem)] animate-pop-in overflow-y-auto rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-menu"
        @keydown.down.prevent.stop="move($event, 1)"
        @keydown.up.prevent.stop="move($event, -1)"
        @keydown.escape.prevent.stop="page ? open() : emit('close')"
        @keydown.stop
    >
        <template v-if="page">
            <button type="button" :class="[row, 'mb-1 font-medium']" :aria-label="labels.backToSettings" @click="open()"><XIcon name="chevronLeft" class="size-4" />{{ pages[page].title }}</button>
            <button v-for="choice in pages[page].choices" :key="choice.value" type="button" :class="row" :aria-pressed="choice.value === pages[page].value" @click="choose(choice.value)">
                <span class="flex-1 tabular-nums">{{ choice.label }}</span>
                <XIcon v-if="choice.value === pages[page].value" name="check" class="size-4" />
            </button>
        </template>
        <template v-else>
            <button v-for="name in rows" :key="name" type="button" :class="row" :data-page="name" @click="open(name)">
                <span class="flex-1">{{ pages[name].title }}</span>
                <span class="truncate text-muted-foreground tabular-nums">{{ pages[name].shown }}</span>
                <XIcon name="chevronRight" class="size-4 shrink-0 text-muted-foreground" />
            </button>
        </template>
    </div>
</template>
