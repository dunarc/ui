# Changelog

What changed in each version. To get the latest components and keep your edits, run `npx dunarc@latest update`.

## Unreleased

### Fixed

- The four figures on the SaaS starter kit's overview sit in one row or in two rows of two. On screens around 1100 to 1300 pixels wide, the last one was alone on a row.

## 0.6.0

A starter kit that makes a whole SaaS app, your code in your indentation, and a code style your AI tool follows.

### New

- **SaaS starter kit.** `npx dunarc@latest create my-app --kit saas` makes a working Laravel and Vue app, with sign-in, two-factor codes, projects, settings, notifications and a history of what changed. Every screen works on phones and in dark mode, and the app comes with its own tests. See [Starter kits](https://ui.dunarc.com/starter-kits).
- **Choose what the kit's app has.** `--with` adds teams with roles and invites, Google and GitHub sign-in, webhooks handled on the queue, and an admin for you, the owner. `--billing` adds plans, checkout and invoices with Stripe or Paddle, and `--auth-layout` picks one of four sign-in pages. `--dashboard-layout` picks the look after sign-in, a side menu or a floating one with its own overview. The app only gets the code for what you picked, and `--with none` leaves out every extra.
- **Sample data for the kit.** `--demo` fills the app with sample projects, and one command takes them out again.
- **A map of the kit's code.** Each app has a file that says where everything is and which files to change for common tasks, for you and your coding agent.
- **Docs for the kit.** Eight pages on [the SaaS starter kit](https://ui.dunarc.com/starter-kits/saas/docs) cover projects, sign-in, teams, payments, webhooks, the owner admin and going live.
- **Indentation.** `create` asks for 4 spaces, 2 spaces or tabs, or takes `--indent`. The components, the template and your settings all follow it, and updates still merge with your edits. `init` finds the indentation your project already uses. PHP keeps 4 spaces.
- **`npx dunarc indent`.** Re-indents a whole project later: the components, `.editorconfig`, your formatter's settings and, with Prettier or Vite+, your own files.
- **Code style skills.** `create` and `init` write `.agents/skills/coding-style`, so your AI tool writes code the way your project does, and a Laravel project also gets `.agents/skills/laravel-style` for controllers, Actions, Form Requests, enums, models and commands. Each skill keeps one rule file for each kind of code and says which to read for the task. `create` asks whether new models use auto-incrementing IDs or UUIDv7. The skills are written once and then belong to you. See [Code style](https://ui.dunarc.com/docs/skills#code-style).
- New Laravel projects get Pint rules that match the code style, such as imports sorted by length.
- **Kanban.** Added Kanban, which shows cards in columns that people drag between, or move with the keyboard while hearing where each card lands. Columns can have a colour, a limit and a plus button, and `canMove` can refuse a move.
- **Selection bar.** Added Selection bar, a dark bar that floats at the bottom while items are selected, with actions, menus, "Select all" and a count that screen readers hear. XTable can show its bulk actions in it with `selection-bar`, for one table or for all of them in `config.ts`.
- **Save bar.** Added Save bar, which floats under a form while it has unsaved changes, with Discard and Save. It says what changed, saves on ⌘S, waits while a field has an error, says "Changes saved" for a moment, and the browser asks before the page closes. `nudge()` shakes it when someone tries to leave, and `inline` makes it a plain footer row.
- `useXForm` without Inertia now has `isDirty`, and after a save the server took, what was sent becomes the new start, as with Inertia.
- **Filter chips.** Added Filter chips, which show each filter as a chip that says what it holds, such as "Status is any of On track, At risk". Pressing the value opens a list to change it, with a search box for long lists, and date filters have ranges and a calendar. Filter adds another. XTable takes the same filters, and `filter-chips` shows them as chips in place of the Filters panel.
- **Comment box and activity feed.** Added Comment box, where typing @ lists people to mention, with ⌘Enter to post and files when you want them. Mentions are saved as `@[Name](id)`, and the ids come with the comment so the server can notify each person. Added Activity feed, a timeline of changes and comments with times that move on by themselves, icons for things the app did, and buttons under comments. Its `list` variant suits a card on a dashboard. Two icon names are new, `mention` and `attachFile`.
- **Pricing.** Added plan cards, a Monthly and Yearly switch that says how much yearly saves, and a table that compares plans. On a billing page the cards outline the current plan, work out totals for the seats, and name each button by what it does, such as "Upgrade to Business" or "Switch to monthly". Prices are in minor units, as payment providers store them.
- **Settings dialog.** Added Settings dialog, a large dialog with a side menu in groups, a search that finds sections by keyword, and one section at a time, each with its own address. Its footer takes an inline Save bar: while there are changes, the dialog stays open on that section and nudges the bar. On phones it fills the screen, with the menu first and a back button on each section.
- **Chat question.** Added Chat question, for an assistant that asks before it goes on. People pick one answer or several, type their own or skip, and several questions come one after the other. In a chat, set `question: true` on the tool and XChatMessage asks, then `@answer` gives you the tool's result.
- **Signature pad.** Added Signature pad, where the ink thins as the pen speeds up. People can undo a stroke, clear, pick black or blue, or type their name in place of drawing. It saves a PNG or SVG cut to the ink with a clear background, and `readonly` shows who signed and when.
- **Slide confirm.** Added Slide confirm, a handle to slide across before a payment or a delete. It waits while you send it, goes back when there is an error, and has two presses in place of the slide for the keyboard and people who can't drag.
- **Image compare.** Added Image compare, two pictures with a line to drag between them, for before and after. It also goes up and down, follows the mouse, or holds anything else, such as a screen in light and dark.
- **Emoji reactions.** Added Emoji reactions for messages, comments and posts. The picker grows the emoji under the pointer, a hover says who picked one, and the plus opens every emoji, or a list of your own. It can be a single like button too.
- **Emoji picker.** Added Emoji picker, with every emoji by kind, a search that knows more than the names, skin tones, and the ones used last. The device draws the emoji, so there is no package to install. It takes your own pictures too, such as a logo, and lies at the bottom of the screen on phones.
- **Step player.** Added Step player, which moves through steps by itself and shows how long is left: dots in a pill, bars as in stories, or a list of features. It waits while people look, and starts by itself only when you say so.
- **Eye tracker.** Added Eye tracker, a character whose eyes follow the pointer. On a sign-in page it reads along, shuts its eyes for the password, and peeks when the password is shown.
- **Video player.** Added Video player, with chapters on the line, captions, speed, quality, picture in picture and full screen. It offers to carry on from where someone stopped, and starts what comes next. It takes YouTube and Vimeo addresses too, and loads nothing from them until someone presses play. A list of chapters and the words to read along follow the video.
- **Audio player.** Added Audio player, with the real shape of the sound or a plain line. It is a card, a small one that opens on a press, a line in a list, a voice note in a chat, or a bar that keeps playing at the bottom of the screen.
- **Playlist.** Added Playlist, for lessons, episodes and chapters beside a player: what plays, what is done and what is locked.
- **Chat artifact.** Added Chat artifact, a panel beside the chat for a page, a document or code the assistant makes. It has a preview, the code and every version, marks new lines, follows the code as it is written, and offers to have a broken page fixed. Pages run in a sandboxed frame. `useChatArtifacts` finds everything in the AI SDK's messages.
- **Chat history.** Added Chat history, the list of earlier chats by day, with pins, a search that marks the words, renaming in place, and Undo after a delete. On small screens it slides in from the side.
- **Chat versions.** Added Chat versions. Trying again keeps the earlier answers and changing a question keeps the old one, with arrows to go back, even while a new answer is being written. `XChatChoice` shows two answers side by side to choose from.
- Tooltip takes `v-model:open`, to open it yourself.

### Changed

- Chat actions and Chat message take `retries`, a menu of ways to try again. Chat message also takes `editable`, `error`, and a slot for each tool, such as `#tool-writePage`.
- Code block takes `plain`, for only the lines, and code keeps its colours while it is being written.
- Drawer takes `bare`, for content of your own up to the edges.
- Pint now skips the PHP files that come with components, as other formatters already skip the components, so they keep updating.
- The Create page has an Indentation choice for new projects, and its AI prompt mentions the code style.
- The MCP server's project summary includes the indentation.
- The media library plays sound with the new Audio player.
- Sidebar has a `switcher` slot under the logo, such as for picking a team. It is told when the menu is collapsed, and it shows in the phone menu too.
- Radio options in dropdown and context menus can have a description, a picture and keys, such as a role with what it allows or a team with its logo.
- User select takes `multiple`, and shows each person as a chip with their picture. Select has a `chip` slot for drawing chips your own way.
- Input takes `status`, a short word at the end of the box with a tick or a warning, such as "Available" once an address is checked.
- Autocomplete takes `check` with `multiple`. A chip that fails it shows in red, and the field is marked as not valid until it is removed, which suits a box of email addresses.
- Sidebar has a `floating` variant, a rounded sidebar on a tinted page with a plain row for the page's title in place of the bar. Set it on one sidebar or for all of them in `config.ts`.
- Sidebar has a `banner` slot above the header, across the page, such as for a payment that failed.
- Drawer has an `icon` slot before its title, such as for a team's logo.
- KPI tile takes `bars`, small bars under the number such as its last 12 months.
- Line and bar charts take `selectable`: people pick a point with the mouse or the arrow keys, and its card stays open.
- Progress has `variant="blocks"`: one block for each unit of `max`, filled up to the value, such as seats in a plan.

### Fixed

- The short list of files in Media library writes its dates once it is in the browser. Pages drawn on the server gave a hydration warning when the reader's language wrote dates another way.

## 0.5.0

Coding agents can now look up the components while they work, through an MCP server.

### New

- **MCP server.** `npx dunarc@latest mcp init` sets it up for Claude Code, Cursor, VS Code or Codex, and `init` and `create` offer to do it. Your agent can then search the components, read their guides and examples, check what your project has installed and what you have changed, look up icons and settings, and check a page against the design rules. It reads the guides from your project, so it needs no network. See [MCP server](https://ui.dunarc.com/docs/mcp).
- **Adding from the agent.** With `mcp init --allow-add`, the agent can add components itself. Files you edited are never replaced.
- **Your changes, in the agent.** The agent can show what you changed in a component's files, and what the library has changed since.
- **Monorepos.** Open the repository's root, and the server finds your apps in the folders below.

### Changed

- The AI skill in each project now mentions the MCP server. Run `npx dunarc@latest update` to get it.
- The AI prompt on the Create page also asks your tool to set up the MCP server.

### Fixed

- In a monorepo, an app without its own lock file now installs packages with the workspace's package manager, not npm.

## 0.4.0

The components move now, and how much is one setting. Also new: Nav menu, Tree view, Media library, Tour and ten backgrounds for landing pages.

### New

- **Motion setting.** `motion: 'subtle'` in `config.ts` is the default. `'full'` adds springier bounces and larger movements, and `'none'` keeps only quick fades. Visitors who ask their device for reduced motion always get `'none'`. A `data-motion` attribute on any element changes one part of a page, and the timings are CSS properties such as `--x-motion-duration` that your own styles can use. See [Project settings](https://ui.dunarc.com/docs/settings#motion).
- **Built-in motion.** Buttons press in and spring back. Tabs, select buttons, menus, the command palette and the sidebar have a highlight that glides to the chosen or hovered item. Numbers in KPI tiles, money, gauges and number fields roll to their new value. Pictures in the asset gallery, media picker and chat attachments can zoom on hover with their new `zoom` prop. The thinking text in chat reasoning and the AI writer shimmers. Checkbox ticks draw in, and radio dots grow.
- **Theme reveal.** Switching the theme spreads the new colours in a circle from the toggle, slides them in from the left, or fades them in: `reveal="circle" | "slide" | "fade" | "none"`. Theme toggle also has a single-button look, `variant="button"`, and `revealTheme()` gives your own control the same effect.
- **Effects.** Fifteen new components in a new group: Number ticker, Shimmer text, Typing text, Spinning text, Highlighter, Image zoom, Shine border, Border beam, Beam, Glare, Tilt, Magnetic, Reveal, Click effect and Confetti. Each follows the motion setting. Shimmer text comes in three looks: a glint for work in progress, a shiny band for a "new" badge, and colours moving through a headline. Glare slides back when the pointer leaves, or plays once with `play-once`, and takes the text colour so it shows in light and dark mode. Confetti has `fireworks()`, `sideCannons()`, stars and emoji, as well as single bursts. Beam curves like a cable by default, or draws a straight line with `straight`. It sends a two-colour band of light along the line, can repeat with a pause, and takes offsets so two beams between the same pair can pass each other. Spinning text turns words in a ring around an icon or a button. Highlighter draws a mark by hand on a few words: a marker, underline, box, circle, bracket or strike. Image zoom, Tilt, Magnetic and Reveal install `motion-v`, Confetti installs `canvas-confetti` with its types, and Highlighter installs `rough-notation`. The other components need no new packages.
- **More choices in new projects.** The Create page and `npx dunarc create` now ask for the motion level, the icon style, the nav menu's lines and the theme toggle's reveal, and write them into `config.ts`. The preview shows each one, with a menu and a theme toggle among the cards. From the command line, use `--motion`, `--icon-style`, `--nav-indicator` and `--theme-reveal`. Preset codes keep all four, and older codes still open with the defaults.
- **Nav menu.** `npx dunarc add nav-menu` adds links whose children open below their parent, as deep as you need. A line, dots, curves, arrows or a hooked arrow tie each child to its parent, with a dark path from the top of the list to the current page, and `branches="current"` draws only that path. Parents above the current page open by themselves, the arrow keys move between rows, and a collapsed menu opens children to the side. Set the default look with `navMenu` in `config.ts`.
- **Tree view.** Added Tree view, which shows folders and files with lines for each level, icons picked from the file type, checkboxes that tick whole folders, and folders that load their rows when first opened.
- **Media library.** `npx dunarc add media-library` adds a page for every file your app keeps, in a list or a grid that fits as many tiles as the width allows or the number of columns you set for each screen size, with filters, search, bulk delete and an optional folder tree. Uploads show their progress on the tiles and in a dock, and dropping files anywhere on the window starts them. The details dialog previews pictures, GIFs, videos, audio with its waveform and PDFs page by page, edits the alt text, title, caption and description, says where a file is used before it is deleted, and can crop, rotate, flip and straighten a picture, with a way back to the original. The chooser opens the same library in a dialog for picking files, with an upload tab, and pictures from a URL or stock photos if you allow them. Give it your files and listen for events, or pass a `defineMediaLibrary` adapter that talks to your server. The guide has recipes for Laravel, Spatie Media Library and stock photos from Unsplash.
- **Tour.** `npx dunarc add tour` walks people through a page one element at a time. The page dims around the element and a card explains it, with an arrow that points at it, Back and Next, and the step count as text, dots or a bar. A step can wait for a click on the element itself, open a menu before it shows, carry on to another page with Vue Router, Inertia or Nuxt, and show a picture or a short looping video. Start it from anywhere with `useXTour().start('id')`, show it only once with `once`, and remember that in your database through the guide's Laravel recipe. Cards beside an element and in the middle of the screen each have a width you can change, for one step or the whole tour, and `blur` softens the dimmed page. Both can be set in `config.ts` too. On phones the card docks to the bottom of the screen. The arrow keys move between steps, Esc ends the tour, and screen readers hear each step. Hints are small pulsing dots beside an element that open a tip when pressed. The Tour page has a tour of its own.
- **Backgrounds.** Ten new components in a new group, for the sections of a landing page: Dot grid, Line grid, Stripes, Pulse grid, Horizon grid, Hover grid, Flicker grid, Star swarm, Starfield and Glyph field. Each one fills its section behind the content and never takes a click. They draw in the text colour, so they follow light and dark mode and a class such as `text-primary` changes them, and `fade` keeps them in the middle, away from the edges, or at the top or bottom. Hover grid, Star swarm, Starfield and Glyph field answer the pointer, even over the text on top. The moving ones follow the motion setting, show a still picture with `motion: 'none'`, and stop drawing while scrolled out of view. Every prop can be set for the whole app in `config.ts`. None of them need new packages.

### Changed

- Notification times and the Today and Yesterday headings are now worked out in the browser, from the visitor's own clock. A page rendered on the server, with Inertia SSR or Nuxt, no longer warns that it does not match near midnight or when the server is in another time zone.
- The AI skill in each project now points to Nav menu, Tree view, Media library, Tour and the backgrounds, and treats backgrounds as opt-in like effects. Run `npx dunarc@latest update` to get it.
- Dialogs, drawers, popovers, tooltips, accordions, switches and progress bars take their timings from the motion setting.
- The sidebar's links are now a nav menu, so they go more than one level deep and take `indicator` and `branches`. `XSidebarNav` still works, and `navigate` now passes the link that was clicked.
- Tabs can stand in a column beside their content, a tab can say why it is disabled with a tooltip, and the chosen tab scrolls into view in a long row. A tab's count is no longer faded, so it is easier to read.
- Wizard steps can show as numbered circles or down the side, an optional step can be skipped, and a step the server finds a problem in is marked in red.
- Breadcrumb items can carry an icon, or show only the icon with `iconOnly`. Deep paths fold the middle levels into a menu, set by `max`, and on phones the levels above the current page open from a menu instead of being hidden.
- Page back can show its text beside the arrow with `text`, and `variant="link"` draws it as a quiet link instead of a button.
- Pagination can offer a choice of rows per page, keeping the first row on screen when the size changes, and has a next and previous only mode for Laravel's `cursorPaginate()`. A new `change` event gives the page and size together.
- Date picker can show quick range presets beside the calendar, block days such as weekends and holidays, with an optional reason shown in a tooltip, and show two months side by side for a range. A picked range now reads as one band, rounded only at its two ends. The table's date filter now counts its ranges with the same code.
- Media picker opens the media library's chooser when you give it a `library`, keeps its pictures in `v-model:items`, and has a new `add` event for files picked from the library.

## 0.3.0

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
