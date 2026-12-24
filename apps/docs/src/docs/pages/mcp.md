# MCP server

The DunarcUI MCP server lets your coding agent look up components while it works. It can search them, read their guides and examples, find icons and, if you allow it, add components to your project.

MCP, the Model Context Protocol, is how tools such as Claude Code, Cursor, VS Code and Codex talk to outside programs. The server is part of the `dunarc` command, so there is nothing else to install.

## Setup

Run this in your project's folder and pick your coding agent:

```bash
npx dunarc@latest mcp init
```

You can also name it, with `--client claude`, `cursor`, `vscode` or `codex`. Then restart your agent, and allow the server if it asks. `npx dunarc init` and `npx dunarc create` offer the same setup.

The command adds the server to your agent's own file and leaves your other servers as they are. Commit that file, so everyone on your team has the server too.

Some projects tell Git to ignore these files, including Laravel's Vue starter kit. The command warns you when yours does. To share the server with your team, remove the file's line from `.gitignore`.

### Claude Code

`.mcp.json` in your project:

```json
{
    "mcpServers": {
        "dunarc": {
            "command": "npx",
            "args": ["-y", "dunarc@latest", "mcp"]
        }
    }
}
```

Type `/mcp` inside Claude Code to check that it's connected.

### Cursor

`.cursor/mcp.json` in your project:

```json
{
    "mcpServers": {
        "dunarc": {
            "type": "stdio",
            "command": "npx",
            "args": ["-y", "dunarc@latest", "mcp", "--cwd", "${workspaceFolder}"]
        }
    }
}
```

### VS Code

`.vscode/mcp.json` in your project, for GitHub Copilot's agent mode:

```json
{
    "servers": {
        "dunarc": {
            "type": "stdio",
            "command": "npx",
            "args": ["-y", "dunarc@latest", "mcp"]
        }
    }
}
```

### Codex

Codex keeps its servers outside your project, so the command prints these lines for you to add to `~/.codex/config.toml`:

```toml
[mcp_servers.dunarc]
command = "npx"
args = ["-y", "dunarc@latest", "mcp"]
```

Start Codex in your project's folder, so the server reads the right project.

## Monorepos

Agents read their files from the folder you open. If that is the root of a monorepo, run `mcp init` there, not in the app's folder:

```bash
npx dunarc@latest mcp init
```

The server looks in the folders below for a `dunarc.config.json`. With one app, it uses that one. With several, the agent says which app it means, so name it in your request, such as "add a date picker to apps/web". Components are added inside that app, with the workspace's package manager.

## Example prompts

Ask in your own words. The agent picks the tools itself:

- "Which DunarcUI component should I use for picking a date range?"
- "Add the table, drawer and date picker, then build an orders page with filters."
- "Build a sign-up form with DunarcUI, with password rules and a phone field."
- "Put a starfield behind the hero on the landing page."
- "Check this page against DunarcUI's rules."

## Tools

| Tool | What it does |
| --- | --- |
| `get_project` | Reads your framework, installed components, available updates and the files you edited |
| `diff_component` | Shows what you changed in a component, and what the library has changed since |
| `list_components` | Lists every component by category |
| `search_components` | Finds components for a need, such as "confirm before delete" |
| `view_component` | Reads a component's full guide and what it requires |
| `get_examples` | Gets the code examples from a guide |
| `get_add_command` | Writes the `add` command in your project's package manager |
| `get_settings` | Shows what can be set in `config.ts`, and what your project sets |
| `search_icons` | Finds icons in `@dunarc/icons`, with the import line |
| `get_patterns` | Shows how components fit together, such as text over a background |
| `get_checklist` | Gets the design rules to check a page against |
| `add_components` | Adds components and installs their packages. Only there when you allow it |

When your project has a component, the agent reads the guide beside it, so it matches the version you have even after the library moves on.

To show the library's changes to a file you edited, `diff_component` downloads the version you started from. Offline, it compares your file with the current version and says so.

## Adding components

By default the server only reads. The agent gets the `add` command and runs it in the terminal, where you can see it. To let the server add components itself, set it up with this flag:

```bash
npx dunarc@latest mcp init --client claude --allow-add
```

It adds what the components require and runs npm, and Composer in Laravel. It never replaces a file you edited. Where the library changed the same file, it merges the two or leaves yours as it is, the same as [updating](/docs/updating). Run `mcp init` again without the flag to turn it off.

## Resources and prompts

Some agents let you attach a resource to a message. The server offers the [AI skill](/docs/skills) as `dunarc://skill` and every guide under an address such as `dunarc://components/date-picker`.

It also has two ready-made prompts, which some agents show as commands. "Build a page with DunarcUI" plans a page and builds it with the right components. "Review a page against DunarcUI's rules" lists what breaks them, and changes nothing until you say so.

## Troubleshooting

If your agent says the server failed to start, run it yourself in the project's folder:

```bash
npx -y dunarc@latest mcp
```

A working server prints nothing and waits, and Ctrl+C stops it. An error there is the same one your agent sees. If it works in the terminal but not in your editor, the editor may not find `npx`. Put its full path, from `which npx`, in the file as `command`.

If the agent says DunarcUI isn't set up, neither the folder it looks in nor the folders below have a `dunarc.config.json`. Run `npx dunarc init` in the project, or add `"--cwd"` and the project's full path to `args`.

If the agent builds pages without using the tools, ask for them by name once, such as "search DunarcUI for this first". The [AI skill](/docs/skills) tells it to use them.
