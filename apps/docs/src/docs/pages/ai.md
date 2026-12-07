# Using it with AI

Your AI tool knows every component before it writes a line, because the guides are in your project.

## What it reads

`npx dunarc init` adds these files:

| File | Purpose |
| --- | --- |
| `AGENTS.md` | Tells any AI tool that the project uses Dunarc UI |
| `.claude/skills` | The design rules and how to choose a component, for Claude Code |
| `.cursor/skills` | The same guide, for Cursor |

If the project has a `CLAUDE.md`, the same note is added there.

Each component also brings its own guide, such as `drawer/drawer.md`. The component pages on this site are made from those guides.

## Ask for a page

Say what the page is for. You do not need to name components:

```md
Add a customers page with search, filters and an edit drawer.
```

The tool reads the guides, adds any component that is missing with `npx dunarc add`, and follows the design rules: flat, your theme colours, and phones first.

## When something is missing

If the library does not have a component, the tool builds it in your project with the same rules. It stays there and is yours.

## Other AI tools

Point the tool at `AGENTS.md`. It leads to everything else.
