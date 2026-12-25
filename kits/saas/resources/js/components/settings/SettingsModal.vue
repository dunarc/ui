<script setup lang="ts">
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
} from 'reka-ui';
import { nextTick, useTemplateRef, type Component } from 'vue';
import { XButton } from '@/components/x/button';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

/* A step behind a settings button, such as Change password: a tile beside the title, the form, and a footer strip. */
const open = defineModel<boolean>('open', { default: false });

withDefaults(
    defineProps<{
        title: string;
        description?: string;
        icon?: Component;
        /** `danger` for steps that cannot be undone, such as deleting the account. */
        tone?: 'primary' | 'danger';
        /** Width in rem: 28.75 (460px), 32.5 (520px), 35 (560px) or 40 (640px). */
        width?: 'sm' | 'md' | 'lg' | 'xl';
        /** Only its own buttons can close it, such as while saving. */
        persistent?: boolean;
    }>(),
    {
        tone: 'primary',
        width: 'md',
    },
);

const emit = defineEmits<{
    /** Call `preventDefault()` to focus something else than the first field. */
    openAutoFocus: [event: Event];
}>();

const body = useTemplateRef<HTMLElement>('body');
const footer = useTemplateRef<HTMLElement>('footer');

/** Opening focuses the first field, or else the main button, rather than Close in the corner. */
async function onOpenAutoFocus(event: Event): Promise<void> {
    emit('openAutoFocus', event);

    if (event.defaultPrevented) {
        return;
    }

    event.preventDefault();
    await nextTick();

    const field = body.value?.querySelector<HTMLElement>(
        'input:not([type=hidden]):not([disabled]):not([readonly]), textarea, [role=slider]',
    );
    const buttons = footer.value?.querySelectorAll<HTMLElement>(
        'button:not([disabled])',
    );

    (field ?? buttons?.[buttons.length - 1])?.focus();
}

defineSlots<{
    default?: () => unknown;
    /** Buttons, on the right of the strip. */
    footer?: () => unknown;
    /** A note or button on the left of the strip, such as "Step 1 of 2". */
    'footer-start'?: () => unknown;
}>();

const widths = {
    sm: 'sm:max-w-[28.75rem]',
    md: 'sm:max-w-[32.5rem]',
    lg: 'sm:max-w-[35rem]',
    xl: 'sm:max-w-[40rem]',
};
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                :class="
                    cn(
                        'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-1/2 flex-col overflow-hidden rounded-card border border-border bg-card text-card-foreground shadow-menu outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in motion-reduce:animate-none',
                        widths[width],
                    )
                "
                @open-auto-focus="onOpenAutoFocus"
                @escape-key-down="guardClose($event, persistent)"
                @interact-outside="guardClose($event, persistent)"
            >
                <header class="flex items-start gap-3.5 px-6 pt-6">
                    <span
                        v-if="icon"
                        :class="
                            cn(
                                'grid size-11 shrink-0 place-items-center rounded-xl',
                                tone === 'danger'
                                    ? 'bg-destructive/10 text-destructive-ink'
                                    : 'bg-primary/10 text-primary-ink',
                            )
                        "
                        aria-hidden="true"
                    >
                        <component :is="icon" class="size-5" />
                    </span>
                    <div class="flex min-w-0 flex-1 flex-col gap-1">
                        <DialogTitle
                            class="text-[1.1875rem] leading-7 font-semibold tracking-tight"
                        >
                            {{ title }}
                        </DialogTitle>
                        <DialogDescription
                            v-if="description"
                            class="text-sm text-muted-foreground"
                        >
                            {{ description }}
                        </DialogDescription>
                    </div>
                    <DialogClose v-if="!persistent" as-child>
                        <XButton
                            icon
                            severity="neutral"
                            scheme="outline"
                            class="size-8.5 shrink-0"
                            aria-label="Close"
                        >
                            <XIcon name="close" class="size-4" />
                        </XButton>
                    </DialogClose>
                </header>

                <div
                    ref="body"
                    class="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto px-6 pt-5.5 pb-6"
                >
                    <slot />
                </div>

                <footer
                    v-if="$slots.footer || $slots['footer-start']"
                    ref="footer"
                    class="flex flex-wrap items-center gap-2 border-t border-border bg-muted/40 px-6 py-3.5"
                >
                    <div
                        v-if="$slots['footer-start']"
                        class="text-[0.78125rem] text-muted-foreground"
                    >
                        <slot name="footer-start" />
                    </div>
                    <div class="ms-auto flex gap-2">
                        <slot name="footer" />
                    </div>
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
