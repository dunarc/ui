<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed } from 'vue';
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
        /** `compose` is for making something: a small title row, the fields as the page, and the buttons in a bar along the bottom. */
        variant?: 'default' | 'compose';
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md', role: 'dialog', variant: 'default', ...xConfig.components.dialog },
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
    /** Before the title in the compose look, such as the workspace the new thing goes in. */
    context?: () => unknown;
    default?: () => unknown;
    footer?: () => unknown;
}>();

const compose = computed(() => props.variant === 'compose');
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
                <div v-if="compose" class="flex min-h-15 items-center gap-2.5 py-3 pr-14 pl-5">
                    <slot name="context" />
                    <DialogTitle class="min-w-0 truncate text-sm font-medium">{{ title }}</DialogTitle>
                    <DialogDescription v-if="description" class="sr-only">{{ description }}</DialogDescription>
                </div>
                <div v-else class="flex flex-col gap-1.5 p-5 pr-14 pb-4">
                    <slot name="icon" />
                    <DialogTitle class="text-lg leading-6 font-semibold break-words">{{ title }}</DialogTitle>
                    <DialogDescription v-if="description" class="text-sm text-muted-foreground">{{ description }}</DialogDescription>
                </div>
                <div v-if="$slots.default" :class="cn('min-h-0 flex-1 overflow-y-auto px-5 pt-1', compose ? 'pb-4' : 'pb-5')"><slot /></div>
                <div v-if="$slots.footer && compose" class="flex flex-wrap items-center gap-3 rounded-b-[inherit] border-t border-border bg-background px-5 py-3.5"><slot name="footer" /></div>
                <div v-else-if="$slots.footer" class="flex flex-col-reverse gap-3 p-5 pt-0 sm:flex-row sm:justify-end"><slot name="footer" /></div>
                <!-- Last, so opening the dialog focuses its first field or button instead. -->
                <DialogClose v-if="!persistent" as-child>
                    <XButton icon severity="neutral" scheme="ghost" :class="cn('absolute right-4 size-8', compose ? 'top-3.5' : 'top-4')" aria-label="Close"><XIcon name="close" class="size-4" /></XButton>
                </DialogClose>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
