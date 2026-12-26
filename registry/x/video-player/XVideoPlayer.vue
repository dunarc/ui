<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XButton } from '@/components/x/button';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { formatTime, usePlayer, xSpeeds, XSkipIcon } from '@/components/x/playlist';
import { plainText } from './captions';
import { embedOf, frameAddress, useEmbed } from './embed';
import { fill, xVideoLabels } from './labels';
import type { XVideoChapter, XVideoLabels, XVideoNext, XVideoSource, XVideoTrack } from './types';
import XVideoMenu from './XVideoMenu.vue';
import XVideoTimeline from './XVideoTimeline.vue';
import XVideoVolume from './XVideoVolume.vue';

const props = withDefaults(
    defineProps<{
        /** Address of a file, a YouTube or Vimeo address, or a list with a file for each quality. */
        src: string | XVideoSource[];
        /** Names the video for screen readers. */
        title: string;
        /** Picture shown until it plays. */
        poster?: string;
        /** Seconds, shown on the poster before the file is read. */
        length?: number;
        tracks?: XVideoTrack[];
        chapters?: XVideoChapter[];
        /** Where someone stopped last time, in seconds. Offers to carry on from there. */
        resume?: number;
        /** What comes after this one. Shown at the end. */
        next?: XVideoNext;
        /** Seconds before the next one starts. 0 waits for a press. */
        nextDelay?: number;
        /** Only the picture: silent, on a loop, and still while it is out of view. */
        background?: boolean;
        /** Starts by itself. Browsers allow it only without sound. */
        autoplay?: boolean;
        muted?: boolean;
        loop?: boolean;
        /** What the browser reads before someone presses play. */
        preload?: 'none' | 'metadata' | 'auto';
        /** 0.75, 1, 1.25, 1.5 and 2 by default. */
        speeds?: number[];
        /** Keeps the speed for the next video, on this device. */
        rememberSpeed?: boolean;
        /** Seconds that the back and forward buttons and the arrow keys move. */
        step?: number;
        /** Milliseconds before the controls leave. */
        hideAfter?: number;
        /** Shape of the player, such as `16 / 9`. */
        ratio?: string;
        /** Needed when captions come from another site. */
        crossorigin?: 'anonymous' | 'use-credentials';
        labels?: Partial<XVideoLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        nextDelay: 5,
        preload: 'none',
        rememberSpeed: true,
        step: 10,
        hideAfter: 2500,
        ratio: '16 / 9',
        ...xConfig.components.videoPlayer,
        speeds: () => xConfig.components.videoPlayer?.speeds ?? xSpeeds,
        labels: undefined,
    },
);

const emit = defineEmits<{
    /** It has played to the end. */
    end: [];
    /** The next one should start. Change `src`, and it plays by itself. */
    next: [];
}>();

/** Seconds from the start. Change it to go to another moment. */
const time = defineModel<number>('time', { default: 0 });
const playing = defineModel<boolean>('playing', { default: false });

const text = computed<XVideoLabels>(() => ({
    ...xVideoLabels,
    ...xConfig.components.videoPlayer?.labels,
    ...props.labels,
}));

const root = useTemplateRef<HTMLElement>('root');
const video = useTemplateRef<HTMLVideoElement>('video');
const settings = useTemplateRef<HTMLButtonElement>('settings');

const embed = computed(() => (typeof props.src === 'string' ? embedOf(props.src) : undefined));
/** How long a video on another site is, once its player says so. */
const remoteLength = ref(0);

const player = usePlayer({
    media: video,
    time,
    playing,
    source: () => props.src,
    length: () => (embed.value && remoteLength.value) || props.length,
    rememberSpeed: () => props.rememberSpeed && !props.background,
    background: () => props.background,
    onEnd: finish,
});
const { started, waiting, failed, length: total, loaded, volume, muted: silent, speed, play, toggle, seek, retry, setVolume, toggleMuted } = player;

/** Quality */
const files = computed<XVideoSource[]>(() => (typeof props.src === 'string' ? [{ src: props.src }] : props.src));
const quality = ref<string | number>('auto');
const nameOf = (file?: XVideoSource) => file?.label ?? (file?.height ? `${file.height}p` : '');
const playable = ref<XVideoSource[]>();
const candidates = computed(() => playable.value ?? files.value);
/** How many pixels high the picture is on this screen. */
const wanted = ref(720);

const file = computed(() => {
    const list = candidates.value;

    if (quality.value !== 'auto') {
        return list.find((item) => item.src === quality.value) ?? list[0];
    }

    const sized = list.filter((item) => item.height).sort((a, b) => a.height! - b.height!);

    // The smallest that fills the player, so a phone doesn't load a picture for a television.
    return sized.find((item) => item.height! >= wanted.value) ?? sized.at(-1) ?? list[0];
});
const qualities = computed(() => {
    const list = candidates.value.filter(nameOf);

    return list.length > 1 ? [{ value: 'auto', label: text.value.auto }, ...list.map((item) => ({ value: item.src, label: nameOf(item) }))] : [];
});
const chosenQuality = computed({
    get: () => quality.value,
    set: (value) => void player.swap(() => (quality.value = value)),
});

function readSources(): void {
    wanted.value = (root.value?.clientHeight || 405) * Math.min(2, window.devicePixelRatio || 1);
    playable.value = files.value.filter((item) => !item.type || !video.value?.canPlayType || video.value.canPlayType(item.type) !== '');

    if (!playable.value.length) {
        playable.value = undefined;
    }
}

/** Captions. We draw them ourselves, so they keep clear of the controls and look the same in every browser. */
const caption = ref('');
const lastCaption = ref('');
const line = ref('');
const captionChoices = computed(() => (props.tracks ?? []).map((track) => ({ value: track.src, label: track.label })));

function resetCaptions(): void {
    caption.value = props.tracks?.find((track) => track.default)?.src ?? '';
    lastCaption.value = caption.value;
}

resetCaptions();

/** Reads only the captions that are on, and only once the video has started. */
function applyCaptions(native = false): void {
    line.value = '';
    props.tracks?.forEach((track, index) => {
        const list = video.value?.textTracks?.[index];

        if (list) {
            list.mode = started.value && track.src === caption.value ? (native ? 'showing' : 'hidden') : 'disabled';
        }
    });
}

function readLine(event: Event): void {
    const track = (event.target as HTMLTrackElement).track;

    if (track.mode === 'hidden') {
        line.value = [...(track.activeCues ?? [])].map((cue) => plainText((cue as VTTCue).text)).join('\n');
    }
}

function toggleCaptions(): void {
    if (caption.value) {
        lastCaption.value = caption.value;
        caption.value = '';
    } else {
        caption.value = lastCaption.value || (props.tracks?.[0]?.src ?? '');
    }
}

watch([caption, started, () => props.tracks], () => applyCaptions(), { flush: 'post' });

/** Before and after */
const offerResume = ref((props.resume ?? 0) > 0);
/** Seconds left before the next one starts. Undefined when nothing is counting. */
const countdown = ref<number>();
const showNext = ref(false);
let counter: ReturnType<typeof setInterval> | undefined;

function start(from?: number): void {
    offerResume.value = false;

    if (from !== undefined) {
        seek(from);
    }

    void play();
    // The button that was pressed is gone, and the arrow keys should work at once.
    void nextTick(() => root.value?.focus({ preventScroll: true }));
}

function finish(): void {
    emit('end');

    if (!props.next || props.loop) {
        return;
    }

    showNext.value = true;

    if (props.nextDelay > 0) {
        countdown.value = props.nextDelay;
        counter = setInterval(() => {
            countdown.value!--;

            if (countdown.value! <= 0) {
                goNext();
            }
        }, 1000);
    }
}

function closeNext(): void {
    clearInterval(counter);
    countdown.value = undefined;
    showNext.value = false;
}

function goNext(): void {
    closeNext();
    player.expectNext();
    emit('next');
}

watch(
    () => props.src,
    () => {
        closeNext();
        quality.value = 'auto';
        playable.value = undefined;
        remoteLength.value = 0;
        offerResume.value = (props.resume ?? 0) > 0;
        resetCaptions();
        void nextTick(readSources);
    },
);

watch(started, (value) => {
    if (value) {
        offerResume.value = false;
    }
});
watch(playing, (value) => value && closeNext());

/** YouTube and Vimeo */
const { attach, detach } = useEmbed({
    time,
    playing,
    length: remoteLength,
    onEnd: finish,
});
/** Nothing may lie over their player, so it goes away before the next video is offered. */
const framed = computed(() => (embed.value && started.value && !showNext.value ? embed.value : undefined));
const address = ref('');

// The address stays as it was when the video started. Another one would load the frame again.
watch(framed, (value) => {
    if (value) {
        address.value = frameAddress(value, time.value);
    } else {
        detach();
    }
});

/** The controls leave while it plays and nobody does anything. */
const idle = ref(false);
const peeking = ref(false);
const menuOpen = ref(false);
let idleTimer: ReturnType<typeof setTimeout> | undefined;

const away = computed(() => idle.value && playing.value && !menuOpen.value && !peeking.value);

function wake(): void {
    idle.value = false;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => (idle.value = true), props.hideAfter);
}

function leave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
        idle.value = true;
    }
}

watch(playing, wake);

/** A click plays or pauses. A tap brings the controls first, as they are hidden under the finger. */
function press(event: PointerEvent): void {
    if (menuOpen.value) {
        closeMenu();
    } else if (event.pointerType === 'mouse' || !playing.value) {
        toggle();
    } else if (away.value) {
        wake();
    } else {
        idle.value = true;
    }
}

function closeMenu(): void {
    const inside = root.value?.contains(document.activeElement);

    menuOpen.value = false;

    if (inside) {
        settings.value?.focus({ preventScroll: true });
    }

    wake();
}

function closeOutside(event: PointerEvent): void {
    if (menuOpen.value && !root.value?.contains(event.target as Node)) {
        menuOpen.value = false;
    }
}

/** Full screen and picture in picture, where the browser has them. */
const full = ref(false);
const canFill = ref(false);
const canFloat = ref(false);

type IPhoneVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

async function toggleFull(): Promise<void> {
    if (document.fullscreenElement) {
        await document.exitFullscreen();
    } else if (root.value?.requestFullscreen) {
        await root.value.requestFullscreen().catch(() => {});
    } else {
        // An iPhone fills the screen with its own player, which then draws the captions.
        (video.value as IPhoneVideo | null)?.webkitEnterFullscreen?.();
    }
}

async function toggleFloating(): Promise<void> {
    if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
    } else {
        await video.value?.requestPictureInPicture().catch(() => {});
    }
}

const readFull = () => (full.value = document.fullscreenElement === root.value);

function onKey(event: KeyboardEvent): void {
    wake();

    if (props.background || framed.value || event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    const onButton = (event.target as Element).closest('button, a, input');
    const keys: Record<string, () => void> = {
        k: toggle,
        f: () => void toggleFull(),
        m: toggleMuted,
        c: toggleCaptions,
        arrowleft: () => seek(time.value - props.step),
        arrowright: () => seek(time.value + props.step),
        arrowup: () => setVolume(volume.value + 0.1),
        arrowdown: () => setVolume(volume.value - 0.1),
    };

    // Space on a button presses that button.
    if (!onButton) {
        keys[' '] = toggle;
    }

    const action = started.value ? keys[event.key.toLowerCase()] : undefined;

    if (action) {
        event.preventDefault();
        action();
    }
}

let watcher: IntersectionObserver | undefined;

onMounted(() => {
    readSources();
    canFill.value = Boolean(document.fullscreenEnabled || (video.value as IPhoneVideo | null)?.webkitEnterFullscreen);
    canFloat.value = Boolean(document.pictureInPictureEnabled);
    document.addEventListener('fullscreenchange', readFull);
    document.addEventListener('pointerdown', closeOutside);

    if (props.background) {
        // With less motion, the poster stays.
        if (motionOf(root.value) !== 'none' && typeof IntersectionObserver !== 'undefined') {
            watcher = new IntersectionObserver(([entry]) => (playing.value = Boolean(entry?.isIntersecting)));
            watcher.observe(root.value!);
        }
    } else if (props.autoplay) {
        void play();
    }
});

onBeforeUnmount(() => {
    clearInterval(counter);
    clearTimeout(idleTimer);
    watcher?.disconnect();
    document.removeEventListener('fullscreenchange', readFull);
    document.removeEventListener('pointerdown', closeOutside);
});

const posterShown = computed(() => props.poster && (!started.value || (embed.value && showNext.value)));
const badge = computed(() => (props.length ? formatTime(props.length) : ''));
const site = computed(() => (embed.value ? { youtube: 'YouTube', vimeo: 'Vimeo' }[embed.value.provider] : ''));
const backLabel = computed(() => fill(text.value.back, { seconds: props.step }));
const forwardLabel = computed(() => fill(text.value.forward, { seconds: props.step }));

const ring = 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white';
const button = `flex size-9.5 shrink-0 items-center justify-center rounded-pill transition-colors hover:bg-white/18 aria-expanded:bg-white/18 aria-pressed:bg-white/18 ${ring}`;
const light = 'bg-white text-black hover:bg-white/85 focus-visible:outline-white';
const glass = 'bg-white/20 text-white hover:bg-white/30 focus-visible:outline-white';
const badgeClass = 'pointer-events-none absolute bottom-3.5 rounded-md bg-black/80 px-2 py-0.5 text-[0.8125rem] font-medium tabular-nums';

defineExpose({ play, pause: player.pause, seek });
</script>

<template>
    <div
        ref="root"
        dir="ltr"
        role="group"
        tabindex="-1"
        :aria-label="title"
        :class="
            cn(
                'x-video-player @container relative isolate w-full overflow-hidden rounded-card bg-black text-base text-white outline-none select-none [&:fullscreen]:rounded-none',
                // YouTube asks for at least 200 pixels, which a narrow phone would go under.
                embed && 'min-h-50',
                away && 'cursor-none',
                props.class,
            )
        "
        :style="full ? undefined : { aspectRatio: ratio }"
        @pointermove="wake"
        @pointerleave="leave"
        @focusin="wake"
        @keydown="onKey"
    >
        <iframe
            v-if="framed"
            :key="address"
            :src="address"
            :title="title"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
            class="absolute inset-0 size-full border-0"
            @load="attach($event.target as HTMLIFrameElement, framed.provider)"
        />
        <video
            v-else-if="!embed"
            ref="video"
            :src="file?.src"
            :poster="background ? poster : undefined"
            :preload="preload"
            :loop="loop || background"
            :muted="muted || background"
            :crossorigin="crossorigin"
            playsinline
            tabindex="-1"
            :aria-hidden="background || undefined"
            :class="['absolute inset-0 size-full', background ? 'object-cover' : 'object-contain']"
            v-on="player.on"
            @webkitbeginfullscreen="applyCaptions(true)"
            @webkitendfullscreen="applyCaptions()"
        >
            <track v-for="track in tracks" :key="track.src" kind="captions" :src="track.src" :srclang="track.lang" :label="track.label" @cuechange="readLine" />
        </video>

        <template v-if="!background">
            <img v-if="posterShown" :src="poster" alt="" class="pointer-events-none absolute inset-0 size-full object-cover" />

            <template v-if="!started && offerResume">
                <div class="absolute inset-0 bg-black/50" />
                <div class="absolute inset-0 flex flex-col items-center justify-center gap-3.5 px-6 text-center">
                    <p class="text-lg font-semibold">{{ fill(text.stopped, { time: formatTime(resume ?? 0) }) }}</p>
                    <div class="flex flex-wrap justify-center gap-2">
                        <XButton :class="light" @click="start(resume)"><XIcon name="play" class="size-4" />{{ text.resume }}</XButton>
                        <XButton :class="glass" @click="start(0)">{{ text.restart }}</XButton>
                    </div>
                </div>
            </template>
            <template v-else-if="!started">
                <button
                    type="button"
                    :aria-label="text.play"
                    :class="['group/start absolute inset-0 flex items-center justify-center outline-none', !poster && 'bg-black']"
                    @click="start()"
                >
                    <span
                        class="flex size-18 items-center justify-center rounded-full bg-white text-black transition-[scale] duration-(--x-motion-spring-duration) ease-spring group-hover/start:scale-106 group-focus-visible/start:outline-2 group-focus-visible/start:outline-offset-3 group-focus-visible/start:outline-white"
                    >
                        <XIcon name="play" class="size-7.5" />
                    </span>
                </button>
                <span v-if="site" :class="[badgeClass, 'left-3.5']">{{ site }}</span>
                <span v-if="badge" :class="[badgeClass, 'right-3.5']">{{ badge }}</span>
            </template>

            <template v-else-if="!embed">
                <div class="absolute inset-0" @pointerup="$event.button === 0 && press($event)" @dblclick="toggleFull" />

                <div v-if="waiting" role="status" :aria-label="text.loading" class="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <XIcon name="loading" class="size-10 animate-spin" />
                </div>

                <div v-if="!failed && !showNext" :class="['transition-opacity duration-250', away && 'pointer-events-none opacity-0']">
                    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/80 to-transparent" />

                    <div class="pointer-events-none absolute inset-0 hidden items-center justify-center gap-7 *:pointer-events-auto @max-md:flex">
                        <button type="button" :class="[button, 'size-11']" :aria-label="backLabel" @click="seek(time - step)"><XSkipIcon back :seconds="step" class="size-7.5" /></button>
                        <button type="button" :class="[button, 'size-15 bg-black/50', waiting && 'invisible']" :aria-label="playing ? text.pause : text.play" @click="toggle"><XIcon :name="playing ? 'pause' : 'play'" class="size-7" /></button>
                        <button type="button" :class="[button, 'size-11']" :aria-label="forwardLabel" @click="seek(time + step)"><XSkipIcon :seconds="step" class="size-7.5" /></button>
                    </div>

                    <div class="absolute inset-x-0 bottom-0 px-3.5 pb-2.5 @max-md:px-2 @max-md:pb-1">
                        <XVideoTimeline :time="time" :length="total" :loaded="loaded" :playing="playing" :chapters="chapters ?? []" :step="step" :labels="text" @seek="seek" @peek="peeking = $event" />
                        <div class="flex items-center">
                            <button type="button" :class="[button, '@max-md:hidden']" :aria-label="playing ? text.pause : text.play" @click="toggle"><XIcon :name="playing ? 'pause' : 'play'" class="size-5.5" /></button>
                            <button type="button" :class="[button, '@max-md:hidden']" :aria-label="backLabel" @click="seek(time - step)"><XSkipIcon back :seconds="step" /></button>
                            <button type="button" :class="[button, '@max-md:hidden']" :aria-label="forwardLabel" @click="seek(time + step)"><XSkipIcon :seconds="step" /></button>
                            <XVideoVolume :volume="volume" :muted="silent" :labels="text" :button="button" class="@max-md:hidden" @toggle="toggleMuted" @change="setVolume" />
                            <span class="mx-2 text-sm whitespace-nowrap tabular-nums">{{ formatTime(time) }} / {{ formatTime(total) }}</span>
                            <span class="min-w-0 flex-1 truncate text-sm opacity-75"><span class="@max-md:hidden">{{ chapters?.filter((chapter) => time >= chapter.start).at(-1)?.title }}</span></span>
                            <button v-if="captionChoices.length" type="button" :class="button" :aria-label="text.captions" :aria-pressed="Boolean(caption)" @click="toggleCaptions"><XIcon name="captions" class="size-5.5" /></button>
                            <button ref="settings" type="button" :class="button" :aria-label="text.settings" :aria-expanded="menuOpen" @click="menuOpen ? closeMenu() : (menuOpen = true)"><XIcon name="settings" class="size-5" /></button>
                            <button v-if="canFloat" type="button" :class="[button, '@max-md:hidden']" :aria-label="text.pictureInPicture" @click="toggleFloating"><XIcon name="pictureInPicture" class="size-5" /></button>
                            <button v-if="canFill" type="button" :class="button" :aria-label="full ? text.exitFullScreen : text.fullScreen" @click="toggleFull"><XIcon :name="full ? 'exitFullScreen' : 'fullScreen'" class="size-5" /></button>
                        </div>
                    </div>
                </div>

                <!-- On phones the captions go to the top while the buttons are in the middle. -->
                <div
                    v-if="line && !failed && !showNext"
                    :class="[
                        'pointer-events-none absolute inset-x-0 flex justify-center px-6 text-center transition-[bottom] duration-(--x-motion-duration)',
                        away ? 'bottom-5' : 'bottom-19.5 @max-md:top-3 @max-md:bottom-auto',
                        peeking && 'invisible',
                        menuOpen && '@max-md:invisible',
                    ]"
                >
                    <span class="rounded-md bg-black/80 px-3 py-1 text-[1.0625rem] leading-snug font-medium whitespace-pre-line @max-md:text-sm">{{ line }}</span>
                </div>

                <XVideoMenu
                    v-if="menuOpen"
                    v-model:speed="speed"
                    v-model:quality="chosenQuality"
                    v-model:caption="caption"
                    :speeds="speeds"
                    :qualities="qualities"
                    :playing-quality="nameOf(file)"
                    :captions="captionChoices"
                    :labels="text"
                    @close="closeMenu"
                />

                <div v-if="failed" role="alert" class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 p-6 text-center">
                    <p class="text-lg font-semibold">{{ text.failed }}</p>
                    <p class="text-sm opacity-80">{{ text.failedHint }}</p>
                    <XButton :class="light" @click="retry">{{ text.retry }}</XButton>
                </div>
            </template>

            <div v-if="showNext && next" class="absolute inset-0 flex items-center justify-center gap-5 bg-black/65 px-8">
                <img v-if="next.image" :src="next.image" alt="" class="aspect-5/3 w-38 rounded-lg object-cover @max-md:hidden" />
                <div class="flex min-w-0 flex-col gap-1">
                    <p class="text-sm opacity-80 tabular-nums" aria-hidden="true">{{ countdown === undefined ? text.next : fill(text.nextIn, { seconds: countdown }) }}</p>
                    <p class="text-lg leading-snug font-semibold" role="status"><span class="sr-only">{{ text.next }}: </span>{{ next.title }}</p>
                    <div class="mt-2 flex gap-2">
                        <XButton size="sm" :class="light" @click="goNext">{{ text.playNow }}</XButton>
                        <XButton v-if="countdown !== undefined" size="sm" :class="glass" @click="closeNext">{{ text.cancel }}</XButton>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>
