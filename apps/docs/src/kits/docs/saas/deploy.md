# Go live

What an app made with the SaaS starter kit needs on a server. It runs anywhere Laravel does, such as Laravel Cloud, Forge or a server of your own.

## Settings

Set these in `.env` on the server:

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-app.com
```

`APP_ENV=production` also turns on the app's safeguards: stronger passwords, no payments or webhooks without their keys, and no commands that empty the database.

## Email

New accounts have to confirm their email, so nobody can sign up without a mail service. Set the `MAIL_` settings in `.env`, or use a service such as Resend or Postmark. [Laravel's mail guide](https://laravel.com/docs/mail) lists them, with the package each one needs.

## The queue

Emails and webhooks are handled on the queue. Keep a worker running, and restart it on each deploy so it uses the new code:

```bash
php artisan queue:work
```

## The scheduler

Run the scheduler every minute with cron:

```bash
* * * * * cd /path/to/my-app && php artisan schedule:run >> /dev/null 2>&1
```

Once a day it removes projects deleted long ago, old webhook events and old lines of the audit log, and keeps the admin's revenue right.

## Files

Files on projects are kept on the server. If your host clears its disk on each deploy, or you have more than one server, keep them on S3 or a service like it. Add the package it needs, then set the disk and the `AWS_` keys in `.env`:

```bash
composer require league/flysystem-aws-s3-v3
```

```ini
PROJECT_FILES_DISK=s3
```

## Payments

Use the live keys, prices and webhook secret of your payment provider. Test ones don't take real money. [Payments](/starter-kits/saas/docs/payments) has the steps for Stripe and Paddle.

## Each deploy

```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan migrate --force
php artisan optimize
php artisan queue:restart
```

## Maintenance

When you take the app down for work, people see a page that says so, and can leave their email to hear when it is back. You can tell them what is happening and how far along it is:

```bash
php artisan my-app:maintenance:plan "We are moving to faster servers." --step="Copy the data" --step="Switch over"
php artisan down --retry=1200
php artisan my-app:maintenance:plan --next
php artisan up
```

`--next` marks a step as done, and `up` emails everyone who asked.
