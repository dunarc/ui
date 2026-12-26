<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { useDrawerStack } from './stack';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        side?: 'left' | 'right';
        size?: 'sm' | 'md' | 'lg';
        /** Only your own buttons can close it. */
        persistent?: boolean;
        /** A gap around it, in place of filling the edge of the screen. */
        floating?: boolean;
        /** Only your content, up to the edges. The title is read by screen readers, and there is no close button. */
        bare?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'right', size: 'md', floating: true, ...xConfig.components.drawer },
);

defineSlots<{ trigger?: () => unknown; /** Before the title, such as a team's logo. */ icon?: () => unknown; default?: () => unknown; footer?: () => unknown }>();

const sizeClass = { sm: 'max-w-xs', md: 'max-w-md', lg: 'max-w-2xl' };
const sideClass = {
    left: 'left-(--gap) origin-left [--x-slide:calc(-100%-var(--gap))_0]',
    right: 'right-(--gap) origin-right [--x-slide:calc(100%+var(--gap))_0]',
};
const edgeClass = { left: 'border-r', right: 'border-l' };

const { above, nested } = useDrawerStack(open, () => props.side);

/** A drawer with others in front of it shrinks and moves over, so its edge shows. From the fourth on they share a place. */
const stackStyle = computed(() => {
    const depth = Math.min(above.value, 3);

    return depth ? { scale: 1 - depth * 0.05, translate: `calc((${depth * 5}% + ${depth} * var(--peek)) * ${props.side === 'right' ? -1 : 1}) 0` } : {};
});
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
        <DialogPortal>
            <!-- The first drawer already covers the page. -->
            <DialogOverlay :class="cn(backdropClass, nested && 'bg-transparent backdrop-blur-none')" />
            <DialogContent
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                :class="
                    cn(
                        'x-drawer fixed inset-y-(--gap) z-50 flex w-[calc(100%-2.5rem-var(--gap))] flex-col border-border bg-card text-card-foreground outline-none [--peek:0.75rem] sm:[--peek:1rem]',
                        'transition-[translate,scale,filter] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:animate-slide-out data-[state=open]:animate-slide-in motion-reduce:animate-none motion-reduce:transition-none',
                        floating ? 'rounded-card border [--gap:0.5rem]' : ['[--gap:0px]', edgeClass[side]],
                        above > 0 && 'brightness-95',
                        sideClass[side],
                        sizeClass[size],
                        props.class,
                    )
                "
                :style="stackStyle"
                @escape-key-down="guardClose($event, persistent)"
                @interact-outside="guardClose($event, persistent)"
            >
                <div :class="['flex min-h-0 flex-1 flex-col transition-opacity duration-200 motion-reduce:transition-none', above > 0 && 'opacity-0']">
                    <div :class="bare ? 'sr-only' : 'flex items-center gap-3.5 p-5 pr-14 pb-4'">
                        <slot name="icon" />
                        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                            <DialogTitle class="text-lg leading-6 font-semibold break-words">{{ title }}</DialogTitle>
                            <DialogDescription v-if="description" class="text-sm text-muted-foreground">{{ description }}</DialogDescription>
                        </div>
                    </div>
                    <div :class="['min-h-0 flex-1', bare ? 'flex flex-col' : 'overflow-y-auto overscroll-contain px-5 pt-1 pb-5']"><slot /></div>
                    <div v-if="$slots.footer" class="flex gap-3 border-t border-border p-5 *:flex-1"><slot name="footer" /></div>
                    <DialogClose v-if="!persistent && !bare" as-child>
                        <XButton icon severity="neutral" scheme="ghost" class="absolute top-4 right-4 size-8" aria-label="Close"><XIcon name="close" class="size-4" /></XButton>
                    </DialogClose>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
