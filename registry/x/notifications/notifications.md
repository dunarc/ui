# XNotificationBell, XNotificationAlerts, useXNotifications

In-app notifications: a bell with a count, a list of what happened, a live alert and a sound when something new arrives. The sounds are made by the browser, so there are no audio files to load. Put `<XNotificationAlerts />` once in the layout, then:

```vue
<script setup lang="ts">
import {
    useXNotifications,
    XNotificationBell,
} from '@/components/x/notifications';

const notifications = useXNotifications();

notifications.add({
    title: '**Tunde Bello** mentioned you on **Invoice 1042**',
    quote: 'Can we move the due date to Friday?',
    avatar: { name: 'Tunde Bello' },
    href: '/invoices/1042',
});
</script>

<template>
    <XNotificationBell view-all-href="/notifications" />
</template>
```

`add` puts the notification at the top of the list, shows it as an alert for a few seconds and plays the sound the person chose. Use `set` for notifications loaded with the page, which arrive without a sound. Words wrapped in two stars are bold, such as names and the thing that changed.

On phones, the bell opens the list in a sheet from the bottom of the screen.

## Notification list

The list without the bell, such as on a page of its own. `categories` adds a tab for each kind, after All and Unread. A notification goes under one with `category`.

```html
<XNotificationList
    :categories="[{ value: 'mention', label: 'Mentions' }]"
    @select="open"
    @action="answer"
/>
```

```ts
notifications.set([
    {
        id: 1,
        title: '**Tunde Bello** mentioned you on **Invoice 1042**',
        quote: 'Can we move the due date to Friday?',
        avatar: { name: 'Tunde Bello' },
        category: 'mention',
        createdAt: '2026-12-09T09:58',
    },
    {
        id: 2,
        title: '**Acme Ltd** paid $1,250.00',
        icon: BanknoteArrowDown,
        tone: 'success',
    },
    {
        id: 3,
        title: '**Sara Lindqvist** invited you to **Finance**',
        avatar: { name: 'Sara Lindqvist' },
        actions: [
            { label: 'Accept', name: 'accept', primary: true },
            { label: 'Decline', name: 'decline' },
        ],
    },
    {
        id: 4,
        title: 'Your export is ready',
        icon: FileSheet,
        read: true,
        file: { name: 'november-sales.xlsx', size: '240 KB', href: '/exports/42' },
    },
]);
```

Clicking a notification marks it as read and emits `select`. Clicking one of its buttons emits `action` with the button and the notification, so you can tell Accept from Decline by `name`. A button with `href` opens that page instead.

## List variants

The list has three looks for the same notifications. `detailed` is the default above, with tabs, day headings, quotes and buttons. `compact` gives each row an icon for its kind, the time and a read button, with buttons for the sound and the settings at the bottom. `minimal` gives each notification one line, so many fit in a small space.

```html
<XNotificationList variant="compact" />
<XNotificationList variant="minimal" view-all-href="/notifications" />
```

Set `variant` on XNotificationBell to change the list it opens, or set `list` in `xConfig.components.notifications` for the whole app. The read button on a compact row emits `toggle-read` with the notification and its new state, so you can save it on your server.

## Live alerts and sound

A new notification slides in at the top right for six seconds, and stays while the pointer is over it. People choose the sound in the settings, and it is kept in their browser. Quiet hours keep the alerts and drop the sound.

```html
<XSelectButton
    v-model="notifications.settings.sound"
    :options="sounds"
    label="Sound"
    size="sm"
/>
<XButton @click="sendTest">Send a test</XButton>
```

```ts
const notifications = useXNotifications();

function sendTest(): void {
    notifications.add({
        title: '**Tunde Bello** mentioned you',
        body: 'Can we move the due date to Friday?',
        avatar: { name: 'Tunde Bello' },
        actions: [
            { label: 'Reply', name: 'reply', primary: true },
            { label: 'View invoice', href: '/invoices/1042' },
        ],
    });
}
```

Browsers only play sound after someone has clicked or typed on the page, so a notification that arrives first thing is silent. To show a notification without its alert or sound, pass `{ alert: false, sound: false }` as the second argument to `add`.

## Alert variants and positions

Alerts have three looks too. `card` is the whole notification, with its buttons. `compact` is a slim pill with only the title, for apps where alerts should stay out of the way. `accent` has an edge in the colour of the notification's `tone`, and its buttons become text links. Alerts can appear in six places: `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` and `bottom-right`.

```ts
const position = ref<XNotificationPosition>('bottom-right');

function send(variant: XNotificationAlertVariant): void {
    notifications.add(payment, { variant, position: position.value });
}
```

The look and place given to `add` are for that alert only. For the whole app, set them on the host, or in `xConfig.components.notifications` as `alert` and `position`:

```html
<XNotificationAlerts variant="compact" position="bottom-center" />
```

On phones, alerts stretch across the screen, at the top or the bottom you chose.

## Bell states

The bell counts unread notifications and rings when a new one arrives. `dot` shows a dot in place of the number, and counts above `max` show as 99+.

```html
<XNotificationBell :notifications="[]" />
<XNotificationBell :notifications="three" dot />
<XNotificationBell :notifications="three" />
<XNotificationBell :notifications="twelve" :max="9" />
```

Without `notifications`, the bell counts the shared list from `useXNotifications`, which is what an app usually wants.

## Bell icon

`icon` changes the icon on the bell. Any icon from `@dunarc/icons` works, so does one from Lucide or another set, or a component of your own.

```html
<XNotificationBell />
<XNotificationBell :icon="BellRing" />
<XNotificationBell :icon="Inbox" />
<XNotificationBell :icon="Megaphone" />
```

The icon stays the same when someone turns the sound off. To show that it is off, give `muted-icon` too. Set both for the whole app in config.ts:

```ts
import { BellOff, BellRing } from '@dunarc/icons';

notifications: { icon: BellRing, mutedIcon: BellOff },
```

## Settings

The gear in the list opens these settings. Show them on your own settings page too, as they are the same.

```html
<XNotificationSettings />
```

Desktop alerts ask the browser for permission the first time they are turned on, and then show a system notification while the tab is in the background. Change the starting sound for everyone in `xConfig.components.notifications.sound`. Each person's own choices are kept in their browser, and win over it.

## Laravel

These components read Laravel's own database notifications, so the `notifications` table works as it is and needs no new migration. Whatever a notification returns from `toArray` is saved in its `data` column, and that is what the list shows. Setting it up takes four steps.

First, write the notification. Return the fields from [Props](#props) in `toArray`. `href` goes through a small route that marks the notification as read and then opens `url`, which you add in the last step. `broadcast` in `via` also sends the notification to open pages the moment it is created.

```php
class MentionedInComment extends Notification
{
    public function __construct(public Comment $comment) {}

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function toArray(object $notifiable): array
    {
        $author = $this->comment->user;
        $invoice = $this->comment->invoice;

        return [
            'title' => "**{$author->name}** mentioned you on **{$invoice->name}**",
            'quote' => $this->comment->body,
            'avatar' => ['name' => $author->name, 'src' => $author->avatar_url],
            'category' => 'mention',
            'href' => route('notifications.open', $this->id),
            'url' => route('invoices.show', $invoice),
        ];
    }
}
```

Second, send the latest notifications with every page. Add them to `share` in `HandleInertiaRequests`:

```php
'notifications' => fn () => $request->user()
    ?->notifications()
    ->latest()
    ->limit(20)
    ->get(),
```

Third, show them. In your app layout, `fromLaravel` turns each one into the shape the components use. `set` fills the list without a sound, so it suits the notifications that come with the page. `add` shows an alert and plays the sound, so it suits one that arrives from Echo while the page is open.

```ts
import { router, usePage } from '@inertiajs/vue3';
import { useEchoNotification } from '@laravel/echo-vue';
import { watch } from 'vue';
import { fromLaravel, useXNotifications } from '@/components/x/notifications';

const page = usePage();
const notifications = useXNotifications();

watch(
    () => page.props.notifications,
    (rows) => notifications.set(rows.map(fromLaravel)),
    { immediate: true },
);

useEchoNotification(`App.Models.User.${page.props.auth.user.id}`, (message) => {
    notifications.add(fromLaravel(message));
});

function markAllRead(): void {
    router.post('/notifications/read', {}, { preserveScroll: true });
}
```

```html
<XNotificationBell @read-all="markAllRead" />
```

Last, save what was read. The components mark notifications as read on the screen straight away, and your server saves it with these two routes. Opening a notification goes through the first, and Mark all as read posts to the second.

```php
Route::middleware('auth')->group(function () {
    Route::get('notifications/{id}/open', function (Request $request, string $id) {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();

        return redirect($notification->data['url'] ?? '/');
    })->name('notifications.open');

    Route::post('notifications/read', function (Request $request) {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    })->name('notifications.read');
});
```

Some apps add their own `category` column to the `notifications` table, to count or filter by it on the server. `fromLaravel` reads that column when it is there, so the tabs work either way.

## Props

XNotificationBell:

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model:open` | The list is open | `false` |
| `notifications` | The notifications to show | The shared list |
| `variant` | The list that opens: `detailed`, `compact` or `minimal` | `detailed` |
| `icon` | The icon on the bell | `Bell` |
| `muted-icon` | Shown in place of `icon` while the sound is off | |
| `title` | The heading of the list, and the name of the bell | `Notifications` |
| `dot` | A dot in place of the number | `false` |
| `max` | Larger counts show with a plus | `99` |
| `categories` | `{ value, label }` for a tab each. Detailed only | |
| `view-all-href` | Adds a link to every notification | |
| `settings` | Shows the settings button. Minimal has none | `true` |
| `@select`, `@action`, `@read-all` | As on XNotificationList | |

XNotificationList takes the same props without `v-model:open`, `dot`, `max`, `icon` and `muted-icon`, and emits:

| Event | When |
| --- | --- |
| `@select` | A notification was clicked. Receives the notification |
| `@action` | One of its buttons was clicked. Receives the button and the notification |
| `@read-all` | Mark all as read was clicked |
| `@toggle-read` | The read button on a compact row was clicked. Receives the notification and whether it is now read |

XNotificationAlerts:

| Prop | Purpose | Default |
| --- | --- | --- |
| `position` | `top` or `bottom`, then `left`, `center` or `right`, such as `bottom-center` | `top-right` |
| `variant` | `card`, `compact` or `accent` | `card` |
| `duration` | Milliseconds. `0` keeps alerts until they are closed | `6000` |
| `max` | Most alerts in one place at once | `3` |

A notification has an `id` and a `title`, and can have `body`, `quote`, `createdAt`, `read`, `avatar` (`{ name, src }`), `icon` with a `tone`, `href`, `actions` (`{ label, name, href, primary }`), `file` (`{ name, size, href }`) and `category`.

`useXNotifications()` gives `items`, `unread`, `settings`, `add`, `set`, `markRead`, `markUnread`, `markAllRead`, `remove`, `clear`, `play`, `toggleSound` and `enableDesktop`. The second argument to `add` takes `alert`, `sound`, `position` and `variant`.

## Accessibility

The bell's name includes the count, such as “Notifications, 3 unread”, and the list opens as a dialog. Unread notifications say so to screen readers. Alerts are announced politely, without interrupting, and keep the keyboard where it was. Keyboard users can reach the buttons inside an alert, and focusing one pauses its timer. The ring stops for people who reduce motion.
