<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XChatActions, type XChatRetry } from '@/components/x/chat-actions';
import { XChatAttachments } from '@/components/x/chat-attachments';
import { XImageMarkup } from '@/components/x/image-markup';
import { XChatConfirmation, type XChatApproval } from '@/components/x/chat-confirmation';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem } from '@/components/x/chat-question';
import { XChatReasoning } from '@/components/x/chat-reasoning';
import { XChatResponse } from '@/components/x/chat-response';
import { XChatSources } from '@/components/x/chat-sources';
import { toolNameOf, toolTitle, XChatTool, type XChatToolPart } from '@/components/x/chat-tool';
import { XChatVersions } from '@/components/x/chat-versions';
import { filesOf, isToolPart, messageText, sourcesOf } from './parts';
import type { XChatFilePart, XChatPart, XChatToolInfo, XChatUIMessage } from './types';

const props = withDefaults(
    defineProps<{
        /** A message from the AI SDK, or your own in the same shape. Leave it out to write the inside yourself. */
        message?: XChatUIMessage;
        role?: 'user' | 'assistant';
        /** This answer is still arriving. The actions wait until it is done. */
        streaming?: boolean;
        /** Names and icons for tools, by the tool's name, and the question to ask before one runs. */
        tools?: Record<string, XChatToolInfo>;
        /** Shows copy, try again and the thumbs under an answer. */
        actions?: boolean;
        /** Other ways to try again, such as shorter. With them, "Try again" opens a menu. */
        retries?: XChatRetry[];
        /** Lets the person change their question. The new one comes with `@edit`. */
        editable?: boolean;
        /** How many versions of this message there are. With two or more, arrows move between them. */
        versions?: number;
        /** The answer went wrong. Shows "Try again", with your own words when it is a text. */
        error?: boolean | string;
        /** Spoken before the message by screen readers. */
        author?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { tools: () => ({}), actions: true, ...xConfig.components.chatMessage },
);

const emit = defineEmits<{
    /** The person answered a tool's confirmation. Pass it to the AI SDK's addToolApprovalResponse. */
    approve: [response: { id: string; approved: boolean }, part: XChatToolPart];
    /** The person answered a tool's questions. Pass them to the AI SDK's addToolOutput. */
    answer: [answers: XChatAnswer[], part: XChatToolPart];
    /** Try again was chosen. Has the `value` of one of `retries`, or nothing for a plain "Try again". */
    retry: [how?: string];
    /** The person changed their question. Has the new text, and the files that came with it. */
    edit: [text: string, files: XChatFilePart[]];
}>();

const feedback = defineModel<'good' | 'bad' | null>('feedback', { default: null });
/** The version that shows, counted from 1. */
const version = defineModel<number>('version', { default: 1 });

defineSlots<{
    default?: () => unknown;
    /** A tool shown your own way, in a slot with its name, such as `#tool-writePage="{ part }"`. */
    [name: `tool-${string}`]: ((props: { part: XChatToolPart }) => unknown) | undefined;
    /** A part this component does not know, such as your own data parts. */
    part?: (props: { part: XChatPart; index: number }) => unknown;
    /** Replaces the actions under an answer. */
    actions?: () => unknown;
}>();

const role = computed(() => props.role ?? (props.message?.role === 'user' ? 'user' : 'assistant'));
const sources = computed(() => (props.message ? sourcesOf(props.message) : []));
const files = computed(() => (props.message ? filesOf(props.message) : []));
const text = computed(() => (props.message ? messageText(props.message) : ''));
const parts = computed(() => props.message?.parts.filter((part) => !['source-url', 'step-start', 'file'].includes(part.type)) ?? []);
const waiting = computed(() => props.streaming && !parts.value.some((part) => part.type !== 'reasoning' || (part as { text: string }).text));

const infoOf = (part: XChatToolPart) => props.tools[toolNameOf(part)] ?? {};
const titleOf = (part: XChatToolPart) => infoOf(part).title ?? toolTitle(toolNameOf(part));
const approvalOf = (part: XChatToolPart): XChatApproval => infoOf(part).approval?.(part.input) ?? { title: `Allow "${titleOf(part)}"?` };

/** The questions and answers of a tool that asks something. Undefined for other tools, and once it failed, so they show as usual. */
function questionOf(part: XChatToolPart): { questions: XChatQuestionItem[]; answers?: XChatAnswer[]; streaming: boolean } | undefined {
    const { question } = infoOf(part);
    const answered = part.state === 'output-available';

    if (!question || (answered && !Array.isArray(part.output)) || !['input-streaming', 'input-available', 'output-available'].includes(part.state)) {
        return undefined;
    }

    const questions = question === true ? (part.input as { questions?: XChatQuestionItem[] } | undefined)?.questions : question(part.input);

    return {
        questions: Array.isArray(questions) ? questions : [],
        answers: answered ? (part.output as XChatAnswer[]) : undefined,
        streaming: part.state === 'input-streaming',
    };
}

/** The answer goes on once the person has answered. */
const asking = computed(() => parts.value.some((part) => isToolPart(part) && part.state !== 'output-available' && questionOf(part)));

const asTool = (part: XChatPart) => part as XChatToolPart;
const asText = (part: XChatPart) => part as { text: string; state?: string };

const total = computed(() => props.versions ?? 1);

// Changing a question happens in its place. Only a chat that keeps versions can say that the answer is kept.
const editing = ref(false);
const draft = ref('');
const field = useTemplateRef<HTMLTextAreaElement>('field');
const bubble = useTemplateRef<HTMLElement>('bubble');

async function startEditing(): Promise<void> {
    draft.value = text.value;
    editing.value = true;
    await nextTick();
    field.value?.focus();
    fit();
}

/** Grows with the text, up to about eight lines, then scrolls. */
function fit(): void {
    if (field.value) {
        field.value.style.height = 'auto';
        field.value.style.height = `${Math.min(field.value.scrollHeight, 208)}px`;
    }
}

async function stopEditing(): Promise<void> {
    editing.value = false;
    await nextTick();
    bubble.value?.focus();
}

function sendEdit(): void {
    const next = draft.value.trim();

    if (next && next !== text.value) {
        emit('edit', next, files.value);
    }

    if (next) {
        stopEditing();
    }
}

/** Enter sends, and Shift+Enter starts a new line. While someone composes a letter, Enter belongs to their keyboard. */
function onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
        event.preventDefault();
        stopEditing();
    } else if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendEdit();
    }
}

// Pictures in a message open large to look at.
const viewing = ref(false);
const viewed = ref(0);
const view = (index: number) => {
    viewed.value = index;
    viewing.value = true;
};
</script>

<template>
    <div
        :class="cn('x-chat-message flex min-w-0 flex-col gap-3.5', role === 'user' ? 'items-end' : 'items-stretch', props.class)"
        :data-role="role"
    >
        <span class="sr-only">{{ author ?? (role === 'user' ? 'You' : 'Assistant') }}:</span>
        <slot>
            <template v-if="role === 'user'">
                <XChatAttachments :files="files" openable open-label="View" class="justify-end" @open="view" />
                <form v-if="editing" class="flex w-full flex-col gap-2 rounded-[1.25rem] border border-field-border bg-field p-2.5 focus-within:border-ring" @submit.prevent="sendEdit">
                    <textarea ref="field" v-model="draft" rows="1" aria-label="Your question" class="w-full resize-none bg-transparent px-2 py-1 text-base leading-6 outline-none md:text-[0.9375rem]" @input="fit" @keydown="onKey" />
                    <div class="flex items-center gap-2">
                        <span class="min-w-0 flex-1 ps-2 text-xs text-muted-foreground"><template v-if="versions !== undefined">The answer you have now is kept.</template></span>
                        <XButton size="sm" severity="neutral" scheme="ghost" @click="stopEditing">Cancel</XButton>
                        <XButton size="sm" type="submit" :disabled="!draft.trim()">Send</XButton>
                    </div>
                </form>
                <div v-else-if="text" ref="bubble" tabindex="-1" class="max-w-[85%] rounded-[1.125rem] rounded-ee-md bg-muted px-4 py-2.5 text-[0.9375rem] leading-6 whitespace-pre-wrap wrap-break-word outline-none">{{ text }}</div>
                <XChatActions v-if="!editing && (editable || total > 1)" v-model:version="version" :versions="total" :text="text" :retry="false" :rate="false" label="Question actions" class="-mt-2.5 ms-0">
                    <XButton v-if="editable" icon size="sm" severity="neutral" scheme="ghost" aria-label="Edit your question" @click="startEditing"><XIcon name="rename" class="size-4" /></XButton>
                </XChatActions>
            </template>
            <template v-else>
                <template v-for="(part, index) in parts" :key="index">
                    <XChatReasoning v-if="part.type === 'reasoning'" :text="asText(part).text" :streaming="asText(part).state === 'streaming'" />
                    <XChatResponse v-else-if="part.type === 'text'" :text="asText(part).text" :sources="sources" />
                    <slot v-else-if="isToolPart(part) && $slots[`tool-${toolNameOf(part)}`]" :name="`tool-${toolNameOf(part)}`" :part="part" />
                    <template v-else-if="isToolPart(part)">
                        <XChatQuestion v-if="questionOf(asTool(part))" v-bind="questionOf(asTool(part))" @answer="(answers) => $emit('answer', answers, asTool(part))" />
                        <XChatTool v-else :part="asTool(part)" :title="titleOf(asTool(part))" :icon="infoOf(asTool(part)).icon" />
                        <XChatConfirmation
                            v-if="asTool(part).state === 'approval-requested' && asTool(part).approval"
                            v-bind="approvalOf(asTool(part))"
                            @confirm="$emit('approve', { id: asTool(part).approval!.id, approved: true }, asTool(part))"
                            @cancel="$emit('approve', { id: asTool(part).approval!.id, approved: false }, asTool(part))"
                        />
                    </template>
                    <slot v-else name="part" :part="part" :index="index" />
                </template>
                <span v-if="waiting" class="x-chat-shimmer self-start text-[0.9375rem]">Working on it</span>
                <XChatAttachments :files="files" openable open-label="View" @open="view" />
                <XChatSources :sources="sources" />
                <div v-if="error" class="flex flex-col items-start gap-3">
                    <p role="alert" class="flex items-center gap-2 text-sm text-destructive-ink"><XIcon name="error" class="size-4.5 shrink-0" aria-hidden="true" />{{ typeof error === 'string' ? error : 'The answer stopped half way.' }}</p>
                    <div class="flex items-center gap-2">
                        <XButton size="sm" severity="neutral" scheme="outline" @click="$emit('retry')">Try again</XButton>
                        <XChatVersions v-model="version" :total="total" />
                    </div>
                </div>
                <!-- While the new answer is being written, the ones before it can still be read. -->
                <XChatVersions v-else-if="streaming" v-model="version" :total="total" class="-ms-2" />
                <template v-else-if="!asking && message">
                    <slot name="actions">
                        <XChatActions v-if="actions && text" v-model:feedback="feedback" v-model:version="version" :versions="total" :retries="retries" :text="text" @retry="(how) => $emit('retry', how)" />
                    </slot>
                </template>
            </template>
        </slot>
        <XImageMarkup v-if="files.length" v-model:open="viewing" readonly :image="files[viewed]?.url" :name="files[viewed]?.filename" />
    </div>
</template>
