# Dunarc UI

Flat, themeable Vue components you add to your project and own. Built on Reka UI and Tailwind 4.

```bash
npx dunarc init                 # theme, project defaults and AI guidelines
npx dunarc add button input     # only these, plus what they need
npx dunarc list
```

## Working on the library

```bash
npm install
npm run dev      # preview site
npm run check    # types, tests and build
```

| Folder | Contents |
| --- | --- |
| `registry/x` | Component source, with an AI guide beside each one |
| `registry/laravel` | PHP files that some components add to Laravel projects |
| `registry/registry.json` | What each component contains and needs |
| `registry/css/base.css` | Tokens |
| `registry/ai` | AI guidelines that `init` installs |
| `packages/cli` | The `dunarc` command |
| `apps/preview` | Preview site |

To add a component, create `registry/x/<name>` with its files, an `index.ts` and a `<name>.md` guide, then list it in `registry.json`. The tests check that its files and imports are declared.

## Try it in a project before publishing

```bash
npm run build
cd ~/Sites/my-project
node ~/Sites/ui-library/packages/cli/dist/index.js init
node ~/Sites/ui-library/packages/cli/dist/index.js add input
```
