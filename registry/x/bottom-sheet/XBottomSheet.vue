<script setup lang="ts">
import { DrawerContent, DrawerDescription, DrawerOverlay, DrawerPortal, DrawerRoot, DrawerTitle, DrawerTrigger } from 'vaul-vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { backdropLook, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        /** Width of the content, which is centred. The sheet itself always fills the screen from side to side. */
        size?: 'sm' | 'md' | 'lg' | 'full';
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'sm', ...xConfig.components.bottomSheet },
);

const sizeClass = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-5xl', full: '' };

defineSlots<{ trigger?: () => unknown; default?: () => unknown; footer?: () => unknown }>();

/** vaul leaves focus on the page behind. Focusing the panel, not a field, keeps the phone keyboard closed. */
function focusPanel(event: Event): void {
    (event.target as HTMLElement).focus({ preventScroll: true });
}
</script>

<template>
    <DrawerRoot v-model:open="open" :should-scale-background="false">
        <DrawerTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DrawerTrigger>
        <DrawerPortal>
            <DrawerOverlay :class="cn('fixed inset-0 z-50', backdropLook)" />
            <DrawerContent
                v-bind="description ? {} : { 'aria-describedby': undefined }"
                :class="cn('x-bottom-sheet fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] w-full flex-col rounded-t-card border-t border-border bg-card text-card-foreground outline-none', props.class)"
                @open-auto-focus="focusPanel"
                @interact-outside="guardClose"
            >
                <!-- The whole strip shows that the sheet can be dragged, not only the thin line. -->
                <div class="group flex h-9 shrink-0 cursor-grab justify-center pt-3 active:cursor-grabbing" aria-hidden="true">
                    <span class="h-1 w-10 rounded-full bg-border-strong transition-[width,background-color] group-hover:w-14 group-hover:bg-muted-foreground group-active:w-14 group-active:bg-muted-foreground motion-reduce:transition-none" />
                </div>
                <div :class="cn('mx-auto flex w-full flex-col gap-1.5 px-5 pb-4', sizeClass[size])">
                    <DrawerTitle class="text-lg leading-6 font-semibold">{{ title }}</DrawerTitle>
                    <DrawerDescription v-if="description" class="text-sm text-muted-foreground">{{ description }}</DrawerDescription>
                </div>
                <div class="min-h-0 flex-1 overflow-y-auto">
                    <div :class="cn('mx-auto w-full px-5 pt-1 pb-[max(1.25rem,env(safe-area-inset-bottom))]', sizeClass[size])"><slot /></div>
                </div>
                <div v-if="$slots.footer" class="border-t border-border">
                    <div :class="cn('mx-auto flex w-full gap-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] *:flex-1', sizeClass[size])"><slot name="footer" /></div>
                </div>
            </DrawerContent>
        </DrawerPortal>
    </DrawerRoot>
</template>
