# Teams

Workspaces for the SaaS starter kit, with members, roles and invites by email. Projects and billing belong to a team, and a person can be in several.

## Add teams

Teams are chosen when you create the app, because they change the database and the address of every page:

```bash
npx dunarc@latest create my-app --kit saas --with teams
```

Everyone who signs up gets a team of their own, such as "Amara's team". Someone who signs up from an invite joins that team instead.

## Roles

| Role | What they can do |
| --- | --- |
| Owner | Everything, including giving the team to someone else and deleting it |
| Admin | Everything else: members, invites, billing, the team's settings and every project |
| Member | Make projects, open the ones the team can see, and edit the ones they are on. They can delete or move a project they own |

A project can be open to the whole team or only to its members. Someone who can't open a project can ask for access.

A team has one owner. To leave, the owner first gives the team to another member. They then become an admin, and can leave like anyone else.

Roles are in `app/Enums/TeamRole.php`. What each one can do is in `app/Policies/TeamPolicy.php` and `app/Policies/ProjectPolicy.php`. If you change them, change the table people see in Settings too, in `resources/js/components/settings/sections/MembersSection.vue`.

## Addresses

A team's address is the first part of every page, such as `/halcyon-studio/projects`. When it changes, the old address leads to the new one for 30 days, and no other team can take it in that time.

To someone outside the team, its pages don't exist. They get a 404, so the address doesn't tell them there is a team.

## Invites

Owners and admins invite people in Settings, under Members. They can paste several addresses at once and choose the role. The link in the email works for 7 days, and can be sent again.

## Team settings

These are in `config/teams.php`:

| Setting | What it does |
| --- | --- |
| `invite_days` | How long the link in an invite works |
| `old_address_days` | How long an old address leads to the new one |
| `reserved` | Words no team can have as its address, such as `pricing` and `help` |

Add a word to `reserved` before you use it for a page of your own later. Pages your app already has are kept free without being listed.

## Use the team in your code

Put the routes of team pages in the last group in `routes/web.php`. The team in the address is then opened for you, and links made with `route()` carry it by themselves. In a controller, take the team from the person who is signed in:

```php
$team = $request->user()->currentTeamOrFail();

$projects = $team->projects()->latest()->get();
```

Look records up through the team, never by ID alone. Otherwise someone could open another team's record by changing a number in the address.
