<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuSub } from '@/components/x/dropdown-menu';
import { XField } from '@/components/x/field';
import { controlClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XAiWriteAction, XAiWriteRequest } from './types';
import XAiDiff from './XAiDiff.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: '' });

const props = withDefaults(
    defineProps<{
        /** Sends the text to your AI and gives back the new text. */
        rewrite: (request: XAiWriteRequest) => Promise<string>;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        rows?: number;
        actions?: XAiWriteAction[];
        /** Languages under Translate. An empty list hides it. */
        languages?: string[];
        /** The button's words. */
        buttonLabel?: string;
        class?: HTMLAttributes['class'];
    }>(),
    {
        rows: 4,
        actions: () => [
            { value: 'improve', label: 'Improve writing', icon: xIcons.improve },
            { value: 'spelling', label: 'Fix spelling', icon: xIcons.spelling },
            { value: 'shorter', label: 'Make shorter', icon: xIcons.shorter },
        ],
        languages: () => ['English', 'French', 'Spanish', 'Portuguese'],
        buttonLabel: 'Write with AI',
    },
);

const field = useTemplateRef<HTMLTextAreaElement>('field');
const keep = useTemplateRef<InstanceType<typeof XButton>>('keep');
const phase = ref<'edit' | 'working' | 'review'>('edit');
const proposal = ref('');
const problem = ref('');
const announcement = ref('');
let last: { request: XAiWriteRequest; start: number; end: number } | undefined;

const minHeight = computed(() => `calc(${props.rows}lh + 1.5rem * var(--density) + 2px)`);

async function run(request: XAiWriteRequest, start: number, end: number): Promise<void> {
    last = { request, start, end };
    phase.value = 'working';
    problem.value = '';
    announcement.value = 'Writing';

    try {
        const written = await props.rewrite(request);

        proposal.value = model.value.slice(0, start) + written + model.value.slice(end);
        phase.value = 'review';
        announcement.value = 'A suggestion is ready. Keep it or undo it.';
        await nextTick();
        (keep.value?.$el as HTMLElement | undefined)?.focus();
    } catch {
        phase.value = 'edit';
        problem.value = 'The text could not be rewritten. Try again.';
        announcement.value = '';
    }
}

function choose(action: string, language?: string): void {
    const element = field.value;
    const selected = element && element.selectionEnd > element.selectionStart;
    const start = selected ? element.selectionStart : 0;
    const end = selected ? element.selectionEnd : model.value.length;

    void run({ action, text: model.value.slice(start, end), language }, start, end);
}

function back(): void {
    phase.value = 'edit';
    announcement.value = '';
    void nextTick(() => field.value?.focus());
}

function accept(): void {
    model.value = proposal.value;
    back();
}
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error ?? (problem || undefined)" :required="required" :class="props.class">
        <template #label-aside>
            <XDropdownMenu align="end">
                <template #trigger>
                    <XButton size="sm" severity="secondary" scheme="ghost" :disabled="disabled || phase !== 'edit' || !model.trim()" class="-me-2 gap-1.5">
                        <XIcon name="ai" class="size-4" />
                        <span :class="phase === 'working' && 'x-ai-shimmer'">{{ phase === 'working' ? 'Writing…' : buttonLabel }}</span>
                    </XButton>
                </template>
                <XDropdownMenuItem v-for="action in actions" :key="action.value" :icon="action.icon" @select="choose(action.value)">{{ action.label }}</XDropdownMenuItem>
                <XDropdownMenuSub v-if="languages.length" label="Translate" :icon="xIcons.translate">
                    <XDropdownMenuItem v-for="language in languages" :key="language" @select="choose('translate', language)">{{ language }}</XDropdownMenuItem>
                </XDropdownMenuSub>
            </XDropdownMenu>
        </template>
        <template #default="{ control }">
            <div v-if="phase === 'review'" class="flex flex-col gap-3">
                <div role="group" aria-label="Suggested change" :class="cn('rounded-lg px-control-x py-[calc(0.75rem*var(--density))] text-base md:text-sm', controlClass)" :style="{ minHeight }">
                    <XAiDiff :before="model" :after="proposal" />
                </div>
                <div class="flex flex-wrap gap-2">
                    <XButton ref="keep" size="sm" @click="accept"><XIcon name="check" class="size-4" :stroke-extra="0.25" />Keep</XButton>
                    <XButton size="sm" severity="secondary" scheme="outline" @click="back">Undo</XButton>
                    <XButton size="sm" severity="secondary" scheme="ghost" @click="last && run(last.request, last.start, last.end)">Try again</XButton>
                </div>
            </div>
            <textarea
                v-else
                v-bind="{ ...control, ...$attrs }"
                ref="field"
                v-model="model"
                :rows="rows"
                :disabled="disabled"
                :readonly="phase === 'working'"
                :aria-busy="phase === 'working' || undefined"
                :class="cn('x-ai-writer min-h-control w-full min-w-0 rounded-lg px-control-x py-[calc(0.75rem*var(--density))] text-base placeholder:text-muted-foreground md:text-sm', controlClass, phase === 'working' && 'text-muted-foreground')"
            />
            <span role="status" class="sr-only">{{ announcement }}</span>
        </template>
    </XField>
</template>

<style>
.x-ai-writer[aria-busy] {
    cursor: progress;
}

.x-ai-shimmer {
    background: linear-gradient(90deg, var(--muted-foreground) 30%, var(--foreground) 50%, var(--muted-foreground) 70%) 0 0 / 300% 100%;
    background-clip: text;
    color: transparent;
    animation: x-ai-shimmer 2.2s linear infinite;
}

@keyframes x-ai-shimmer {
    from {
        background-position: 100% 0;
    }
    to {
        background-position: 0 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-ai-shimmer {
        animation: none;
        background: none;
        color: inherit;
    }
}
</style>
