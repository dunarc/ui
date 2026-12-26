<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XSkeleton } from '@/components/x/skeleton';
import { chatQuestionLabels } from './labels';
import type { XChatAnswer, XChatQuestionItem, XChatQuestionLabels, XChatQuestionOption } from './types';

const props = withDefaults(
    defineProps<{
        /** What to ask. Several questions come one after the other. */
        questions?: XChatQuestionItem[];
        /** The answers that were given. With them, it shows a short record in place of the questions. */
        answers?: XChatAnswer[];
        /** The questions are still arriving, so they can't be answered yet. */
        streaming?: boolean;
        /** Locks the answers while they are sent. */
        loading?: boolean;
        /** Adds "Something else" to every question. A question's own `other` wins. */
        other?: boolean;
        /** Shows Skip. */
        skippable?: boolean;
        labels?: Partial<XChatQuestionLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        questions: () => [],
        other: true,
        skippable: true,
        ...xConfig.components.chatQuestion,
        labels: undefined,
    },
);

const emit = defineEmits<{ answer: [answers: XChatAnswer[]] }>();

defineSlots<{
    /** Draws an answer's picture your own way. */
    image?: (props: { option: XChatQuestionOption }) => unknown;
}>();

/** Stands for "Something else" among the picked values. */
const OTHER = '\0other';

const text = computed<XChatQuestionLabels>(() => ({
    ...chatQuestionLabels,
    ...xConfig.components.chatQuestion?.labels,
    ...props.labels,
}));

const id = useId();
const root = useTemplateRef<HTMLElement>('root');
const title = useTemplateRef<HTMLElement>('title');
const ownAnswer = useTemplateRef<InstanceType<typeof XInput>>('ownAnswer');

const at = ref(0);
const picks = ref<Record<number, string[]>>({});
const typed = ref<Record<number, string>>({});

const question = computed<XChatQuestionItem>(() => props.questions[at.value] ?? { question: '' });
const picked = computed(() => picks.value[at.value] ?? []);
const several = computed(() => question.value.multiple === true);
const last = computed(() => at.value >= props.questions.length - 1);
const locked = computed(() => props.loading || props.streaming);
const pictures = computed(() => question.value.options?.some((option) => option?.image) ?? false);

const rows = computed(() => {
    // While it streams, the newest option may not have its label yet.
    const options = (question.value.options ?? [])
        .filter((option) => option?.label)
        .map((option) => ({
            option,
            value: option.value ?? option.label,
        }));
    const other = {
        option: { label: text.value.other } as XChatQuestionOption,
        value: OTHER,
    };

    return !props.streaming && (question.value.other ?? props.other) ? [...options, other] : options;
});

const typing = computed(() => picked.value.includes(OTHER));
const ready = computed(() => !locked.value && picked.value.length > 0 && (!typing.value || Boolean(typed.value[at.value]?.trim())));

const sendLabel = computed(() => {
    if (!last.value) {
        return text.value.next;
    }

    return several.value && props.questions.length === 1 && picked.value.length > 1 ? text.value.sendCount.replace('{count}', String(picked.value.length)) : text.value.send;
});

const progress = computed(() => text.value.progress.replace('{current}', String(at.value + 1)).replace('{total}', String(props.questions.length)));
const allSkipped = computed(() => props.answers?.every((answer) => answer.skipped) ?? false);

function pick(value: unknown): void {
    if (locked.value || typeof value !== 'string') {
        return;
    }

    if (!several.value) {
        picks.value[at.value] = [value];
    } else if (picked.value.includes(value)) {
        picks.value[at.value] = picked.value.filter((other) => other !== value);
    } else {
        // In the order they are listed, not the order they were clicked.
        picks.value[at.value] = rows.value.map((row) => row.value).filter((other) => other === value || picked.value.includes(other));
    }
}

/** Goes to the box when "Something else" was picked, but not while the arrow keys are only passing over it. */
async function writeOwn(value: string): Promise<void> {
    await nextTick();

    if (value === OTHER && typing.value) {
        ownAnswer.value?.focus();
    }
}

function onRowClick(event: MouseEvent, value: string): void {
    if (several.value) {
        pick(value);
    }

    if (event.detail > 0) {
        void writeOwn(value);
    }
}

/** 1 to 9 pick an answer while the keyboard is anywhere in the card but the text box. */
function onKeydown(event: KeyboardEvent): void {
    const row = rows.value[Number(event.key) - 1];

    if (!row || locked.value || event.ctrlKey || event.metaKey || event.altKey || (event.target as HTMLElement).matches('input, textarea')) {
        return;
    }

    event.preventDefault();
    pick(row.value);
    void writeOwn(row.value);
}

function onEnter(event: KeyboardEvent): void {
    // Enter also ends a word in Japanese, Chinese and other input methods.
    if (!event.isComposing) {
        event.preventDefault();
        advance();
    }
}

async function goTo(index: number): Promise<void> {
    at.value = index;
    await nextTick();
    title.value?.focus();
}

function send(): void {
    const answers = props.questions.map((item, index) => {
        const given = (picks.value[index] ?? []).map((value) => (value === OTHER ? (typed.value[index] ?? '').trim() : value));

        return {
            question: item.question,
            answers: given,
            skipped: given.length === 0,
        };
    });

    emit('answer', answers);
}

function advance(): void {
    if (!ready.value) {
        return;
    }

    if (last.value) {
        send();
    } else {
        void goTo(at.value + 1);
    }
}

function skip(): void {
    picks.value[at.value] = [];

    if (last.value) {
        send();
    } else {
        void goTo(at.value + 1);
    }
}

// The record takes the place of the buttons, so the keyboard moves to it and does not get lost.
watch(
    () => Boolean(props.answers),
    async () => {
        if (root.value?.contains(document.activeElement)) {
            await nextTick();
            root.value?.focus();
        }
    },
);
</script>

<template>
    <section
        ref="root"
        tabindex="-1"
        :aria-labelledby="`${id}-title`"
        :aria-busy="streaming || undefined"
        :class="cn('x-chat-question flex flex-col gap-4 rounded-card border border-border p-5 outline-none', props.class)"
        @keydown="onKeydown"
    >
        <template v-if="answers">
            <div class="flex items-center gap-3">
                <XIcon tone :name="allSkipped ? 'skip' : 'success'" :class="['size-5 shrink-0', allSkipped ? 'text-muted-foreground' : 'text-success-ink']" aria-hidden="true" />
                <p :id="`${id}-title`" :class="allSkipped ? 'text-muted-foreground' : 'font-semibold'">{{ allSkipped ? text.allSkipped : text.answered }}</p>
            </div>
            <dl v-if="!allSkipped" class="flex flex-col gap-3">
                <div v-for="(answer, index) in answers" :key="index" class="flex flex-col gap-0.5">
                    <dt class="text-sm text-muted-foreground">{{ answer.question }}</dt>
                    <dd :class="['wrap-break-word', answer.skipped ? 'text-muted-foreground' : 'font-medium']">{{ answer.skipped ? text.skipped : answer.answers.join(', ') }}</dd>
                </div>
            </dl>
        </template>
        <template v-else>
            <div class="flex items-start gap-3">
                <XIcon tone name="question" class="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p :id="`${id}-title`" ref="title" tabindex="-1" class="font-semibold outline-none">
                        <template v-if="question.question">{{ question.question }}</template>
                        <XSkeleton v-else class="my-1 w-2/3" />
                    </p>
                    <p v-if="question.description" :id="`${id}-description`" class="text-sm text-muted-foreground">{{ question.description }}</p>
                </div>
                <span v-if="questions.length > 1" class="shrink-0 text-sm text-muted-foreground tabular-nums">{{ progress }}</span>
            </div>
            <component
                :is="several ? 'div' : RadioGroupRoot"
                :key="at"
                :role="several ? 'group' : 'radiogroup'"
                :aria-labelledby="`${id}-title`"
                :aria-describedby="question.description ? `${id}-description` : undefined"
                v-bind="several ? {} : { modelValue: picked[0] ?? '', disabled: locked, 'onUpdate:modelValue': pick }"
                :class="[pictures ? 'grid grid-cols-2 gap-2 sm:grid-cols-3' : 'flex flex-col gap-2', loading && 'opacity-60']"
            >
                <component
                    :is="several ? 'button' : RadioGroupItem"
                    v-for="(row, index) in rows"
                    :key="row.value"
                    v-bind="several ? { type: 'button', role: 'checkbox', 'aria-checked': picked.includes(row.value) } : { value: row.value }"
                    :disabled="locked"
                    :data-state="picked.includes(row.value) ? 'checked' : 'unchecked'"
                    :class="
                        cn(
                            'group flex min-w-0 rounded-lg border border-border text-start transition-colors enabled:hover:border-border-strong disabled:cursor-not-allowed data-[state=checked]:border-ring data-[state=checked]:inset-ring data-[state=checked]:inset-ring-ring',
                            pictures ? 'flex-col gap-2 p-2' : 'items-start gap-3 px-4 py-3',
                            focusClass,
                        )
                    "
                    @click="onRowClick($event, row.value)"
                >
                    <span v-if="pictures && row.option.image" class="block w-full overflow-hidden rounded-md bg-muted">
                        <slot name="image" :option="row.option"><img :src="row.option.image" alt="" class="aspect-4/3 w-full object-cover" /></slot>
                    </span>
                    <span :class="['flex min-w-0 flex-1 items-start', pictures ? 'gap-2 px-1 pb-1' : 'gap-3']">
                        <span
                            :class="[
                                'mt-0.5 flex size-4.5 shrink-0 items-center justify-center border border-border-strong text-primary-foreground group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary',
                                several ? 'rounded-[0.3125rem]' : 'rounded-full',
                            ]"
                            aria-hidden="true"
                        >
                            <XIcon v-if="several" name="check" :stroke-extra="1" class="size-3 opacity-0 group-data-[state=checked]:opacity-100" />
                            <span v-else class="size-1.5 rounded-full group-data-[state=checked]:bg-current" />
                        </span>
                        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span class="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span class="min-w-0 text-[0.9375rem] leading-5.5 font-medium wrap-break-word">{{ row.option.label }}</span>
                                <XBadge v-if="row.option.suggested">{{ text.suggested }}</XBadge>
                            </span>
                            <span v-if="row.option.description" class="text-sm text-muted-foreground">{{ row.option.description }}</span>
                        </span>
                    </span>
                    <XKbd v-if="!pictures && index < 9" class="mt-px bg-transparent max-sm:hidden" aria-hidden="true">{{ index + 1 }}</XKbd>
                </component>
                <template v-if="streaming">
                    <span v-for="width in rows.length ? ['w-1/2'] : ['w-2/5', 'w-3/5']" :key="width" class="flex h-12 items-center gap-3 rounded-lg border border-border px-4">
                        <span class="size-4.5 shrink-0 rounded-full border border-border-strong" />
                        <XSkeleton :class="['h-3', width]" />
                    </span>
                </template>
            </component>
            <XInput v-if="typing" ref="ownAnswer" v-model="typed[at]" :aria-label="text.other" :placeholder="text.otherPlaceholder" :disabled="locked" enterkeyhint="send" @keydown.enter="onEnter" />
            <div class="flex flex-wrap items-center justify-end gap-2">
                <span v-if="questions.length > 1" class="me-auto flex items-center gap-1.5" aria-hidden="true">
                    <i
                        v-for="(_, index) in questions"
                        :key="index"
                        :class="['h-1.5 rounded-full transition-[width,background-color] duration-(--x-motion-duration) ease-motion', index === at ? 'w-4.5 bg-foreground' : index < at ? 'w-1.5 bg-border-strong' : 'w-1.5 bg-border']"
                    />
                </span>
                <XButton v-if="at > 0" size="sm" severity="neutral" scheme="ghost" :disabled="locked" @click="goTo(at - 1)">{{ text.back }}</XButton>
                <XButton v-if="skippable" size="sm" severity="neutral" scheme="ghost" :disabled="locked" @click="skip">{{ text.skip }}</XButton>
                <XButton size="sm" :disabled="!ready && !loading" :loading="loading" @click="advance">{{ loading ? text.sending : sendLabel }}</XButton>
            </div>
        </template>
    </section>
</template>
