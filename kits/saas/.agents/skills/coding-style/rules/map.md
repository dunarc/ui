# Where things are

This app was made from the SaaS starter kit. Use this map to find the file a change belongs in, and where a new file goes. When you add a folder or move something listed here, change this file in the same commit.

## How a page is put together

The projects list, from the route to the screen:

| Step | File |
| --- | --- |
| Route | `routes/projects.php`, loaded by `routes/web.php` |
| Who can open it | the route's middleware, and `app/Policies/ProjectPolicy.php` for one project |
| What the page gets | `app/Http/Controllers/Projects/ProjectController.php` |
| The search, filters and order | `app/Support/ProjectList.php` |
| The fields of each project | `app/Support/ProjectData.php` |
| The types of those fields | `resources/js/types/projects.ts` |
| The page | `resources/js/pages/projects/Index.vue` |
| The frame around it | `resources/js/layouts/AppLayout.vue` |

A form goes back the other way: a Form Request checks it, the controller calls an Action, and the page shows the controller's `success` or `error` message as a toast.

What every page gets, such as the signed-in person and the side menu's counts, is in `app/Http/Middleware/HandleInertiaRequests.php`. Its type is `SharedProps` in `resources/js/types/index.ts`.

## Backend

Controllers, Form Requests, Actions and tests are grouped in folders by the part of the app they serve, such as `Projects` and `Settings`. Put a new file in the same folder name in each.

| Kind of file | Where |
| --- | --- |
| Routes | `routes`, with one file for each part of the app |
| Controllers | `app/Http/Controllers` |
| Form Requests, which check what a form sends | `app/Http/Requests` |
| Actions, each making one change, such as archiving a project | `app/Actions` |
| Classes that gather what a page shows: lists, filters and figures | `app/Support` |
| Enums, such as statuses, with the names people see | `app/Enums` |
| Models | `app/Models` |
| Policies, which say who may do what | `app/Policies` |
| Validation rules of the app's own, such as a phone number | `app/Rules` |
| Middleware, listed in `bootstrap/app.php` | `app/Http/Middleware` |
| Service providers | `app/Providers` |
| Notifications, by email and in the bell | `app/Notifications` |
| Event listeners | `app/Listeners` |
| Sign-up and password rules | `app/Actions/Fortify` and `app/Providers/FortifyServiceProvider.php` |
| Artisan commands | `app/Console/Commands` |
| Scheduled commands | `routes/console.php` |
| The app's own config | `config/projects.php` and `config/demo.php` |
| Which page shows for errors such as 404 | `app/Exceptions/ErrorPage.php` |
| Tests | `tests/Feature` |
<!-- @kit billing -->
| Plans, limits, checkout and invoices | `app/Billing` |
<!-- @end -->
<!-- @kit webhooks -->
| Webhooks | `app/Webhooks` and `config/webhooks.php`, handled on the queue by `app/Jobs/ProcessWebhookEvent.php` |
<!-- @end -->

## Frontend

| Kind of file | Where |
| --- | --- |
| Pages, in the folder of their part of the app | `resources/js/pages` |
| Layouts. `resources/js/app.ts` picks one for each page | `resources/js/layouts` |
| Parts of pages, in the same folder names | `resources/js/components` |
| Composables, for logic that several components share | `resources/js/composables` |
| Helpers without Vue | `resources/js/lib` |
| Types of what controllers send | `resources/js/types` |
| The library's components. `npx dunarc update` updates them | `resources/js/components/x` |
| The app's own CSS | `resources/css/app.css` |
| Colours, font and corners | `resources/css/x/theme.css` |
| Logo, and defaults for the library's components | `resources/js/components/x/config.ts` |

Wayfinder writes `resources/js/routes` and `resources/js/actions` from the PHP routes. Import routes from them, and never edit them.

## The parts of the app

| Part | Start here |
| --- | --- |
| Overview | `app/Support/Overview.php` and `resources/js/pages/Overview.vue` |
| Projects | `routes/projects.php` and `resources/js/pages/projects` |
| CSV import | `app/Support/Import` and `resources/js/pages/projects/Import.vue` |
| Activity | `app/Support/ActivityList.php` and `resources/js/pages/Activity.vue` |
| Settings | `app/Support/SettingsData.php` and `resources/js/components/settings` |
| Sign-in and sign-up | `resources/js/pages/auth` and `resources/js/layouts/AuthLayout.vue` |
| Error pages | `resources/js/pages/errors` |
| Demo data | `database/seeders/DemoSeeder.php` and `app/Actions/Demo` |
<!-- @kit social -->
| Google and GitHub sign-in | `routes/social.php` and `app/Enums/SocialProvider.php` |
<!-- @end -->
<!-- @kit teams -->
| Teams | `config/teams.php`, `routes/teams.php`, `app/Actions/Teams` and `resources/js/components/teams` |
<!-- @end -->
<!-- @kit billing -->
| Billing | `config/billing.php`, `routes/billing.php` and `resources/js/pages/billing` |
<!-- @end -->
<!-- @kit webhooks -->
| Webhooks | `config/webhooks.php` and `app/Actions/Webhooks` |
<!-- @end -->
<!-- @kit admin -->
| Owner admin | `routes/admin.php`, `app/Support/Admin` and `resources/js/pages/admin` |
<!-- @end -->

Projects are the sample record. Copy how they are built for a record of your own. If you take projects out, change the overview and the activity page too, because they are built from them.

## Common changes

### Add a page to the side menu

1. Add its route to the last group in `routes/web.php`, a controller, and a page in `resources/js/pages`
2. Add its link to the side menu in `resources/js/composables/useAppMenu.ts`
3. Add it to ⌘K in `resources/js/composables/useAppCommands.ts`
4. For a "Go to" key, add it to `resources/js/composables/useAppShortcuts.ts` and list it in `resources/js/components/settings/sections/shortcuts.ts`

<!-- @kit teams -->
Pages in that group open at the team's address, such as `/halcyon-studio/projects`. Look records up through the team that is open, never by ID alone.

<!-- @end -->
### Add a field to projects

1. Add the column in a new migration
2. Check it in `app/Http/Requests/Projects/SaveProjectRequest.php`
3. Save it in `app/Actions/Projects/CreateProject.php` and `app/Actions/Projects/UpdateProject.php`, and copy it in `app/Actions/Projects/DuplicateProject.php`
4. Send it to pages in `app/Support/ProjectData.php`, with its type in `resources/js/types/projects.ts`
5. Add it to the form in `resources/js/pages/projects/Edit.vue`

### Add a project status

Change `app/Enums/ProjectStatus.php`, then `ProjectStage` in `resources/js/types/projects.ts` and its colour in `resources/js/components/projects/status.ts`.

### Add a section to settings

1. Add a case to `app/Enums/SettingsSection.php`
2. Send its data from `app/Support/SettingsData.php`, with its type in `resources/js/types/index.ts`
3. Make the section in `resources/js/components/settings/sections`
4. Add it to the menu, and show it, in `resources/js/components/settings/SettingsDialog.vue`

### Send a new notification

1. Extend `app/Notifications/QueuedNotification.php`, so it goes out on the queue
2. If people can turn it off, add a case to `app/Enums/NotificationTopic.php` and ask `wantsNotification()` in `via()`, as `app/Notifications/CommentNotification.php` does

<!-- @kit social -->
### Add a sign-in provider

1. Add a case to `app/Enums/SocialProvider.php` and its keys to `config/services.php`
2. Add its button to `resources/js/components/auth/SocialButtons.vue` and its mark to `resources/js/components/auth/ProviderIcon.vue`

<!-- @end -->
<!-- @kit teams -->
### Change what a role can do

Roles are in `app/Enums/TeamRole.php`. `app/Policies/TeamPolicy.php` says what each can do in the team, and `app/Policies/ProjectPolicy.php` what each can do with a project.
<!-- @kit billing -->
Who can open and change billing is the `manage-billing` gate in `app/Providers/AppServiceProvider.php`.
<!-- @end -->

<!-- @end -->
<!-- @kit billing -->
### Change the plans

1. Names, prices, limits and what each plan allows are in `config/billing.php`. Change the price at the payment provider too
2. For a new limit, add a check to `app/Billing/Limits.php` and call it before the thing is added
3. For something only some plans have, name it in the plans' `allows`, refuse it on the server with `Limits::require()`, and hide it on pages that read `plan.allows`

What people pay with is `app/Billing/Concerns/Billable.php`. The payment provider's events are handled in `app/Billing/Webhooks`.

<!-- @end -->
<!-- @kit webhooks -->
### Take webhooks from another service

1. Extend `app/Webhooks/WebhookHandler.php` with how the service signs its events and what to do with each
2. Add the service to `config/webhooks.php`

<!-- @end -->
<!-- @kit admin -->
### Add something an admin can do

1. Add an Action to `app/Actions/Admin`. Write it to the audit log with `app/Actions/Admin/RecordAudit.php`
2. Add its route to `routes/admin.php` and a controller to `app/Http/Controllers/Admin`
3. Run it from the page with `resources/js/components/admin/useAdminAction.ts`

<!-- @end -->
### Change the demo data

The sample people and projects are in `database/seeders/DemoSeeder.php`, and `app/Actions/Demo/LoadDemoData.php` turns them into records. Load them again with `php artisan app:demo:clear` and `php artisan app:demo:load`.
