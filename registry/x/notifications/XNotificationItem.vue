<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { fillClass, inkClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { shortTimeAgo, timeAgo, toDate } from './time';
import type { XNotification, XNotificationAction } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        notification: XNotification;
        /**
         * The look: detailed, compact and minimal are list rows. Pill and accent are live alerts.
         * Detailed is also the card alert.
         */
        variant?: 'detailed' | 'compact' | 'minimal' | 'pill' | 'accent';
        /**
         * Updated by the list every minute, so the times move on. null leaves the time out until the list is in the browser,
         * so a page rendered on the server matches, whatever the time and time zone there.
         */
        now?: Date | null;
        /** Shows a close button in place of the unread dot, as on a live alert. */
        dismissible?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'detailed' },
);

const emit = defineEmits<{
    /** The notification itself was clicked. */
    select: [notification: XNotification];
    action: [action: XNotificationAction, notification: XNotification];
    dismiss: [notification: XNotification];
    /** The read button on a compact row. Receives the new state. */
    toggleRead: [notification: XNotification, read: boolean];
}>();

/** Every second part sits between two stars, and is bold. */
const titleParts = computed(() => props.notification.title.split('**').map((text, index) => ({ text, bold: index % 2 === 1 })));

const isoTime = computed(() => toDate(props.notification.createdAt).toISOString());
const time = computed(() => (props.now === null ? '' : (props.variant === 'detailed' ? timeAgo : shortTimeAgo)(props.notification.createdAt, props.now)));

/** Only the first primary action stands out, so one choice is clear. */
const firstPrimary = computed(() => props.notification.actions?.findIndex((action) => action.primary) ?? -1);

/** Rows on one line. */
const oneLine = computed(() => props.variant === 'minimal' || props.variant === 'pill');
const unread = computed(() => !props.notification.read && !props.dismissible);
const tone = computed(() => props.notification.tone ?? 'info');

const rowClass = {
    detailed: 'gap-3 px-4 py-3.5',
    compact: 'gap-3 px-3 py-3',
    minimal: 'items-center gap-2.5 px-4 py-2',
    pill: 'items-center gap-2.5 py-2 ps-2.5 pe-2',
    accent: 'gap-3 py-3.5 ps-4 pe-3.5',
};
</script>

<template>
    <article
        :class="
            cn(
                'x-notification-item relative flex text-sm transition-colors',
                rowClass[variant],
                variant === 'compact' && unread ? 'bg-foreground/[0.04] has-[[data-main]:hover]:bg-foreground/[0.07]' : 'has-[[data-main]:hover]:bg-muted/50',
                props.class,
            )
        "
        :data-unread="notification.read ? undefined : ''"
    >
        <span v-if="variant === 'accent'" :class="cn('absolute inset-y-0 start-0 w-1', fillClass[tone])" aria-hidden="true" />

        <!-- Who or what it is about. -->
        <span
            v-if="variant === 'accent' && !notification.avatar"
            :class="cn('mt-px shrink-0', inkClass[tone])"
            aria-hidden="true"
        ><XIcon tone :icon="notification.icon ?? xIcons.bell" class="size-5" /></span>
        <XAvatar
            v-else-if="notification.avatar"
            :name="notification.avatar.name"
            :src="notification.avatar.src"
            :size="variant === 'minimal' ? 'xs' : variant === 'pill' ? 'sm' : 'md'"
            :class="variant === 'minimal' && 'size-7'"
            decorative
        />
        <span
            v-else
            :class="
                cn(
                    'inline-flex shrink-0 items-center justify-center bg-muted',
                    variant === 'compact' ? 'size-10 rounded-lg ring-1 ring-inset' : 'rounded-full',
                    variant === 'compact' && (unread ? 'ring-foreground/20' : 'text-muted-foreground ring-border'),
                    variant === 'minimal' ? 'size-7' : variant === 'pill' ? 'size-8' : 'size-10',
                )
            "
            aria-hidden="true"
        >
            <XIcon
                :icon="notification.icon ?? xIcons.bell"
                :class="cn(oneLine ? 'size-3.5' : 'size-[1.125rem]', notification.tone ? inkClass[notification.tone] : variant !== 'compact' && 'text-foreground')"
                tone
            />
        </span>

        <div :class="cn('min-w-0 flex-1', oneLine && 'flex items-center gap-2.5')">
            <div :class="cn(variant === 'compact' && 'flex items-start gap-2', oneLine && 'min-w-0 flex-1')">
                <!-- The title covers the whole row, so a click anywhere opens it. Buttons inside sit above it. -->
                <component
                    :is="notification.href ? XLink : 'button'"
                    v-bind="notification.href ? { href: notification.href } : { type: 'button' }"
                    data-main
                    :class="
                        cn(
                            'block w-full rounded-sm text-start leading-5 text-pretty text-foreground after:absolute after:inset-0',
                            focusClass,
                            'focus-visible:outline-offset-1',
                            oneLine && 'truncate',
                            variant === 'compact' && ['min-w-0 flex-1', unread ? 'font-semibold' : 'font-medium'],
                            variant === 'accent' && 'font-semibold',
                        )
                    "
                    @click="emit('select', notification)"
                >
                    <template v-for="(part, index) in titleParts" :key="index"><strong v-if="part.bold" class="font-semibold">{{ part.text }}</strong><template v-else>{{ part.text }}</template></template>
                    <span v-if="unread" class="sr-only">, unread</span>
                </component>
                <time v-if="variant === 'compact'" :datetime="isoTime" class="mt-0.5 shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">{{ time }}</time>
            </div>

            <time v-if="oneLine" :datetime="isoTime" class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ time }}</time>

            <template v-else>
                <p v-if="variant === 'compact' ? notification.body ?? notification.quote : notification.body" :class="cn('mt-0.5 text-muted-foreground', variant === 'compact' && 'text-xs leading-relaxed')">
                    {{ variant === 'compact' ? notification.body ?? notification.quote : notification.body }}
                </p>
                <p v-if="variant === 'detailed'" class="mt-0.5 text-xs text-muted-foreground"><time :datetime="isoTime">{{ time }}</time></p>
                <p v-if="variant === 'detailed' && notification.quote" class="mt-2 rounded-lg bg-muted px-3 py-2.5 break-words">{{ notification.quote }}</p>
                <!-- Only looks like a link. The title, which covers the row, is the link. -->
                <span v-if="variant === 'compact' && notification.href && !notification.actions?.length" class="mt-1.5 block text-xs font-medium" aria-hidden="true">View details</span>

                <div v-if="notification.file && variant !== 'accent'" class="relative mt-2 flex items-center gap-2.5 rounded-lg border border-border py-1 ps-3 pe-1">
                    <span class="min-w-0 flex-1 truncate">{{ notification.file.name }}</span>
                    <span v-if="notification.file.size" class="text-xs text-muted-foreground">{{ notification.file.size }}</span>
                    <XButton as-child severity="neutral" scheme="ghost" size="sm" icon>
                        <a :href="notification.file.href" download :aria-label="`Download ${notification.file.name}`"><XIcon name="download" class="size-4" /></a>
                    </XButton>
                </div>

                <!-- An accent alert has text links, the others have buttons. -->
                <div v-if="notification.actions?.length && variant === 'accent'" class="relative mt-2 flex flex-wrap gap-x-4 gap-y-1 font-medium">
                    <component
                        :is="action.href ? XLink : 'button'"
                        v-for="(action, index) in notification.actions"
                        :key="action.name ?? action.label"
                        v-bind="action.href ? { href: action.href } : { type: 'button' }"
                        :class="cn('rounded-sm', focusClass, index === Math.max(firstPrimary, 0) ? 'underline decoration-border-strong underline-offset-4 hover:decoration-current' : 'text-muted-foreground hover:text-foreground')"
                        @click="emit('action', action, notification)"
                    >
                        {{ action.label }}
                    </component>
                </div>
                <div v-else-if="notification.actions?.length" class="relative mt-2.5 flex flex-wrap gap-2">
                    <template v-for="(action, index) in notification.actions" :key="action.name ?? action.label">
                        <XButton v-if="action.href" as-child size="sm" :severity="index === firstPrimary ? 'primary' : 'secondary'" :scheme="index === firstPrimary ? 'solid' : 'outline'">
                            <XLink :href="action.href" @click="emit('action', action, notification)">{{ action.label }}</XLink>
                        </XButton>
                        <XButton v-else size="sm" :severity="index === firstPrimary ? 'primary' : 'secondary'" :scheme="index === firstPrimary ? 'solid' : 'outline'" @click="emit('action', action, notification)">{{ action.label }}</XButton>
                    </template>
                </div>
            </template>
        </div>

        <XButton
            v-if="dismissible"
            severity="neutral"
            scheme="ghost"
            :size="variant === 'pill' ? 'xs' : 'sm'"
            icon
            :class="cn('relative', variant === 'pill' ? 'rounded-full' : '-me-1.5 -mt-1')"
            aria-label="Dismiss"
            @click="emit('dismiss', notification)"
        >
            <XIcon name="close" :class="variant === 'pill' ? 'size-3.5' : 'size-4'" />
        </XButton>
        <XButton
            v-else-if="variant === 'compact'"
            severity="neutral"
            scheme="ghost"
            size="sm"
            icon
            class="relative -my-0.5"
            :aria-label="notification.read ? 'Mark as unread' : 'Mark as read'"
            @click="emit('toggleRead', notification, !notification.read)"
        >
            <XIcon name="email" v-if="notification.read" class="size-4" />
            <XIcon name="emailOpen" v-else class="size-4" />
        </XButton>
        <span v-else-if="variant === 'minimal'" :class="cn('size-1.5 shrink-0 rounded-full', !notification.read && 'bg-info-ink')" aria-hidden="true" />
        <span v-else-if="!notification.read" class="mt-1.5 size-2 shrink-0 rounded-full bg-info-ink" aria-hidden="true" />
    </article>
</template>
