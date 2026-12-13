<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
        /** Only your own buttons can close it. Use while something is saving. */
        persistent?: boolean;
        /** `alertdialog` for a question that needs an answer. */
        role?: 'dialog' | 'alertdialog';
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md', role: 'dialog', ...xConfig.components.dialog },
);

defineEmits<{
    /** Call `preventDefault()` to focus something else than the first field or button. */
    openAutoFocus: [event: Event];
    /** Call `preventDefault()` to send focus somewhere else than the button that opened it, such as when that button is gone. */
    closeAutoFocus: [event: Event];
}>();

defineSlots<{
    /** One button that opens the dialog. */
    trigger?: () => unknown;
    /** Above the title. */
    icon?: () => unknown;
    default?: () => unknown;
    footer?: () => unknown;
}>();

const sizeClass = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl', xl: 'max-w-6xl', full: 'h-[calc(100dvh-2rem)] max-w-none' };
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                :role="role"
                :class="
                    cn(
                        'x-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-1/2 flex-col rounded-card border border-border bg-card text-card-foreground outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in motion-reduce:animate-none',
                        sizeClass[size],
                        props.class,
                    )
                "
                @open-auto-focus="$emit('openAutoFocus', $event)"
                @close-auto-focus="$emit('closeAutoFocus', $event)"
                @escape-key-down="guardClose($event, persistent)"
                @interact-outside="guardClose($event, persistent)"
            >
                <div class="flex flex-col gap-1.5 p-5 pr-14 pb-4">
                    <slot name="icon" />
                    <DialogTitle class="text-lg leading-6 font-semibold break-words">{{ title }}</DialogTitle>
                    <DialogDescription v-if="description" class="text-sm text-muted-foreground">{{ description }}</DialogDescription>
                </div>
                <div v-if="$slots.default" class="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5"><slot /></div>
                <div v-if="$slots.footer" class="flex flex-col-reverse gap-3 p-5 pt-0 sm:flex-row sm:justify-end"><slot name="footer" /></div>
                <!-- Last, so opening the dialog focuses its first field or button instead. -->
                <DialogClose v-if="!persistent" as-child>
                    <XButton icon severity="neutral" scheme="ghost" class="absolute top-4 right-4 size-8" aria-label="Close"><XIcon name="close" class="size-4" /></XButton>
                </DialogClose>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
