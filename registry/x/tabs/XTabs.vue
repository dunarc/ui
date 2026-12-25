<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { highlightClass, useXHighlight } from '@/components/x/lib/highlight';
import { motionOf } from '@/components/x/lib/motion';
import { solidClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { XTooltip } from '@/components/x/tooltip';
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
        /** Vertical puts the tabs in a column beside the content, such as on a settings page. */
        orientation?: 'horizontal' | 'vertical';
        /** For the row, such as `hidden md:flex` when XSheetNav takes over on phones. */
        listClass?: HTMLAttributes['class'];
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'pill', orientation: 'horizontal', ...xConfig.components.tabs },
);

/** One slot per item, named after its value. */
defineSlots<{ [name: string]: (props: { item: XTabsItem }) => unknown }>();

const id = useId();
const vertical = computed(() => props.orientation === 'vertical');

const listClasses = {
    pill: 'min-h-control scroll-p-1 gap-1 rounded-lg border border-border bg-card p-1',
    underline: 'gap-6 border-b border-border',
    ghost: 'gap-1',
};
const verticalListClasses = {
    pill: 'gap-1 rounded-lg border border-border bg-card p-1',
    underline: 'gap-1 border-l border-border',
    ghost: 'gap-1',
};
// Until the highlight is in place, such as before a server-rendered page starts, the active tab paints its own background.
const tabClasses = {
    pill: 'rounded-[calc(var(--radius)-0.25rem)] px-control-x data-[state=active]:bg-foreground data-[state=active]:text-background focus-visible:data-[state=active]:-outline-offset-4 focus-visible:data-[state=active]:outline-background [[data-highlight]_&]:data-[state=active]:bg-transparent',
    underline: '-mb-px h-control border-b-2 border-transparent px-1 data-[state=active]:border-primary-ink data-[state=active]:text-foreground [[data-highlight]_&]:data-[state=active]:border-transparent',
    ghost: 'h-control-sm rounded-lg px-control-x data-[state=active]:bg-muted data-[state=active]:text-foreground [[data-highlight]_&]:data-[state=active]:bg-transparent',
};
// In a column the underline becomes a bar on the left edge.
const verticalTabClasses = {
    pill: 'h-control-sm',
    underline: 'mb-0 -ml-px border-b-0 border-l-2 px-3',
    ghost: '',
};
const indicatorClasses = {
    pill: 'rounded-[calc(var(--radius)-0.25rem)] bg-foreground',
    underline: 'bg-primary-ink',
    ghost: 'rounded-lg bg-muted',
};

const tabClass = computed(() =>
    cn(
        'relative z-1 inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--x-motion-duration) hover:text-foreground disabled:pointer-events-none disabled:opacity-50',
        focusClass,
        'focus-visible:-outline-offset-2',
        tabClasses[props.variant],
        vertical.value && cn('w-full justify-start', verticalTabClasses[props.variant]),
        props.block && !vertical.value && 'flex-1',
    ),
);

const list = ref();
const highlight = useXHighlight(list, '[role="tab"][data-state="active"]');

// The underline is a 2px bar along the bottom of the tab, or along its left edge in a column.
const indicatorStyle = computed(() => {
    const { rect } = highlight;

    if (props.variant !== 'underline' || !rect.value) {
        return highlight.style.value;
    }

    if (vertical.value) {
        return { ...highlight.style.value, width: '2px', translate: `${rect.value.x}px ${rect.value.y}px` };
    }

    return { ...highlight.style.value, height: '2px', translate: `${rect.value.x}px ${rect.value.y + rect.value.height - 2}px` };
});

const hintId = (item: XTabsItem) => `${id}-${item.value}-hint`;

/** In a row that scrolls sideways, brings the chosen tab into view. */
function reveal(smooth: boolean): void {
    const root: HTMLElement | undefined = list.value?.$el;
    const tab = root?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');

    if (vertical.value || !root || !tab || root.scrollWidth <= root.clientWidth) {
        return;
    }

    const start = tab.offsetLeft - 16;
    const end = tab.offsetLeft + tab.offsetWidth + 16 - root.clientWidth;
    const left = start < root.scrollLeft ? start : end > root.scrollLeft ? end : undefined;

    if (left !== undefined) {
        root.scrollTo?.({ left: Math.max(0, left), behavior: smooth && motionOf(root) !== 'none' ? 'smooth' : 'auto' });
    }
}

onMounted(() => reveal(false));
watch(active, () => nextTick(() => reveal(true)));

/** A plain number, or a small filled pill when the item gives a tone. */
const countClass = (item: XTabsItem) =>
    cn('text-xs tabular-nums', item.countTone && ['grid h-4.5 min-w-4.5 place-items-center rounded-full border px-1.25 font-mono text-[0.6875rem]', solidClass[item.countTone]]);
</script>

<template>
    <TabsRoot v-model="active" :default-value="items[0]?.value" :orientation="orientation" :class="cn('x-tabs min-w-0', vertical && 'flex flex-col gap-5 sm:flex-row', props.class)">
        <TabsList
            ref="list"
            :aria-label="label"
            :data-highlight="highlight.ready.value ? '' : undefined"
            :class="
                cn(
                    'relative isolate flex max-w-full',
                    vertical ? 'shrink-0 flex-col self-start sm:w-48' : 'overflow-x-auto [scrollbar-width:none]',
                    !vertical && variant !== 'underline' && !block && 'w-fit',
                    vertical ? verticalListClasses[variant] : listClasses[variant],
                    vertical && 'w-full',
                    listClass,
                )
            "
        >
            <span aria-hidden="true" :class="cn(highlightClass, indicatorClasses[variant])" :style="indicatorStyle" />
            <template v-for="item in items" :key="item.value">
                <!-- A disabled tab ignores the pointer, so its tooltip sits on a wrapper. -->
                <XTooltip v-if="item.hint" :text="item.hint" :side="vertical ? 'right' : 'top'">
                    <span :class="cn('inline-flex shrink-0', (block || vertical) && 'flex')">
                        <TabsTrigger :value="item.value" :disabled="item.disabled" :aria-describedby="hintId(item)" :class="tabClass">
                            <XIcon :icon="item.icon" v-if="item.icon" class="size-4" aria-hidden="true" />
                            {{ item.label }}
                            <span v-if="item.count !== undefined" :class="countClass(item)">{{ item.count }}</span>
                        </TabsTrigger>
                    </span>
                </XTooltip>
                <TabsTrigger v-else :value="item.value" :disabled="item.disabled" :class="tabClass">
                    <XIcon :icon="item.icon" v-if="item.icon" class="size-4" aria-hidden="true" />
                    {{ item.label }}
                    <span v-if="item.count !== undefined" :class="countClass(item)">{{ item.count }}</span>
                </TabsTrigger>
            </template>
        </TabsList>
        <span v-for="item in items.filter((tab) => tab.hint)" :id="hintId(item)" :key="item.value" hidden>{{ item.hint }}</span>
        <TabsContent v-for="item in items" :key="item.value" :value="item.value" :class="cn('rounded-sm', vertical ? 'min-w-0 flex-1' : 'pt-5', focusClass)"><slot :name="item.value" :item="item" /></TabsContent>
    </TabsRoot>
</template>
