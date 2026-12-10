<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XTabsItem } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

const active = defineModel<string>();

const props = withDefaults(
    defineProps<{
        items: XTabsItem[];
        variant?: 'pill' | 'underline' | 'ghost';
        /** Names the row of tabs for screen readers. */
        label: string;
        /** Tabs share the full width. */
        block?: boolean;
        /** For the row, such as `hidden md:flex` when XSheetNav takes over on phones. */
        listClass?: HTMLAttributes['class'];
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'pill', ...xConfig.components.tabs },
);

/** One slot per item, named after its value. */
defineSlots<{ [name: string]: (props: { item: XTabsItem }) => unknown }>();

const listClasses = {
    pill: 'min-h-control scroll-p-1 gap-1 rounded-lg border border-border bg-card p-1',
    underline: 'gap-6 border-b border-border',
    ghost: 'gap-1',
};
const tabClasses = {
    pill: 'rounded-[calc(var(--radius)-0.25rem)] px-control-x data-[state=active]:bg-foreground data-[state=active]:text-background focus-visible:data-[state=active]:-outline-offset-4 focus-visible:data-[state=active]:outline-background',
    underline: '-mb-px h-control border-b-2 border-transparent px-1 data-[state=active]:border-primary-ink data-[state=active]:text-foreground',
    ghost: 'h-control-sm rounded-lg px-control-x data-[state=active]:bg-muted data-[state=active]:text-foreground',
};
</script>

<template>
    <TabsRoot v-model="active" :default-value="items[0]?.value" :class="cn('x-tabs min-w-0', props.class)">
        <TabsList :aria-label="label" :class="cn('flex max-w-full overflow-x-auto [scrollbar-width:none]', variant !== 'underline' && !block && 'w-fit', listClasses[variant], listClass)">
            <TabsTrigger
                v-for="item in items"
                :key="item.value"
                :value="item.value"
                :disabled="item.disabled"
                :class="
                    cn(
                        'inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50',
                        focusClass,
                        'focus-visible:-outline-offset-2',
                        tabClasses[variant],
                        block && 'flex-1',
                    )
                "
            >
                <XIcon :icon="item.icon" v-if="item.icon" class="size-4" aria-hidden="true" />
                {{ item.label }}
                <span v-if="item.count !== undefined" class="text-xs tabular-nums opacity-70">{{ item.count }}</span>
            </TabsTrigger>
        </TabsList>
        <TabsContent v-for="item in items" :key="item.value" :value="item.value" :class="cn('rounded-sm pt-5', focusClass)"><slot :name="item.value" :item="item" /></TabsContent>
    </TabsRoot>
</template>
