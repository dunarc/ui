<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XChatResponse } from '@/components/x/chat-response';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { chatChoiceLabels } from './labels';
import type { XChatChoiceLabels } from './types';

const props = withDefaults(
    defineProps<{
        /** The answers to choose from, in Markdown. */
        answers: string[];
        /** The answers are still arriving, so none can be chosen yet. */
        streaming?: boolean;
        labels?: Partial<XChatChoiceLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { labels: undefined },
);

/** The place of the chosen answer, counted from 0. */
const chosen = defineModel<number | null>({ default: null });

const id = useId();
const words = computed(() => ({ ...chatChoiceLabels, ...xConfig.components.chatVersions?.choiceLabels, ...props.labels }));
const lettered = (text: string, index: number) => text.replace('{letter}', String.fromCharCode(65 + index));
</script>

<template>
    <div role="group" :aria-label="words.group" :class="cn('x-chat-choice @container', props.class)">
        <div class="grid gap-3 @lg:grid-cols-2">
            <section
                v-for="(answer, index) in answers"
                :key="index"
                :aria-labelledby="`${id}-${index}`"
                :class="cn('flex min-w-0 flex-col gap-3 rounded-card border bg-card p-4 text-card-foreground', chosen === index ? 'border-foreground' : 'border-border')"
            >
                <XBadge :id="`${id}-${index}`" class="self-start">{{ lettered(words.answer, index) }}</XBadge>
                <XChatResponse :text="answer" class="flex-1 text-sm leading-6" />
                <XButton block :severity="chosen === index ? 'primary' : 'neutral'" :scheme="chosen === index ? 'solid' : 'outline'" :aria-pressed="chosen === index" :disabled="streaming" @click="chosen = index">
                    <template v-if="chosen === index" #leading><XIcon name="check" class="size-4" /></template>
                    {{ chosen === index ? words.chosen : lettered(words.choose, index) }}
                </XButton>
            </section>
        </div>
    </div>
</template>
