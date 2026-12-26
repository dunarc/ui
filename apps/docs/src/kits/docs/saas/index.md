# SaaS starter kit

A working Laravel and Vue app with sign-in, projects, settings and a history of what changed. You choose what else it has, such as teams, payments and an admin for you, and the code of the finished app is yours.

## Create an app

You need PHP 8.3, Composer and Node 20.19 or newer. This command asks what your app should have:

```bash
npx dunarc@latest create my-app --kit saas
```

You can also choose everything in the command. The [kit's page](/starter-kits/saas) builds one for you as you pick:

```bash
npx dunarc@latest create my-app --kit saas --with teams,admin --billing stripe --demo
```

| Option | What it sets |
| --- | --- |
| `--with` | The features, separated by commas: `teams`, `webhooks`, `billing`, `social` and `admin`. Use `none` for an app without any |
| `--billing` | Who takes the payments: `stripe` or `paddle`. This turns billing on, with the webhooks it needs |
| `--dashboard-layout` | The look of the pages after sign-in: `sidebar` or `floating` |
| `--auth-layout` | The look of the sign-in pages: `split`, `centered`, `card` or `cover` |
| `--ids` | The IDs of new records: `increments` for Laravel's own numbers, or `uuid` for UUIDv7. Users keep Laravel's numbers |
| `--indent` | The indentation: `4`, `2` or `tabs`. PHP always has 4 spaces |
| `--demo` | Adds sample projects. `--no-demo` starts empty |

Your app only gets the code for what you picked. An app without teams has no team tables, routes or tests in it.

The options for your brand work here too, such as `--primary "#0F766E"` and `--font Inter`.

## Run it

```bash
cd my-app
composer run dev
```

This starts the web server, the queue, the logs and Vite. Open `http://localhost:8000` and make an account. Emails are written to `storage/logs/laravel.log` until you set a mail service in `.env`, so the link that confirms your address is there.

The app starts with an SQLite database. To use MySQL or PostgreSQL, change the `DB_` settings in `.env` and run `php artisan migrate`.

After cloning the project on another computer, run `composer run setup` first.

## Sample projects

Load the sample data to see every page with something on it. It adds an account you can sign in with, `amara@halcyon.studio`, with the password `password`:

```bash
php artisan my-app:demo:load
php artisan my-app:demo:clear
```

The second command takes the samples out again and keeps what people made themselves. The kit's commands start with the name of your app, so yours may differ from the ones on these pages. `php artisan list` shows them all.

## Find your way around

The code is a regular Laravel app with Inertia. Controllers stay small: a Form Request checks what was sent, and an Action makes the change.

| Folder | What is in it |
| --- | --- |
| `routes` | One file for each part of the app, such as `projects.php` and `billing.php` |
| `app/Http` | Controllers, Form Requests and middleware |
| `app/Actions` | One class for each change, such as archiving a project |
| `app/Support` | Classes that gather what a page shows, such as lists and figures |
| `resources/js/pages` | The Vue pages |
| `resources/js/components` | Parts of pages, with the DunarcUI components in `x` |
| `config` | The kit's settings, each with a comment that explains it |
| `tests/Feature` | Tests for every part, written with Pest |

A full map comes with the app, in `.agents/skills/coding-style/rules/map.md`. It lists where each kind of file lives and which files to change for common tasks, such as adding a page to the side menu. Your coding agent reads it too.

## Change the look

`--dashboard-layout` picks the look of the pages after sign-in. `sidebar` has a full-height side menu with a bar along the top. `floating` has a rounded menu on a tinted page, with the title of each page at the top, and its own overview: the project due next, a week of due dates, and how far each project is. Both have the same pages, and both fit phones.

The frame is in `resources/js/layouts/AppLayout.vue` and the overview is in `resources/js/pages/Overview.vue`. The app only has the files of the look you picked.

The colors, font and corners are in `resources/css/x/theme.css`, and the logo is in `resources/js/components/x/config.ts`. [Themes](/docs/themes) and [Project settings](/docs/settings) explain both files.

## Settings

Settings open in a dialog over the page people are on, and each section has its own address. Everyone gets their profile, security, notifications, appearance and keyboard shortcuts. Teams and billing add their own sections.

People choose which notifications they get, by email and in the app. Emails about security always go out, whatever they choose.

## Check your changes

```bash
composer ci:check
```

This checks the formatting and the types, and runs the tests. The app passes it from the first day.

## Updates

The components in your app update like in any other project, with the changes you made kept:

```bash
npx dunarc@latest update
```

The rest of the app doesn't update. It was copied for you to change, so later versions of the kit only reach apps made after them.
