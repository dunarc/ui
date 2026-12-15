# AI skills

DunarcUI adds a skill to your project that teaches your AI tool how to use the components. Claude Code, Codex, Cursor, GitHub Copilot and Gemini CLI all use the same one.

Once it's there, describe what you want in plain words. You don't have to name any components:

- "Add a customers page with search, filters and an edit drawer."
- "Create a settings page where people can change their name, photo and password."
- "Build a dashboard with a sidebar, sales numbers and a chart for this month."
- "Replace the old modal on the invoices page with a DunarcUI drawer."

## Install

There's nothing extra to install. The skill is added when you set up DunarcUI:

```bash
npx dunarc init
```

Commit the files it creates, so everyone on your team gets the same results. If your project was set up with an older version, `npx dunarc@latest update` switches it to the new skill.

## What's included

| Topic | What your AI tool learns |
| --- | --- |
| Your project | Where your components, theme and settings are, and how to import them |
| Choosing a component | When to use a drawer, a dialog or a bottom sheet, and which table or chart fits |
| Design rules | Your theme colors, flat surfaces, phones first, and dark mode without extra work |
| Forms | Validation with Zod in the browser, with matching rules on the server |
| New components | How to build something the library doesn't have, so it still looks like the rest |
| Updates | How to update components without losing your changes |

Every component also comes with its own guide, such as `drawer/drawer.md`. Your AI tool reads it right before using that component, so it works with the version in your project and doesn't have to guess.

## How it works

The skill is a single file. Everything else is a short note that points to it:

| File | Purpose |
| --- | --- |
| `.agents/skills/dunarc-ui/SKILL.md` | The skill itself |
| `AGENTS.md` | Tells your AI tool to read the skill before any UI work |

Some tools look for a file of their own first. If your project already has a `CLAUDE.md`, `GEMINI.md` or `.github/copilot-instructions.md`, the same note is added there. Your own text in those files stays as it is.

| Tool | How it finds the skill |
| --- | --- |
| Codex, Cursor, GitHub Copilot, Gemini CLI | Directly, in `.agents/skills` |
| Claude Code | Through `AGENTS.md`, or `CLAUDE.md` if you have one |
| Any other tool | Through `AGENTS.md` |

## MCP server

The skill tells your AI tool how to use the components once they're in your project. The [MCP server](/docs/mcp) also lets it search every component, read the guide of one you haven't added yet, and find icons.

```bash
npx dunarc@latest mcp init
```

## Add your own rules

Write rules for your project in `AGENTS.md`, above or below the DunarcUI note. Updates only touch the note itself.

```md
# Our project

- Write all text in British English.
- Every table needs an export button.

<!-- dunarc:start -->
...
<!-- dunarc:end -->
```

## Check that it works

Ask your AI tool a question that only the skill can answer:

```md
Which DunarcUI component should I use to edit a customer, and why?
```

It should suggest XDrawer. If it doesn't know, ask it to read the skill directly:

```md
Read .agents/skills/dunarc-ui/SKILL.md and follow it for all UI work.
```

In Claude Code, this usually means you have an older version, or a `CLAUDE.md` that was added after DunarcUI. One line in `CLAUDE.md` fixes both:

```md
@AGENTS.md
```

## Use it in a chat

ChatGPT and Claude on the web can't see your project. Use the "Copy page" button at the top of any page here and paste it into your chat, or choose "Open in ChatGPT" or "Open in Claude" from the menu beside it.

You can also add `.md` to the address of any docs or component page to get the Markdown version, such as `ui.dunarc.com/components/drawer.md`.
