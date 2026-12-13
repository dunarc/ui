<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { formatDuration } from './media';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = defineProps<{ url: string; name: string; labels: { play: string; pause: string } }>();

const BARS = 48;

const audio = ref<HTMLAudioElement>();
const playing = ref(false);
const time = ref(0);
const length = ref(0);
const peaks = ref<number[]>([]);

/** Until the sound is read, bars made up from the name stand in. */
const stand = computed(() => {
    let seed = [...props.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 7);

    return Array.from({ length: BARS }, () => {
        seed = (seed * 9301 + 49297) % 233280;

        return 0.2 + (seed / 233280) * 0.8;
    });
});
const bars = computed(() => (peaks.value.length ? peaks.value : stand.value));
const played = computed(() => (length.value ? time.value / length.value : 0));

let request = 0;

/** Reads the sound for its real waveform. A file the browser can't fetch keeps the stand-in bars. */
async function readPeaks(): Promise<void> {
    const current = ++request;

    peaks.value = [];

    try {
        const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        const buffer = await (await fetch(props.url)).arrayBuffer();
        const context = new Context();
        const decoded = await context.decodeAudioData(buffer);
        const data = decoded.getChannelData(0);
        const step = Math.floor(data.length / BARS);
        const levels = Array.from({ length: BARS }, (_, bar) => {
            let top = 0;

            for (let index = bar * step; index < (bar + 1) * step; index += 64) {
                top = Math.max(top, Math.abs(data[index] ?? 0));
            }

            return top;
        });
        const loudest = Math.max(...levels, 0.01);

        void context.close();

        if (current === request) {
            peaks.value = levels.map((level) => 0.12 + (level / loudest) * 0.88);
        }
    } catch {
        // The stand-in bars stay.
    }
}

watch(() => props.url, readPeaks, { immediate: true });
onBeforeUnmount(() => request++);

function toggle(): void {
    if (audio.value?.paused) {
        void audio.value.play();
    } else {
        audio.value?.pause();
    }
}

function seek(to: number): void {
    if (audio.value && length.value) {
        audio.value.currentTime = Math.min(length.value, Math.max(0, to));
        time.value = audio.value.currentTime;
    }
}

function onBarsClick(event: MouseEvent): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();

    seek(((event.clientX - box.left) / box.width) * length.value);
}

function onBarsKey(event: KeyboardEvent): void {
    const moves: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 };

    if (event.key in moves) {
        event.preventDefault();
        seek(time.value + moves[event.key]!);
    } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        seek(event.key === 'Home' ? 0 : length.value);
    }
}
</script>

<template>
    <div class="x-media-audio flex w-full max-w-xl flex-col items-center gap-6">
        <span class="flex size-16 items-center justify-center rounded-2xl border border-border bg-card"><XIcon tone name="audio" class="size-7" /></span>
        <div
            role="slider"
            tabindex="0"
            :aria-label="name"
            :aria-valuemin="0"
            :aria-valuemax="Math.round(length)"
            :aria-valuenow="Math.round(time)"
            :aria-valuetext="`${formatDuration(time)} / ${formatDuration(length)}`"
            :class="cn('flex h-16 w-full cursor-pointer items-center gap-[3px] rounded-md', focusClass)"
            @click="onBarsClick"
            @keydown="onBarsKey"
        >
            <i
                v-for="(bar, index) in bars"
                :key="index"
                :class="cn('block min-w-0 flex-1 rounded-full transition-colors', index / bars.length < played ? 'bg-foreground' : 'bg-border-strong')"
                :style="{ height: `${Math.round(bar * 100)}%` }"
            />
        </div>
        <div class="flex items-center gap-3 text-sm text-muted-foreground tabular-nums">
            <XButton icon shape="pill" :aria-label="playing ? labels.pause : labels.play" @click="toggle">
                <XIcon :name="playing ? 'stop' : 'video'" class="size-4 fill-current" />
            </XButton>
            <span>{{ formatDuration(time) }} / {{ formatDuration(length) }}</span>
        </div>
        <audio
            ref="audio"
            :src="url"
            preload="metadata"
            class="hidden"
            @loadedmetadata="length = audio?.duration ?? 0"
            @timeupdate="time = audio?.currentTime ?? 0"
            @play="playing = true"
            @pause="playing = false"
            @ended="playing = false"
        />
    </div>
</template>
