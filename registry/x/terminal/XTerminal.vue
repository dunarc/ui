<script setup lang="ts">
import { Check, ChevronRight, Circle, CircleCheck, CircleX, Copy, LoaderCircle, RotateCcw, SquareTerminal, Trash2 } from '@lucide/vue';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed, nextTick, onBeforeUnmount, onBeforeUpdate, onUpdated, ref, watch } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass, scrollFocusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { copyToClipboard } from './clipboard';
import { durationText, rowsText, toRows } from './lines';
import type { XTerminalLine, XTerminalStep, XTerminalStepStatus } from './types';
import XTerminalRows from './XTerminalRows.vue';

const props = withDefaults(
    defineProps<{
        /** Shown in the header. Leave it out for a terminal without a header. */
        title?: string;
        icon?: Component;
        /** Raw text from the command. Colours sent as ANSI codes are shown in the theme's colours. */
        output?: string;
        /** Steps that open and close, each with its own output. Used in place of lines. */
        steps?: XTerminalStep[];
        /** Shows "Running" and a blinking cursor. */
        running?: boolean;
        /** 0 shows "Finished", anything else "Failed, exit code 1". */
        exitCode?: number;
        /** How long it took, in seconds or your own text, as in "Finished in 14s". */
        duration?: number | string;
        /** Shows a Copy button in the header. */
        copyable?: boolean;
        /** Shows a "Run again" button in the header. */
        rerunnable?: boolean;
        /** Shows a Clear button in the header, which empties the lines. */
        clearable?: boolean;
        /** Adds a line where people type commands. */
        interactive?: boolean;
        placeholder?: string;
        /** A blinking cursor after the last line. On by default while running. */
        cursor?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { copyable: true, cursor: undefined },
);

const emit = defineEmits<{ command: [command: string]; rerun: []; clear: [] }>();

defineSlots<{ /** More buttons in the header, before Copy. */ actions?: () => unknown }>();

const lines = defineModel<XTerminalLine[]>('lines', { default: () => [] });

const rows = computed(() => toRows(lines.value, props.output));
const stepRows = computed(() => props.steps?.map((step) => toRows(step.lines, step.output)) ?? []);

const finished = computed(() => !props.running && (props.exitCode === 0 || (props.exitCode === undefined && props.duration !== undefined)));
const status = computed(() => {
    if (props.running) {
        return { label: 'Running', class: 'text-info-ink', busy: true };
    }

    if (finished.value) {
        return { label: props.duration === undefined ? 'Finished' : `Finished in ${durationText(props.duration)}`, class: 'text-success-ink' };
    }

    return props.exitCode === undefined ? undefined : { label: `Failed, exit code ${props.exitCode}`, class: 'text-destructive-ink' };
});
const hasButtons = computed(() => props.copyable || props.rerunnable || props.clearable);
const showCursor = computed(() => props.cursor ?? (props.running && !props.interactive && !props.steps));

/* Copy */

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    const text = props.steps ? props.steps.map((step, index) => [step.title, rowsText(stepRows.value[index]!)].filter(Boolean).join('\n')).join('\n\n') : rowsText(rows.value);

    copied.value = await copyToClipboard(text, event.currentTarget as HTMLElement);
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied.value = false), 1600);
}

onBeforeUnmount(() => clearTimeout(copiedTimer));

function clear(): void {
    lines.value = [];
    emit('clear');
}

/* Commands */

const command = ref('');
const field = ref<HTMLInputElement>();
const history: string[] = [];
let back = 0;

function submit(): void {
    const text = command.value.trim();

    if (!text || props.running) {
        return;
    }

    history.push(text);
    back = 0;
    command.value = '';
    lines.value = [...lines.value, { text, command: true }];
    emit('command', text);
}

/** Up and Down bring back earlier commands, as in a real terminal. Ctrl+L clears. */
function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        const next = Math.min(history.length, Math.max(0, back + (event.key === 'ArrowUp' ? 1 : -1)));

        if (next === back) {
            return;
        }

        event.preventDefault();
        back = next;
        command.value = back ? history[history.length - back]! : '';
        nextTick(() => field.value?.setSelectionRange(command.value.length, command.value.length));
    } else if (event.key === 'l' && event.ctrlKey && props.clearable) {
        event.preventDefault();
        clear();
    }
}

/** A click on the output types into the command line, unless text is being selected. */
function focusField(): void {
    if (props.interactive && window.getSelection()?.isCollapsed !== false) {
        field.value?.focus();
    }
}

/* Steps: one that runs or fails opens by itself, and closes again when it finishes, unless someone opened it. */

const openSteps = ref(new Set<number>());
const openedByHand = new Set<number>();

watch(
    () => props.steps?.map((step) => step.status) ?? [],
    (now, before: XTerminalStepStatus[] = []) => {
        const open = new Set(openSteps.value);

        now.forEach((status, index) => {
            if (status === before[index]) {
                return;
            }

            if (status === 'running' || status === 'failed') {
                open.add(index);
            } else if (status === 'done' && before[index] === 'running' && !openedByHand.has(index)) {
                open.delete(index);
            }
        });

        openSteps.value = open;
    },
    { immediate: true },
);

function toggleStep(index: number, open: boolean): void {
    const next = new Set(openSteps.value);

    if (open) {
        next.add(index);
        openedByHand.add(index);
    } else {
        next.delete(index);
        openedByHand.delete(index);
    }

    openSteps.value = next;
}

const stepIcon: Record<XTerminalStepStatus, { icon: Component; class: string; label: string }> = {
    waiting: { icon: Circle, class: 'text-muted-foreground', label: 'Waiting' },
    running: { icon: LoaderCircle, class: 'animate-spin text-info-ink motion-reduce:animate-none', label: 'Running' },
    done: { icon: CircleCheck, class: 'text-success-ink', label: 'Done' },
    failed: { icon: CircleX, class: 'text-destructive-ink', label: 'Failed' },
};

/* New lines scroll into view, unless the reader has scrolled up to look at older ones. */

const body = ref<HTMLElement>();
let atBottom = true;

onBeforeUpdate(() => {
    const element = body.value;

    atBottom = !element || element.scrollHeight - element.scrollTop - element.clientHeight < 24;
});

onUpdated(() => {
    if (atBottom && body.value) {
        body.value.scrollTop = body.value.scrollHeight;
    }
});
</script>

<!-- "overflow-clip", so a column layout cannot squeeze the box and cut off its last lines. -->
<template>
    <div
        :class="
            cn(
                'x-terminal flex max-h-[28rem] w-full min-w-0 flex-col overflow-clip rounded-card border border-border bg-card text-start text-card-foreground',
                scrollFocusClass,
                'has-[[data-command]:focus-visible]:outline-2 has-[[data-command]:focus-visible]:-outline-offset-1 has-[[data-command]:focus-visible]:outline-ring',
                props.class,
            )
        "
    >
        <div v-if="title" class="flex min-h-12 shrink-0 items-center gap-2.5 border-b border-border ps-4 pe-2">
            <component :is="icon ?? SquareTerminal" class="size-4 shrink-0 text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ title }}</span>
            <span v-if="status" :class="cn('inline-flex h-6 shrink-0 items-center gap-1.5 rounded-pill bg-muted px-2.5 text-xs font-medium whitespace-nowrap', status.class, !hasButtons && !$slots.actions && 'me-2')" aria-hidden="true">
                <LoaderCircle v-if="status.busy" class="size-3.5 animate-spin motion-reduce:animate-none" :stroke-width="1.5" />
                {{ status.label }}
            </span>
            <span role="status" class="sr-only">{{ status?.label }}</span>
            <div v-if="hasButtons || $slots.actions" class="flex shrink-0 items-center">
                <slot name="actions" />
                <XButton v-if="copyable" icon size="sm" severity="neutral" scheme="ghost" :aria-label="copied ? 'Copied' : 'Copy output'" @click="copy">
                    <component :is="copied ? Check : Copy" :class="cn('size-4', copied && 'text-success-ink')" :stroke-width="1.5" />
                </XButton>
                <XButton v-if="clearable" icon size="sm" severity="neutral" scheme="ghost" aria-label="Clear" @click="clear">
                    <Trash2 class="size-4" :stroke-width="1.5" />
                </XButton>
                <XButton v-if="rerunnable" icon size="sm" severity="neutral" scheme="ghost" aria-label="Run again" :disabled="running" @click="$emit('rerun')">
                    <RotateCcw class="size-4" :stroke-width="1.5" />
                </XButton>
            </div>
        </div>
        <span v-else role="status" class="sr-only">{{ status?.label }}</span>

        <div v-if="steps" ref="body" data-scroll class="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
            <CollapsibleRoot v-for="(step, index) in steps" :key="index" :open="openSteps.has(index)" @update:open="toggleStep(index, $event)">
                <CollapsibleTrigger :class="cn('group flex min-h-11 w-full items-center gap-2.5 px-4 text-start text-sm transition-colors hover:bg-muted/50', focusClass, 'focus-visible:-outline-offset-2')">
                    <component :is="stepIcon[step.status].icon" :class="cn('size-4 shrink-0', stepIcon[step.status].class)" :stroke-width="1.5" aria-hidden="true" />
                    <span class="min-w-0 flex-1 truncate font-medium">{{ step.title }}<span class="sr-only">, {{ stepIcon[step.status].label }}</span></span>
                    <span class="shrink-0 text-xs text-muted-foreground">{{ step.duration !== undefined ? durationText(step.duration) : step.status === 'waiting' ? 'Waiting' : '' }}</span>
                    <ChevronRight class="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90 motion-reduce:transition-none" :stroke-width="1.5" aria-hidden="true" />
                </CollapsibleTrigger>
                <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
                    <div role="log" :aria-label="`${step.title} output`" class="ps-[2.625rem] pe-4 pb-3.5 font-mono text-[0.8125rem] leading-[1.85] break-words whitespace-pre-wrap" dir="ltr">
                        <XTerminalRows v-if="stepRows[index]!.length" :rows="stepRows[index]!" :cursor="step.status === 'running'" />
                        <div v-else class="text-muted-foreground">No output yet</div>
                    </div>
                </CollapsibleContent>
            </CollapsibleRoot>
        </div>

        <div
            v-else
            ref="body"
            data-scroll
            v-bind="interactive ? {} : { tabindex: 0, role: 'group', 'aria-label': title ? `${title} output` : 'Terminal output' }"
            :class="cn('min-h-0 flex-1 overflow-y-auto font-mono text-[0.8125rem] leading-[1.85] outline-none', title ? 'px-4 py-3.5' : 'p-6')"
            dir="ltr"
            @click="focusField"
        >
            <div role="log" :aria-label="interactive ? `${title ?? 'Terminal'} output` : undefined" class="break-words whitespace-pre-wrap">
                <XTerminalRows :rows="rows" :cursor="showCursor" />
            </div>
            <form v-if="interactive" class="flex items-center gap-2" @submit.prevent="submit">
                <span class="text-success-ink select-none" aria-hidden="true">$</span>
                <input
                    ref="field"
                    v-model="command"
                    data-command
                    aria-label="Command"
                    :placeholder="placeholder"
                    autocomplete="off"
                    autocapitalize="off"
                    spellcheck="false"
                    enterkeyhint="send"
                    class="h-8 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-[0.8125rem]"
                    @keydown="onKeydown"
                />
            </form>
        </div>
    </div>
</template>
