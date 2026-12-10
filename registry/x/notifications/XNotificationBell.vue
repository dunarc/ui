<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui';
import { DrawerContent, DrawerOverlay, DrawerPortal, DrawerRoot, DrawerTitle } from 'vaul-vue';
import { computed, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { xButtonVariants } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { backdropLook, guardClose } from '@/components/x/lib/overlay';
import { useMediaQuery } from '@/components/x/lib/media';
import { cn } from '@/components/x/lib/utils';
import { useXNotifications } from './state';
import type { XNotification, XNotificationAction, XNotificationCategory, XNotificationListVariant } from './types';
import XNotificationList from './XNotificationList.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        /** Defaults to the shared list from `useXNotifications`. */
        notifications?: XNotification[];
        /** The look of the list that opens. */
        variant?: XNotificationListVariant;
        /** The icon on the button, such as BellRing from @lucide/vue. */
        icon?: Component;
        /** Shown in place of the icon while the sound is off. Without it, the icon stays the same. */
        mutedIcon?: Component;
        title?: string;
        /** A red dot in place of the number. */
        dot?: boolean;
        /** Larger counts show as 99+. */
        max?: number;
        categories?: XNotificationCategory[];
        viewAllHref?: string;
        settings?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { title: 'Notifications', max: 99, settings: true },
);

const emit = defineEmits<{
    select: [notification: XNotification];
    action: [action: XNotificationAction, notification: XNotification];
    readAll: [];
}>();

const store = useXNotifications();
const unread = computed(() => (props.notifications ? props.notifications.filter((item) => !item.read).length : store.unread.value));
const count = computed(() => (unread.value > props.max ? `${props.max}+` : String(unread.value)));
const look = computed(() => props.variant ?? xConfig.components.notifications?.list ?? 'detailed');
const shownIcon = computed(() => {
    const icon = props.icon ?? xConfig.components.notifications?.icon ?? xIcons.bell;
    const mutedIcon = props.mutedIcon ?? xConfig.components.notifications?.mutedIcon;

    return store.settings.sound === 'off' && mutedIcon ? mutedIcon : icon;
});

// Phones get a sheet from the bottom, which is easier to reach and to scroll.
const isPhone = useMediaQuery('(max-width: 640px)');
const sheetOpen = ref(false);
const panelId = useId();
const button = useTemplateRef<HTMLButtonElement>('button');

function toggle(): void {
    if (isPhone.value) {
        sheetOpen.value = !sheetOpen.value;
    } else {
        open.value = !open.value;
    }
}

/** The button is outside the panel, so pressing it would close the panel and open it again. */
function keepForButton(event: Event): void {
    if (button.value?.contains(event.target as Node)) {
        event.preventDefault();
    }
}

/** Focusing the panel, not a button, keeps the focus ring away until someone uses the keyboard. */
function focusPanel(event: Event): void {
    (event.target as HTMLElement).focus({ preventScroll: true });
}

function returnFocus(event: Event): void {
    event.preventDefault();
    button.value?.focus();
}

// It rings for a moment when something new arrives.
const ringing = ref(false);
let ringTimer: ReturnType<typeof setTimeout> | undefined;

watch(store.arrivals, () => {
    ringing.value = true;
    clearTimeout(ringTimer);
    ringTimer = setTimeout(() => (ringing.value = false), 1200);
});

onBeforeUnmount(() => clearTimeout(ringTimer));

const listProps = computed(() => ({ notifications: props.notifications, variant: look.value, categories: props.categories, viewAllHref: props.viewAllHref, settings: props.settings }));
const widthClass = { detailed: 'w-[26rem]', compact: 'w-[24rem]', minimal: 'w-[22rem]' };
const listEvents = {
    onSelect: (notification: XNotification) => emit('select', notification),
    onAction: (action: XNotificationAction, notification: XNotification) => emit('action', action, notification),
    onReadAll: () => emit('readAll'),
};
</script>

<template>
    <PopoverRoot v-model:open="open">
        <PopoverAnchor as-child>
            <button
                ref="button"
                type="button"
                :aria-label="unread ? `${title}, ${count} unread` : title"
                aria-haspopup="dialog"
                :aria-expanded="isPhone ? sheetOpen : open"
                :aria-controls="open ? panelId : undefined"
                :class="cn('x-notification-bell', xButtonVariants({ severity: 'secondary', scheme: 'outline', icon: true }), props.class)"
                @click="toggle"
            >
                <XIcon :icon="shownIcon" :class="cn('size-5', ringing && 'x-notification-bell__ring')" aria-hidden="true" />
                <template v-if="unread">
                    <span v-if="dot" class="absolute top-2 right-2.5 size-2 rounded-full bg-destructive ring-2 ring-card" aria-hidden="true" />
                    <span v-else class="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[0.6875rem] font-semibold text-destructive-foreground tabular-nums ring-2 ring-background" aria-hidden="true">
                        {{ count }}
                    </span>
                </template>
            </button>
        </PopoverAnchor>
        <PopoverPortal>
            <PopoverContent
                :id="panelId"
                side="bottom"
                align="end"
                :side-offset="8"
                :collision-padding="8"
                :aria-label="title"
                :class="cn(menuClass, widthClass[look], 'flex max-h-[min(36rem,var(--reka-popover-content-available-height))] max-w-[calc(100vw-1rem)] flex-col overflow-hidden')"
                @interact-outside="keepForButton"
                @close-auto-focus="returnFocus"
            >
                <XNotificationList v-bind="{ ...listProps, ...listEvents }" :title="title" />
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>

    <DrawerRoot v-if="isPhone" v-model:open="sheetOpen" :should-scale-background="false">
        <DrawerPortal>
            <DrawerOverlay :class="cn('fixed inset-0 z-50', backdropLook)" />
            <DrawerContent
                :aria-describedby="undefined"
                class="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-card border-t border-border bg-card pb-[env(safe-area-inset-bottom)] text-card-foreground outline-none"
                @open-auto-focus="focusPanel"
                @close-auto-focus="returnFocus"
                @interact-outside="guardClose"
            >
                <div class="flex h-6 shrink-0 justify-center pt-2.5" aria-hidden="true"><span class="h-1 w-10 rounded-full bg-border-strong" /></div>
                <DrawerTitle class="sr-only">{{ title }}</DrawerTitle>
                <XNotificationList v-bind="{ ...listProps, ...listEvents }" :title="title" />
            </DrawerContent>
        </DrawerPortal>
    </DrawerRoot>
</template>

<style>
.x-notification-bell__ring {
    transform-origin: 50% 10%;
    animation: x-notification-ring 1.2s ease-in-out;
}

@keyframes x-notification-ring {
    0%,
    100% {
        transform: rotate(0);
    }
    15% {
        transform: rotate(14deg);
    }
    30% {
        transform: rotate(-12deg);
    }
    45% {
        transform: rotate(8deg);
    }
    60% {
        transform: rotate(-5deg);
    }
    75% {
        transform: rotate(2deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-notification-bell__ring {
        animation: none;
    }
}
</style>
