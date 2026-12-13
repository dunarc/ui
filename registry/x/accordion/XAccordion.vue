<script setup lang="ts">
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XAccordionItem } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** The open item, or a list of them with `multiple`. */
const model = defineModel<string | string[]>();

const props = withDefaults(
    defineProps<{
        items: XAccordionItem[];
        /** Let several stay open. */
        multiple?: boolean;
        /** Lines between items, or a box around each. */
        variant?: 'lines' | 'boxes';
        titleAs?: 'h2' | 'h3' | 'h4';
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'lines', titleAs: 'h3', ...xConfig.components.accordion },
);

defineSlots<{
    title?: (props: { item: XAccordionItem }) => unknown;
    content?: (props: { item: XAccordionItem }) => unknown;
}>();
</script>

<template>
    <AccordionRoot v-model="model" :type="multiple ? 'multiple' : 'single'" collapsible :class="cn('x-accordion', variant === 'boxes' && 'flex flex-col gap-3', props.class)">
        <AccordionItem
            v-for="item in items"
            :key="item.value"
            :value="item.value"
            :disabled="item.disabled"
            :class="variant === 'boxes' ? 'rounded-lg border border-border bg-card px-4' : 'border-b border-border last:border-b-0'"
        >
            <AccordionHeader :as="titleAs">
                <AccordionTrigger :class="cn('group flex w-full items-center justify-between gap-4 rounded-sm py-4 text-left text-sm font-medium disabled:opacity-50', focusClass)">
                    <span class="min-w-0"><slot name="title" :item="item">{{ item.title }}</slot></span>
                    <XIcon name="chevronDown" class="size-4 shrink-0 text-muted-foreground transition-transform duration-(--x-motion-duration) ease-motion group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                </AccordionTrigger>
            </AccordionHeader>
            <AccordionContent class="overflow-hidden text-sm text-muted-foreground data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
                <div class="pb-4"><slot name="content" :item="item">{{ item.content }}</slot></div>
            </AccordionContent>
        </AccordionItem>
    </AccordionRoot>
</template>
