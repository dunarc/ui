# SaaS app

A Laravel app with Inertia, Vue and [DunarcUI](https://ui.dunarc.com), made from the SaaS starter kit. All the code is yours to change.

## Run it

```sh
composer run dev
```

This starts the web server, the queue, the logs and Vite. The app is at http://localhost:8000.

After cloning the project on another computer, run `composer run setup` first.

To see the app with sample projects, load the demo data. It makes an account you can sign in with, `amara@halcyon.studio`, with the password `password`.

```sh
php artisan app:demo:load
php artisan app:demo:clear
```

Emails are written to `storage/logs/laravel.log` until you set a mail service in `.env`.

<!-- @kit social -->

## Google and GitHub sign-in

Make an OAuth app with each one, and give it your app's address with this path as the callback URL:

| Service | Callback path           | Keys for `.env`                            |
| ------- | ----------------------- | ------------------------------------------ |
| Google  | `/auth/google/callback` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| GitHub  | `/auth/github/callback` | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` |

<!-- @end -->
<!-- @kit billing -->

## Payments

The plans, their limits and the one-time add-ons are in `config/billing.php`. The amounts there are only shown to people. The payment provider charges its own price, so keep the two the same.

Until the provider's keys are in `.env`, plans can be picked without paying, so you can try every page. With `APP_ENV=production`, the app refuses payments until the keys are there, so nobody gets a paid plan for free.

<!-- @kit billing:stripe -->

### Set up Stripe

1. Copy the publishable key and the secret key from Stripe to `STRIPE_KEY` and `STRIPE_SECRET`. Use the test keys while you build.
2. Make a product for each plan, with a monthly and a yearly price, and one for each add-on with a one-time price. Put the price IDs in `.env`:

    ```ini
    BILLING_PRO_MONTHLY=price_...
    BILLING_PRO_YEARLY=price_...
    BILLING_BUSINESS_MONTHLY=price_...
    BILLING_BUSINESS_YEARLY=price_...
    BILLING_STORAGE=price_...
    BILLING_SETUP_CALL=price_...
    ```

3. Turn on Stripe's customer portal, where people change their card.
4. Tell Stripe where to send its events. On your own computer, run the Stripe CLI and put the secret it prints in `STRIPE_WEBHOOK_SECRET`:

    ```sh
    stripe listen --forward-to localhost:8000/stripe/webhook
    ```

    On the live server, run this once. It asks Stripe for every event the app needs. Then copy the endpoint's signing secret from Stripe to `STRIPE_WEBHOOK_SECRET`.

    ```sh
    php artisan cashier:webhook
    ```

To add VAT or sales tax, turn on Stripe Tax in Stripe and set `BILLING_TAX=true`.

<!-- @end -->
<!-- @kit billing:paddle -->

### Set up Paddle

1. Make an API key and a client-side token in Paddle, for `PADDLE_API_KEY` and `PADDLE_CLIENT_SIDE_TOKEN`. Let the key read and write customers, transactions, subscriptions, adjustments and discounts, and read products and prices. While `PADDLE_SANDBOX` is `true`, both must come from a sandbox account. Set it to `false` with your live keys.
2. In Paddle's checkout settings, set a default payment link. Paddle opens no checkout without one. A live account also needs your domain approved.
3. Make a product for each plan, with a monthly and a yearly price, and one for each add-on with a one-time price. Put the price IDs in `.env`:

    ```ini
    BILLING_PRO_MONTHLY=pri_...
    BILLING_PRO_YEARLY=pri_...
    BILLING_BUSINESS_MONTHLY=pri_...
    BILLING_BUSINESS_YEARLY=pri_...
    BILLING_STORAGE=pri_...
    BILLING_SETUP_CALL=pri_...
    ```

4. In Paddle's notification settings, add a destination for your app's address with the path `/paddle/webhook`. Copy its secret key to `PADDLE_WEBHOOK_SECRET`, and tick these events:

    - `customer.updated`
    - `subscription.created`, `subscription.updated`, `subscription.paused` and `subscription.canceled`
    - `transaction.completed`, `transaction.updated` and `transaction.past_due`
    - `adjustment.created` and `adjustment.updated`

    Refunds need the two `adjustment` events. Paddle can hold a refund to check it, and they say whether it went through.

Paddle can't reach your own computer. To test there, share the app with a tunnel such as ngrok, and use the tunnel's address in the destination.

<!-- @end -->
<!-- @end -->
<!-- @kit webhooks -->

## Webhooks

Services that send events to the app go in `config/webhooks.php`, which explains how to add one. Each event is kept in the `webhook_events` table and handled on the queue. A service's webhook secret is how the app knows that an event is real.

<!-- @kit billing -->

With `APP_ENV=production`, the payment provider's events are refused until its secret is set. The provider sends them again later.

<!-- @end -->

An event that fails is tried again by itself. After the last try, fix the cause and handle it again:

```sh
php artisan app:webhooks:replay --failed
```

<!-- @end -->
<!-- @kit admin -->

## Owner admin

The admin at `/admin` is for you and the people who help you run the app. Sign up in the app first, then make your account the owner:

```sh
php artisan app:admin:add you@example.com
```

The admin opens once two-factor sign-in is on, in Settings › Security, and it asks for your password again every few hours. To anyone else, the page doesn't exist. Add other admins from their page under Users.

- **Overview** shows new sign-ups and how the app is growing.
- **Users** finds anyone, suspends or deletes an account, and sends a password reset link. You can also sign in as someone to see what they see. That needs a reason, ends by itself, and sends them an email.
- **Audit log** keeps what every admin did, for two years.

<!-- @kit teams -->

**Teams** lists every team with its people.

<!-- @end -->
<!-- @kit billing -->

**Payments** lists every charge, and gives money back, all or part of it. The overview counts revenue from the plans people pay for. A daily job keeps that right, so the scheduler has to run on the server.

<!-- @end -->

To show the last deploy in the admin's side menu, have your deploy script set `APP_DEPLOYED_AT` in `.env`.

<!-- @end -->

## Put it online

- Set `APP_ENV=production`, `APP_DEBUG=false` and `APP_URL` to your address.
- Set a mail service. New accounts have to confirm their email.
- Keep a queue worker running with `php artisan queue:work`. Emails and other slow work go through it.
- Run `php artisan schedule:run` every minute with cron. It clears old records.
- Run `php artisan migrate --force` and `npm run build` on each deploy.

<!-- @kit billing -->

Use the payment provider's live keys, live prices and live webhook secret there. The test ones don't take real money.

<!-- @end -->

Files on projects are kept on the server. To keep them somewhere else, such as S3, set `PROJECT_FILES_DISK`.

## Check your changes

```sh
composer ci:check
```

This checks the formatting and the types, and runs the tests.
