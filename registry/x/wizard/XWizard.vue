<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import type { XWizardStep } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** The current step's value. */
const model = defineModel<string>();

const props = withDefaults(
    defineProps<{
        steps: XWizardStep[];
        /** Runs before moving on. Return false to stay, such as when a field is missing. */
        beforeNext?: (step: XWizardStep) => boolean | void | Promise<boolean | void>;
        /** The final submit is running. */
        loading?: boolean;
        nextLabel?: string;
        backLabel?: string;
        submitLabel?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { nextLabel: 'Continue', backLabel: 'Back', submitLabel: 'Finish' },
);

const emit = defineEmits<{ submit: [] }>();

/** One slot per step, named after its value. */
defineSlots<{ [name: string]: (props: { step: XWizardStep }) => unknown }>();

const heading = ref<HTMLElement>();
const checking = ref(false);
const index = computed(() => Math.max(0, props.steps.findIndex((step) => step.value === model.value)));
const step = computed(() => props.steps[index.value]!);
const isLast = computed(() => index.value === props.steps.length - 1);

/** Focus moves to the new heading, so keyboards and screen readers follow. */
async function go(target: number): Promise<void> {
    model.value = props.steps[target]!.value;
    await nextTick();
    heading.value?.focus();
}

async function next(): Promise<void> {
    if (checking.value || props.loading) {
        return;
    }

    checking.value = true;

    try {
        if ((await props.beforeNext?.(step.value)) === false) {
            return;
        }
    } finally {
        checking.value = false;
    }

    if (isLast.value) {
        emit('submit');
    } else {
        await go(index.value + 1);
    }
}
</script>

<template>
    <form :class="cn('x-wizard flex flex-col gap-6', props.class)" novalidate @submit.prevent="next">
        <ol class="hidden gap-3 md:flex" aria-label="Steps">
            <li v-for="(item, position) in steps" :key="item.value" class="min-w-0 flex-1" :aria-current="position === index ? 'step' : undefined">
                <component
                    :is="position < index ? 'button' : 'div'"
                    v-bind="position < index ? { type: 'button', disabled: loading, onClick: () => go(position) } : {}"
                    :class="cn('flex w-full flex-col gap-1 border-t-2 border-border pt-3 text-left text-sm', position <= index && 'border-primary-ink', position < index && focusClass)"
                >
                    <span class="flex items-center gap-1.5 text-xs text-muted-foreground">Step {{ position + 1 }}<XIcon name="check" v-if="position < index" class="size-3.5 text-primary-ink" aria-label="done" :stroke-extra="0.5" /></span>
                    <span :class="cn('truncate font-medium', position > index && 'text-muted-foreground')">{{ item.title }}</span>
                </component>
            </li>
        </ol>
        <div class="flex flex-col gap-2 md:hidden">
            <p class="text-xs text-muted-foreground">Step {{ index + 1 }} of {{ steps.length }}</p>
            <XProgress :value="index + 1" :max="steps.length" size="sm" label="Steps" />
        </div>

        <div>
            <h2 ref="heading" tabindex="-1" class="text-xl font-semibold outline-none">{{ step.title }}</h2>
            <p v-if="step.description" class="mt-1 text-sm text-muted-foreground">{{ step.description }}</p>
        </div>
        <div><slot :name="step.value" :step="step" /></div>

        <div class="flex gap-3 max-sm:*:flex-1 sm:justify-end">
            <XButton v-if="index > 0" severity="secondary" :disabled="loading" @click="go(index - 1)">{{ backLabel }}</XButton>
            <XButton type="submit" :loading="loading || checking">{{ isLast ? submitLabel : nextLabel }}</XButton>
        </div>
    </form>
</template>
