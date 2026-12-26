<p>
<a href="https://ui.dunarc.com">
<picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/banner-dark.webp">
    <img src=".github/images/banner-light.webp" alt="DunarcUI. Vue components you own. Free, accessible components for Laravel, Vite, Nuxt and Astro." width="100%">
</picture>
</a>
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/dunarc"><img src="https://img.shields.io/npm/v/dunarc?style=flat-square&color=dc2626&label=npm" alt="npm version"></a>
    <a href="LICENSE"><img src="https://img.shields.io/npm/l/dunarc?style=flat-square&color=404040" alt="MIT license"></a>
    <img src="https://img.shields.io/badge/Vue-3-404040?style=flat-square" alt="Vue 3">
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-404040?style=flat-square" alt="Tailwind CSS 4">
</p>

<p align="center">
    <a href="https://ui.dunarc.com/docs"><b>Docs</b></a> ·
    <a href="https://ui.dunarc.com/components"><b>Components</b></a> ·
    <a href="https://ui.dunarc.com/create"><b>Create your design</b></a>
</p>

DunarcUI is a set of Vue components for dashboards, client portals and online shops. The command copies them into your project, so the code is yours to read and change. They are built on [Reka UI](https://reka-ui.com) and [Tailwind CSS](https://tailwindcss.com).

## Get started

Start a new Laravel, Vite, Nuxt or Astro project with everything set up:

```bash
npx dunarc create my-app
```

Or add DunarcUI to a Vue 3 project that already uses Tailwind CSS 4:

```bash
npx dunarc init
npx dunarc add button table drawer
```

Then use a component:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <XButton>Save changes</XButton>
</template>
```

The [docs](https://ui.dunarc.com/docs) have a guide for each framework.

## Why DunarcUI

- **The code is yours.** You add only the components you need, and they live in your project.
- **Updates keep your edits.** `npx dunarc update` merges new versions into the files you changed.
- **One file sets the brand.** Colors, fonts, corners and sizes all come from your theme.
- **Every state is designed.** Hover, focus, loading, empty, error and disabled, in light and dark.
- **Made for keyboards and phones.** Components work without a mouse and on small screens.
- **Your AI tool knows it.** `init` adds a skill for Claude Code, Codex, Cursor, GitHub Copilot and others.
- **Laravel is included.** Forms work with Inertia, and phone rules and status enums come as PHP files.

<picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/components-dark.webp">
    <img src=".github/images/components-light.webp" alt="A code field, plan picker, date range, chart, file upload and profile form made with DunarcUI" width="100%">
</picture>

## Make it your own

The same screen in six brands. Only the theme is different.

<img src=".github/images/themes.webp" alt="One dashboard in six themes, with different colors, fonts and corners" width="100%">

Design yours on the [Create page](https://ui.dunarc.com/create), see it on real components, then start a project with the code it gives you.

<a href="https://ui.dunarc.com/create">
<picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/create-dark.webp">
    <img src=".github/images/create-light.webp" alt="The Create page, with the design settings on the left and a live preview on the right" width="100%">
</picture>
</a>

## Components

| Group | Components |
| --- | --- |
| **Form fields** | [Autocomplete](https://ui.dunarc.com/components/autocomplete), [Avatar field](https://ui.dunarc.com/components/avatar-field), [Button](https://ui.dunarc.com/components/button), [Button group](https://ui.dunarc.com/components/button-group), [Checkbox](https://ui.dunarc.com/components/checkbox), [Color picker](https://ui.dunarc.com/components/color-picker), [Combobox](https://ui.dunarc.com/components/combobox), [Countries](https://ui.dunarc.com/components/countries), [Country select](https://ui.dunarc.com/components/country-select), [Date picker](https://ui.dunarc.com/components/date-picker), [Emoji picker](https://ui.dunarc.com/components/emoji-picker), [Field](https://ui.dunarc.com/components/field), [File picker](https://ui.dunarc.com/components/file-picker), [Form](https://ui.dunarc.com/components/form), [Image markup](https://ui.dunarc.com/components/image-markup), [Input](https://ui.dunarc.com/components/input), [Mask input](https://ui.dunarc.com/components/mask-input), [Media picker](https://ui.dunarc.com/components/media-picker), [Money input](https://ui.dunarc.com/components/money-input), [Number field](https://ui.dunarc.com/components/number-field), [OTP input](https://ui.dunarc.com/components/otp-input), [Password](https://ui.dunarc.com/components/password), [Phone input](https://ui.dunarc.com/components/phone-input), [Radio cards](https://ui.dunarc.com/components/radio-cards), [Radio group](https://ui.dunarc.com/components/radio-group), [Select](https://ui.dunarc.com/components/select), [Select button](https://ui.dunarc.com/components/select-button), [Signature pad](https://ui.dunarc.com/components/signature-pad), [Slider](https://ui.dunarc.com/components/slider), [Switch](https://ui.dunarc.com/components/switch), [Textarea](https://ui.dunarc.com/components/textarea), [User select](https://ui.dunarc.com/components/user-select), [Value stepper](https://ui.dunarc.com/components/value-stepper), [Voice input](https://ui.dunarc.com/components/voice-input) |
| **Data display** | [Accordion](https://ui.dunarc.com/components/accordion), [Address card](https://ui.dunarc.com/components/address-card), [Asset gallery](https://ui.dunarc.com/components/asset-gallery), [Audio player](https://ui.dunarc.com/components/audio-player), [Avatar](https://ui.dunarc.com/components/avatar), [Card](https://ui.dunarc.com/components/card), [Chart](https://ui.dunarc.com/components/chart), [Date time](https://ui.dunarc.com/components/date-time), [Image compare](https://ui.dunarc.com/components/image-compare), [Kbd](https://ui.dunarc.com/components/kbd), [KPI period tile](https://ui.dunarc.com/components/kpi-period-tile), [KPI tile](https://ui.dunarc.com/components/kpi-tile), [Money](https://ui.dunarc.com/components/money), [Person preview](https://ui.dunarc.com/components/person-preview), [Playlist](https://ui.dunarc.com/components/playlist), [Simple table](https://ui.dunarc.com/components/simple-table), [Table](https://ui.dunarc.com/components/table), [Terminal](https://ui.dunarc.com/components/terminal), [Video player](https://ui.dunarc.com/components/video-player) |
| **Feedback and status** | [Alert](https://ui.dunarc.com/components/alert), [Badge](https://ui.dunarc.com/components/badge), [Chip](https://ui.dunarc.com/components/chip), [Confirm popup](https://ui.dunarc.com/components/confirm-popup), [Confirm](https://ui.dunarc.com/components/confirm), [Emoji reactions](https://ui.dunarc.com/components/emoji-reactions), [Empty overlay](https://ui.dunarc.com/components/empty-overlay), [Empty state](https://ui.dunarc.com/components/empty-state), [Gauge](https://ui.dunarc.com/components/gauge), [Loaders](https://ui.dunarc.com/components/loaders), [Notifications](https://ui.dunarc.com/components/notifications), [Progress](https://ui.dunarc.com/components/progress), [Skeleton](https://ui.dunarc.com/components/skeleton), [Slide confirm](https://ui.dunarc.com/components/slide-confirm), [Status badge](https://ui.dunarc.com/components/status-badge), [Toast](https://ui.dunarc.com/components/toast) |
| **AI** | [AI summary](https://ui.dunarc.com/components/ai-summary), [AI writer](https://ui.dunarc.com/components/ai-writer) |
| **AI elements** | [AI chat](https://ui.dunarc.com/components/ai-chat), [Chat actions](https://ui.dunarc.com/components/chat-actions), [Chat artifact](https://ui.dunarc.com/components/chat-artifact), [Chat attachments](https://ui.dunarc.com/components/chat-attachments), [Chat confirmation](https://ui.dunarc.com/components/chat-confirmation), [Chat conversation](https://ui.dunarc.com/components/chat-conversation), [Chat history](https://ui.dunarc.com/components/chat-history), [Chat message](https://ui.dunarc.com/components/chat-message), [Chat plan](https://ui.dunarc.com/components/chat-plan), [Chat prompt](https://ui.dunarc.com/components/chat-prompt), [Chat question](https://ui.dunarc.com/components/chat-question), [Chat reasoning](https://ui.dunarc.com/components/chat-reasoning), [Chat response](https://ui.dunarc.com/components/chat-response), [Chat sources](https://ui.dunarc.com/components/chat-sources), [Chat suggestions](https://ui.dunarc.com/components/chat-suggestions), [Chat tool](https://ui.dunarc.com/components/chat-tool), [Chat versions](https://ui.dunarc.com/components/chat-versions) |
| **Overlays** | [Bottom sheet](https://ui.dunarc.com/components/bottom-sheet), [Command](https://ui.dunarc.com/components/command), [Context menu](https://ui.dunarc.com/components/context-menu), [Dialog](https://ui.dunarc.com/components/dialog), [Drawer](https://ui.dunarc.com/components/drawer), [Dropdown menu](https://ui.dunarc.com/components/dropdown-menu), [Hover card](https://ui.dunarc.com/components/hover-card), [Popover](https://ui.dunarc.com/components/popover), [Tooltip](https://ui.dunarc.com/components/tooltip) |
| **Navigation** | [Breadcrumb](https://ui.dunarc.com/components/breadcrumb), [Link](https://ui.dunarc.com/components/link), [Page back](https://ui.dunarc.com/components/page-back), [Pagination](https://ui.dunarc.com/components/pagination), [Sheet nav](https://ui.dunarc.com/components/sheet-nav), [Sidebar](https://ui.dunarc.com/components/sidebar), [Step player](https://ui.dunarc.com/components/step-player), [Tabs](https://ui.dunarc.com/components/tabs), [Theme toggle](https://ui.dunarc.com/components/theme-toggle), [Wizard](https://ui.dunarc.com/components/wizard) |
| **Layout and type** | [App logo](https://ui.dunarc.com/components/app-logo), [Code block](https://ui.dunarc.com/components/code-block), [Grid container](https://ui.dunarc.com/components/grid-container), [Max width container](https://ui.dunarc.com/components/max-width-container), [Media query](https://ui.dunarc.com/components/media-query), [Scroll area](https://ui.dunarc.com/components/scroll-area), [Separator](https://ui.dunarc.com/components/separator), [Spacer](https://ui.dunarc.com/components/spacer), [Typography](https://ui.dunarc.com/components/typography) |

## Commands

| Command | What it does |
| --- | --- |
| `npx dunarc create my-app` | Starts a new project with everything set up |
| `npx dunarc init` | Adds the theme, project defaults and AI skill to a project |
| `npx dunarc add button input` | Adds these components and what they need |
| `npx dunarc list` | Shows every component |
| `npx dunarc update` | Gets the latest version of your components and keeps your edits |
| `npx dunarc diff` | Shows library changes that your edited files do not have yet |

## Contributing

Bug reports, ideas and pull requests are welcome. Please read the [contributing guide](CONTRIBUTING.md) first.

To report a security problem, follow the [security policy](SECURITY.md).

## License

DunarcUI is free for personal, company and client projects, under the [MIT license](LICENSE). Made by Dunarc Global Limited.
