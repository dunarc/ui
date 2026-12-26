# Starter kits

Each folder here is a full working Laravel app with every feature on. `npx dunarc create my-app --kit saas` copies it, removes the features that were not picked, and then adds DunarcUI with `init` and `add`, like any project. This README stays here. New apps get the kit's own README, `kits/saas/README.md`, with only the parts about what was picked.

## Running a kit

The DunarcUI files of a kit are not in Git, so the registry stays the only copy of the components. Make them once after cloning, and again after changing a component:

```sh
cd kits/saas
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
cd ../..
npm run kit:setup
cd kits/saas
composer run dev
```

`npm run kit:setup` builds the CLI from this repo and runs `init` and `add` in the kit, with the look in `kit.json` and every component the kit and its features use.

To see another sign-in layout, set `VITE_AUTH_LAYOUT` to `split`, `centered`, `card` or `cover` in the kit's `.env`. In a new app, the layout that was picked takes the place of `resources/js/layouts/AuthLayout.vue`.

To see the other dashboard, set `VITE_DASHBOARD_LAYOUT` to `floating` in the kit's `.env`. The files `AppLayout.vue`, `Overview.vue`, `PageTitle.vue` and `ProjectsFrame.vue` pick between the two looks here only. In a new app, the version for the picked look takes the place of each one, as `moves` in `kit.json` says.

To fill the kit with the sample people, run `php artisan app:demo:load`. Sign in as `amara@halcyon.studio` with the password `password`.

## kit.json

`kit.json` says what belongs to each feature, and to each option of a choice such as the billing provider:

```json
"social": {
    "label": "Social sign-in",
    "files": ["app/Models/SocialAccount.php", "app/Http/Controllers/Auth/SocialAccountController.php"],
    "composer": { "laravel/socialite": "^5.33" },
    "env": { "GITHUB_CLIENT_ID": "", "GITHUB_CLIENT_SECRET": "" },
    "routes": ["auth.social.redirect"],
    "components": []
}
```

`requires` names the features another cannot work without, so picking billing also picks webhooks. A file that no feature lists is part of every app. `with` names the files and routes a feature brings only next to another one, such as the owner admin's Payments page with billing. An option can own files inside its feature's folders, such as the Stripe files of billing. Options of one choice can share a file, which stays while any of them is picked. `overlay` names a folder, such as `.kit/paddle`, that mirrors the app's paths and is copied over the app when that option is picked. Use it for code whose packages cannot be installed next to the kit's own, as with Paddle beside Stripe. `moves` puts a file in another file's place, which is how a sign-in layout becomes `AuthLayout.vue`.

`composer`, `npm` and `env` are added for what was picked and removed for the rest. `routes` lists route names, which CI looks for in each app it makes. `exclude` lists what is never copied, and it has to match what Git ignores: a unit test checks that.

The kit is written with auto-incrementing IDs. When an app picks UUIDv7, the files that `uuid` lists change: migrations get `uuid('id')->primary()` and `uuidMorphs()`, and models get `HasUuids`. Write foreign keys with `foreignIdFor(Model::class)`, which follows the key of the model it points at, so `users` keeps Laravel's own IDs.

Name Artisan commands `app:domain:action`. A new app gets its own name in place of `app`.

## The map

`.agents/skills/coding-style/rules/map.md` says where each kind of file lives, for people and for coding agents. It is the only file in the kit's `.agents` folder that Git keeps, and it has markers like any other file, so each app gets a map of what it has. `create` writes the rest of the code style beside it and links to it.

Change the map when you add a folder or a feature. Unit tests check that every path in it exists in each app, and that every file in `app`, `routes`, `resources/js` and `resources/css` has a place in it.

## Markers

Code that only some features need sits between two comments, in the comment style of the file:

```php
// @kit teams
Route::get('teams', [TeamController::class, 'index'])->name('teams.index');
// @end
```

```vue
<!-- @kit billing -->
<PlanCard :plan="plan" />
<!-- @else -->
<FreeBadge />
<!-- @end -->
```

`@kit` takes a feature (`teams`), its opposite (`!teams`), or an option (`billing:paddle`, `auth-layout:card`). Blocks can sit inside each other. A block inside both options of a choice is only ever in this repo, which is how the kit previews the two dashboards. `@else` keeps the other side. Each marker has a line of its own, and the generator removes it. A dropped block never leaves two blank lines, or a blank line just inside a bracket.

In TypeScript and Vue, put the imports that marked code uses inside the same markers. PHP does not need that, because Pint removes unused imports when the app is made.

The kit itself keeps every block, so it runs with both sides of `teams` at once. Write the `!teams` side so the other one can take over after it, as a value the teams block changes, and never as a list entry or a call that would also run in the kit:

```php
$page = ['section' => 'billing'];
// @kit teams
$page = [
    'team'    => $payer->slug,
    'section' => 'billing',
];
// @end
$url = route('settings.show', $page);
```

When the `!teams` side can only be a list entry, an array key or a test, write its lines as comments that start with `// + `. They stay comments in the kit and become code in the apps that keep the block:

```php
// @kit !teams
// + 'Unlimited projects',
// @else
'Unlimited members and projects',
// @end
```

The generator refuses a name the kit does not have, a block with no `@end`, and a marker that shares its line with code. A unit test builds every combination of features, options and ID types, and CI makes ten real apps with the CLI (`npm run test:kit off`, `teams-stripe`, `stripe-demo`, `teams-paddle-social-admin`, `paddle-demo`, `stripe-centered`, `webhooks`, `admin`, `admin-stripe` and `teams-admin`), so each payment provider runs with and without teams, and the demo data loads with each. A marker left in any of them fails the job.
