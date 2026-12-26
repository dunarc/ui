import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';

export interface XPlayerOptions {
    /** The audio or video element. */
    media: Readonly<Ref<HTMLMediaElement | null | undefined>>;
    /** Seconds from the start. Change it from outside to go to another moment. */
    time: Ref<number>;
    playing: Ref<boolean>;
    /** Changes when another file is loaded. */
    source: () => unknown;
    /** Seconds, until the file itself is read. */
    length?: () => number | undefined;
    /** Keeps the speed for the next file, on this device. */
    rememberSpeed?: () => boolean;
    /** Lets others play at the same time, such as a silent video behind a heading. */
    background?: () => boolean;
    onEnd?: () => void;
}

export interface XScrubOptions {
    value: () => number;
    max: () => number;
    /** What an arrow key moves. */
    step: () => number;
    change: (value: number) => void;
}

export const xSpeeds = [0.75, 1, 1.25, 1.5, 2];

const SPEED_KEY = 'x-player-speed';

/** 1:05, or 1:02:05 for an hour or more. */
export function formatTime(seconds: number): string {
    const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor((whole % 3600) / 60), whole % 60];
    const pad = (value: number) => String(value).padStart(2, '0');

    return hours ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${minutes}:${pad(rest)}`;
}

/** What an audio or video element is doing, and ways to change it. Put `on` on the element with v-on. */
export function usePlayer(options: XPlayerOptions) {
    const { media, time, playing } = options;

    /** Someone has pressed play on this file. */
    const started = ref(false);
    const waiting = ref(false);
    const failed = ref(false);
    const measured = ref(0);
    /** Seconds that have arrived. */
    const loaded = ref(0);
    const volume = ref(1);
    const muted = ref(false);
    const speed = ref(1);

    const length = computed(() => measured.value || options.length?.() || 0);

    /** The last moment the element itself told us, so a change from outside stands out. */
    let written = 0;
    /** Where to go once the file is read. */
    let pending = time.value;
    /** The file has ended, so one that takes its place plays by itself. */
    let carryOn = false;

    function write(value: number): void {
        written = value;
        time.value = value;
    }

    function seek(to: number): void {
        const value = Math.max(0, length.value ? Math.min(length.value, to) : to);

        if (media.value && media.value.readyState > 0) {
            media.value.currentTime = value;
        } else {
            pending = value;
        }

        write(value);
    }

    async function play(): Promise<void> {
        const element = media.value;

        started.value = true;
        failed.value = false;
        playing.value = true;

        // Something else plays it, such as a video on YouTube.
        if (!element) {
            return;
        }

        waiting.value = element.readyState < 3;

        try {
            await element.play();
        } catch (error) {
            // Another file taking its place also ends up here, and that one plays on.
            if ((error as Error)?.name !== 'AbortError') {
                playing.value = false;
                waiting.value = false;
            }
        }
    }

    function pause(): void {
        media.value?.pause();
        playing.value = false;
        waiting.value = false;
    }

    const toggle = () => (playing.value ? pause() : void play());

    /** Loads the file again and goes back to where it was. */
    function retry(): void {
        pending = time.value;
        media.value?.load();
        void play();
    }

    /** The next file plays by itself, however long it takes to come. */
    const expectNext = () => (carryOn = true);

    /** Runs a change of file for the same recording, such as another quality, and carries on. */
    async function swap(change: () => void): Promise<void> {
        const wasPlaying = playing.value;

        pending = time.value;
        change();
        await nextTick();

        if (wasPlaying) {
            void play();
        }
    }

    function read(): void {
        const element = media.value!;

        // A recording made in the browser may not know how long it is.
        measured.value = Number.isFinite(element.duration) ? element.duration : 0;
        element.playbackRate = speed.value;

        if (pending > 0) {
            element.currentTime = pending;
            write(pending);
        }

        pending = 0;
    }

    function progress(): void {
        const { buffered, currentTime } = media.value!;

        for (let index = 0; index < buffered.length; index++) {
            if (buffered.start(index) <= currentTime + 0.5 && buffered.end(index) >= currentTime) {
                loaded.value = buffered.end(index);
            }
        }
    }

    const on = {
        loadedmetadata: read,
        durationchange: () => (measured.value = Number.isFinite(media.value!.duration) ? media.value!.duration : measured.value),
        timeupdate: () => {
            // Until the file is where it should be, the element still says 0.
            if (!pending) {
                write(media.value!.currentTime);
            }
        },
        progress,
        play: () => {
            started.value = true;
            playing.value = true;
        },
        pause: () => (playing.value = false),
        waiting: () => (waiting.value = playing.value),
        playing: () => (waiting.value = false),
        canplay: () => (waiting.value = false),
        error: () => {
            // Nothing was asked for yet, so there is nothing to say.
            failed.value = started.value;
            playing.value = false;
            waiting.value = false;
        },
        ended: async () => {
            playing.value = false;
            carryOn = true;
            options.onEnd?.();
            await nextTick();
            carryOn = false;
        },
        volumechange: () => {
            volume.value = media.value!.volume;
            muted.value = media.value!.muted;
        },
    };

    watch(time, (value) => {
        if (value !== written) {
            seek(value);
        }
    });

    watch(
        options.source,
        () => {
            const playOn = playing.value || carryOn;

            carryOn = false;
            pending = time.value === written ? 0 : time.value;
            write(pending);
            started.value = false;
            failed.value = false;
            waiting.value = false;
            measured.value = 0;
            loaded.value = 0;

            if (playOn) {
                void play();
            }
        },
        { flush: 'post' },
    );

    watch(
        playing,
        (value) => {
            if (!media.value) {
                started.value ||= value;
            } else if (value === media.value.paused) {
                if (value) {
                    void play();
                } else {
                    pause();
                }
            }
        },
        { flush: 'post' },
    );

    watch(speed, (value) => {
        if (media.value) {
            media.value.defaultPlaybackRate = value;
            media.value.playbackRate = value;
        }

        if (options.rememberSpeed?.()) {
            try {
                localStorage.setItem(SPEED_KEY, String(value));
            } catch {
                // Storage is off, so the speed is only for now.
            }
        }
    });

    function setVolume(value: number): void {
        if (media.value) {
            media.value.volume = Math.min(1, Math.max(0, value));
            media.value.muted = value <= 0;
        }
    }

    function toggleMuted(): void {
        if (media.value) {
            const silent = media.value.muted || media.value.volume === 0;

            media.value.muted = !silent;

            if (silent && media.value.volume === 0) {
                media.value.volume = 0.5;
            }
        }
    }

    /** One player at a time: another one with sound stops this one. */
    function yieldTo(event: Event): void {
        const other = event.target as HTMLMediaElement;

        if (other !== media.value && !other.muted && !options.background?.() && playing.value) {
            pause();
        }
    }

    onMounted(() => {
        document.addEventListener('play', yieldTo, true);

        if (options.rememberSpeed?.()) {
            try {
                speed.value = Number(localStorage.getItem(SPEED_KEY)) || 1;
            } catch {
                // Storage is off, so it plays at its normal speed.
            }
        }

        // On a page from the server, the file may have been read before we could listen.
        if (media.value?.readyState) {
            read();
            progress();
        }

        if (playing.value) {
            void play();
        }
    });

    onBeforeUnmount(() => {
        document.removeEventListener('play', yieldTo, true);

        if (media.value && !media.value.paused) {
            media.value.pause();
        }
    });

    return { started, waiting, failed, length, loaded, volume, muted, speed, play, pause, toggle, seek, retry, swap, expectNext, setVolume, toggleMuted, on };
}

/** A line that people press, drag or move with the arrow keys. Put `on` on it with v-on, with role="slider". */
export function useScrub(options: XScrubOptions) {
    const dragging = ref(false);

    /** The value under the pointer. */
    function valueAt(event: PointerEvent): number {
        const box = (event.currentTarget as HTMLElement).getBoundingClientRect();

        return Math.min(1, Math.max(0, (event.clientX - box.left) / (box.width || 1))) * options.max();
    }

    const stop = () => (dragging.value = false);

    const on = {
        pointerdown: (event: PointerEvent) => {
            if (event.button === 0) {
                (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
                dragging.value = true;
                options.change(valueAt(event));
            }
        },
        pointermove: (event: PointerEvent) => {
            if (dragging.value) {
                options.change(valueAt(event));
            }
        },
        pointerup: stop,
        pointercancel: stop,
        keydown: (event: KeyboardEvent) => {
            const step = options.step();
            const target = {
                ArrowRight: options.value() + step,
                ArrowUp: options.value() + step,
                ArrowLeft: options.value() - step,
                ArrowDown: options.value() - step,
                PageUp: options.value() + step * 3,
                PageDown: options.value() - step * 3,
                Home: 0,
                End: options.max(),
            }[event.key];

            if (target !== undefined) {
                event.preventDefault();
                event.stopPropagation();
                options.change(Math.min(options.max(), Math.max(0, target)));
            }
        },
    };

    return { dragging, valueAt, on };
}
