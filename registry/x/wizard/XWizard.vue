<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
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
        /** Bars under each title, or numbered circles joined by a line. */
        indicator?: 'bars' | 'numbers';
        /** Vertical lists the steps down the side from md up, with the content beside them. */
        orientation?: 'horizontal' | 'vertical';
        nextLabel?: string;
        backLabel?: string;
        submitLabel?: string;
        skipLabel?: string;
        /** Said and shown beside a step marked invalid. */
        invalidLabel?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { indicator: 'bars', orientation: 'horizontal', nextLabel: 'Continue', backLabel: 'Back', submitLabel: 'Finish', skipLabel: 'Skip', invalidLabel: 'Has a problem' },
);

const emit = defineEmits<{ submit: []; skip: [step: XWizardStep] }>();

/** One slot per step, named after its value. */
defineSlots<{ [name: string]: (props: { step: XWizardStep }) => unknown }>();

const heading = ref<HTMLElement>();
const checking = ref(false);
const index = computed(() => Math.max(0, props.steps.findIndex((step) => step.value === model.value)));
const step = computed(() => props.steps[index.value]!);
const isLast = computed(() => index.value === props.steps.length - 1);
const vertical = computed(() => props.orientation === 'vertical');
const circles = computed(() => vertical.value || props.indicator === 'numbers');

/** The furthest step reached, so steps stay done when people go back to an earlier one, such as after a server error. */
const furthest = ref(0);
const skipped = ref(new Set<string>());

watch(index, (position) => (furthest.value = Math.max(furthest.value, position)), { immediate: true });

// When the step is changed from outside, such as by an Edit button that then goes away, focus moves to the new heading.
watch(index, async () => {
    await nextTick();

    if (!document.activeElement || document.activeElement === document.body) {
        heading.value?.focus();
    }
});

const isDone = (position: number) => position !== index.value && position < furthest.value && !skipped.value.has(props.steps[position]!.value);
const canOpen = (position: number) => position < index.value && !props.loading;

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

    skipped.value.delete(step.value.value);

    if (isLast.value) {
        furthest.value = props.steps.length;
        emit('submit');
    } else {
        await go(index.value + 1);
    }
}

async function skip(): Promise<void> {
    if (checking.value || props.loading || isLast.value) {
        return;
    }

    skipped.value.add(step.value.value);
    emit('skip', step.value);
    await go(index.value + 1);
}

function circleClass(item: XWizardStep, position: number): string {
    return cn(
        'flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-card text-xs font-semibold text-muted-foreground tabular-nums transition-colors duration-(--x-motion-duration)',
        position === index.value && 'border-primary-ink text-primary-ink',
        isDone(position) && 'border-primary bg-primary text-primary-foreground',
        item.invalid && 'border-destructive-ink bg-card text-destructive-ink',
    );
}
</script>

<template>
    <form :class="cn('x-wizard flex flex-col gap-6', vertical && 'md:flex-row md:gap-10', props.class)" novalidate @submit.prevent="next">
        <ol v-if="circles" :class="cn('hidden md:flex', vertical ? 'w-52 shrink-0 flex-col self-start' : 'items-start')" aria-label="Steps">
            <li v-for="(item, position) in steps" :key="item.value" :class="cn('relative min-w-0', vertical ? 'pb-6 last:pb-0' : 'flex-1')" :aria-current="position === index ? 'step' : undefined">
                <span
                    v-if="position < steps.length - 1"
                    aria-hidden="true"
                    :class="cn('absolute bg-border transition-colors duration-(--x-motion-duration)', vertical ? 'top-8 bottom-1 left-3.5 w-0.5 -translate-x-1/2' : 'top-3.5 left-1/2 h-0.5 w-full -translate-y-1/2', position < furthest && 'bg-primary-ink')"
                />
                <component
                    :is="canOpen(position) ? 'button' : 'div'"
                    v-bind="canOpen(position) ? { type: 'button', onClick: () => go(position) } : {}"
                    :class="cn('relative flex w-full rounded-md text-sm', vertical ? 'items-start gap-3 text-left' : 'flex-col items-center gap-2 px-1 text-center', canOpen(position) && focusClass)"
                >
                    <span :class="circleClass(item, position)">
                        <XIcon name="check" v-if="isDone(position) && !item.invalid" class="size-3.5" aria-label="done" :stroke-extra="0.5" />
                        <span v-else-if="item.invalid" aria-hidden="true">!</span>
                        <template v-else>{{ position + 1 }}</template>
                    </span>
                    <span :class="cn('flex min-w-0 flex-col', vertical ? 'pt-1' : 'w-full items-center')">
                        <span :class="cn('max-w-full truncate font-medium', position > index && !isDone(position) && 'text-muted-foreground', item.invalid && 'text-destructive-ink')">{{ item.title }}</span>
                        <span v-if="item.invalid" class="text-xs text-destructive-ink">{{ invalidLabel }}</span>
                    </span>
                </component>
            </li>
        </ol>
        <ol v-else class="hidden gap-3 md:flex" aria-label="Steps">
            <li v-for="(item, position) in steps" :key="item.value" class="min-w-0 flex-1" :aria-current="position === index ? 'step' : undefined">
                <component
                    :is="canOpen(position) ? 'button' : 'div'"
                    v-bind="canOpen(position) ? { type: 'button', onClick: () => go(position) } : {}"
                    :class="
                        cn(
                            'flex w-full flex-col gap-1 border-t-2 border-border pt-3 text-left text-sm transition-colors duration-(--x-motion-duration)',
                            (position <= index || isDone(position)) && 'border-primary-ink',
                            item.invalid && 'border-destructive-ink',
                            canOpen(position) && focusClass,
                        )
                    "
                >
                    <span :class="cn('flex items-center gap-1.5 text-xs text-muted-foreground', item.invalid && 'text-destructive-ink')">
                        Step {{ position + 1 }}
                        <template v-if="item.invalid">· {{ invalidLabel }}</template>
                        <XIcon name="check" v-else-if="isDone(position)" class="size-3.5 text-primary-ink" aria-label="done" :stroke-extra="0.5" />
                    </span>
                    <span :class="cn('truncate font-medium', position > index && !isDone(position) && 'text-muted-foreground', item.invalid && 'text-destructive-ink')">{{ item.title }}</span>
                </component>
            </li>
        </ol>

        <div class="flex min-w-0 flex-1 flex-col gap-6">
            <div class="flex flex-col gap-2 md:hidden">
                <p class="text-xs text-muted-foreground">
                    Step {{ index + 1 }} of {{ steps.length }}<span v-if="step.invalid" class="text-destructive-ink"> · {{ invalidLabel }}</span>
                </p>
                <XProgress :value="index + 1" :max="steps.length" size="sm" label="Steps" />
            </div>

            <div>
                <h2 ref="heading" tabindex="-1" class="text-xl font-semibold outline-none">{{ step.title }}</h2>
                <p v-if="step.description" class="mt-1 text-sm text-muted-foreground">{{ step.description }}</p>
            </div>
            <div><slot :name="step.value" :step="step" /></div>

            <div class="flex gap-3 max-sm:*:flex-1 sm:justify-end">
                <XButton v-if="index > 0" severity="secondary" :disabled="loading" @click="go(index - 1)">{{ backLabel }}</XButton>
                <XButton v-if="step.optional && !isLast" severity="neutral" scheme="ghost" :disabled="loading || checking" @click="skip">{{ skipLabel }}</XButton>
                <XButton type="submit" :loading="loading || checking">{{ isLast ? submitLabel : nextLabel }}</XButton>
            </div>
        </div>
    </form>
</template>
