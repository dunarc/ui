# Contributing

Thank you for helping to make DunarcUI better. This guide shows how to run the project, make a change and send it.

Before you start, search the [issues](https://github.com/dunarc/ui/issues) and [pull requests](https://github.com/dunarc/ui/pulls) to see if someone is already working on the same thing. For a new component or a big change, open an issue first, so we can agree on it before you write code.

## Set up the project

You need Node.js 20.19 or newer, and npm. Fork the repository, then:

```bash
git clone https://github.com/your-username/ui.git
cd ui
npm install
npm run dev
```

The website opens at `http://localhost:5173`. Every component is also on one page, at `/preview.html`.

## How it is organized

| Folder | Contents |
| --- | --- |
| `registry/x` | The components, each with its own guide |
| `registry/registry.json` | What each component contains and needs |
| `registry/css/base.css` | Design tokens |
| `registry/laravel` | PHP files that some components add to Laravel projects |
| `registry/templates` | The starters for Vite, Nuxt and Astro |
| `registry/ai` | The AI skill and guidelines that `init` adds |
| `packages/cli` | The `dunarc` command |
| `apps/docs` | The website |

## Change a component

A component lives in `registry/x/<name>`. When you change how it works, update its guide, `<name>.md`, in the same pull request. The website and AI tools both read it.

Please check that your change:

- works with the keyboard and a screen reader
- looks right in light and dark
- works on a phone, from 320 pixels wide
- uses the design tokens, not fixed colors

## Add a component

1. Create `registry/x/<name>` with the component, an `index.ts` and a `<name>.md` guide.
2. List it in `registry/registry.json` with its files and what it needs.
3. Add a live example for the website, in `apps/docs/src/components/demos/<name>.vue`.

The tests fail if a file or import is missing from `registry.json`, or if the example has accessibility errors.

## Code style

Code is indented with four spaces, and YAML with two. Most editors read this from `.editorconfig`. ESLint checks the rest, such as single quotes and semicolons, and fixes most of it for you:

```bash
npm run lint:fix
```

Please don't format files with Prettier. It breaks up long lines, and everyone who runs `npx dunarc update` would see those changes in their project.

PHP files follow the standard rules of [Laravel Pint](https://laravel.com/docs/pint), because new Laravel projects check for them.

No tool can check these, so we look for them in review:

- **Names** say what something is, in full words. Components start with `X`, such as `XDatePicker`. Functions start with a verb or read like a question, such as `formatMoney` or `isOpen`.
- **Comments** are short and explain why, not what. Most code needs none.
- **Colors, borders and corners** come from the design tokens, such as `bg-card` and `border-border`.
- **Classes** that people pass in go last in `cn()`, so they can change the look of any component.

```vue
<div :class="cn('rounded-card border border-border bg-card p-4', props.class)">
```

## Try the command in a project

Build it, then run it from any project:

```bash
npm run build
cd ../my-project
node ../ui/packages/cli/dist/index.js init
node ../ui/packages/cli/dist/index.js add button
```

## Send a pull request

Run all checks first. They cover code style, types, tests and the build:

```bash
npm run check
```

GitHub runs the same checks on your pull request, with two more. They start once a maintainer approves the run. You can also run them yourself:

```bash
npx playwright install chromium webkit

# Opens every page in a real browser, and tries the keyboard and a small phone
npm run test:browser

# Creates a new project with every component: laravel, vite, nuxt or astro
npm run test:template nuxt
```

Keep each pull request to one change, and add a test when you fix a bug. Write commit messages that say what changed in plain words, such as "Fix the drawer closing while a menu is open". For visual changes, include screenshots in light and dark.

By contributing, you agree that your work is shared under the [MIT license](LICENSE).
