---
name: {{skill}}
description: Build or change any UI in this project with the DunarcUI components (XButton, XInput and the rest) and its flat design rules. Use for every Vue page, component, form, layout or styling task.
---

# DunarcUI

Components live in `{{components}}`, one folder each. The project owns this code.

## Before writing UI

1. In a new project, set `app` and `region` in `{{components}}/config.ts`. Otherwise it shows "Your app" and dollars.
2. Look in `{{components}}` for what is installed.
3. Read the guide beside each component you will use: `{{components}}/<name>/<name>.md`.
4. If you need something that is not there, run `{{cli}} list`. If it is listed, run `{{cli}} add <name>`. This also installs the packages it needs.
5. If the library does not have it, build it in the project. See "Building a new component".
6. If the DunarcUI MCP server is connected, use its tools to find components, read guides and look up icons. Its `get_patterns` tool shows how components fit together, such as text over a background.

```ts
import { XButton } from '@/components/x/button';
```

## Design rules

- **Flat.** No shadows on cards, buttons, inputs or dialogs. Only menus and other floating panels use one: `shadow-menu`.
- **Tokens only.** Use `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary` and the status colours. Never write a hex value or a Tailwind palette colour such as `bg-blue-500`.
- **Coloured text** uses the readable version: `text-primary-ink`, `text-success-ink`, `text-warning-ink`, `text-destructive-ink` or `text-info-ink`. `bg-primary` always pairs with `text-primary-foreground`.
- **Sizes follow the theme.** Use `h-control`, `h-control-sm`, `px-control-x`, `size-control-icon` for an icon inside a control, `rounded-lg` and `rounded-card`. Never hard-code a control height such as `h-12`.
- **Brand changes** go in `{{theme}}`, never in a component. The app name, logo, country, currency and backdrop blur are in `{{components}}/config.ts`. So are default props for a whole project, such as `components: { drawer: { floating: false } }`. `{{components}}/lib/define-config.ts` lists them all.
- **Text over a background is readable.** Content on `XDotGrid`, `XStarfield` or any other background sits on a clean area: turn on `scrim`, give an outline button over it `bg-card`, and look at a screenshot before calling it done. Dots between the letters of a paragraph are a bug even when the code is right. If the DunarcUI MCP server is connected, `get_patterns` has the example.
- **Mobile first.** Every screen works at 360px wide, then grows with `sm:`, `md:` and `lg:`.
- **Motion** follows `motion` in `{{components}}/config.ts`: `subtle`, `full` or `none`. For your own transitions, use its properties instead of fixed numbers, such as `duration-(--x-motion-duration) ease-motion` or `ease-spring duration-(--x-motion-spring-duration)`, so they turn down with the setting and with reduced motion. Effects such as `reveal`, `shine-border` or `confetti`, and backgrounds such as `dot-grid` or `starfield`, are opt-in: add them only where the user asks for them, never across a whole app.
- **Dark mode** comes from the tokens. If you need a `dark:` class, you are probably missing a token.
- **Icons** are from `@dunarc/icons`, the project's own pack, for example `import { Bell } from '@dunarc/icons'` and `<Bell class="size-5" />`. Leave the colour alone so it follows the text colour. The stroke width is 1.5; if `icons.strokeWidth` in `{{components}}/config.ts` sets another width, pass the same value with `:stroke-width` so page icons match the components. If config.ts has `icons: { set: lucide }`, the project uses Lucide instead: import page icons from `@lucide/vue` then. Inside components, never import an icon directly: use `<XIcon name="close" />` from `{{components}}/lib/XIcon.vue`, which follows the icon map in config.ts.

## Using components

- Use an `X*` component wherever one exists. No raw `<button>`, `<input>` or `<select>` in pages.
- Never use `window.alert`, `window.confirm` or `window.prompt`. Use `useXConfirm` before anything that cannot be undone, `useXConfirmPopup` for a small question beside a button, and `useXToast` for the result of an action.
- Every form uses `useXForm` from `form`, with a Zod schema, and has matching rules on the server.
- Links are `XLink`. It uses the project's router, and plain links for other sites.
- In an Astro project, build interactive pages in one Vue file and show it with `client:load`. Put `XToaster`, `XConfirmHost` and `XNotificationAlerts` in the layout with `client:load` too.
- Pages with data handle four states: loading, empty, error and filled.
- Change one instance with props first, then `class`. For a project-wide change, edit the component or wrap it.

| Need | Use |
| --- | --- |
| The frame of a dashboard, with menu and header | `sidebar` |
| A list with search, filters, sorting or pages | `table` |
| What happened on a record, such as changes and comments, newest first | `activity-feed` with `items`. Comments are saved with mentions as `@[Name](id)` |
| Writing a comment, with @ to mention people and optional files | `comment-box` with `v-model`, `people` and `@submit`. Notify the ids in `mentions` on the server |
| Filters above a list that say what they hold, changed in place, with a menu to add more | `filter-chips` with `v-model` and `filters`. In a table, give XTable `filter-chips` |
| Plans and prices, a monthly or yearly switch, and a table comparing plans | `pricing`: `XPlanPeriod`, `XPlanCards` with `current` and `seats` on a billing page, `XPlanCompare`. Prices are minor units per payment |
| Discard and Save for a form with unsaved changes, with ⌘S and a warning before leaving | `save-bar`, last in the form, with `:dirty="form.isDirty"` and `:saving="form.processing"` |
| Settings in a large dialog with a side menu, one section at a time | `settings-dialog`: `XSettingsDialog` with `v-model:section` kept in the address, a slot per section `id`, `XSettingsSection` for each part, and an inline `XSaveBar` in the `footer` slot with `:dirty` and `@blocked="bar.nudge()"` |
| Actions for several selected items at once, in a bar that floats at the bottom | `selection-bar`. In a table, give XTable `selection-bar` and use `XSelectionBarAction` in `bulk-actions` |
| A short, fixed list | `simple-table` |
| Headline numbers | `kpi-tile`, `kpi-period-tile` |
| Change over time, comparison, share of a total | `chart` |
| Form state, validation and sending | `form` |
| A short form or question | `dialog` |
| A longer form, or details beside a list | `drawer`, which opens from the side |
| Choices or a short form on phones | `bottom-sheet` |
| Space, columns and page width | `spacer`, `grid-container`, `max-width-container` |
| Joined buttons, a split button, or a field with a button | `button-group` |
| Actions on right click, with the items of `dropdown-menu` | `context-menu` |
| Text in a fixed format, such as a card or plate number | `mask-input` |
| Suggestions while typing, where any text is allowed | `autocomplete`. Use `combobox` or `select` when the value must be one of the options |
| Signing up or changing a password, with its rules | `password`, never a plain `input` of type password |
| A bell, a list of what happened and live alerts | `notifications`, with `XNotificationAlerts` once in the layout |
| An assistant chat, with answers, reasoning, tools and sources | `ai-chat`. It takes the AI SDK's `useChat` messages as they are, and Laravel AI streams with `usingVercelDataProtocol()` |
| One part of a chat, such as only the prompt box or the reasoning | The element on its own: `chat-prompt`, `chat-message`, `chat-response`, `chat-reasoning`, `chat-tool`, `chat-confirmation`, `chat-question`, `chat-sources`, `chat-actions`, `chat-suggestions`, `chat-plan`, `chat-attachments`, `chat-artifact`, `chat-history`, `chat-versions` or `chat-conversation`. `ai-chat` adds them all |
| Rewriting a text field with AI, then keeping or undoing it | `ai-writer` |
| A short AI summary on a dashboard | `ai-summary`, kept in a cache and sent as a deferred prop |
| Speaking instead of typing | `voice-input` |
| Drawing on a screenshot or photo before sending it | `image-markup`. The chat prompt already opens pictures with it |
| What a command prints while it runs, such as a deploy, a backup or tests | `terminal`, with Laravel's `response()->stream` and `useStream`. For commands people copy, `code-block` with `terminal` |
| What an assistant makes, such as a page, a document or code, beside the chat | `chat-artifact`. `useChatArtifacts(messages, 'toolName')` finds it in the AI SDK's messages |
| The list of earlier chats | `chat-history` |
| Going back to an earlier answer or question, or choosing between two answers | `chat-versions` |
| An assistant that asks the person something before it goes on | `chat-question`, or `question: true` on the tool in `chat-message` |
| Signing a contract, a form or a delivery | `signature-pad`. It gives a picture to save, and takes `readonly` to show it later |
| Confirming a payment or a delete by sliding, mostly on phones | `slide-confirm`. For a plain question, `confirm` |
| Several steps in order | `wizard` |
| Photos, features or stories that move on by themselves | `step-player` |
| Playing a video: a file, YouTube or Vimeo | `video-player`, never a plain `<video controls>`. Its `XVideoChapters` and `XVideoTranscript` follow the same `v-model:time` |
| Playing sound: an episode, a recording or a voice note in a chat | `audio-player`. Save `readPeaks(file)` with the upload, and pass it as `peaks` |
| Lessons, episodes or chapters beside a player | `playlist` |
| Before and after, in one picture | `image-compare` |
| Picking any emoji, for a message, an email or an icon | `emoji-picker`. `insertEmoji` puts it at the cursor |
| Emoji under a message, a comment or a post, or one like button | `emoji-reactions` |
| A friendly character on a sign-in page or a landing page | `eye-tracker`. It watches the form by itself |
| Links in a side menu, as deep as needed | `nav-menu`. The `sidebar` already uses it |
| Folders and files, or rows inside other rows | `tree-view` |
| Cards that move between columns, such as tasks by status | `kanban`. Save the move in its `move` event |
| Every file the app keeps, with uploads, details and cropping | `media-library`. Its `XMediaChooser` opens the same library in a dialog for picking files |
| Showing people around a page step by step, or a tip beside one element | `tour`, with `XTourHint` for tips |
| A pattern or moving layer behind a section of a landing page | A background: `dot-grid`, `line-grid`, `stripes`, `pulse-grid`, `horizon-grid`, `hover-grid`, `flicker-grid`, `star-swarm`, `starfield` or `glyph-field`. Put it inside a `relative isolate overflow-hidden` section, and keep text on top readable |
| A few words on hover | `v-tooltip` from `tooltip`, never `title` |
| Amounts, dates and statuses | `money`, `date-time`, `status-badge` |

## Building a new component

Build it in the project, outside `{{components}}`. Do not add it to the shared library. When it would be useful in other projects, tell the user and let them decide.

- Name it `X{Name}.vue`, with `<script setup lang="ts">` before `<template>`.
- Build behaviour such as focus, keyboard and ARIA on a `reka-ui` primitive when one exists.
- Compose existing `X*` components. Form controls go inside `XField`.
- Accept a `class` prop and merge it last: `cn('x-name ...', props.class)`, with `cn` from `@/components/x/lib/utils`.
- Use `defineModel` for `v-model`, and `cva` when there are several variants.
- Reuse prop names: `severity`, `scheme`, `size`, `loading`, `disabled`, `label`, `hint`, `error`.

It is done when it works by keyboard, in light and dark, at 360px wide, and has an accessible name.

## Updating

`{{cli}} update` brings every component up to date and keeps the project's edits. When it reports files it could not merge:

1. Run `{{cli}} diff <name>` to see what the library changed.
2. Put those changes into the project's file by hand, and keep the project's own edits.
3. Run `{{cli}} update <name> --merged` so it is not reported again.

Never use `--overwrite` without asking the user. It discards their edits.
