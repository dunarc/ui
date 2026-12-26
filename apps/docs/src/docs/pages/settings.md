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
    motion: 'subtle',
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
| `activityFeed` | `emptyText`, `groupByDay`, `youText`, and `variant`, which is `timeline`, `compact` or `list` |
| `avatar` | `size`, `shape` |
| `audioPlayer` | `variant`, `wave`, `download`, `autoplay`, `loop`, `preload`, `speeds`, `rememberSpeed`, `step`, and `labels` for the words |
| `avatarField` | `variant`, `cropStyle`, `maxSize`, `minPixels` |
| `badge` | `variant` |
| `bottomSheet` | `size` |
| `button` | `size`, `shape` |
| `chatActions` | `retry`, `retries`, `rate` |
| `chatArtifact` | `askable`, `restorable`, `fixable`, `changes`, `download`, `expandable`, and `labels` for the words |
| `chatHistory` | `actions`, `search`, `create`, `drawer`, `undo`, and `labels` for the words |
| `chatMessage` | `actions`, `editable` |
| `chatQuestion` | `other`, `skippable`, and `labels` for the words |
| `chatVersions` | `labels` for the words on the arrows, and `choiceLabels` for those on XChatChoice |
| `code` | `lineNumbers`, `collapse` |
| `colorPicker` | `swatches`, `placeholder` |
| `commentBox` | `placeholder`, `submitText`, `attach` |
| `confirm` | `confirmLabel`, `cancelLabel`, `position` |
| `confirmPopup` | `confirmLabel`, `cancelLabel`, `side`, `align` |
| `datePicker` | `hourCycle`, `minuteStep` |
| `dialog` | `size`, `variant` |
| `dotGrid` | `gap`, `size`, `opacity`, `glow`, `fade`, `scrim` |
| `drawer` | `side`, `size`, `floating` |
| `dropdownMenu` | `side`, `align` |
| `emojiPicker` | `custom`, `search`, `kinds`, `tones`, `preview`, `recent`, `columns`, `closeOnPick`, `side`, `align`, and `labels` for the words |
| `emojiReactions` | `emojis` and `more`, the emoji to pick from; `single`, `max`, `size`, and `labels` for the words |
| `emptyState` | `iconVariant`, `pattern` |
| `eyeTracker` | `shape`, `color`, `eyeColor`, `follow`, `fields` |
| `filePicker` | `title`, `maxSize`, and `variant`, which is `default` or `large` |
| `filterChips` | `addText`, `clearText`, `searchFrom` |
| `flickerGrid` | `size`, `gap`, `chance`, `opacity`, `fade`, `scrim` |
| `glyphField` | `fontSize`, `characters`, `glow`, `dim`, `interactive`, `fade`, `scrim` |
| `horizonGrid` | `angle`, `size`, `opacity`, `speed`, `fade`, `scrim` |
| `hoverCard` | `side`, `align`, `delay` |
| `hoverGrid` | `size`, `trail`, `opacity`, `squareOpacity`, `fade`, `scrim` |
| `imageCompare` | `orientation`, `follow`, `hint`, `ratio`, `showLabels`, and `labels` for the words |
| `imageMarkup` | `size` |
| `kanban` | `columnWidth`, `counts`, `addable` |
| `kpiTile` | `variant`, `valueFirst`, `empty` |
| `lineGrid` | `size`, `squares`, `dashed`, `opacity`, `fade`, `scrim` |
| `loader` | `variant`, `size`. Also the spinner in buttons |
| `maskInput` | `slotChar`, `clearIncomplete` |
| `mediaLibrary` | `perPage`, `maxSize`, `ratios`, also for the chooser, `columns` for the page's grid, and `variant` |
| `money` | `empty` |
| `notifications` | `sound`, the starting sound until someone picks their own. `position` and `alert`, where live alerts appear and how they look. `list`, the look of the list. `icon` and `mutedIcon`, the bell's icons |
| `password` | `requirements`, which is `list`, `popover` or `none` |
| `playlist` | `variant`, and `labels` for screen readers |
| `popover` | `side`, `align` |
| `pricing` | `currency` and `labels` for the cards; `monthlyText`, `yearlyText` and `saveText` for the switch; `featureText`, `includedText` and `excludedText` for the table |
| `progress` | `size`, `variant` |
| `pulseGrid` | `size`, `count`, `duration`, `pause`, `opacity`, `squareOpacity`, `dashed`, `fade`, `scrim` |
| `saveBar` | `position`, which is `sticky`, `fixed` or `inline`; `shortcut`, ⌘S to save; `guard`, the browser asks before leaving with changes |
| `select` | `placeholder` |
| `selectionBar` | `position`, which is `fixed` or `sticky` |
| `separator` | `variant` |
| `settingsDialog` | `title`; `search`, whether the menu has a search box; `searchText`, `emptyText`, `closeText` and `backText` |
| `sidebar` | `variant`, which is `default` or `floating` |
| `signaturePad` | `typing`, `format`, `colors`, `pen`, `font`, `guide`, `ratio`, and `labels` for the words |
| `slideConfirm` | `severity`, `size`, and `labels` for the words |
| `slider` | `showValue` |
| `starfield` | `speed`, `parallax`, `opacity`, `fade`, `scrim` |
| `starSwarm` | `count`, `size`, `opacity`, `glow`, `speed`, `reach`, `pull`, `strength`, `collide`, `fade`, `scrim` |
| `statusBadge` | `scheme`, `size` |
| `stepPlayer` | `variant`, `duration`, `autoplay`, `loop`, `pauseOnHover`, `controls`, `arrows`, `showCount`, `max`, `size`, and `labels` for the words |
| `stripes` | `gap`, `direction`, `dashed`, `opacity`, `width`, `fade`, `scrim` |
| `table` | `selectionBar`, bulk actions in a floating bar instead of the strip; `filterChips`, filters as chips beside the search |
| `tabs` | `variant` |
| `textarea` | `rows`, `toolbarHint` |
| `themeToggle` | `reveal`, which is `circle`, `slide`, `fade` or `none` |
| `toast` | `position`, `expand`, `visibleToasts`, `duration`, `closeButton` |
| `tooltip` | `side`, `delay` |
| `tour` | `spotlight`, which is `dim` or `none`. `progress`, which is `text`, `dots` or `bar`. `width` and `centerWidth`, the card beside an element and in the middle. `blur`, `true` or pixels |
| `videoPlayer` | `nextDelay`, `autoplay`, `muted`, `loop`, `preload`, `speeds`, `rememberSpeed`, `step`, `hideAfter`, `ratio`, `crossorigin`, and `labels` for the words |
| `wizard` | `clickable`, so done steps in XWizardSteps go back to them |

## App, region and backdrop

| Setting | What it does | Default |
| --- | --- | --- |
| `app.name` | Shown by XAppLogo when there is no logo file | `Your app` |
| `app.logo` | Files for light and dark mode | |
| `app.linkComponent` | What links inside the app use. Set for you when the project has Inertia or Vue Router | `a` |
| `region.country` | Where phone inputs start, and the first country in lists | `US` |
| `region.currency` | For amounts and money inputs | `USD` |
| `backdrop.blur` | Blurs the page behind dialogs, drawers and other panels. With `false` it is only darkened | `true` |

## Motion

`motion` sets how much the components move, for the whole app at once:

| Value | What it feels like |
| --- | --- |
| `subtle` | Short, calm timings and a small spring. Made for dashboards and business apps. The default |
| `full` | Livelier springs and longer moves, such as a dialog that bounces a little as it opens |
| `none` | Only short fades, so a change is still seen. Nothing slides, springs or rolls |

```ts
export const xConfig = defineXConfig({
    motion: 'full',
});
```

It changes every moving part: the press of a button, the highlight that glides between tabs, digits that roll, panels that open, and the effects such as XReveal. When a visitor asks their device for reduced motion, every component behaves as `none`, whatever the project chose.

### One part of a page

Any element can take its own setting with `data-motion`, and everything inside it follows:

```html
<section data-motion="none">
    <XTabs v-model="tab" :items="tabs" label="Report" />
</section>
```

Panels that open over the page, such as dialogs, menus and tooltips, follow the setting of the page.

### Timings in CSS

The setting becomes CSS properties on the page, which the components read in place of fixed numbers:

| Property | Used for | `subtle` | `full` |
| --- | --- | --- | --- |
| `--x-motion-duration-fast` | Hover and the press of a button | `120ms` | `160ms` |
| `--x-motion-duration` | A change of state, such as a panel opening | `200ms` | `300ms` |
| `--x-motion-duration-slow` | Bigger moves, such as the theme reveal | `450ms` | `700ms` |
| `--x-motion-fade` | Fades, which stay with `none` too | `150ms` | `180ms` |
| `--x-motion-ease` | The curve of a plain move | | |
| `--x-motion-spring`, `--x-motion-spring-duration` | Springs, such as a switch or the glide of a highlight | `500ms` | `700ms` |
| `--x-motion-press` | How small a pressed button gets | `0.97` | `0.94` |
| `--x-motion-scale` | Multiplies every duration. `2` is half speed | `1` | `1` |

To tune one, set it in `theme.css` and every component that uses it follows. Write `:root:root` for `subtle`, and `:root:root[data-motion='full']` for `full`. Keep `var(--x-motion-scale, 1)` in it, so the scale still works:

```css
:root:root {
    --x-motion-spring-duration: calc(600ms * var(--x-motion-scale, 1));
}
```

Your own CSS can use them too, so it moves the same way as the components. Tailwind has `ease-motion` and `ease-spring` for the curves:

```html
<div class="transition-transform duration-(--x-motion-duration) ease-motion">…</div>
```

### Server-rendered pages

The components put the setting on `<html>` when they load. On a page rendered by a server, such as Laravel or Nuxt, write it there yourself so it applies before the scripts run:

```html
<html lang="en" data-motion="subtle">
```

Colours, font, corners and sizes are in `theme.css`. See [Themes](/docs/themes).
