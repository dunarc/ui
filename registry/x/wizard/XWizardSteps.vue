<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XWizardStep } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/* The steps by themselves, in one line: for a flow whose steps are separate pages, such as an import. */
const props = withDefaults(
    defineProps<{
        steps: XWizardStep[];
        /** The current step's value. Steps before it are done. */
        current: string;
        /** Every step is done, such as on the last page once it has finished. */
        complete?: boolean;
        /** Done steps are buttons that send `select`, to go back to them. */
        clickable?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { complete: false, clickable: xConfig.components.wizard?.clickable ?? false },
);

const emit = defineEmits<{ select: [step: XWizardStep] }>();

const index = computed(() => Math.max(0, props.steps.findIndex((step) => step.value === props.current)));
const isDone = (position: number) => props.complete || position < index.value;
</script>

<template>
    <ol :class="cn('x-wizard-steps flex flex-wrap items-center gap-2.5', props.class)" aria-label="Steps">
        <template v-for="(item, position) in steps" :key="item.value">
            <li :aria-current="position === index && !complete ? 'step' : undefined">
                <component
                    :is="clickable && isDone(position) && position !== index ? 'button' : 'span'"
                    v-bind="clickable && isDone(position) && position !== index ? { type: 'button', onClick: () => emit('select', item) } : {}"
                    :class="
                        cn(
                            'flex items-center gap-2.5 rounded-md text-sm text-muted-foreground',
                            isDone(position) && 'text-foreground/80',
                            position === index && !complete && 'font-medium text-foreground',
                            item.invalid && 'text-destructive-ink',
                            clickable && isDone(position) && position !== index && cn('hover:text-foreground', focusClass),
                        )
                    "
                >
                    <span
                        :class="
                            cn(
                                'grid size-6.5 shrink-0 place-items-center rounded-full border-[1.5px] border-border-strong font-mono text-xs tabular-nums transition-colors duration-(--x-motion-duration)',
                                isDone(position) && 'border-foreground bg-foreground text-background',
                                position === index && !complete && 'border-primary bg-primary font-medium text-primary-foreground',
                                item.invalid && 'border-destructive-ink bg-card text-destructive-ink',
                            )
                        "
                    >
                        <XIcon v-if="isDone(position) && !item.invalid" name="check" class="size-3.5" aria-label="done" :stroke-extra="0.5" />
                        <span v-else-if="item.invalid" aria-hidden="true">!</span>
                        <template v-else>{{ position + 1 }}</template>
                    </span>
                    {{ item.title }}
                </component>
            </li>
            <li v-if="position < steps.length - 1" aria-hidden="true" :class="cn('h-[1.5px] w-8 bg-border-strong transition-colors duration-(--x-motion-duration) sm:w-12', isDone(position) && position < index && 'bg-foreground', complete && 'bg-foreground')" />
        </template>
    </ol>
</template>
