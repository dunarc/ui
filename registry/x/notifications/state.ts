import { computed, reactive, ref, watch } from 'vue';
import { xConfig } from '@/components/x/config';
import { playNotificationSound } from './sound';
import { isBetween, toDate } from './time';
import type { XNotification, XNotificationAlert, XNotificationAlertVariant, XNotificationPosition, XNotificationPreferences, XNotificationSound } from './types';

const STORAGE_KEY = 'x-notifications';

/** Newest first. It lives outside the components, so the bell, the list and the alerts all share it. */
const items = ref<XNotification[]>([]);

/** Live alerts on screen, oldest first. */
const alerts = ref<XNotificationAlert[]>([]);

/** Goes up with each new notification, so the bell knows when to ring. */
const arrivals = ref(0);

const settings = reactive<XNotificationPreferences>({
    sound: xConfig.components.notifications?.sound ?? 'chime',
    desktop: false,
    quietHours: { on: false, from: '22:00', to: '07:00' },
});

let loaded = false;

/** Settings are read from the browser once, on first use, and saved after each change. */
function load(): void {
    if (loaded || typeof window === 'undefined') {
        return;
    }

    loaded = true;

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<XNotificationPreferences> | null;

        if (saved) {
            Object.assign(settings, saved, { quietHours: { ...settings.quietHours, ...saved.quietHours } });
        }
    } catch {
        // A broken or blocked store keeps the defaults.
    }

    // Permission can be taken back in the browser's settings.
    if (settings.desktop && (!('Notification' in window) || Notification.permission !== 'granted')) {
        settings.desktop = false;
    }

    watch(settings, () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            // Private windows may refuse to store anything.
        }
    }, { deep: true });
}

let lastId = 0;

/** The title without its stars, for places that cannot show bold text. */
export const plainTitle = (notification: XNotification) => notification.title.replace(/\*\*/g, '');

const isQuiet = () => settings.quietHours.on && isBetween(settings.quietHours.from, settings.quietHours.to);

function showOnDesktop(notification: XNotification): void {
    if (!settings.desktop || document.visibilityState !== 'hidden' || !('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    const shown = new Notification(plainTitle(notification), { body: notification.body ?? notification.quote, tag: String(notification.id) });

    shown.onclick = () => {
        window.focus();
        shown.close();
    };
}

type AddOptions = {
    /** Shows it on screen for a few seconds. Defaults to true. */
    alert?: boolean;
    /** Plays the chosen sound. Defaults to true, and is skipped during quiet hours. */
    sound?: boolean;
    /** Where this alert appears, in place of the position of XNotificationAlerts. */
    position?: XNotificationPosition;
    /** The look of this alert, in place of the variant of XNotificationAlerts. */
    variant?: XNotificationAlertVariant;
};

/** The sound to go back to when the sound is turned on again. */
let lastSound: XNotificationSound = settings.sound === 'off' ? 'chime' : settings.sound;

const api = {
    items,
    alerts,
    arrivals,
    settings,
    unread: computed(() => items.value.filter((item) => !item.read).length),

    /** Replaces the list, such as with notifications loaded from the server. It makes no sound. */
    set(list: XNotification[]): void {
        items.value = [...list].sort((a, b) => toDate(b.createdAt).getTime() - toDate(a.createdAt).getTime());
    },

    /** A new notification, at the top. */
    add(notification: Omit<XNotification, 'id'> & { id?: XNotification['id'] }, options: AddOptions = {}): XNotification {
        load();

        const item: XNotification = { ...notification, id: notification.id ?? `x-${++lastId}`, createdAt: notification.createdAt ?? new Date() };

        items.value = [item, ...items.value.filter((existing) => existing.id !== item.id)];
        arrivals.value++;

        if (options.alert !== false) {
            alerts.value = [...alerts.value.filter((alert) => alert.notification.id !== item.id), { notification: item, position: options.position, variant: options.variant }];
        }

        if (options.sound !== false && !isQuiet()) {
            playNotificationSound(settings.sound);
        }

        showOnDesktop(item);

        return item;
    },

    markRead(id: XNotification['id']): void {
        items.value = items.value.map((item) => (item.id === id ? { ...item, read: true } : item));
    },

    markUnread(id: XNotification['id']): void {
        items.value = items.value.map((item) => (item.id === id ? { ...item, read: false } : item));
    },

    markAllRead(): void {
        items.value = items.value.map((item) => (item.read ? item : { ...item, read: true }));
    },

    remove(id: XNotification['id']): void {
        items.value = items.value.filter((item) => item.id !== id);
        alerts.value = alerts.value.filter((alert) => alert.notification.id !== id);
    },

    clear(): void {
        items.value = [];
        alerts.value = [];
    },

    dismissAlert(id: XNotification['id']): void {
        alerts.value = alerts.value.filter((alert) => alert.notification.id !== id);
    },

    /** Turns the sound off, or back on to the sound chosen before. */
    toggleSound(): void {
        if (settings.sound === 'off') {
            settings.sound = lastSound;
        } else {
            lastSound = settings.sound;
            settings.sound = 'off';
        }
    },

    /** Plays a sound now, such as when someone picks one in the settings. */
    play(sound: XNotificationSound = settings.sound): void {
        playNotificationSound(sound);
    },

    /** Asks the browser for permission, and turns desktop alerts on if it is given. */
    async enableDesktop(): Promise<boolean> {
        load();

        if (!('Notification' in window) || Notification.permission === 'denied') {
            return (settings.desktop = false);
        }

        return (settings.desktop = (await Notification.requestPermission()) === 'granted');
    },
};

export type XNotificationStore = typeof api;

export function useXNotifications(): XNotificationStore {
    load();

    return api;
}

type LaravelNotification = { id: string; type?: string; data?: Record<string, unknown>; read_at?: string | null; created_at?: string; category?: string | null };

/**
 * Turns a Laravel notification into one for these components.
 * Takes a row from `$user->notifications`, whose fields are in `data`, or a broadcast message from Echo, whose fields are not.
 * A `category` column, which some apps add to the table, is used when there is one.
 */
export function fromLaravel(row: LaravelNotification & Record<string, unknown>): XNotification {
    const { id, type: _type, data, read_at: readAt, created_at: createdAt, ...rest } = row;
    const fields = data ?? rest;
    const category = rest.category ?? fields.category ?? undefined;

    return { ...fields, id, category, read: Boolean(readAt), createdAt: createdAt ?? new Date() } as XNotification;
}
