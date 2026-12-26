# Owner admin

An area at `/admin` in the SaaS starter kit, for you and the people who help you run the app. See how the app is doing, find any user, and help with their account.

## Open the admin

Create the app with `--with admin`. Sign up in it like anyone else, then make your account the owner:

```bash
php artisan my-app:admin:add you@example.com
```

The admin opens once two-factor sign-in is on for your account, in Settings under Security. It asks for your password again every three hours. To anyone else, `/admin` doesn't exist.

To let someone help you, open their page under Users and make them an admin.

## Pages

| Page | What it has |
| --- | --- |
| Overview | New sign-ups, how the app is growing, and what needs a look. With payments, the revenue too |
| Users | Everyone with an account, with search, filters and an export |
| Teams | Every team with its people. Only in apps with teams |
| Payments | Every charge, with refunds and an export. Only in apps with payments |
| Audit log | What every admin did, kept for two years |

## Help a user

On a user's page you can send a password reset, turn off two-factor sign-in for someone who lost their phone, and write notes that only admins see.

Suspending an account signs the person out everywhere and keeps them out until you lift it. Nothing of theirs is deleted. Deleting an account can't be undone. If the person owns a team with other people in it, the team needs a new owner first.

### Sign in as someone

To see what a user sees, sign in as them from their page. You give a reason and choose 15, 30 or 60 minutes, and a bar at the top takes you back. The person gets an email with your name and the reason. You can't sign in as another admin.

## Help with payments

You can give back all or part of a payment from the Payments page. For whoever pays, you can also:

- Keep their plan on for some more days, such as while a payment is being sorted out.
- Take a percentage off the next payment.
- Cancel the plan at the end of the time they paid for.
- Try a failed payment again, with Stripe.

Paddle checks some refunds before it sends them, so one can take a while to go through.

The revenue on the overview comes from the plans people pay for. A daily command keeps it right, so the [scheduler](/starter-kits/saas/docs/deploy) has to run on your server.

## Add an action

Give each thing an admin can do its own class in `app/Actions/Admin`, and write it to the audit log with `app/Actions/Admin/RecordAudit.php`. Add its route to `routes/admin.php`, where only admins get through, and its controller to `app/Http/Controllers/Admin`.

## Show the last deploy

The admin's side menu can say when you last deployed. Have your deploy script set the time in `.env`:

```ini
APP_DEPLOYED_AT=2026-12-25T09:00:00Z
```
