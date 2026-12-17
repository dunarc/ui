<script setup lang="ts">
import { computed, nextTick, useAttrs, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { bareInputClass, controlClass, focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';
import { formatMarkdown, type XMarkdownFormat } from './markdown';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        rows?: number;
        /** Grow with the text instead of scrolling. */
        autosize?: boolean;
        /** Buttons above the text for bold, italic, a link and lists. They write Markdown, so the text stays plain. */
        toolbar?: boolean;
        /** The note at the end of the toolbar. Empty to leave it out. */
        toolbarHint?: string;
        /** How many characters there are, beside the label, out of `maxlength` when it is set. */
        counter?: boolean;
        /** No border, background or padding, so the field reads as text, such as under the title in a compose dialog. It grows with what is typed. */
        plain?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { rows: 4, toolbarHint: 'Markdown works too', ...xConfig.components.textarea },
);

const attrs = useAttrs();
const box = useTemplateRef<HTMLTextAreaElement>('box');

const limit = computed(() => Number(attrs.maxlength ?? attrs.maxLength) || undefined);
const count = computed(() => {
    const length = (model.value ?? '').length.toLocaleString();

    return limit.value ? `${length} / ${limit.value.toLocaleString()}` : length;
});

const tools: { format: XMarkdownFormat; label: string; keys?: string }[] = [
    { format: 'bold', label: 'Bold', keys: 'B' },
    { format: 'italic', label: 'Italic', keys: 'I' },
    { format: 'link', label: 'Link' },
    { format: 'bulletList', label: 'Bulleted list' },
    { format: 'numberList', label: 'Numbered list' },
];

async function format(kind: XMarkdownFormat): Promise<void> {
    const element = box.value;

    if (!element || props.disabled) {
        return;
    }

    const result = formatMarkdown(model.value ?? '', element.selectionStart, element.selectionEnd, kind);

    model.value = limit.value ? result.text.slice(0, limit.value) : result.text;
    await nextTick();
    element.focus();
    element.setSelectionRange(result.start, result.end);
}

function onKeydown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();

    if (props.toolbar && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && (key === 'b' || key === 'i')) {
        event.preventDefault();
        void format(key === 'b' ? 'bold' : 'italic');
    }
}

const plainClass = 'min-h-0 bg-transparent px-0 outline-none disabled:cursor-not-allowed';
const textClass = 'x-textarea min-h-control w-full min-w-0 py-[calc(0.75rem*var(--density))] text-base placeholder:text-muted-foreground md:text-sm';
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <template v-if="counter" #label-aside>
            <span class="font-mono text-xs text-muted-foreground tabular-nums" aria-hidden="true">{{ count }}</span>
        </template>
        <template #default="{ control }">
            <div
                v-if="toolbar"
                :class="
                    cn(
                        'x-textarea-box flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-field-border bg-field transition-colors hover:border-border-strong has-[textarea:focus-visible]:border-ring has-[[aria-invalid=true]]:border-destructive',
                        disabled && 'opacity-50',
                        props.class,
                    )
                "
            >
                <div role="toolbar" :aria-label="label ? `Format ${label}` : 'Format'" :aria-controls="control.id" class="flex items-center gap-0.5 border-b border-border bg-background p-1.5">
                    <template v-for="(tool, index) in tools" :key="tool.format">
                        <span v-if="index === 3" class="mx-1 h-4.5 w-px bg-border" aria-hidden="true" />
                        <button
                            type="button"
                            :disabled="disabled"
                            :aria-label="tool.label"
                            :title="tool.keys ? `${tool.label} (⌘${tool.keys})` : tool.label"
                            :class="cn('inline-flex size-7.5 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none', focusClass)"
                            @mousedown.prevent
                            @click="format(tool.format)"
                        >
                            <XIcon :icon="xIcons[tool.format]" class="size-4" />
                        </button>
                    </template>
                    <span v-if="toolbarHint" class="ms-auto pe-1.5 text-xs text-muted-foreground max-sm:hidden">{{ toolbarHint }}</span>
                </div>
                <textarea
                    ref="box"
                    v-bind="{ ...control, ...$attrs }"
                    v-model="model"
                    :rows="rows"
                    :style="{ '--rows': `calc(${rows}lh + 1.5rem * var(--density))` }"
                    :disabled="disabled"
                    :class="cn(textClass, bareInputClass, 'resize-y rounded-none', autosize && 'field-sizing-content min-h-(--rows) resize-none')"
                    @keydown="onKeydown"
                />
            </div>
            <textarea
                v-else
                ref="box"
                v-bind="{ ...control, ...$attrs }"
                v-model="model"
                :rows="rows"
                :style="{ '--rows': `calc(${rows}lh + 1.5rem * var(--density) + 2px)` }"
                :disabled="disabled"
                :class="cn(textClass, plain ? plainClass : ['rounded-lg px-control-x', controlClass], (autosize || plain) && 'field-sizing-content min-h-(--rows) resize-none', props.class)"
            />
        </template>
    </XField>
</template>
