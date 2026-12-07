<script setup lang="ts">
import { X } from '@lucide/vue';
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        side?: 'left' | 'right';
        size?: 'sm' | 'md' | 'lg';
        /** Only your own buttons can close it. */
        persistent?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'right', size: 'md' },
);

defineSlots<{ trigger?: () => unknown; default?: () => unknown; footer?: () => unknown }>();

const sizeClass = { sm: 'max-w-xs', md: 'max-w-md', lg: 'max-w-2xl' };
const sideClass = { left: 'left-0 border-r [--x-slide:-100%_0]', right: 'right-0 border-l [--x-slide:100%_0]' };
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                :class="
                    cn(
                        'x-drawer fixed inset-y-0 z-50 flex w-[calc(100%-2.5rem)] flex-col border-border bg-card text-card-foreground outline-none data-[state=closed]:animate-slide-out data-[state=open]:animate-slide-in motion-reduce:animate-none',
                        sideClass[side],
                        sizeClass[size],
                        props.class,
                    )
                "
                @escape-key-down="guardClose($event, persistent)"
                @interact-outside="guardClose($event, persistent)"
            >
                <div class="flex flex-col gap-1.5 p-5 pr-14 pb-4">
                    <DialogTitle class="text-lg leading-6 font-semibold break-words">{{ title }}</DialogTitle>
                    <DialogDescription v-if="description" class="text-sm text-muted-foreground">{{ description }}</DialogDescription>
                </div>
                <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-5"><slot /></div>
                <div v-if="$slots.footer" class="flex gap-3 border-t border-border p-5 *:flex-1"><slot name="footer" /></div>
                <DialogClose v-if="!persistent" as-child>
                    <XButton icon severity="neutral" scheme="ghost" class="absolute top-4 right-4 size-8" aria-label="Close"><X class="size-4" :stroke-width="1.5" /></XButton>
                </DialogClose>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
