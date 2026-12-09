<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import { useXNotifications } from './state';
import type { XNotification, XNotificationAction, XNotificationAlert, XNotificationAlertVariant, XNotificationPosition } from './types';
import XNotificationItem from './XNotificationItem.vue';

const props = withDefaults(
    defineProps<{
        position?: XNotificationPosition;
        /** Card is the full notification. Compact is a slim pill. Accent has a coloured edge and text links. */
        variant?: XNotificationAlertVariant;
        /** Milliseconds before an alert leaves. Hovering or focusing one pauses it. 0 keeps alerts until they are closed. */
        duration?: number;
        /** Most alerts in one place at once. A new one pushes out the oldest. */
        max?: number;
    }>(),
    {
        position: xConfig.components.notifications?.position ?? 'top-right',
        variant: xConfig.components.notifications?.alert ?? 'card',
        duration: 6000,
        max: 3,
    },
);

const emit = defineEmits<{
    select: [notification: XNotification];
    action: [action: XNotificationAction, notification: XNotification];
}>();

const store = useXNotifications();

const positions: XNotificationPosition[] = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];

/** On phones every place stretches across the screen, at the top or the bottom. */
const placeClass: Record<XNotificationPosition, string> = {
    'top-left': 'top-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
    'bottom-right': 'bottom-4 right-4',
};
const phoneClass = { top: 'max-sm:inset-x-3 max-sm:top-3', bottom: 'max-sm:inset-x-3 max-sm:bottom-3' };

/** Each place holds its own alerts, newest nearest the edge of the screen. */
const places = computed(() =>
    positions.map((position) => {
        const here = store.alerts.value.filter((alert) => (alert.position ?? props.position) === position).slice(-props.max);
        const top = position.startsWith('top');

        return { position, top, alerts: top ? here.reverse() : here };
    }),
);

const itemVariant = { card: 'detailed', compact: 'pill', accent: 'accent' } as const;
const look = (alert: XNotificationAlert) => alert.variant ?? props.variant;

// The page it is moved into only exists in the browser.
const mounted = ref(false);

onMounted(() => (mounted.value = true));

function select(notification: XNotification): void {
    store.markRead(notification.id);
    store.dismissAlert(notification.id);
    emit('select', notification);
}

function action(item: XNotificationAction, notification: XNotification): void {
    store.markRead(notification.id);
    store.dismissAlert(notification.id);
    emit('action', item, notification);
}
</script>

<template>
    <Teleport v-if="mounted" to="body">
        <!-- Every place is always on the page, so screen readers hear what arrives in it. -->
        <div
            v-for="place in places"
            :key="place.position"
            aria-live="polite"
            :data-position="place.position"
            :class="
                cn(
                    'x-notification-alerts pointer-events-none fixed z-[60] flex w-[24.375rem] flex-col gap-3 max-sm:w-auto max-sm:translate-x-0',
                    placeClass[place.position],
                    place.top ? phoneClass.top : ['x-notification-alerts--bottom', phoneClass.bottom],
                )
            "
        >
            <TransitionGroup name="x-notification-alert">
                <div
                    v-for="alert in place.alerts"
                    :key="alert.notification.id"
                    :class="
                        cn(
                            'pointer-events-auto relative overflow-hidden border border-border bg-popover text-popover-foreground shadow-menu',
                            look(alert) === 'compact' ? 'rounded-full' : 'rounded-lg',
                        )
                    "
                >
                    <!-- Invisible. Its animation is the timer, so hovering pauses it. -->
                    <span
                        v-if="duration > 0"
                        class="x-notification-alerts__timer absolute inset-0 opacity-0"
                        :style="{ animationDuration: `${duration}ms` }"
                        aria-hidden="true"
                        @animationend="store.dismissAlert(alert.notification.id)"
                    />
                    <XNotificationItem
                        :notification="alert.notification"
                        :variant="itemVariant[look(alert)]"
                        dismissible
                        @select="select(alert.notification)"
                        @action="(item) => action(item, alert.notification)"
                        @dismiss="store.dismissAlert(alert.notification.id)"
                    />
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style>
.x-notification-alerts__timer {
    animation: x-notification-timer linear both;
}

.x-notification-alerts:hover .x-notification-alerts__timer,
.x-notification-alerts:focus-within .x-notification-alerts__timer {
    animation-play-state: paused;
}

@keyframes x-notification-timer {
    to {
        transform: scaleX(0.99);
    }
}

.x-notification-alert-enter-active,
.x-notification-alert-leave-active {
    transition:
        opacity 200ms ease,
        transform 300ms cubic-bezier(0.2, 0.9, 0.3, 1.2);
}

.x-notification-alert-enter-from {
    opacity: 0;
    transform: translateY(-0.75rem) scale(0.98);
}

.x-notification-alerts--bottom .x-notification-alert-enter-from {
    transform: translateY(0.75rem) scale(0.98);
}

.x-notification-alert-leave-to {
    opacity: 0;
    transform: scale(0.96);
}

.x-notification-alert-move {
    transition: transform 300ms ease;
}

@media (prefers-reduced-motion: reduce) {
    .x-notification-alert-enter-active,
    .x-notification-alert-leave-active,
    .x-notification-alert-move {
        transition: opacity 150ms;
    }

    .x-notification-alert-enter-from,
    .x-notification-alerts--bottom .x-notification-alert-enter-from,
    .x-notification-alert-leave-to {
        transform: none;
    }
}
</style>
