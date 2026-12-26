<script setup lang="ts">
import { ToolbarButton, ToolbarRoot } from 'reka-ui';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xSelectionBarButton } from './classes';

const props = withDefaults(
    defineProps<{
        /** How many items are selected. The bar shows while it is more than 0. */
        count: number;
        /** Names the bar for screen readers, such as "Selected projects". */
        label?: string;
        /** Every item that could be selected. When more than count, the bar offers to select them all. */
        total?: number;
        /** `fixed` floats at the bottom of the window. `sticky` floats at the bottom of the list it follows, and stops at its end. */
        position?: 'fixed' | 'sticky';
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Selected items', total: undefined, position: 'fixed', ...xConfig.components.selectionBar },
);

const emit = defineEmits<{
    /** The close button, or Escape inside the bar. Empty the selection here. */
    clear: [];
    /** "Select all" was pressed. */
    selectAll: [];
}>();

defineSlots<{
    /** XSelectionBarAction buttons, or menus that open from one. */
    default?: () => unknown;
}>();

const root = ref<HTMLElement>();

/** Where focus was before it came into the bar, so it can go back there when the bar goes. */
let returnTo: HTMLElement | null = null;

/** Listens on the page, because the bar can pass focus on to its first button before it hears where focus came from. */
function remember(event: FocusEvent) {
    const from = event.target;
    const to = event.relatedTarget;
    if (from instanceof HTMLElement && to instanceof Node && root.value?.contains(to) && !root.value.contains(from)) returnTo = from;
}

onMounted(() => document.addEventListener('focusout', remember, true));
onBeforeUnmount(() => document.removeEventListener('focusout', remember, true));

watch(
    () => props.count > 0,
    async (shown) => {
        if (shown || !root.value?.contains(document.activeElement)) return;
        const target = returnTo;
        await nextTick();
        if (target?.isConnected) target.focus();
    },
    { flush: 'pre' },
);
</script>

<template>
    <div
        ref="root"
        :class="
            cn(
                'x-selection-bar pointer-events-none z-40 flex justify-center px-2 sm:px-4',
                position === 'fixed' ? 'fixed inset-x-0 bottom-[calc(var(--x-sidebar-tabs,0rem)+max(1.5rem,env(safe-area-inset-bottom)))]' : 'sticky bottom-[calc(var(--x-sidebar-tabs,0rem)+1.5rem)] h-0 items-end',
                props.class,
            )
        "
    >
        <Transition
            enter-from-class="translate-y-3 scale-95 opacity-0"
            leave-to-class="translate-y-2 opacity-0"
            enter-active-class="transition duration-(--x-motion-duration) ease-motion motion-reduce:transition-none"
            leave-active-class="transition duration-(--x-motion-duration-fast) ease-in motion-reduce:transition-none"
        >
            <ToolbarRoot
                v-if="count > 0"
                :aria-label="label"
                loop
                class="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl bg-foreground py-1.5 pr-1.5 pl-2.5 sm:gap-1 sm:pl-3 text-sm text-background shadow-menu dark:border dark:border-border-strong dark:bg-card dark:text-foreground"
                @keydown.esc="emit('clear')"
            >
                <span class="mr-1 flex shrink-0 items-center gap-2 border-r border-background/20 pr-2 sm:pr-3 dark:border-border">
                    <span :key="count" class="grid h-5.5 min-w-5.5 animate-pop-in place-items-center rounded-md bg-background px-1.5 font-mono text-xs text-foreground tabular-nums motion-reduce:animate-none dark:bg-foreground dark:text-background">
                        {{ count }}
                    </span>
                    <span class="max-sm:sr-only">{{ " selected" }}</span>
                </span>

                <slot />

                <ToolbarButton v-if="total !== undefined && count < total" as-child>
                    <XButton size="sm" scheme="ghost" severity="neutral" :class="xSelectionBarButton" @click="emit('selectAll')">Select all {{ total }}</XButton>
                </ToolbarButton>

                <ToolbarButton as-child>
                    <XButton icon size="sm" scheme="ghost" severity="neutral" aria-label="Clear the selection" :class="cn(xSelectionBarButton, 'ml-0.5')" @click="emit('clear')">
                        <XIcon name="close" class="size-4" aria-hidden="true" />
                    </XButton>
                </ToolbarButton>
            </ToolbarRoot>
        </Transition>

        <p role="status" class="sr-only">{{ count > 0 ? `${count} selected` : '' }}</p>
    </div>
</template>
