<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import { canRecord, formatDuration, speechRecognition, type XSpeechRecognition } from './speech';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        /** Language spoken, such as en-NG or fr-FR. Defaults to the browser's. */
        lang?: string;
        /**
         * Turns the recording into text on your server, such as with Whisper. Without it, the browser
         * does the work, which Firefox cannot.
         */
        transcribe?: (audio: Blob) => Promise<string>;
        /** Shows the words while they are spoken. */
        showTranscript?: boolean;
        /** Stops by itself after this many seconds. */
        maxSeconds?: number;
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { showTranscript: true, maxSeconds: 120, label: 'Speak' },
);

const emit = defineEmits<{ result: [text: string]; cancel: []; error: [message: string] }>();

/** True while the recording bar is showing. */
const active = defineModel<boolean>('active', { default: false });

const BARS = 28;
const supported = ref(false);
const working = ref(false);
const seconds = ref(0);
const heard = ref('');
const hearing = ref('');
const levels = ref<number[]>(Array.from({ length: BARS }, () => 0));
const micButton = useTemplateRef<InstanceType<typeof XButton>>('mic');
const doneButton = useTemplateRef<InstanceType<typeof XButton>>('done');

let stream: MediaStream | undefined;
let audio: AudioContext | undefined;
let recognition: XSpeechRecognition | undefined;
let recorder: MediaRecorder | undefined;
let chunks: Blob[] = [];
let ticker: ReturnType<typeof setInterval> | undefined;
let startedAt = 0;
let listening = false;

const transcript = computed(() => `${heard.value}${hearing.value}`.trim());

onMounted(() => (supported.value = props.transcribe ? canRecord() : Boolean(speechRecognition())));

function focusOf(button: typeof micButton.value): void {
    (button?.$el as HTMLElement | undefined)?.focus();
}

async function start(): Promise<void> {
    heard.value = '';
    hearing.value = '';
    seconds.value = 0;
    levels.value = levels.value.map(() => 0);
    active.value = true;
    listening = true;

    try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
        stop();
        emit('error', 'The microphone is blocked. Allow it in the browser to speak.');

        return;
    }

    if (!listening) {
        stream.getTracks().forEach((track) => track.stop());

        return;
    }

    listenToLevels(stream);

    if (props.transcribe) {
        chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (event) => chunks.push(event.data);
        recorder.start();
    } else {
        listenToWords();
    }

    startedAt = Date.now();
    ticker = setInterval(() => {
        seconds.value = (Date.now() - startedAt) / 1000;

        if (seconds.value >= props.maxSeconds) {
            void finish();
        }
    }, 250);

    await nextTick();
    focusOf(doneButton.value);
}

function listenToLevels(source: MediaStream): void {
    audio = new AudioContext();

    const analyser = audio.createAnalyser();
    const samples = new Uint8Array(analyser.fftSize);
    let last = 0;

    audio.createMediaStreamSource(source).connect(analyser);

    const draw = (time: number) => {
        if (!listening) {
            return;
        }

        if (time - last > 70) {
            last = time;
            analyser.getByteTimeDomainData(samples);

            let sum = 0;

            for (const sample of samples) {
                sum += ((sample - 128) / 128) ** 2;
            }

            levels.value = [...levels.value.slice(1), Math.min(1, Math.sqrt(sum / samples.length) * 4)];
        }

        requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
}

function listenToWords(): void {
    const Recognition = speechRecognition()!;

    recognition = new Recognition();
    recognition.lang = props.lang ?? navigator.language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
        let interim = '';

        for (let index = event.resultIndex; index < event.results.length; index++) {
            const result = event.results[index]!;

            if (result.isFinal) {
                heard.value += `${result[0]!.transcript} `;
            } else {
                interim += result[0]!.transcript;
            }
        }

        hearing.value = interim;
    };
    recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
            stop();
            emit('error', 'The microphone is blocked. Allow it in the browser to speak.');
        }
    };
    // Browsers stop listening after a pause, so it starts again until the person is done.
    recognition.onend = () => listening && recognition?.start();
    recognition.start();
}

function stop(): void {
    listening = false;
    clearInterval(ticker);

    if (recognition) {
        recognition.onend = null;
        recognition.abort();
        recognition = undefined;
    }

    stream?.getTracks().forEach((track) => track.stop());
    stream = undefined;
    void audio?.close();
    audio = undefined;
    active.value = false;
    working.value = false;
    void nextTick(() => focusOf(micButton.value));
}

function cancel(): void {
    if (recorder?.state === 'recording') {
        recorder.onstop = null;
        recorder.stop();
    }

    recorder = undefined;
    stop();
    emit('cancel');
}

async function finish(): Promise<void> {
    if (!listening) {
        return;
    }

    const text = transcript.value;

    if (!recorder) {
        stop();

        if (text) {
            emit('result', text);
        }

        return;
    }

    listening = false;
    clearInterval(ticker);
    working.value = true;

    const recording = await new Promise<Blob>((resolve) => {
        recorder!.onstop = () => resolve(new Blob(chunks, { type: recorder?.mimeType }));
        recorder!.stop();
    });

    recorder = undefined;

    try {
        const words = (await props.transcribe!(recording)).trim();

        stop();

        if (words) {
            emit('result', words);
        }
    } catch {
        stop();
        emit('error', 'The recording could not be turned into text. Try again.');
    }
}

onBeforeUnmount(() => {
    if (active.value) {
        cancel();
    }
});

defineExpose({ start, cancel, finish });
</script>

<template>
    <template v-if="supported">
        <XButton v-if="!active" ref="mic" icon severity="neutral" scheme="ghost" :aria-label="label" :class="props.class" @click="start">
            <XIcon name="microphone" class="size-4.5" />
        </XButton>
        <div v-else :class="cn('x-voice-input flex w-full min-w-0 flex-col gap-3', props.class)" @keydown.esc.stop="cancel">
            <p v-if="showTranscript" class="min-h-6 text-[0.9375rem] leading-6">
                {{ heard }}<span class="text-muted-foreground">{{ hearing || (transcript ? '' : working ? 'Writing it down…' : 'Listening…') }}</span>
            </p>
            <div class="flex items-center gap-3">
                <XButton icon size="sm" severity="secondary" scheme="outline" aria-label="Cancel recording" :disabled="working" @click="cancel">
                    <XIcon name="close" class="size-4" />
                </XButton>
                <div class="flex h-9 min-w-0 flex-1 items-center justify-center gap-0.75 overflow-hidden" aria-hidden="true">
                    <span
                        v-for="(level, index) in levels"
                        :key="index"
                        class="w-0.75 shrink-0 rounded-full bg-foreground transition-[height] duration-75 motion-reduce:transition-none"
                        :style="{ height: `${Math.max(4, Math.round(level * 34))}px` }"
                    />
                </div>
                <span class="text-sm text-muted-foreground tabular-nums">{{ formatDuration(seconds) }}</span>
                <XButton ref="done" icon size="sm" shape="pill" aria-label="Use this recording" :loading="working" @click="finish">
                    <XIcon name="check" class="size-4" :stroke-extra="0.25" />
                </XButton>
            </div>
            <span role="status" class="sr-only">{{ working ? 'Writing it down' : 'Recording' }}</span>
        </div>
    </template>
</template>
