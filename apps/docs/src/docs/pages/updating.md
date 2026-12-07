# Updating

Get the latest version of your components and keep the changes you made to them.

## Update everything

```bash
npx dunarc@latest update
```

To update only some, name them:

```bash
npx dunarc@latest update drawer table
```

| Your file | What happens |
| --- | --- |
| Not edited | It is replaced with the new version |
| Edited | The new changes are merged into it |
| Edited in the same lines | Your file stays as it is, and is listed |
| `theme.css`, `config.ts` | Never changed. New settings have defaults |

Look through the result with `git diff` before you commit.

## Merge by hand

When a file is listed, see what it is missing:

```bash
npx dunarc diff drawer
```

Put those changes into your file, then record that you did:

```bash
npx dunarc update drawer --merged
```

## Start again from the library

This replaces edited files that the library also changed. Your edits in them are lost:

```bash
npx dunarc update drawer --overwrite
```
