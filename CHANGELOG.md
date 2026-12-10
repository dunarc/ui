# Changelog

What changed in each version. To get the latest components and keep your edits, run `npx dunarc@latest update`.

## Unreleased

DunarcUI has its own icons now.

### New

- **@dunarc/icons.** 1,050 free icons for Vue, in line and duotone, drawn on one 24 pixel grid. Each one takes `size`, `stroke-width`, `color` and `duotone`, and comes as a plain SVG file too. Browse them at [ui.dunarc.com/icons](https://ui.dunarc.com/icons), where you can search, change the style and copy the import or the SVG.
- **Icons in config.ts.** `icons.style: 'duotone'` fills the bigger icons in alerts, toasts, empty states and file tiles. `icons.strokeWidth` sets the stroke of every icon in the components, and any meaning, such as `close` or `success`, can draw another icon.
- **Lucide icons.** `npx dunarc add icons-lucide` adds a map that puts Lucide icons inside every component, if you prefer them.

### Changed

- Components draw `@dunarc/icons` in place of Lucide. `npx dunarc@latest update` installs the package and moves the components over. Lucide icons on your own pages keep working, and you can pass them to any component that takes an icon.

## 0.2.0

21 new components, and richer versions of several old ones.

### New

- **Notifications.** A bell, a list and live alerts with sound, in several looks. It reads Laravel notifications.
- **AI.** AI writer (improve, shorten or translate a text field, then keep or undo), AI summary, and voice input with a live waveform.
- **AI elements.** Twelve parts for building an assistant chat, such as the conversation, messages, reasoning, tools, sources and the prompt box, plus AI chat, which puts them all together. Messages take the AI SDK's shape, and the guides show Laravel AI on the server.
- **Image markup.** Draw on a picture before it is sent, with a pen, arrows, boxes, circles and notes. The chat prompt uses it.
- **Autocomplete.** Suggestions while typing, with free text, chips and inline completion.
- **Password.** Requirements, strength and a generator. It reads Laravel's password rules.
- **Terminal.** What a command is doing, live: coloured output, steps, exit codes and a command line.

### Changed

- **Input** has sizes, text before or after the value, a clear button, a character count, a loading spinner, a read-only lock and an "(optional)" label. Field has `optional` and a `message-aside` slot.
- **Avatar field** has six looks: row, centered, drop zone, logo, cover photo and presets. It also shows upload progress, a saved tick and an error ring.
- **Button** shrinks a little when pressed, and has a success state: `:success="form.recentlySuccessful"` turns it green with a tick and keeps its width.
- **Person preview** takes extra `details`, an `actions` slot, a `card` slot for your own card, and `loading` with `@open` for fetching details when the card opens.
- **Dialog** passes on `@close-auto-focus`, and **Hover card** has `v-model:open` and a `hint`.

### Fixed

- **A loading button keeps keyboard focus.** It used to be disabled while loading, so focus jumped to the top of the page. It now ignores clicks and won't send its form twice, but focus stays put.
- **Hover cards work by keyboard.** Down arrow moves focus into the card, Tab moves through it and on through the page, and Escape goes back. Before, links and buttons in a card couldn't be reached without a mouse.

## 0.1.1

### Fixed

- **Keyboard focus is now visible.** Buttons, links, tabs, calendar days and other small parts now show a ring when you reach them with the keyboard. Code and tables that scroll show it around the whole card. In 0.1.0 they showed nothing.
- The remove button on the chips of a multiple select is easier to tap.

## 0.1.0

The first release: 82 components, new projects for Laravel, Vite, Nuxt and Astro, one theme file, updates that keep your edits, and a skill for AI tools.
