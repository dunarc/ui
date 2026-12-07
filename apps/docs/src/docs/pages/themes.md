# Themes

One file holds your colour, font, corners, input height and spacing. Every component follows it.

## Set it up

Choose everything in the [theme editor](/themes) and copy the command it gives you. Or write the command yourself:

```bash
npx dunarc init --primary "#0a5cff" --font inter --radius 12 --height 44 --yes
```

| Setting | Values |
| --- | --- |
| `--preset` | `neutral`, `gold` or `red`. The starting look |
| `--primary` | Your brand colour, such as `"#0a5cff"`. Keep the quotes |
| `--font` | `system`, `inter`, `roboto`, or the name of a font you load yourself |
| `--radius` | Corners, from 0 to 32 pixels |
| `--height` | Inputs and buttons, from 28 to 72 pixels |
| `--density` | `comfortable` or `compact` spacing |
| `--loader` | `dots`, `ring`, `spokes`, `bars`, `pulse` or `bounce` |
| `--yes` | Uses the normal value for anything you left out, without asking |

From your one colour it works out the hover colour, the text colour on buttons, and a version that is easy to read as text. It does this for light and dark.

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

The app name, logo, country, currency and the defaults of components are in `config.ts`. See [Project settings](/docs/settings).
