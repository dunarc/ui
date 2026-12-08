# Dunarc UI

Flat, themeable Vue components you add to your project and own. Built on Reka UI and Tailwind 4.

```bash
npx dunarc create my-app        # a new Laravel, Vite, Nuxt or Astro project with everything set up
npx dunarc init                 # theme, project defaults and AI guidelines
npx dunarc add button input     # only these, plus what they need
npx dunarc list
npx dunarc update               # latest version of your components, keeping your edits
npx dunarc diff                 # library changes your edited files do not have yet
```

`update` replaces files you have not touched and merges its changes into the ones you edited. If both changed the same lines, your file stays as it is and is listed. `theme.css` and `config.ts` are never changed.

## Working on the library

```bash
npm install
npm run dev      # ui.dunarc.com, with every component on /preview.html
npm run check    # types, tests and build
```

| Folder | Contents |
| --- | --- |
| `registry/x` | Component source, with an AI guide beside each one |
| `registry/laravel` | PHP files that some components add to Laravel projects |
| `registry/registry.json` | What each component contains and needs |
| `registry/css/base.css` | Tokens |
| `registry/templates` | The starters `create` uses for Vite, Nuxt and Astro |
| `registry/ai` | AI guidelines that `init` installs |
| `packages/cli` | The `dunarc` command |
| `apps/docs` | The website |

To add a component, create `registry/x/<name>` with its files, an `index.ts` and a `<name>.md` guide, then list it in `registry.json`. The tests check that its files and imports are declared.

## Try it in a project before publishing

```bash
npm run build
cd ~/Sites/my-project
node ~/Sites/ui-library/packages/cli/dist/index.js init
node ~/Sites/ui-library/packages/cli/dist/index.js add input
```
