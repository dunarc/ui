# Themes

One file holds your colours, fonts, corners, input height and spacing. Every component follows it.

## Design it

Open the [Create page](/create), choose everything there, and copy the command it gives you. Your whole design is in one short preset code:

```bash
npx dunarc init --preset a5hxZGs5B
```

The same code opens the design again on the Create page, so you can keep it or send it to someone.

## Start a new project

`create` makes a new project with the design, the project settings and the AI skill already in it. Choose Laravel, Vite, Nuxt or Astro. Laravel projects need PHP and Composer on your computer.

```bash
npx dunarc create my-app --laravel --preset a5hxZGs5B
npx dunarc create my-app --vite --preset a5hxZGs5B
npx dunarc create my-app --nuxt --preset a5hxZGs5B
npx dunarc create my-app --astro --preset a5hxZGs5B --all
```

With `--all` it also adds every component. Without it, add them later with `npx dunarc add`.

## Write the settings yourself

You do not need a code. Both commands also take each setting by name, and a setting you write wins over the preset:

```bash
npx dunarc init --style arc --primary "#0a5cff" --font inter --heading-font outfit --yes
```

| Setting | Values |
| --- | --- |
| `--preset` | A code from the Create page, or a ready look: `neutral`, `gold` or `red` |
| `--style` | `dune`, `arc`, `block`, `reed` or `ledger`. Sets the shape of fields, cards and buttons, with fitting corners, height and spacing |
| `--base` | The tint of the greys: `neutral`, `stone`, `zinc`, `slate`, `olive` or `mauve` |
| `--primary` | Your brand colour, such as `"#0a5cff"`. Keep the quotes |
| `--primary-text` | Text on the brand colour: `auto`, `white` or `black`. Auto picks the one that is easiest to read |
| `--chart` | The colour of charts with one series. Normally the brand colour |
| `--font` | `system`, `geist`, `inter`, `roboto`, `figtree`, `dm-sans`, `manrope`, `outfit`, `space-grotesk`, `lora`, `playfair-display`, `geist-mono`, or the name of a font you load yourself |
| `--heading-font` | Another font for headings, from the same list |
| `--radius` | Corners, from 0 to 32 pixels |
| `--height` | Inputs and buttons, from 28 to 72 pixels |
| `--density` | `comfortable` or `compact` spacing |
| `--loader` | `dots`, `ring`, `spokes`, `bars`, `pulse` or `bounce` |
| `--motion` | How much the components move: `subtle`, `full` or `none`. See [Motion](/docs/settings#motion) |
| `--icon-style` | `line`, or `duotone` for a soft fill in the bigger icons, such as alerts and empty states |
| `--nav-indicator` | How the nav menu and sidebar tie children to their parent: `line`, `dots`, `curve`, `arrow` or `hook` |
| `--theme-reveal` | How the theme toggle brings in the new colours: `circle`, `slide`, `fade` or `none` |
| `--indent` | `4`, `2` or `tabs`. The indentation of your code and the components. `init` finds it from your project when you leave it out. See [Code style](/docs/skills#code-style) |
| `--ids` | Only for Laravel. How the code style tells your AI tool to key new models: `increments` or `uuid` |
| `--yes` | Only for `init`. Uses the normal value for anything you left out, without asking |

From your one colour it works out the hover colour, the text colour on buttons, and a version that is easy to read as text. It does this for light and dark.

## Text on the brand colour

Buttons, checkboxes, the chosen day in a calendar and everything else filled with your brand colour share one text colour. On a lighter colour such as teal or gold that is black, because white is harder to read there. To use white anyway, set "Text on brand" on the Create page, or write it in the command:

```bash
npx dunarc init --primary "#9e8252" --primary-text white
```

In a project that is already set up, change `--primary-foreground` in `theme.css`, as shown below.

## Change it later

Edit `theme.css`. Updates never touch it.

```css
:root:root {
    --radius: 0.5rem;
    --control-height: 2.75rem;
    --primary: #0a5cff;
    --primary-foreground: #ffffff;
}

:root.dark {
    --card: #141414;
}
```

You can set any colour from `base.css` here too. To build a new theme in a project that already has one, run the command again with `--force`. It replaces `theme.css` and `config.ts`.

## Dark mode

Dark mode is included. It follows the `dark` class on the page, and XThemeToggle switches it.

## Other settings

The app name, logo, country, currency, motion and the defaults of components are in `config.ts`. See [Project settings](/docs/settings).
