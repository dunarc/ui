import type { Component } from 'vue';
import type { XTone } from '@/components/x/lib/tone';

export type XNotificationSound = 'chime' | 'pop' | 'bell' | 'knock' | 'off';

export type XNotificationPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/** Detailed has tabs, quotes and buttons. Compact has category icons and a read button on each row. Minimal has one line each. */
export type XNotificationListVariant = 'detailed' | 'compact' | 'minimal';

/** Card is the full notification. Compact is a slim pill. Accent has a coloured edge and text links. */
export type XNotificationAlertVariant = 'card' | 'compact' | 'accent';

export type XNotificationAction = {
    label: string;
    /** The first primary action is filled, the rest are outlined. */
    primary?: boolean;
    /** Opens a page. Without it, the `action` event tells you which one was clicked. */
    href?: string;
    /** Tells actions apart in the `action` event, such as accept or decline. */
    name?: string;
};

export type XNotification = {
    id: string | number;
    /** Words wrapped in **two stars** are bold, such as names. */
    title: string;
    /** A line of grey text under the title. */
    body?: string;
    /** A message someone wrote, shown in a box. */
    quote?: string;
    /** A Date, an ISO string or milliseconds. */
    createdAt?: Date | string | number;
    read?: boolean;
    /** A person, shown as their photo or initials. */
    avatar?: { name: string; src?: string | null };
    /** Shown when there is no avatar. */
    icon?: Component;
    /** The colour of the icon. */
    tone?: XTone;
    /** Clicking the notification opens this page. */
    href?: string;
    actions?: XNotificationAction[];
    /** A file to download. */
    file?: { name: string; size?: string; href: string };
    /** Puts the notification under a tab of its own, such as mentions. */
    category?: string;
};

export type XNotificationCategory = { value: string; label: string };

/** What a person chose. They are kept in the browser. */
export type XNotificationPreferences = {
    sound: XNotificationSound;
    /** Shows a system notification while the tab is in the background. */
    desktop: boolean;
    quietHours: { on: boolean; from: string; to: string };
};

/** A live alert. Position and variant, when set, are for this alert only. */
export type XNotificationAlert = { notification: XNotification; position?: XNotificationPosition; variant?: XNotificationAlertVariant };
