# Project settings

One file holds the choices for your whole app: `components/x/config.ts`. Save it, and every component follows.

```ts
export const xConfig = defineXConfig({
    app: {
        name: 'Acme',
        logo: { lightMode: '/images/logo.svg', darkMode: '/images/logo-white.svg' },
        linkComponent: Link,
    },
    region: {
        country: 'NG',
        currency: 'NGN',
    },
    backdrop: {
        blur: true,
    },
    components: {
        button: { shape: 'pill' },
        drawer: { floating: true },
        toast: { position: 'top-right' },
    },
});
```

Leave out anything you do not want to change. It keeps its default.

## Components

Under `components`, the key is the component's name and the settings are its own props. If you can write this:

```html
<XDrawer side="left" size="lg" />
```

then this does the same for every drawer in the app:

```ts
drawer: { side: 'left', size: 'lg' },
```

A prop on the component itself still wins, so one drawer can be different.

Your editor lists every setting as you type, and underlines a name or value that does not exist.

| Component | Settings |
| --- | --- |
| `accordion` | `variant` |
| `avatar` | `size` |
| `badge` | `variant` |
| `bottomSheet` | `size` |
| `button` | `size`, `shape` |
| `code` | `lineNumbers`, `collapse` |
| `colorPicker` | `swatches`, `placeholder` |
| `confirm` | `confirmLabel`, `cancelLabel`, `position` |
| `confirmPopup` | `confirmLabel`, `cancelLabel`, `side`, `align` |
| `datePicker` | `hourCycle`, `minuteStep` |
| `dialog` | `size` |
| `drawer` | `side`, `size`, `floating` |
| `dropdownMenu` | `side`, `align` |
| `emptyState` | `iconVariant`, `pattern` |
| `filePicker` | `title`, `maxSize` |
| `hoverCard` | `side`, `align`, `delay` |
| `imageMarkup` | `size` |
| `loader` | `variant`, `size`. Also the spinner in buttons |
| `maskInput` | `slotChar`, `clearIncomplete` |
| `money` | `empty` |
| `notifications` | `sound`, the starting sound until someone picks their own. `position` and `alert`, where live alerts appear and how they look. `list`, the look of the list. `icon` and `mutedIcon`, the bell's icons |
| `password` | `requirements`, which is `list`, `popover` or `none` |
| `popover` | `side`, `align` |
| `progress` | `size` |
| `select` | `placeholder` |
| `separator` | `variant` |
| `slider` | `showValue` |
| `statusBadge` | `scheme`, `size` |
| `tabs` | `variant` |
| `textarea` | `rows` |
| `toast` | `position`, `expand`, `visibleToasts`, `duration`, `closeButton` |
| `tooltip` | `side`, `delay` |

## App, region and backdrop

| Setting | What it does | Default |
| --- | --- | --- |
| `app.name` | Shown by XAppLogo when there is no logo file | `Your app` |
| `app.logo` | Files for light and dark mode | |
| `app.linkComponent` | What links inside the app use. Set for you when the project has Inertia or Vue Router | `a` |
| `region.country` | Where phone inputs start, and the first country in lists | `US` |
| `region.currency` | For amounts and money inputs | `USD` |
| `backdrop.blur` | Blurs the page behind dialogs, drawers and other panels. With `false` it is only darkened | `true` |

Colours, font, corners and sizes are in `theme.css`. See [Themes](/docs/themes).
