# Projects

The sample record of the SaaS starter kit. Projects show how a list, a form, files and an import are built, so you can copy them for a record of your own.

## What people can do

- See projects as a list or a board, search and filter them, and save a view to come back to.
- Change, archive or delete several projects at once.
- Write comments, mention people, and add files and milestones.
- Import projects from a CSV file, and export a project with its milestones.
- Pin the projects they use most to the side menu.

A deleted project can be restored for 30 days. After that, the daily scheduler removes it with everything in it.

## Project settings

These are in `config/projects.php`. You can set them in `.env`:

| Setting | What it does |
| --- | --- |
| `PROJECT_PREFIX` | The letters in front of a project's number, such as HAL in HAL-142. They come from the app's name until you set them |
| `PROJECT_KEEP_DELETED_DAYS` | How many days a deleted project can be restored. The default is 30 |
| `PROJECT_FILES_DISK` | Where files are kept: a disk from `config/filesystems.php`, such as `s3` |
| `PROJECT_FILE_MAX_MB` | The largest file people can add. The default is 50 |

For `s3`, also run `composer require league/flysystem-aws-s3-v3` and add the `AWS_` keys to `.env`.

Files are private. Only people who can open the project can download them, whichever disk you use. For large files, raise `upload_max_filesize` and `post_max_size` in PHP too.

## Add a field

A new field goes through the same places as the ones that are there. This example adds a budget:

```bash
php artisan make:migration add_budget_to_projects_table
```

| File | What to add |
| --- | --- |
| The migration | The column |
| `app/Http/Requests/Projects/SaveProjectRequest.php` | The rule that checks it |
| `app/Actions/Projects/CreateProject.php` | Saving it on a new project |
| `app/Actions/Projects/UpdateProject.php` | Saving it when the project changes |
| `app/Actions/Projects/DuplicateProject.php` | Copying it to a duplicate |
| `app/Support/ProjectData.php` | Sending it to the pages |
| `resources/js/types/projects.ts` | Its type |
| `resources/js/pages/projects/Edit.vue` | Its field in the form |

## Change the statuses

The statuses and their names are in `app/Enums/ProjectStatus.php`. When you add one, add it to `ProjectStage` in `resources/js/types/projects.ts`, and give it a color in `resources/js/components/projects/status.ts`.

## Add your own record

Most apps are about something other than projects. Build your record beside them first, with the projects code as the example, and take projects out once yours works.

Start with a migration, a model and a policy, then a routes file loaded from the last group in `routes/web.php`. Pages in that group are for people who are signed in, and in an app with [teams](/starter-kits/saas/docs/teams) they open at the team's address.

Add the new page to the side menu in `resources/js/composables/useAppMenu.ts`, and to the ⌘K menu in `resources/js/composables/useAppCommands.ts`.

The overview and the activity page count projects. Change both before you remove projects from the app: they start in `app/Support/Overview.php` and `app/Support/ActivityList.php`.
