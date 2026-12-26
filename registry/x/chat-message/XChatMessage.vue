<script setup lang="ts">
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { XChatActions } from '@/components/x/chat-actions';
import { XChatAttachments } from '@/components/x/chat-attachments';
import { XImageMarkup } from '@/components/x/image-markup';
import { XChatConfirmation, type XChatApproval } from '@/components/x/chat-confirmation';
import { XChatQuestion, type XChatAnswer, type XChatQuestionItem } from '@/components/x/chat-question';
import { XChatReasoning } from '@/components/x/chat-reasoning';
import { XChatResponse } from '@/components/x/chat-response';
import { XChatSources } from '@/components/x/chat-sources';
import { toolNameOf, toolTitle, XChatTool, type XChatToolPart } from '@/components/x/chat-tool';
import { filesOf, isToolPart, messageText, sourcesOf } from './parts';
import type { XChatPart, XChatToolInfo, XChatUIMessage } from './types';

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
        /** Spoken before the message by screen readers. */
        author?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { tools: () => ({}), actions: true },
);

defineEmits<{
    /** The person answered a tool's confirmation. Pass it to the AI SDK's addToolApprovalResponse. */
    approve: [response: { id: string; approved: boolean }, part: XChatToolPart];
    /** The person answered a tool's questions. Pass them to the AI SDK's addToolOutput. */
    answer: [answers: XChatAnswer[], part: XChatToolPart];
    retry: [];
}>();

const feedback = defineModel<'good' | 'bad' | null>('feedback', { default: null });

defineSlots<{
    default?: () => unknown;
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
                <div v-if="text" class="max-w-[85%] rounded-[1.125rem] rounded-ee-md bg-muted px-4 py-2.5 text-[0.9375rem] leading-6 whitespace-pre-wrap wrap-break-word">{{ text }}</div>
            </template>
            <template v-else>
                <template v-for="(part, index) in parts" :key="index">
                    <XChatReasoning v-if="part.type === 'reasoning'" :text="asText(part).text" :streaming="asText(part).state === 'streaming'" />
                    <XChatResponse v-else-if="part.type === 'text'" :text="asText(part).text" :sources="sources" />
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
                <template v-if="!streaming && !asking && message">
                    <slot name="actions">
                        <XChatActions v-if="actions && text" v-model:feedback="feedback" :text="text" @retry="$emit('retry')" />
                    </slot>
                </template>
            </template>
        </slot>
        <XImageMarkup v-if="files.length" v-model:open="viewing" readonly :image="files[viewed]?.url" :name="files[viewed]?.filename" />
    </div>
</template>
