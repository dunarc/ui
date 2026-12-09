<script setup lang="ts">
import { ArrowUp, ChevronDown, Plus, Square } from '@lucide/vue';
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuRadio } from '@/components/x/dropdown-menu';
import { cn } from '@/components/x/lib/utils';
import { XVoiceInput } from '@/components/x/voice-input';
import type { XChatModel, XChatStatus } from './types';
import { XChatAttachments } from '@/components/x/chat-attachments';
import { XImageMarkup, type XMark } from '@/components/x/image-markup';

const text = defineModel<string>({ default: '' });
const files = defineModel<File[]>('files', { default: () => [] });
const model = defineModel<string>('model');

const props = withDefaults(
    defineProps<{
        placeholder?: string;
        /** Names the box for screen readers. */
        label?: string;
        /** The chat's status. While it is submitted or streaming, the send button becomes a stop button. */
        status?: XChatStatus;
        disabled?: boolean;
        /** Shows the + button, and takes files that are dropped or pasted. */
        attach?: boolean;
        /** Files the + button offers, such as `image/*,.pdf`. */
        accept?: string;
        /** Shows the microphone, where the browser can turn speech into text. */
        voice?: boolean;
        /** Turns a recording into text on your server, for browsers that cannot. See XVoiceInput. */
        transcribe?: (audio: Blob) => Promise<string>;
        /** Models to choose from, chosen with v-model:model. */
        models?: XChatModel[];
        /** Clicking a picture opens it to draw on before it is sent. */
        markup?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { placeholder: 'Ask anything', label: 'Message', status: 'ready', attach: true, voice: true, models: () => [], markup: true },
);

const emit = defineEmits<{ submit: [message: { text: string; files: File[] }]; stop: [] }>();

const id = useId();
const field = useTemplateRef<HTMLTextAreaElement>('field');
const picker = useTemplateRef<HTMLInputElement>('picker');
const speaking = ref(false);
const dragging = ref(false);

const busy = computed(() => props.status === 'submitted' || props.status === 'streaming');
const canSend = computed(() => !props.disabled && (text.value.trim() !== '' || files.value.length > 0));
const modelLabel = computed(() => props.models.find((option) => option.value === model.value)?.label ?? props.models[0]?.label);

/** Grows with the text, up to about eight lines, then scrolls. */
function fit(): void {
    const element = field.value;

    if (element) {
        element.style.height = 'auto';
        element.style.height = `${Math.min(element.scrollHeight, 208)}px`;
    }
}

watch(text, () => nextTick(fit));
onMounted(fit);

function send(): void {
    if (busy.value || !canSend.value) {
        return;
    }

    emit('submit', { text: text.value.trim(), files: [...files.value] });
    text.value = '';
    files.value = [];
}

function onEnter(event: KeyboardEvent): void {
    // Shift+Enter, a word still being composed and the return key on phones all make a new line.
    if (event.shiftKey || event.isComposing || matchMedia('(pointer: coarse)').matches) {
        return;
    }

    event.preventDefault();
    send();
}

function add(list: FileList | null | undefined): void {
    if (props.attach && list?.length) {
        files.value = [...files.value, ...Array.from(list)];
    }
}

function onPaste(event: ClipboardEvent): void {
    if (props.attach && event.clipboardData?.files.length) {
        event.preventDefault();
        add(event.clipboardData.files);
    }
}

function onDrop(event: DragEvent): void {
    dragging.value = false;
    add(event.dataTransfer?.files);
}

function remove(index: number): void {
    files.value = files.value.filter((_, at) => at !== index);
    field.value?.focus();
}

// A marked picture remembers the original and its marks, so opening it again lets the marks be changed.
const drawn = new WeakMap<File, { original: File; marks: XMark[] }>();
const marking = ref(false);
const markingIndex = ref(0);
const marked = computed(() => files.value.filter((file) => drawn.has(file)));
const markingFile = computed(() => files.value[markingIndex.value]);

function mark(index: number): void {
    markingIndex.value = index;
    marking.value = true;
}

function marksDone(file: File, marks: XMark[]): void {
    const current = markingFile.value;

    if (!current) {
        return;
    }

    const original = drawn.get(current)?.original ?? current;

    if (marks.length) {
        drawn.set(file, { original, marks });
    }

    files.value = files.value.map((each, at) => (at === markingIndex.value ? (marks.length ? file : original) : each));
}

function heard(words: string): void {
    text.value = text.value.trim() ? `${text.value.trim()} ${words}` : words;
    void nextTick(() => field.value?.focus());
}

defineExpose({ focus: () => field.value?.focus() });
</script>

<template>
    <form
        :class="
            cn(
                'x-chat-prompt flex flex-col gap-2 rounded-[1.25rem] border border-field-border bg-field p-3 transition-colors has-[textarea:focus-visible]:border-ring',
                dragging && 'border-ring bg-muted/40',
                disabled && 'opacity-60',
                props.class,
            )
        "
        @submit.prevent="send"
        @dragover.prevent="attach && (dragging = true)"
        @dragleave="dragging = false"
        @drop.prevent="onDrop"
    >
        <XChatAttachments :files="files" removable :openable="markup" open-label="Mark up" :marked="marked" @remove="remove" @open="mark" />
        <XImageMarkup
            v-if="markup"
            v-model:open="marking"
            :image="markingFile && (drawn.get(markingFile)?.original ?? markingFile)"
            :name="markingFile?.name"
            :marks="markingFile && drawn.get(markingFile)?.marks"
            @done="marksDone"
        />
        <label :for="id" class="sr-only">{{ label }}</label>
        <textarea
            :id="id"
            ref="field"
            v-model="text"
            rows="1"
            :placeholder="placeholder"
            :disabled="disabled"
            enterkeyhint="send"
            class="min-h-9 w-full resize-none bg-transparent px-1.5 py-1.5 text-base leading-6 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            @keydown.enter="onEnter"
            @paste="onPaste"
        />
        <div class="flex min-w-0 items-center gap-1">
            <template v-if="!speaking">
                <template v-if="attach">
                    <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Add a file" :disabled="disabled" @click="picker?.click()">
                        <Plus class="size-4.5" :stroke-width="1.5" />
                    </XButton>
                    <input ref="picker" type="file" multiple :accept="accept" class="hidden" tabindex="-1" aria-hidden="true" @change="add(($event.target as HTMLInputElement).files); ($event.target as HTMLInputElement).value = ''" />
                </template>
                <XDropdownMenu v-if="models.length" align="start" side="top">
                    <template #trigger>
                        <XButton size="sm" severity="secondary" scheme="ghost" :disabled="disabled" :aria-label="`Model: ${modelLabel}`" class="gap-1 px-2.5">
                            {{ modelLabel }}<ChevronDown class="size-3.5" :stroke-width="1.5" />
                        </XButton>
                    </template>
                    <XDropdownMenuRadio v-model="model" label="Model" :options="models" />
                </XDropdownMenu>
                <span class="flex-1" />
            </template>
            <XVoiceInput v-if="voice" v-model:active="speaking" :transcribe="transcribe" class="shrink-0" @result="heard" />
            <template v-if="!speaking">
                <XButton v-if="busy" icon size="sm" shape="pill" aria-label="Stop" class="size-9" @click="$emit('stop')">
                    <Square class="size-3.5" fill="currentColor" :stroke-width="1.5" />
                </XButton>
                <XButton v-else type="submit" icon size="sm" shape="pill" aria-label="Send" :disabled="!canSend" class="size-9">
                    <ArrowUp class="size-4.5" :stroke-width="1.75" />
                </XButton>
            </template>
        </div>
    </form>
</template>
