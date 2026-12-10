<script setup lang="ts">
import { PopoverAnchor, PopoverArrow, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui';
import { computed, useId, useTemplateRef } from 'vue';
import type { ComponentPublicInstance } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { inkClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { useHost } from './state';
import XIcon from '@/components/x/lib/XIcon.vue';

const { shown, open, loading, confirm } = useHost();

const id = useId();
const confirmButton = useTemplateRef<ComponentPublicInstance>('confirmButton');

const options = computed(
    () => shown.value && { confirmLabel: 'Confirm', cancelLabel: 'Cancel', severity: 'danger' as const, side: 'bottom' as const, align: 'center' as const, ...xConfig.components.confirmPopup, ...shown.value },
);

/** Stays where the button was when confirming removes it from the page. */
const anchor = computed(() => {
    const element = shown.value?.element;
    let place = element?.getBoundingClientRect();

    return element && { contextElement: element, getBoundingClientRect: () => (place = element.isConnected ? element.getBoundingClientRect() : place!) };
});

function onOpenFocus(event: Event): void {
    if (options.value?.defaultFocus === 'confirm') {
        event.preventDefault();
        confirmButton.value?.$el.focus();
    }
}

/** Back to the button, unless something else took the focus, such as a dialog that opened next. */
function onCloseFocus(event: Event): void {
    const { activeElement, body } = document;

    event.preventDefault();

    if (activeElement === body || (event.target as Element).contains(activeElement)) {
        shown.value?.element.focus({ preventScroll: true });
    }
}

function keepWhileLoading(event: Event): void {
    if (loading.value) {
        event.preventDefault();
    }
}
</script>

<template>
    <PopoverRoot v-if="options" v-model:open="open" modal>
        <PopoverAnchor as="template" :reference="anchor" />
        <PopoverPortal>
            <PopoverContent
                as-child
                :side="options.side"
                :align="options.align"
                :side-offset="4"
                :collision-padding="8"
                :arrow-padding="14"
                @open-auto-focus="onOpenFocus"
                @close-auto-focus="onCloseFocus"
                @escape-key-down="keepWhileLoading"
                @interact-outside="keepWhileLoading"
            >
                <!-- On an element of its own, because Reka's popover always sets the role to dialog. -->
                <div
                    role="alertdialog"
                    :aria-labelledby="`${id}-title`"
                    :aria-describedby="options.description ? `${id}-description` : undefined"
                    :class="cn('x-confirm-popup', menuClass, 'flex w-72 max-w-[calc(100vw-1rem)] flex-col gap-4 p-4 text-sm')"
                >
                    <div class="flex gap-3">
                        <XIcon tone :icon="options.icon" v-if="options.icon" :class="cn('size-5 shrink-0', inkClass[options.severity])" aria-hidden="true" />
                        <div class="flex min-w-0 flex-col gap-1 wrap-break-word">
                            <p :id="`${id}-title`" class="font-medium">{{ options.title }}</p>
                            <p v-if="options.description" :id="`${id}-description`" class="text-muted-foreground">{{ options.description }}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap justify-end gap-2">
                        <XButton size="sm" severity="secondary" :disabled="loading" @click="open = false">{{ options.cancelLabel }}</XButton>
                        <XButton ref="confirmButton" size="sm" :severity="options.severity" :loading="loading" @click="confirm()">{{ options.confirmLabel }}</XButton>
                    </div>
                    <!-- The fill covers the panel's border where they meet, so the two outlines join up. -->
                    <PopoverArrow :width="16" :height="8" class="-translate-y-px"><path d="M0 0L6 6L12 0Z" class="fill-popover" /><path d="M0 0L6 6L12 0" class="fill-none stroke-border" vector-effect="non-scaling-stroke" /></PopoverArrow>
                </div>
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
