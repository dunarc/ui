<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import type { XChatPlanStep } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{ title: string; steps: XChatPlanStep[]; class?: HTMLAttributes['class'] }>();

const titleId = useId();
const done = computed(() => props.steps.filter((step) => step.status === 'done').length);

const icons = { pending: xIcons.waiting, running: xIcons.loading, done: xIcons.success, failed: xIcons.failed };
const words = { pending: 'To do', running: 'In progress', done: 'Done', failed: 'Failed' };
</script>

<template>
    <section :aria-labelledby="titleId" :class="cn('x-chat-plan flex flex-col gap-3 rounded-card border border-border p-5', props.class)">
        <div class="flex items-baseline gap-3">
            <h3 :id="titleId" class="flex-1 text-[0.9375rem] font-semibold">{{ title }}</h3>
            <span class="text-sm text-muted-foreground">{{ done }} of {{ steps.length }}</span>
        </div>
        <ol class="flex flex-col gap-2.5 text-[0.9375rem]">
            <li
                v-for="(step, index) in steps"
                :key="index"
                :aria-current="step.status === 'running' ? 'step' : undefined"
                :class="['flex items-start gap-2.5', step.status === 'running' ? 'text-foreground' : step.status === 'failed' ? 'text-destructive-ink' : 'text-muted-foreground']"
            >
                <XIcon
                    :icon="icons[step.status ?? 'pending']"
                    :class="['mt-0.5 size-4.5 shrink-0', step.status === 'running' && 'animate-spin motion-reduce:animate-none']"
                    aria-hidden="true"
                />
                <span>{{ step.title }}<span class="sr-only">, {{ words[step.status ?? 'pending'] }}</span></span>
            </li>
        </ol>
    </section>
</template>
